#!/usr/bin/env node
/*
 * 把课程与界面里用到的 emoji 换成 Microsoft Fluent Emoji 3D 图片（MIT 许可）。
 * 用法：npm i --no-save @lobehub/fluent-emoji-3d && node tools/build-emoji.cjs
 *      或 node tools/build-emoji.cjs /path/to/fluent-emoji-3d/assets
 * 输出：img/e/<codepoint>.webp 与 js/emoji-map.js（emoji → 文件名）
 */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const src = process.argv[2] || path.join(root, "node_modules/@lobehub/fluent-emoji-3d/assets");
if (!fs.existsSync(src)) { console.error("找不到素材目录：" + src); process.exit(1); }
const have = new Set(fs.readdirSync(src).filter(f => f.endsWith(".webp")).map(f => f.slice(0, -5)));

function walk(dir, out) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|html)$/.test(f) && f !== "emoji-map.js") out.push(p);
  }
  return out;
}
const files = walk(path.join(root, "js"), [path.join(root, "index.html")]);
const seg = new Intl.Segmenter("en", { granularity: "grapheme" });
const isEmoji = /\p{Extended_Pictographic}|\p{Regional_Indicator}|⃣/u;
const found = new Set();
for (const f of files) {
  for (const { segment } of seg.segment(fs.readFileSync(f, "utf8"))) if (isEmoji.test(segment)) found.add(segment);
}
const cp = s => [...s].map(c => c.codePointAt(0).toString(16).padStart(4, "0")).join("-");
const map = {}, miss = [];
const outDir = path.join(root, "img/e");
fs.mkdirSync(outDir, { recursive: true });
for (const e of found) {
  const c = cp(e), bare = c.replace(/-fe0f/g, "");
  const cands = [c, bare, bare + "-fe0f", bare.replace(/^([0-9a-f]+)/, "$1-fe0f"), c.replace(/^0*/, "")];
  const hit = cands.find(x => have.has(x));
  if (!hit) { miss.push(e + " " + c); continue; }
  map[e] = hit;
  fs.copyFileSync(path.join(src, hit + ".webp"), path.join(outDir, hit + ".webp"));
}
// 自制 3D 图（tools/render-3d 渲染，img/e/x-*.webp）：课程数据里直接写 "x-名字"
for (const f of fs.readdirSync(outDir)) if (/^x-[a-z0-9-]+\.webp$/.test(f)) map[f.slice(0, -5)] = f.slice(0, -5);
fs.writeFileSync(path.join(root, "js/emoji-map.js"),
  "/* 自动生成：node tools/build-emoji.cjs。emoji → img/e/<file>.webp（Fluent Emoji 3D, MIT；x-* 为自制 3D 图） */\nwindow.EMOJI_MAP=" + JSON.stringify(map) + ";\n");
console.log(`emoji: ${found.size}, mapped: ${Object.keys(map).length}, missing: ${miss.length}`);
if (miss.length) console.log(miss.join("\n"));
