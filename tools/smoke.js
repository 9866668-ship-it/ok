#!/usr/bin/env node
/*
 * 一键自检：验证 Claude 与 Azure 语音是否已经跑通。
 * 用法：先在另一个终端 `npm start`，然后 `npm run smoke`（默认 http://localhost:8787，可用 BASE=... 指定）
 */
const BASE = (process.env.BASE || "http://localhost:" + (process.env.PORT || 8787)).replace(/\/$/, "");
const ok = (b, m) => console.log((b ? "✅" : "❌") + " " + m);

async function post(path, body, type = "application/json") {
  const r = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": type }, body: type === "application/json" ? JSON.stringify(body) : body });
  return r;
}
function sineWav(sec = 1.2) {
  const n = 16000 * sec, buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(16000, 24); buf.writeUInt32LE(32000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(i / 16000 * 2 * Math.PI * 220) * 3000), 44 + i * 2);
  return buf;
}

const st = await (await fetch(BASE + "/api/status")).json().catch(() => null);
if (!st) { ok(false, "服务器未启动：先运行 npm start"); process.exit(1); }
ok(true, "服务器在线 " + JSON.stringify(st));

if (st.ai) {
  let r = await post("/api/chat", { grade: 3, topic: "At the Zoo", words: ["tiger", "monkey"], patterns: ["It has …"], character: { name: "Kai", from: "Sydney, Australia", like: "surfing", accent: "Australian" }, native: "Chinese", history: [{ role: "learner", text: "i like monkey" }] });
  let j = await r.json();
  ok(r.ok && j.reply, "Claude 情景对话 → " + (j.reply || JSON.stringify(j)) + (j.better ? "  ｜纠错: " + j.better : ""));
  r = await post("/api/write", { grade: 4, task: "介绍你的学校", frame: "There is ___ in my school.", text: "my school is big. there is a library and two playground. i like it." });
  j = await r.json();
  ok(r.ok && typeof j.score === "number", "Claude 作文批改 → " + (j.score != null ? j.score + "/100, " + (j.corrections || []).length + " 处修改" : JSON.stringify(j)));
} else ok(false, "Claude 未配置：运行 `ant auth login` 或在 .env 中设置 ANTHROPIC_API_KEY（前端会使用内置对话）");

if (st.tts) {
  const r = await post("/api/tts", { text: "Hello! I'm Lily from New York.", voice: "en-US-AnaNeural" });
  const b = Buffer.from(await r.arrayBuffer());
  ok(r.ok && b.length > 2000, "Azure 神经语音 → " + b.length + " bytes mp3");
  const a = await post("/api/assess?lang=en-US&text=" + encodeURIComponent("hello"), sineWav(), "audio/wav");
  const j = await a.json();
  ok(a.ok, "Azure 发音评测接口 → HTTP " + a.status + "（测试音频是纯音，识别结果为 " + (j.status || (j.ok ? "Success" : "NoMatch")) + " 属正常）");
} else ok(false, "Azure 语音未配置：在 .env 中设置 AZURE_SPEECH_KEY 与 AZURE_SPEECH_REGION（前端会使用浏览器语音）");
