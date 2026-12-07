/*
 * MoMo English Planet · 后端服务（Node 20+，零框架）
 *
 *   静态页面      GET  /                     index.html / css / js / img / vendor
 *   能力探测      GET  /api/status           哪些 AI 能力可用（前端据此自动降级）
 *   情景对话      POST /api/chat             外国小伙伴角色扮演 + 纠错 + 回复提示（Claude）
 *   作文批改      POST /api/write            打分、逐句纠错、范文升级（Claude，结构化输出）
 *   标准朗读      POST /api/tts              Azure 神经语音（美/英/澳/加口音的孩子声音），带磁盘缓存
 *   发音评测      POST /api/assess           Azure 发音评估：准确度 / 流利度 / 完整度 / 逐词得分
 *
 * 环境变量见 .env.example。任何一项没配置，前端都会自动切换到浏览器自带能力，不影响使用。
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
loadDotEnv(path.join(ROOT, ".env"));

const PORT = Number(process.env.PORT || 8787);
const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";
// 服务器端兜底：主模型拒答时由 API 自动换用默认兜底模型重试（同一次调用内完成）
const USE_FALLBACKS = process.env.CLAUDE_FALLBACKS !== "off";
const AZ_KEY = process.env.AZURE_SPEECH_KEY || "";
const AZ_REGION = process.env.AZURE_SPEECH_REGION || "";
const TTS_CACHE = path.join(ROOT, ".cache", "tts");

/* ---------------- Claude ---------------- */
let claude = null;
let claudeError = "";
try {
  // 零参数：自动读取 ANTHROPIC_API_KEY，或 `ant auth login` 保存的登录凭证
  claude = new Anthropic();
} catch (e) {
  claudeError = String(e.message || e);
}
// 凭证可能来自环境变量或 `ant auth login`，无法提前确知；首次鉴权失败后标记为不可用（10 分钟后再试）
let aiFailedAt = 0;
const aiReady = () => !!claude && process.env.AI_DISABLED !== "1" && Date.now() - aiFailedAt > 600000;

const LEVELS = {
  1: "Pre-A1 (age 6-7). Use 3-6 word sentences, only very common words, lots of warmth.",
  2: "Pre-A1 (age 7-8). Use short sentences up to 8 words.",
  3: "A1 (age 8-9). Short simple sentences, present simple, can, there is/are.",
  4: "A1 (age 9-10). Simple sentences; present continuous is fine.",
  5: "A1+ (age 10-11). Simple and compound sentences; simple past and going to are fine.",
  6: "A2 (age 11-12). Everyday language; past, future with will, comparatives.",
  7: "A2 (age 12-13). Natural teen language, still clear; avoid idioms they won't know.",
  8: "A2+ (age 13-14). Natural language; present perfect, past continuous are fine.",
  9: "B1 (age 14-15). Natural, slightly richer vocabulary; passive voice and clauses are fine."
};

const SAFETY = `You are talking with a child or young teen inside a learning app.
Child-safety rules (always): be kind, encouraging and age-appropriate. Never ask for or repeat personal details
(full name, address, school name, phone, photos, passwords, social accounts). Never suggest meeting in person or moving
to another app. If the learner raises something unsafe, sad or worrying (self-harm, abuse, bullying), respond with care,
encourage them to talk to a parent, teacher or another trusted adult, and keep it brief. Steer away from violent,
romantic, political or adult topics back to the lesson topic in a friendly way. Never claim to be a real human if asked
directly: you are an AI friend in the app who plays this character.`;

const ChatOut = z.object({
  reply: z.string().describe("Your next line in English, in character, at the learner's level. 1-3 short sentences. End with a simple question most of the time to keep the conversation going."),
  translation: z.string().describe("The reply translated into the learner's native language."),
  feedback: z.string().describe("If the learner's last message had an English mistake, one short, gentle explanation in the learner's native language. Empty string if it was fine or if there is no learner message yet."),
  better: z.string().describe("A corrected / more natural version of the learner's last message in English. Empty string if it was already good."),
  hints: z.array(z.string()).describe("Exactly 3 short example answers the learner could say next, in English, at their level, using lesson words when natural."),
  stars: z.number().int().describe("0-3: how well the learner's last message used English (3 = correct and on topic, 0 = no English). 0 if no learner message yet.")
});

const WriteOut = z.object({
  score: z.number().int().describe("0-100 overall score for this grade level (content, grammar, vocabulary, organisation)."),
  praise: z.string().describe("One or two warm, specific sentences of praise in the learner's native language."),
  corrections: z.array(z.object({
    original: z.string().describe("The exact wrong phrase from the learner's text."),
    fixed: z.string().describe("The corrected phrase."),
    why: z.string().describe("A very short reason in the learner's native language.")
  })).describe("Up to 6 most important corrections, in order of appearance. Empty if none."),
  improved: z.string().describe("The learner's text rewritten in correct, natural English at one level above theirs, keeping their ideas."),
  tip: z.string().describe("One concrete next-step tip in the learner's native language.")
});

function chatSystem(b) {
  const ch = b.character || {};
  const level = LEVELS[b.grade] || LEVELS[4];
  return `${SAFETY}

Role: You are ${ch.name || "Lily"}, a friendly kid from ${ch.from || "the USA"} who likes ${ch.like || "games"}.
You are the learner's English-speaking friend in a speaking practice chat. Speak like a real kid of the learner's age
(${ch.accent || "American"} English spelling and expressions), never like a textbook.
Learner level: grade ${b.grade}, ${level}
Lesson topic: ${b.topic || "free talk"}. Target words: ${(b.words || []).slice(0, 12).join(", ") || "any"}.
Target pattern(s): ${(b.patterns || []).slice(0, 4).join(" / ") || "any"}.
Learner's native language: ${b.native || "Chinese"}.
Keep the conversation about the topic and recycle the target words and patterns naturally. If the learner writes in
their native language, answer in English and show them how to say it in "better". Praise effort. Keep replies short:
this is spoken practice for a child.`;
}

async function callClaude({ system, messages, schema, maxTokens = 1500 }) {
  const params = {
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages,
    output_config: { effort: "low", format: betaZodOutputFormat(schema) }
  };
  if (USE_FALLBACKS) { params.betas = ["server-side-fallback-2026-07-01"]; params.fallbacks = "default"; }
  const res = await claude.beta.messages.parse(params);
  if (res.stop_reason === "refusal") {
    const err = new Error("refusal"); err.code = "refusal"; throw err;
  }
  if (!res.parsed_output) { const err = new Error("unparsed output (" + res.stop_reason + ")"); err.code = "parse"; throw err; }
  return res.parsed_output;
}

async function apiChat(b) {
  const hist = (Array.isArray(b.history) ? b.history : []).slice(-16)
    .filter(m => m && typeof m.text === "string" && m.text.trim())
    .map(m => ({ role: m.role === "learner" ? "user" : "assistant", content: m.text.slice(0, 600) }));
  // API 要求以 user 开头：若伙伴先开口，用一条说明作为第一条 user 消息
  const messages = [{ role: "user", content: "(The learner opened the chat. Greet them in character and start talking about the topic.)" }];
  for (const m of hist) {
    const last = messages[messages.length - 1];
    if (last.role === m.role) last.content += "\n" + m.content; else messages.push(m);
  }
  if (messages[messages.length - 1].role === "assistant") messages.push({ role: "user", content: "(The learner is quiet. Encourage them with an easy question.)" });
  return callClaude({ system: chatSystem(b), messages, schema: ChatOut, maxTokens: 1200 });
}

async function apiWrite(b) {
  const level = LEVELS[b.grade] || LEVELS[4];
  const system = `${SAFETY}

You are a warm, expert English writing teacher for young learners. Learner level: grade ${b.grade}, ${level}
Learner's native language: ${b.native || "Chinese"}. Mark fairly for the level: a short but correct text at grade 1-3
can still score 90+. Focus corrections on meaning-changing and high-frequency errors (verb forms, articles, plurals,
capital letters, punctuation, word order). Do not rewrite the learner's ideas, only their English.`;
  const user = `Writing task: ${String(b.task || "").slice(0, 300)}
Suggested frame: ${String(b.frame || "").slice(0, 300)}
Learner's text:
"""${String(b.text || "").slice(0, 2000)}"""`;
  return callClaude({ system, messages: [{ role: "user", content: user }], schema: WriteOut, maxTokens: 2500 });
}

/* ---------------- Azure Speech ---------------- */
const speechReady = () => !!(AZ_KEY && AZ_REGION);
const VOICE_OK = /^[a-z]{2}-[A-Z]{2}-[A-Za-z]+Neural$/;
const esc = s => s.replace(/[<>&'"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

async function apiTts(b) {
  const text = String(b.text || "").trim().slice(0, 500);
  const voice = VOICE_OK.test(b.voice || "") ? b.voice : "en-US-AnaNeural";
  const pitch = /^[+-]\d{1,2}%$/.test(b.pitch || "") ? b.pitch : "+0%";
  const rate = /^[+-]\d{1,2}%$/.test(b.rate || "") ? b.rate : "+0%";
  if (!text) throw Object.assign(new Error("empty text"), { status: 400 });
  const key = crypto.createHash("sha1").update([voice, pitch, rate, text].join("|")).digest("hex");
  const file = path.join(TTS_CACHE, key + ".mp3");
  if (fs.existsSync(file)) return fs.readFileSync(file);
  const lang = voice.slice(0, 5);
  const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="${lang}"><voice name="${voice}"><prosody pitch="${pitch}" rate="${rate}">${esc(text)}</prosody></voice></speak>`;
  const r = await fetch(`https://${AZ_REGION}.tts.speech.microsoft.com/cognitiveservices/v1`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": AZ_KEY,
      "Content-Type": "application/ssml+xml",
      "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
      "User-Agent": "momo-english-planet"
    },
    body: ssml
  });
  if (!r.ok) throw Object.assign(new Error("tts " + r.status + " " + (await r.text()).slice(0, 200)), { status: 502 });
  const buf = Buffer.from(await r.arrayBuffer());
  fs.mkdirSync(TTS_CACHE, { recursive: true });
  fs.writeFileSync(file, buf);
  return buf;
}

async function apiAssess(req, url) {
  const ref = String(url.searchParams.get("text") || "").slice(0, 300);
  const lang = /^en-(US|GB|AU|CA)$/.test(url.searchParams.get("lang") || "") ? url.searchParams.get("lang") : "en-US";
  const audio = await readBody(req, 3 * 1024 * 1024);
  if (audio.length < 1000) throw Object.assign(new Error("audio too short"), { status: 400 });
  const cfg = Buffer.from(JSON.stringify({
    ReferenceText: ref, GradingSystem: "HundredMark", Granularity: "Phoneme", Dimension: "Comprehensive", EnableMiscue: true
  })).toString("base64");
  const r = await fetch(`https://${AZ_REGION}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${lang}&format=detailed`, {
    method: "POST",
    headers: {
      "Ocp-Apim-Subscription-Key": AZ_KEY,
      "Content-Type": "audio/wav; codecs=audio/pcm; samplerate=16000",
      "Pronunciation-Assessment": cfg,
      "Accept": "application/json"
    },
    body: audio
  });
  if (!r.ok) throw Object.assign(new Error("assess " + r.status + " " + (await r.text()).slice(0, 200)), { status: 502 });
  const j = await r.json();
  const nb = (j.NBest || [])[0];
  if (j.RecognitionStatus !== "Success" || !nb) return { ok: false, status: j.RecognitionStatus || "NoMatch", text: "" };
  const pa = nb.PronunciationAssessment || nb;
  return {
    ok: true,
    text: nb.Display || j.DisplayText || "",
    score: Math.round(pa.PronScore ?? 0),
    accuracy: Math.round(pa.AccuracyScore ?? 0),
    fluency: Math.round(pa.FluencyScore ?? 0),
    completeness: Math.round(pa.CompletenessScore ?? 0),
    words: (nb.Words || []).map(w => {
      const p = w.PronunciationAssessment || w;
      return { word: w.Word, score: Math.round(p.AccuracyScore ?? 0), error: p.ErrorType || "None" };
    })
  };
}

/* ---------------- HTTP plumbing ---------------- */
const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".webp": "image/webp", ".wasm": "application/wasm", ".mjs": "text/javascript; charset=utf-8", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".ico": "image/x-icon",
  ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json", ".txt": "text/plain; charset=utf-8" };
const PUBLIC = new Set(["index.html", "css", "js", "img", "audio", "vendor", "manifest.webmanifest", "LICENSE-ASSETS.txt"]);

function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
  const top = rel.split("/")[0];
  const abs = path.join(ROOT, rel);
  if (!PUBLIC.has(top) || !abs.startsWith(ROOT + path.sep) || !fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not found");
  }
  const ext = path.extname(abs);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream",
    "Cache-Control": /\.(webp|png|mp3)$/.test(ext) ? "public, max-age=604800" : "no-cache" });
  fs.createReadStream(abs).pipe(res);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = []; let n = 0;
    req.on("data", c => { n += c.length; if (n > limit) { reject(Object.assign(new Error("body too large"), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}
async function readJson(req) {
  try { return JSON.parse((await readBody(req, 64 * 1024)).toString("utf8") || "{}"); }
  catch { throw Object.assign(new Error("bad json"), { status: 400 }); }
}
function sendJson(res, status, obj) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
}

// 简单限流：每个 IP 每分钟最多 40 次 AI / 语音请求
const buckets = new Map();
function limited(ip) {
  const now = Date.now(), b = buckets.get(ip) || { t: now, n: 0 };
  if (now - b.t > 60000) { b.t = now; b.n = 0; }
  b.n++; buckets.set(ip, b);
  return b.n > 40;
}

function describeError(e) {
  if (e instanceof Anthropic.AuthenticationError || /Could not resolve authentication|apiKey|authToken/i.test(e.message || "")) aiFailedAt = Date.now();
  if (e instanceof Anthropic.AuthenticationError) return { status: 503, error: "ai_auth", hint: "Claude 凭证无效：运行 `ant auth login` 或设置 ANTHROPIC_API_KEY" };
  if (e instanceof Anthropic.RateLimitError) return { status: 429, error: "ai_rate_limited" };
  if (e instanceof Anthropic.APIError) return { status: 502, error: "ai_error", detail: e.message };
  if (e.code === "refusal") return { status: 200, error: "refusal" };
  if (/Could not resolve authentication|apiKey|authToken/i.test(e.message || "")) return { status: 503, error: "ai_not_configured", hint: "运行 `ant auth login` 或设置 ANTHROPIC_API_KEY" };
  return { status: e.status || 500, error: e.code || "server_error", detail: e.message };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const ip = req.socket.remoteAddress || "?";
  try {
    if (!url.pathname.startsWith("/api/")) {
      if (req.method !== "GET" && req.method !== "HEAD") return sendJson(res, 405, { error: "method" });
      return serveStatic(req, res, url);
    }
    if (url.pathname === "/api/status") {
      return sendJson(res, 200, { server: true, feedback: true, ai: aiReady(), model: aiReady() ? MODEL : null, tts: speechReady(), assess: speechReady(), aiNote: claudeError || undefined });
    }
    if (url.pathname === "/api/admin/feedback" && req.method === "GET") return adminFeedback(req, res, url);
    if (req.method !== "POST") return sendJson(res, 405, { error: "method" });
    if (url.pathname === "/api/feedback") return sendJson(res, 200, await apiFeedback(req, ip));
    if (limited(ip)) return sendJson(res, 429, { error: "too_many_requests" });

    if (url.pathname === "/api/chat" || url.pathname === "/api/write") {
      if (!aiReady()) return sendJson(res, 503, { error: "ai_not_configured", fallback: true });
      const body = await readJson(req);
      const out = url.pathname === "/api/chat" ? await apiChat(body) : await apiWrite(body);
      return sendJson(res, 200, out);
    }
    if (url.pathname === "/api/tts") {
      if (!speechReady()) return sendJson(res, 503, { error: "tts_not_configured", fallback: true });
      const audio = await apiTts(await readJson(req));
      res.writeHead(200, { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=604800" });
      return res.end(audio);
    }
    if (url.pathname === "/api/assess") {
      if (!speechReady()) return sendJson(res, 503, { error: "assess_not_configured", fallback: true });
      return sendJson(res, 200, await apiAssess(req, url));
    }
    sendJson(res, 404, { error: "not_found" });
  } catch (e) {
    const d = describeError(e);
    if (d.status >= 500) console.error("[api]", url.pathname, e.message);
    sendJson(res, d.status, { ...d, fallback: true });
  }
});

/* ---------- 家长反馈 / 订阅预约：追加写入 data/feedback.jsonl ---------- */
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const fbBuckets = new Map();
function str(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n); }
async function apiFeedback(req, ip) {
  const now = Date.now(), b = fbBuckets.get(ip) || { t: now, n: 0 };
  if (now - b.t > 3600000) { b.t = now; b.n = 0; }
  if (++b.n > 20) throw Object.assign(new Error("too many feedback posts"), { status: 429, code: "too_many_requests" });
  fbBuckets.set(ip, b);
  const j = await readJson(req);
  const kind = j.kind === "subscribe" ? "subscribe" : "feedback";
  const rec = {
    id: crypto.randomUUID(), at: new Date().toISOString(), kind,
    type: str(j.type, 20), rating: Math.max(0, Math.min(5, Math.round(+j.rating || 0))), text: str(j.text, 2000), contact: str(j.contact, 120),
    plan: str(j.plan, 20), cycle: str(j.cycle, 20),
    meta: { grade: str(j.meta && j.meta.grade, 4), ui: str(j.meta && j.meta.ui, 4), ver: str(j.meta && j.meta.ver, 20), ua: str(req.headers["user-agent"], 160) }
  };
  if (kind === "feedback" && rec.text.length < 2 && !rec.rating) throw Object.assign(new Error("empty"), { status: 400, code: "empty" });
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.appendFileSync(path.join(DATA_DIR, "feedback.jsonl"), JSON.stringify(rec) + "\n");
  return { ok: true, id: rec.id };
}
function adminFeedback(req, res, url) {
  const tok = process.env.ADMIN_TOKEN || "", got = url.searchParams.get("token") || "";
  const ok = tok.length >= 8 && got.length === tok.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(tok));
  if (!ok) return sendJson(res, 403, { error: "forbidden", hint: "在 .env 设置 ADMIN_TOKEN（至少 8 位），用 /api/admin/feedback?token=… 访问" });
  const f = path.join(DATA_DIR, "feedback.jsonl");
  const rows = fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean).reverse() : [];
  if (url.searchParams.get("format") === "json") return sendJson(res, 200, rows);
  const e = v => String(v == null ? "" : v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sub = rows.filter(r => r.kind === "subscribe"), fb = rows.filter(r => r.kind !== "subscribe");
  const table = (list, cols) => "<table><tr>" + cols.map(c => "<th>" + c[0] + "</th>").join("") + "</tr>" + list.map(r => "<tr>" + cols.map(c => "<td>" + e(c[1](r)) + "</td>").join("") + "</tr>").join("") + "</table>";
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>家长反馈后台</title>
<style>body{font:14px system-ui,sans-serif;margin:24px;color:#2b2340}table{border-collapse:collapse;width:100%;margin:8px 0 28px}th,td{border:1px solid #e3dcef;padding:6px 8px;text-align:left;vertical-align:top}th{background:#f6f2fd}td{white-space:pre-wrap}</style>
<h1>家长反馈后台</h1><p>共 ${fb.length} 条反馈，${sub.length} 条订阅预约。<a href="?token=${e(got)}&format=json">导出 JSON</a></p>
<h2>订阅预约</h2>${table(sub, [["时间", r => r.at.replace("T", " ").slice(0, 16)], ["方案", r => r.plan], ["周期", r => r.cycle], ["联系方式", r => r.contact], ["备注", r => r.text], ["年级", r => r.meta.grade]])}
<h2>意见反馈</h2>${table(fb, [["时间", r => r.at.replace("T", " ").slice(0, 16)], ["类型", r => r.type], ["评分", r => r.rating ? "★".repeat(r.rating) : ""], ["内容", r => r.text], ["联系方式", r => r.contact], ["年级", r => r.meta.grade], ["设备", r => r.meta.ua]])}`);
}

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  server.listen(PORT, () => {
    console.log(`🐰 MoMo English Planet → http://localhost:${PORT}`);
    console.log(`   Claude 对话/批改: ${aiReady() ? "已启用 (" + MODEL + ")" : "未配置 → 前端使用内置规则对话"}${USE_FALLBACKS ? "，已开启服务端兜底" : ""}`);
    console.log(`   Azure 语音: ${speechReady() ? "已启用 (" + AZ_REGION + ")" : "未配置 → 使用浏览器朗读/识别"}`);
  });
}
export { server, apiChat, apiWrite, apiTts };
