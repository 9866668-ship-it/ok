/* =========================================================
 * MoMo English Planet · 课程框架
 *
 * 学习逻辑（每个单元都是同一条闭环路径，逐个解锁）：
 *   1 单词 Words I   → 2 单词 Words II → 3 拼读/构词 Sounds → 4 句型语法 Grammar
 *   → 5 口语 Speak（外国小伙伴情景对话 + AI 自由聊）→ 6 阅读 Read → 7 写作 Write
 *   → 8 单元测验 Unit Test（≥70% 解锁下一单元）
 * 每节课内部：学 Learn → 练 Practice → 用 Use；错题自动回炉，单词进入间隔复习(SRS)。
 *
 * 单元字段（紧凑格式）：
 *   t 英文标题  z 中文标题
 *   w "word|中文|emoji;..."（10 个核心词）
 *   s [[英文句, 中文], ...] 重点句
 *   d [伙伴id, [[A|B, 英文, 中文], ...]]   A=外国小伙伴说，B=学生说
 *   g [语法标题, 中文说明, [要点...], [[题干(___), [选项], 正确下标, 解析], ...]]
 *   r [阅读标题, 正文, [[问题, [选项], 正确下标], ...]]
 *   x [写作任务(中文), "句子框架|用 | 分隔", 范文]
 * 拼读/构词（每单元一条）：[标题, 规则说明, 音标, "word|中文|emoji;...", "分类A:w1 w2|分类B:w3 w4"]（含空格的短语用逗号分隔：A:get up,look at）
 * ========================================================= */
window.EP = {
  grades: [],
  stages: [
    { id: "start", name: { zh: "启蒙阶段", en: "Starter" }, cefr: "Pre-A1", grades: [1, 2], goal: { zh: "听懂会说简单词句，掌握 26 个字母的发音", en: "Letters & sounds, first words and phrases" } },
    { id: "base", name: { zh: "基础阶段", en: "Foundation" }, cefr: "A1", grades: [3, 4], goal: { zh: "自然拼读成规则，能用句型交流、读懂小短文", en: "Phonics rules, sentence patterns, short texts" } },
    { id: "grow", name: { zh: "发展阶段", en: "Developing" }, cefr: "A1+–A2", grades: [5, 6], goal: { zh: "建立时态意识，能读写一段话、进行话题对话", en: "Tenses, paragraph reading & writing, topic talks" } },
    { id: "up", name: { zh: "提升阶段", en: "Advanced" }, cefr: "A2–B1", grades: [7, 8, 9], goal: { zh: "系统语法 + 阅读策略 + 写作表达，对接中考与国际考试", en: "Full grammar system, reading strategies, writing" } }
  ],
  /* 外国小伙伴（口语对话角色）。voice: Azure 神经语音；pitch: 浏览器兜底朗读时的音高 */
  chars: {
    lily:   { name: "Lily",   flag: "🇺🇸", from: { zh: "美国 · 纽约", en: "New York, USA" },   face: "👧🏼", color: "#ff7eb6", voice: "en-US-AnaNeural",     vpitch: "+0%",  lang: "en-US", pitch: 1.35, like: { zh: "画画和小猫", en: "drawing and cats" } },
    max:    { name: "Max",    flag: "🇺🇸", from: { zh: "美国 · 加州", en: "California, USA" }, face: "👦🏻", color: "#3b8bff", voice: "en-US-AndrewNeural",  vpitch: "+18%", lang: "en-US", pitch: 1.25, like: { zh: "足球和恐龙", en: "soccer and dinosaurs" } },
    emma:   { name: "Emma",   flag: "🇬🇧", from: { zh: "英国 · 伦敦", en: "London, UK" },      face: "👧🏻", color: "#a77bff", voice: "en-GB-MaisieNeural",  vpitch: "+0%",  lang: "en-GB", pitch: 1.35, like: { zh: "读故事和下午茶", en: "stories and tea parties" } },
    oliver: { name: "Oliver", flag: "🇬🇧", from: { zh: "英国 · 曼彻斯特", en: "Manchester, UK" }, face: "👦🏼", color: "#2fbf8f", voice: "en-GB-ThomasNeural",  vpitch: "+18%", lang: "en-GB", pitch: 1.25, like: { zh: "机器人和科学", en: "robots and science" } },
    mia:    { name: "Mia",    flag: "🇨🇦", from: { zh: "加拿大 · 多伦多", en: "Toronto, Canada" }, face: "👧🏾", color: "#ff9f1c", voice: "en-US-AvaNeural",     vpitch: "+12%", lang: "en-US", pitch: 1.3,  like: { zh: "滑冰和音乐", en: "skating and music" } },
    kai:    { name: "Kai",    flag: "🇦🇺", from: { zh: "澳大利亚 · 悉尼", en: "Sydney, Australia" }, face: "👦🏽", color: "#00b4d8", voice: "en-AU-WilliamNeural", vpitch: "+15%", lang: "en-AU", pitch: 1.25, like: { zh: "冲浪和袋鼠", en: "surfing and kangaroos" } },
    brown:  { name: "Ms. Brown", flag: "🇺🇸", from: { zh: "英语老师", en: "English teacher" }, face: "👩🏼‍🏫", color: "#ef476f", voice: "en-US-JennyNeural", vpitch: "+0%", lang: "en-US", pitch: 1.05, like: { zh: "教英语", en: "teaching English" } }
  },
  phonics: {},
  grade: function (meta, units) { meta.units = units; this.grades[meta.id - 1] = meta; },
  ph: function (g, list) { this.phonics[g] = list; }
};
