#!/usr/bin/env node
/*
 * 收集课程里所有需要朗读的文本 → tools/speech-list.json
 * 每条：{ t: 文本, v: 声音角色, l: "en" | "zh" }
 * 声音角色见 tools/gen-audio.py 的 VOICES（lily/max/emma/oliver/mia/kai = 儿童音色，brown = 成人老师，momo = 吉祥物，zh = 中文成人，zhkid = 中文童声）
 */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { console }; ctx.window = ctx;
vm.createContext(ctx);
for (const f of ["core", "g1", "g2", "g3", "g4", "g5", "g6", "g7", "g8", "g9"])
  vm.runInContext(fs.readFileSync(path.join(root, "js/data", f + ".js"), "utf8"), ctx);
vm.runInContext(fs.readFileSync(path.join(root, "js/data/phonics.js"), "utf8"), ctx);
const EP = ctx.window.EP, PH = ctx.window.PHONICS;
const out = new Map();
const norm = (t) => String(t).replace(/\s+/g, " ").trim();
const zhSpeak = (t) => String(t).replace(/\s*\/[^\/\u4e00-\u9fff]+\/\s*/g, " ").replace(/([\u4e00-\u9fff）)])\s*\/\s*(?=[\u4e00-\u9fff])/g, "$1或").trim();  // 与 js/audio.js 一致
function add(t, v, l = "en") {
  t = norm(l === "zh" ? zhSpeak(t) : t); if (!t || !/[A-Za-z一-鿿]/.test(t)) return;
  const k = v + "\u0001" + t; if (!out.has(k)) out.set(k, { t, v, l });
}
const PRAISE = ["Great!", "Awesome!", "Well done!", "Nice!", "Super!", "Perfect! You are a star!", "Well done! Keep going!", "Almost there. Let's try again!", "Let's try again. Listen.", "Try again!", "Good job!", "Excellent!", "You got it!", "Oops! Try again.", "Listen carefully.", "Your turn!", "Let's go!", "Time's up!", "You win!", "Ready? Go!"];
const CHEERS = ["Cool!", "Nice!", "Wow, great!", "Me too!", "That's interesting!", "Great!", "Oh, I see.", "Good question! I think so.", "What do you like?", "How are you?"];
const KIDS = ["lily", "max", "emma", "oliver", "mia", "kai"];
for (const id of Object.keys(EP.chars)) {
  const c = EP.chars[id];
  add("Hi! I'm " + c.name + ". I'm from " + c.from.en + ". I like " + c.like.en + ".", id);
  add("Hi! I'm " + c.name + ". I'm from " + c.from.en + ". I like " + c.like.en + ". Let's talk!", id);
  add("Hi! I'm " + c.name + " from " + c.from.en + ".", id);
  PRAISE.concat(CHEERS).forEach((p) => add(p, id));
}
// 自然拼读课：练习词、关键词、认读词、可解码句子 —— 全部用成人标准音（Ms. Brown）
for (const lv of PH.levels) for (const x of lv.lessons) {
  x.w.split(" ").forEach((w) => add(w.replace(/\./g, ""), "brown"));
  x.g.forEach((g) => g[2].split(" ").forEach((w) => add(w, "brown")));
  (x.tr || "").split(" ").filter(Boolean).forEach((w) => add(w, "brown"));
  x.s.forEach((s) => { add(s[0], "brown"); if (s[1]) add(s[1], "zh", "zh"); });
}
["Hi! I'm Momo. Let's learn English together!", "Hello! This is how I sound.", "You can do it!", "Let's learn English!", "Practice makes perfect!", "I believe in you!"].concat(PRAISE).forEach((p) => add(p, "momo"));

const PARTNER = { lily: "max", mia: "max", emma: "oliver", max: "kai", oliver: "kai", kai: "oliver" };
const sentPieces = (t) => norm(t).match(/[^.!?]+[.!?]+["')]*|[^.!?]+$/g) || [];
EP.grades.forEach((g) => {
  g.units.forEach((u) => {
    const ch = u.d[0];
    const items = u.w.split(";").filter(Boolean).map((s) => s.split("|"));
    items.forEach(([en, zh]) => { add(en, ch); add(zh, "zh", "zh"); add("I like " + en + " too.", ch); });
    u.s.forEach(([en]) => add(en, ch));
    add("Today let's talk about \"" + u.t.replace(/[!?.]+$/, "") + "\".", ch);
    u.d[1].forEach(([who, en]) => { add(en, ch); sentPieces(en).forEach((p) => add(p, ch)); });
    // 情景小剧场：Tom（B 角）的台词由搭档角色配音，与 js/theater.js 的 PARTNER 一致
    u.d[1].filter(([who]) => who === "B").forEach(([, en]) => add(en, PARTNER[ch] || "max"));
    // 语法：把正确选项填进题干
    (u.g[3] || []).forEach((q) => { const full = q[0].replace(/_{2,}/, q[1][0]); add(full.replace(/\(.*?\)/g, ""), ch); });
    (u.g[2] || []).forEach((p) => { (String(p).match(/[A-Z][A-Za-z ,'’-]*[.!?]/g) || []).forEach((s) => { if (s.split(" ").length >= 3) add(s, ch); }); });
    // 阅读：整篇（老师）+ 每个单词（点读）
    add(u.r[1], "brown");
    (u.r[1].match(/[A-Za-z][A-Za-z'-]*/g) || []).forEach((w) => add(w.replace(/^'+|'+$/g, ""), ch));
    // 写作范文
    add(u.x[2], "brown");
  });
});
Object.keys(EP.phonics).forEach((g) => {
  const grade = EP.grades[g - 1]; 
  EP.phonics[g].forEach((p, i) => {
    const ch = grade.units[i] ? grade.units[i].d[0] : "lily";
    p[3].split(";").filter(Boolean).forEach((s) => { const [en, zh] = s.split("|"); add(en, ch); if (zh) add(zh, "zh", "zh"); });
    p[4].split("|").forEach((grp) => { const ws = grp.split(":")[1] || ""; (ws.includes(",") ? ws.split(",") : ws.split(" ")).forEach((w) => add(w, ch)); });
  });
});
// 中文童声：练习题的中文指令（低年级孩子不用识字也能听懂）+ 小游戏指令
const src = ["js/lesson.js", "js/games.js", "js/games-more.js", "js/app.js"].filter((f) => fs.existsSync(path.join(root, f))).map((f) => fs.readFileSync(path.join(root, f), "utf8")).join("\n");
(src.match(/(?:prompt\((?:Z\(|zh \? )|zsay\(|sayZh\()"[^"]+"/g) || []).forEach((m) => add(m.replace(/^.*"([^"]+)"$/, "$1"), "zhkid", "zh"));
(src.match(/esay\("[^"]+"/g) || []).forEach((m) => add(m.replace(/^.*"([^"]+)"$/, "$1"), "momo"));
const list = [...out.values()];
fs.writeFileSync(path.join(__dirname, "speech-list.json"), JSON.stringify(list));
const byV = {}; list.forEach((x) => { byV[x.v] = (byV[x.v] || 0) + 1; });
console.log(list.length, "clips", byV, "chars", list.reduce((a, x) => a + x.t.length, 0));
