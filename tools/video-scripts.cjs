/* 生成真人视频拍摄脚本：docs/video-scripts.md（每个单元一集，台词 = 课程情景对话） */
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = { window: {}, console }; ctx.window = ctx; vm.createContext(ctx);
["js/data/core.js", ...Array.from({ length: 9 }, (_, i) => `js/data/g${i + 1}.js`)].forEach((f) => vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx));
const src = fs.readFileSync(path.join(root, "js/theater.js"), "utf8");
const scenes = eval("[" + src.slice(src.indexOf("var SCENES = [") + 14, src.indexOf("];", src.indexOf("var SCENES = ["))) + "]");
const PARTNER = { lily: "max", mia: "max", emma: "oliver", max: "kai", oliver: "kai", kai: "oliver" };
const EP = ctx.EP;
const sceneOf = (u) => { const txt = [u.t, u.z, u.w].concat(u.d[1].map((l) => l[1])).join(" ");
  return scenes.find((s) => s.re.test(u.t + " " + u.w)) || scenes.find((s) => s.re.test(txt)) || { n: ["花园", "Garden"], props: ["🌈", "🌳"] }; };
const AGE = { 1: "6–7", 2: "7–8", 3: "8–9", 4: "9–10", 5: "10–11", 6: "11–12", 7: "12–13", 8: "13–14", 9: "14–15" };
let md = `# 情景小剧场 · 真人视频拍摄脚本\n\n> 自动生成：\`node tools/video-scripts.cjs\`。台词与 App 内课程一一对应，拍好后在 \`js/data/videos.js\` 按“年级-单元序号”登记即可上线（见该文件说明）。\n\n` +
  `## 拍摄通用要求\n\n- **演员**：母语为英语的儿童（年龄与年级相符，见每集标注），A 角按角色口音选（美 / 英 / 加 / 澳），B 角 Tom 为男孩；需监护人签署肖像与商用授权。\n` +
  `- **时长**：每集 40–90 秒；台词**逐字照脚本**，语速自然偏慢，每句之间停顿约 1 秒（方便 App 逐句跳转和跟读）。\n` +
  `- **画面**：横屏 16:9，1080p 拍摄、720p 交付（H.264 MP4，单集 < 15 MB）；真实场景或简洁布景，道具对应台词里的物品；人物半身、正脸、口型清晰。\n` +
  `- **声音**：领夹麦近距离收音，无背景音乐、无环境噪声；不要加字幕（App 自带中英字幕）。\n` +
  `- **交付**：视频文件 + 每句起止时间（秒）表，填入 videos.js 的 cues；封面图 1 张（可选）。\n- **安全**：不出现真实姓名、学校、住址、车牌等个人信息；不出现品牌 logo。\n\n`;
EP.grades.forEach((g) => {
  md += `## ${g.name.zh}（${g.name.en} · 建议演员年龄 ${AGE[g.id]} 岁）\n\n`;
  g.units.forEach((u, i) => {
    const a = EP.chars[u.d[0]], b = EP.chars[PARTNER[u.d[0]] || "max"], sc = sceneOf(u);
    md += `### ${g.id}-${i} · 第 ${i + 1} 集：${u.t}（${u.z || ""}）\n\n- **场景**：${sc.n[0]}（道具参考：${sc.props.join(" ")}）\n- **角色**：A = ${a.name}（${a.from.zh}，${a.flag}）· B = Tom（男孩；App 动画版由 ${b.name} 配音）\n- **本集重点词**：${u.w.split(";").filter(Boolean).map((x) => x.split("|")[0]).join(", ")}\n\n| # | 角色 | 台词 | 中文 | 动作 / 表演提示 |\n| --- | --- | --- | --- | --- |\n`;
    u.d[1].forEach((l, n) => { md += `| ${n + 1} | ${l[0] === "A" ? a.name : "Tom"} | ${l[1].replace(/\|/g, "/")} | ${(l[2] || "").replace(/\|/g, "/")} | |\n`; });
    md += "\n";
  });
});
fs.writeFileSync(path.join(root, "docs/video-scripts.md"), md);
console.log("docs/video-scripts.md", md.length, "chars");
