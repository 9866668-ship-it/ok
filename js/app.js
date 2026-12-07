/* =========================================================
 * MoMo 英语星球 · 主程序
 * 视图：首页 / 学习地图 / 单元 / Momo老师 / 装扮小屋 / 成就 / 家长中心
 * 活动：认单词 听音选图 拼单词 描红 连词成句 跟读 情景对话 阅读 语法 气球 翻牌 大挑战
 * ========================================================= */
(function () {
  "use strict";
  var C = window.CURRICULUM, ABC = window.ALPHABET, FUN = window.MOMO_FUN, S0 = window.Sound, M3 = window.Momo3D;

  /* ================= 工具 ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function sample(a, n) { return shuffle(a).slice(0, n); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dayStr(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function el(html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; }
  function starsTxt(n, max) { max = max || 3; var s = ""; for (var i = 0; i < max; i++) s += i < n ? "⭐" : "☆"; return s; }

  /* ================= 存档 ================= */
  var KEY = "momo-english-v1";
  var DEF = {
    nick: "小探险家", grade: 1, stars: 0, coins: 60, coinsTotal: 60, xp: 0, streak: 0, lastDay: "",
    prog: {}, learned: {}, wrong: {}, skill: {}, cnt: {}, days: {}, badges: {}, visited: {},
    owned: ["sky", "none"], skin: "sky", acc: "none", lastUnit: null,
    daily: { date: "", acts: 0, speak: 0, game: 0, claimed: false },
    set: { lang: "en-US", rate: 0.9, sfx: true, goal: 3 }
  };
  var S;
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    S = JSON.parse(JSON.stringify(DEF));
    if (d && typeof d === "object") Object.keys(d).forEach(function (k) { S[k] = d[k]; });
    S.set = Object.assign({}, DEF.set, S.set || {});
    if (S.daily.date !== dayStr()) S.daily = { date: dayStr(), acts: 0, speak: 0, game: 0, claimed: false };
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  load();
  S0.opts.lang = S.set.lang; S0.opts.rate = S.set.rate; S0.opts.sfx = S.set.sfx;

  /* ================= 课程访问 ================= */
  function G(g) { return C[(g || S.grade) - 1]; }
  function parseWords(str) { return str.split(";").map(function (x) { var p = x.split("|"); return { en: p[0], zh: p[1], emoji: p[2] }; }); }
  C.forEach(function (gr) { gr.units.forEach(function (u) { u.items = parseWords(u.words); }); });
  var ABC_UNIT = { title: "Alphabet", zh: "字母乐园", abc: true, items: ABC.map(function (a) { return { en: a.L, show: a.L + a.l, low: a.l, say: a.L, zh: a.L + " is for " + a.word, emoji: a.emoji, ex: a.word }; }) };
  function unitOf(g, u) { return u === "abc" ? ABC_UNIT : G(g).units[u]; }
  function hasAbc(g) { return g <= 2; }
  function unitKeys(g) { var k = G(g).units.map(function (_, i) { return i; }); return hasAbc(g) ? ["abc"].concat(k) : k; }

  /* 全词典（Momo 老师查词用） */
  var DICT = {}, ZH = [];
  C.forEach(function (gr) { gr.units.forEach(function (u, ui) { u.items.forEach(function (it) {
    var k = it.en.toLowerCase(); if (!DICT[k]) DICT[k] = { en: it.en, zh: it.zh, emoji: it.emoji, g: gr.id, u: ui };
    it.zh.split(/[\/（）()、，；]/).forEach(function (z) { z = z.replace(/……/g, "").trim(); if (z.length) ZH.push({ z: z, it: DICT[k] }); });
  }); }); });
  ZH.sort(function (a, b) { return b.z.length - a.z.length; });
  function findSentence(u, word) {
    if (!u.sents) return null; var re = new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|es)?\\b", "i");
    var all = u.sents.concat((u.dialog || []).map(function (d) { return [d[1], d[2]]; }));
    return all.find(function (s) { return re.test(s[0]); }) || null;
  }

  /* ================= 活动定义 ================= */
  var ACTS = {
    cards: { n: "认单词", d: "3D 翻翻卡", ic: "🃏", sk: "认", a: "#ff9cc4", b: "#ff5f9e" },
    listen: { n: "听音选图", d: "竖起小耳朵", ic: "👂", sk: "听", a: "#6fd0ff", b: "#3b8bff" },
    spell: { n: "拼单词", d: "字母积木", ic: "🔤", sk: "写", a: "#ffd54a", b: "#ff9f1c" },
    trace: { n: "描红书写", d: "小手来写字", ic: "✍️", sk: "写", a: "#ffae7a", b: "#ff6b4a" },
    build: { n: "连词成句", d: "句子小火车", ic: "🚂", sk: "写", a: "#b49bff", b: "#7b5cff" },
    repeat: { n: "跟读打卡", d: "发音智能评分", ic: "🎤", sk: "说", a: "#ff8a9a", b: "#ff4d8d" },
    talk: { n: "情景对话", d: "和 Momo 演一演", ic: "💬", sk: "说", a: "#4fe0b0", b: "#14b37d" },
    read: { n: "阅读理解", d: "点词即译 · 跟着读", ic: "📖", sk: "读", a: "#5fd8e8", b: "#1e9bb0" },
    grammar: { n: "语法闯关", d: "知识卡 + 练习", ic: "🧩", sk: "语法", a: "#9aa6ff", b: "#5b6cff" },
    balloon: { n: "气球爆爆乐", d: "听音戳气球", ic: "🎈", sk: "听", a: "#ffa8dc", b: "#d65db1" },
    match: { n: "翻牌记忆", d: "配对大作战", ic: "🎴", sk: "认", a: "#8ee68f", b: "#2bb673" },
    quiz: { n: "单元大挑战", d: "三颗心闯关", ic: "🏆", sk: "综合", a: "#ffd166", b: "#ef8a17" }
  };
  var GAMES = { balloon: 1, match: 1, quiz: 1 }, SPEAK = { repeat: 1, talk: 1 };
  function actsFor(g, uk) {
    if (uk === "abc") return ["cards", "listen", "trace", "balloon", "match"];
    var u = unitOf(g, uk), a = ["cards", "listen", "spell"];
    if (g <= 3) a.push("trace");
    if (g >= 3) a.push("build");
    a.push("repeat", "talk");
    if (u.reading) a.push("read");
    if (u.grammar) a.push("grammar");
    if (g <= 6) a.push("balloon");
    a.push("match", "quiz");
    return a;
  }
  function pk(g, uk, a) { return g + "-" + uk + "-" + a; }
  function unitStars(g, uk) { var s = 0, l = actsFor(g, uk); l.forEach(function (a) { s += S.prog[pk(g, uk, a)] || 0; }); return [s, l.length * 3]; }
  function gradeStars(g) { var s = 0, m = 0; unitKeys(g).forEach(function (k) { var r = unitStars(g, k); s += r[0]; m += r[1]; }); return [s, m]; }
  function level() { var lv = Math.floor(Math.sqrt(S.xp / 60)) + 1, cur = Math.pow(lv - 1, 2) * 60, nxt = Math.pow(lv, 2) * 60; return { lv: lv, p: (S.xp - cur) / (nxt - cur), need: nxt - S.xp }; }
  var TITLES = ["英语萌新", "单词小兵", "句子骑士", "阅读勇士", "口语明星", "语法大师", "英语小博士", "星球王者"];
  function title() { return TITLES[Math.min(TITLES.length - 1, Math.floor((level().lv - 1) / 2))]; }

  /* ================= 徽章 ================= */
  var BADGES = [
    { id: "first", n: "第一步", d: "完成第一个学习活动", e: "🚀", a: "#ffd166", b: "#ef8a17", ok: function () { return tot() >= 1; } },
    { id: "w20", n: "词汇萌芽", d: "学会 20 个单词", e: "🌱", a: "#8ee68f", b: "#2bb673", ok: function () { return Object.keys(S.learned).length >= 20; } },
    { id: "w100", n: "词汇大树", d: "学会 100 个单词", e: "🌳", a: "#4fe0b0", b: "#14915f", ok: function () { return Object.keys(S.learned).length >= 100; } },
    { id: "speak", n: "小小演说家", d: "完成 10 次口语练习", e: "🎤", a: "#ff8a9a", b: "#ff4d8d", ok: function () { return (S.cnt.repeat || 0) + (S.cnt.talk || 0) >= 10; } },
    { id: "perfect", n: "满星达人", d: "获得 5 次三星评价", e: "🌟", a: "#ffe066", b: "#ffb300", ok: function () { return (S.cnt.three || 0) >= 5; } },
    { id: "streak3", n: "坚持 3 天", d: "连续学习 3 天", e: "🔥", a: "#ffae7a", b: "#ff5a36", ok: function () { return S.streak >= 3; } },
    { id: "streak7", n: "七日之星", d: "连续学习 7 天", e: "📅", a: "#ff9cc4", b: "#e0367a", ok: function () { return S.streak >= 7; } },
    { id: "explore", n: "星球探险家", d: "访问全部 9 颗星球", e: "🪐", a: "#9aa6ff", b: "#5b6cff", ok: function () { return Object.keys(S.visited).length >= 9; } },
    { id: "grammar", n: "语法小博士", d: "完成 3 次语法闯关", e: "🧩", a: "#b49bff", b: "#7b2ff7", ok: function () { return (S.cnt.grammar || 0) >= 3; } },
    { id: "reader", n: "阅读小书虫", d: "完成 5 篇阅读理解", e: "📚", a: "#5fd8e8", b: "#1e7bb0", ok: function () { return (S.cnt.read || 0) >= 5; } },
    { id: "writer", n: "书写小能手", d: "完成 5 次拼写或描红", e: "✍️", a: "#ffd54a", b: "#e08a00", ok: function () { return (S.cnt.spell || 0) + (S.cnt.trace || 0) + (S.cnt.build || 0) >= 5; } },
    { id: "rich", n: "金币小富翁", d: "累计获得 500 金币", e: "💰", a: "#ffe066", b: "#d49b00", ok: function () { return S.coinsTotal >= 500; } }
  ];
  function tot() { var t = 0; Object.keys(S.cnt).forEach(function (k) { if (ACTS[k]) t += S.cnt[k]; }); return t; }
  function checkBadges() {
    var got = [];
    BADGES.forEach(function (b) { if (!S.badges[b.id] && b.ok()) { S.badges[b.id] = dayStr(); got.push(b); } });
    return got;
  }

  /* ================= 商店 ================= */
  var SKINS = [
    { id: "sky", n: "天空蓝", c: "#6fcfff", p: 0 }, { id: "pink", n: "草莓粉", c: "#ff9cc9", p: 60 }, { id: "mint", n: "薄荷绿", c: "#7ee8c0", p: 60 },
    { id: "lemon", n: "柠檬黄", c: "#ffe066", p: 80 }, { id: "grape", n: "葡萄紫", c: "#b79bff", p: 100 }, { id: "peach", n: "蜜桃橙", c: "#ffb38a", p: 100 }, { id: "gold", n: "闪耀金", c: "#ffc93c", p: 300 }
  ];
  var ACCS = [
    { id: "none", n: "不戴配饰", e: "🚫", p: 0 }, { id: "bow", n: "甜心蝴蝶结", e: "🎀", p: 80 }, { id: "glasses", n: "学霸眼镜", e: "👓", p: 120 },
    { id: "headphones", n: "听力耳机", e: "🎧", p: 150 }, { id: "scarf", n: "温暖围巾", e: "🧣", p: 150 }, { id: "gradcap", n: "博士帽", e: "🎓", p: 200 }, { id: "crown", n: "国王皇冠", e: "👑", p: 250 }
  ];
  function applyLook() { var s = SKINS.find(function (x) { return x.id === S.skin; }) || SKINS[0]; M3.setSkin(s.c); M3.setAccessory(S.acc); }
  applyLook();

  /* ================= 通用 UI ================= */
  function toast(msg, ms) { var t = el('<div class="toast" role="status"></div>'); t.textContent = msg; document.body.appendChild(t); setTimeout(function () { t.remove(); }, ms || 2200); }
  function modal(html, onMount) {
    var m = el('<div class="modal" role="dialog" aria-modal="true"><div class="mbox">' + html + "</div></div>");
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) m.remove(); });
    onMount && onMount(m);
    return m;
  }
  function confirmBox(text, yes) {
    modal('<div style="font-size:54px">🤔</div><h2>确定吗？</h2><p class="muted">' + esc(text) + '</p><div class="row"><button class="btn ghost" data-n>再想想</button><button class="btn pink" data-y>确定</button></div>', function (m) {
      $("[data-n]", m).onclick = function () { m.remove(); };
      $("[data-y]", m).onclick = function () { m.remove(); yes(); };
    });
  }
  /* 彩带 */
  var cf = $("#confetti"), cx = cf.getContext("2d"), parts = [], cfOn = false;
  function confetti(n) {
    cf.width = innerWidth; cf.height = innerHeight;
    var cols = ["#ff5f9e", "#ffcf3a", "#2fd39a", "#3b8bff", "#b79bff", "#ff8a3d"];
    for (var i = 0; i < (n || 140); i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 4, c: pick(cols), a: Math.random() * 6, s: Math.random() < .3 });
    if (!cfOn) { cfOn = true; requestAnimationFrame(cfLoop); }
  }
  function cfLoop() {
    cx.clearRect(0, 0, cf.width, cf.height);
    parts = parts.filter(function (p) { return p.y < cf.height + 20; });
    parts.forEach(function (p) {
      p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += .15;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
      if (p.s) { cx.font = p.r * 3 + "px sans-serif"; cx.fillText("★", 0, 0); } else cx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
      cx.restore();
    });
    if (parts.length) requestAnimationFrame(cfLoop); else { cfOn = false; cx.clearRect(0, 0, cf.width, cf.height); }
  }

  /* 顶栏数据 */
  function setTheme(g) { var gr = G(g); document.documentElement.style.setProperty("--g1", gr.c1); document.documentElement.style.setProperty("--g2", gr.c2); }
  function renderTop() {
    var gr = G();
    $("#gchip").innerHTML = gr.deco + " " + esc(gr.name);
    $("#sStars").textContent = S.stars; $("#sCoins").textContent = S.coins; $("#sStreak").textContent = S.streak;
    $("#sLv").textContent = "Lv." + level().lv;
    $("#navGrade").href = $("#bnavGrade").href = "#grade-" + S.grade;
    setTheme(S.grade);
  }
  $("#gchip").onclick = function () { gradePicker(); };
  function gradePicker() {
    var h = '<h2>选择年级星球</h2><p class="muted">每个星球的内容都按年级精心分级</p><div class="planets" style="grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px">' +
      C.map(function (gr) { return '<button class="btn ghost sm" data-g="' + gr.id + '" style="flex-direction:column;min-height:84px">' + '<span style="font-size:28px">' + gr.deco + "</span>" + esc(gr.name) + "</button>"; }).join("") + "</div>";
    modal(h, function (m) { $$("[data-g]", m).forEach(function (b) { b.onclick = function () { m.remove(); goGrade(+b.dataset.g); }; }); });
  }
  function goGrade(g) { S.grade = g; S.visited[g] = 1; save(); S0.fx("whoosh"); location.hash = "grade-" + g; if (location.hash === "#grade-" + g) route(); }

  /* ================= 路由 ================= */
  var view = $("#view");
  window.addEventListener("hashchange", route);
  function route() {
    var h = (location.hash || "#home").slice(1), m;
    closeStage(true);
    $$(".nav a, .bnav a").forEach(function (a) { a.classList.toggle("on", h.indexOf(a.dataset.r) === 0 || (a.dataset.r === "grade" && h.indexOf("unit") === 0)); });
    if ((m = h.match(/^grade-(\d)$/))) { S.grade = +m[1]; S.visited[S.grade] = 1; save(); vGrade(); }
    else if ((m = h.match(/^unit-(\d)-(abc|\d)$/))) { S.grade = +m[1]; vUnit(m[2] === "abc" ? "abc" : +m[2]); }
    else if (h === "tutor") vTutor();
    else if (h === "shop") vShop();
    else if (h === "badges") vBadges();
    else if (h === "parent") vParent();
    else vHome();
    renderTop();
    window.scrollTo(0, 0);
  }
  function mountMomo() { var s = $("#view .momo-slot"); if (s) M3.mount(s); }

  /* ================= 首页 ================= */
  var LINES = [
    ["Hi! I'm Momo. Let's learn English together!", "嗨！我是 Momo，一起学英语吧！"], ["You are a superstar!", "你是超级明星！"], ["Practice makes perfect!", "熟能生巧，多练就会！"],
    ["Let's go on an adventure!", "我们一起去星球探险吧！"], ["I love learning with you!", "我超喜欢和你一起学习！"], ["Don't give up. You can do it!", "别放弃，你一定行！"], ["Every day is a new start!", "每一天都是新的开始！"]
  ];
  function greet() { var h = new Date().getHours(); return h < 11 ? ["Good morning!", "早上好"] : h < 18 ? ["Good afternoon!", "下午好"] : ["Good evening!", "晚上好"]; }
  M3.onClick(function () {
    var b = $("#view .bubble"); if (!b) return;
    var l = pick(LINES); b.innerHTML = '<span class="en">' + esc(l[0]) + "</span><small>" + esc(l[1]) + "</small>";
    b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
    S0.say(l[0]);
  });

  function vHome() {
    var gr = G(), lv = level(), gs = greet(), goal = S.set.goal, d = S.daily;
    var tasks = [
      { ic: "📚", n: "完成 " + goal + " 个学习活动", v: d.acts, m: goal },
      { ic: "🎤", n: "开口说英语 1 次", v: d.speak, m: 1 },
      { ic: "🎮", n: "玩 1 个游戏或挑战", v: d.game, m: 1 }
    ];
    var allDone = tasks.every(function (t) { return t.v >= t.m; });
    var wrongN = Object.keys(S.wrong).length;
    var lu = S.lastUnit && S.lastUnit.g === S.grade ? S.lastUnit.u : firstOpenUnit(S.grade);
    var weak = weakest();
    view.innerHTML =
      '<section class="hero">' +
        '<div class="stage3d"><div class="bubble"><span class="en">' + esc(gs[0]) + " I'm Momo!</span><small>" + gs[1] + "，" + esc(S.nick) + "！点我一下试试～</small></div>" +
        '<div class="momo-slot"></div><div class="stage-name">Momo · 你的英语星球向导</div></div>' +
        '<div class="welcome">' +
          "<h1>今天也去" + esc(gr.planet) + '探险吧！<span class="en">' + esc(gr.planetEn) + " · " + esc(gr.en) + "</span></h1>" +
          '<div class="lvl"><div class="badge">' + lv.lv + '</div><div style="flex:1"><b>' + title() + '</b> <span class="muted">· 再得 ' + lv.need + ' 经验升级</span><div class="bar" style="margin-top:8px"><i style="width:' + Math.round(lv.p * 100) + '%"></i></div></div></div>' +
          '<div class="card"><div class="chest"><h3 style="font-size:22px">今日任务</h3><span class="muted">🔥 已连续学习 ' + S.streak + " 天</span></div>" +
            '<div class="tasks" style="margin-top:12px">' + tasks.map(function (t) { return '<div class="task' + (t.v >= t.m ? " done" : "") + '"><span class="ic">' + t.ic + "</span><b>" + t.n + '</b><span class="ck">' + (t.v >= t.m ? "✅ 完成" : Math.min(t.v, t.m) + " / " + t.m) + "</span></div>"; }).join("") + "</div>" +
            '<div class="chest" style="margin-top:14px"><span class="muted">' + (d.claimed ? "今日宝箱已领取，明天见！" : allDone ? "全部完成，宝箱可以打开啦！" : "完成全部任务可开启宝箱 🎁") + '</span><button class="btn sm ' + (allDone && !d.claimed ? "pink" : "ghost") + '" id="chest"' + (allDone && !d.claimed ? "" : " disabled") + ">🎁 开宝箱 +30</button></div></div>" +
          '<div style="display:flex;gap:12px;flex-wrap:wrap"><a class="btn big" href="#unit-' + S.grade + "-" + lu + '">▶ 继续学习</a><a class="btn big blue" href="#tutor">💬 找 Momo 聊天</a></div>' +
        "</div>" +
      "</section>" +
      '<div class="sec-t"><h2>Momo 为你推荐</h2><span class="muted">根据你的学习数据智能推荐</span></div>' +
      '<div class="reco">' +
        recoCard(weak.ic, weak.t, weak.d, weak.href, weak.btn) +
        (wrongN ? recoCard("📕", "错词复习 · " + wrongN + " 个", "Momo 记下了你答错的单词，复习一次就能消灭它们！", "#review", "去复习") : recoCard("🎯", "还没有错词", "继续闯关吧！答错的单词会自动收进错题本。", "#unit-" + S.grade + "-" + lu, "去闯关")) +
        recoCard("🛍️", "装扮 Momo", "你有 " + S.coins + " 金币，可以给 Momo 买皇冠、耳机和新皮肤！", "#shop", "去看看") +
      "</div>" +
      '<div class="sec-t"><h2>小学部 · 6 颗星球</h2><span class="muted">一年级到六年级，从字母到短文</span></div>' +
      '<div class="planets">' + C.filter(function (x) { return x.stage === "小学"; }).map(planetCard).join("") + "</div>" +
      '<div class="sec-t"><h2>初中部 · 3 颗星球</h2><span class="muted">初一到初三，语法体系 + 阅读 + 口语，对接中考</span></div>' +
      '<div class="planets">' + C.filter(function (x) { return x.stage === "初中"; }).map(planetCard).join("") + "</div>";
    mountMomo(); M3.play("wave");
    $$(".planet", view).forEach(function (b) { b.onclick = function () { goGrade(+b.dataset.g); }; tilt(b); });
    var ch = $("#chest"); if (ch) ch.onclick = function () { S.daily.claimed = true; addCoins(30); save(); S0.fx("win"); confetti(); M3.play("dance"); toast("🎁 宝箱打开啦！获得 30 金币"); vHome(); renderTop(); };
    $$("a[href='#review']", view).forEach(function (a) { a.onclick = function (e) { e.preventDefault(); startReview(); }; });
  }
  function recoCard(ic, t, d, href, btn) { return '<div class="card"><span class="big-ic">' + ic + '</span><div style="flex:1"><b style="font-size:18px">' + esc(t) + '</b><p class="muted" style="margin:4px 0 10px;font-size:14px">' + esc(d) + '</p><a class="btn sm" href="' + href + '">' + esc(btn) + "</a></div></div>"; }
  function planetCard(gr) {
    var r = gradeStars(gr.id), p = r[1] ? Math.round(r[0] / r[1] * 100) : 0;
    return '<button class="planet' + (gr.id === S.grade ? " cur" : "") + '" data-g="' + gr.id + '"><span class="tag">' + gr.stage + "</span>" +
      '<div class="orb" style="--a:' + gr.c2 + ";--b:" + gr.c1 + ";--ring:" + gr.ring + '">' + gr.deco + "</div>" +
      "<h3>" + esc(gr.name) + " · " + esc(gr.planet) + '</h3><span class="pn">' + esc(gr.planetEn) + '</span><p class="muted" style="font-size:13px;margin:6px 0 0">' + esc(gr.focus) + "</p>" +
      '<div class="ring-p"><div class="bar"><i style="width:' + p + "%;background:linear-gradient(90deg," + gr.c1 + "," + gr.c2 + ')"></i></div>' + p + "%</div></button>";
  }
  function tilt(b) {
    b.addEventListener("pointermove", function (e) { var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; b.style.transform = "perspective(700px) rotateY(" + x * 14 + "deg) rotateX(" + -y * 14 + "deg) translateY(-6px)"; });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  }
  function firstOpenUnit(g) { var k = unitKeys(g); for (var i = 0; i < k.length; i++) { var r = unitStars(g, k[i]); if (r[0] < r[1] * 0.6) return k[i]; } return k[0]; }
  function skillAvg(k) { var s = S.skill[k]; return s && s[1] ? Math.round(s[0] / s[1]) : null; }
  function weakest() {
    var map = { "认": "cards", "听": "listen", "说": "repeat", "读": "read", "写": "spell", "语法": "grammar" }, best = null;
    Object.keys(map).forEach(function (k) { var v = skillAvg(k); if (v != null && (best == null || v < best.v)) best = { k: k, v: v }; });
    var u = S.lastUnit && S.lastUnit.g === S.grade ? S.lastUnit.u : firstOpenUnit(S.grade);
    if (!best) return { ic: "✨", t: "从“认单词”开始", d: "先用 3D 翻翻卡认识本单元的新单词，再去闯关吧！", href: "#unit-" + S.grade + "-" + u, btn: "开始学习" };
    var names = { "认": "认读", "听": "听力", "说": "口语", "读": "阅读", "写": "书写", "语法": "语法" };
    return { ic: "📈", t: "加强" + names[best.k] + "（当前 " + best.v + " 分）", d: "这是你目前最需要加油的能力，Momo 建议多练练「" + ACTS[map[best.k]].n + "」。", href: "#unit-" + S.grade + "-" + u, btn: "去练习" };
  }

  /* ================= 年级地图 ================= */
  function vGrade() {
    var gr = G(), keys = unitKeys(S.grade);
    view.innerHTML =
      '<section class="gbanner"><div><span class="chip" style="background:rgba(255,255,255,.25);color:#fff;box-shadow:none">' + gr.stage + " · " + esc(gr.en) + "</span><h1 style=\"margin-top:10px\">" + esc(gr.name) + " · " + esc(gr.planet) + "</h1><p>" + esc(gr.focus) + "</p></div>" +
      '<div class="orb" style="--a:' + gr.c2 + ";--b:" + gr.c1 + ";--ring:" + gr.ring + '">' + gr.deco + "</div></section>" +
      '<nav class="gtabs" aria-label="年级">' + C.map(function (x) { return '<button data-g="' + x.id + '"' + (x.id === S.grade ? ' class="on"' : "") + ">" + x.deco + " " + esc(x.name) + "</button>"; }).join("") + "</nav>" +
      '<div class="path">' + keys.map(function (k, i) {
        var u = unitOf(S.grade, k), r = unitStars(S.grade, k), p = Math.round(r[0] / r[1] * 100);
        return '<a class="node" href="#unit-' + S.grade + "-" + k + '" style="text-decoration:none;color:inherit"><div class="disc">' + (u.abc ? "🔠" : u.items[0].emoji) + "<em>" + (u.abc ? "ABC" : "U" + (k + 1)) + "</em></div>" +
          "<div><h3>" + esc(u.zh) + '</h3><div class="en">' + esc(u.title) + " · " + u.items.length + (u.abc ? " 个字母" : " 个单词") + "</div>" +
          '<div class="stars"><div class="bar"><i style="width:' + p + '%"></i></div>⭐ ' + r[0] + " / " + r[1] + (u.grammar ? " · 🧩 " + esc(u.grammar.title) : "") + "</div></div></a>";
      }).join("") + "</div>";
    $$(".gtabs button", view).forEach(function (b) { b.onclick = function () { goGrade(+b.dataset.g); }; });
    var on = $(".gtabs .on", view); if (on) on.scrollIntoView({ block: "nearest", inline: "center" });
  }

  /* ================= 单元页 ================= */
  function vUnit(uk) {
    var gr = G(), u = unitOf(S.grade, uk);
    if (!u) { location.hash = "grade-" + S.grade; return; }
    S.lastUnit = { g: S.grade, u: uk }; S.visited[S.grade] = 1; save();
    var list = actsFor(S.grade, uk), r = unitStars(S.grade, uk);
    view.innerHTML =
      '<div class="uhead"><a class="ibtn" href="#grade-' + S.grade + '" aria-label="返回地图">←</a><div style="flex:1"><span class="muted">' + esc(gr.name) + " · " + esc(gr.planet) + (u.abc ? "" : " · Unit " + (uk + 1)) + "</span><h1>" + esc(u.zh) + ' <span class="en" style="font-size:.6em;color:var(--ink2)">' + esc(u.title) + '</span></h1></div><span class="chip">⭐ ' + r[0] + " / " + r[1] + "</span></div>" +
      (u.tip ? '<div class="advice" style="margin-top:14px">💡 ' + esc(u.tip) + "</div>" : "") +
      '<div class="wordrow">' + u.items.map(function (it, i) { return '<button class="wchip' + (S.learned[it.en] ? " ok" : "") + '" data-i="' + i + '"><span class="e">' + it.emoji + "</span><b>" + esc(it.show || it.en) + "</b><small>" + esc(u.abc ? it.ex : it.zh) + "</small></button>"; }).join("") + "</div>" +
      '<div class="sec-t" style="margin-top:12px"><h2>选择一个活动</h2><span class="muted">认 · 听 · 说 · 读 · 写 · 语法，全面练习</span></div>' +
      '<div class="acts">' + list.map(function (a) { var A = ACTS[a], st = S.prog[pk(S.grade, uk, a)] || 0;
        return '<button class="act" data-a="' + a + '" style="--a:' + A.a + ";--b:" + A.b + '"><span class="st">' + starsTxt(st) + '</span><span class="ic">' + A.ic + "</span><b>" + A.n + "</b><small>" + A.d + '</small><span class="sk">' + A.sk + "</span></button>"; }).join("") + "</div>";
    $$(".wchip", view).forEach(function (b) { b.onclick = function () { var it = u.items[+b.dataset.i]; S0.say(it.say || it.en); b.animate([{ transform: "scale(1)" }, { transform: "scale(1.15) rotate(-4deg)" }, { transform: "scale(1)" }], { duration: 400 }); }; });
    $$(".act", view).forEach(function (b) { b.onclick = function () { S0.fx("tap"); openAct(S.grade, uk, b.dataset.a); }; });
  }

  /* ================= 舞台（活动容器） ================= */
  var stage = null;
  function closeStage(silent) {
    if (!stage) return;
    stage.alive = false; stage.timers.forEach(clearTimeout); stage.ints.forEach(clearInterval);
    stage.el.remove(); stage = null; S0.stop();
    document.body.style.overflow = "";
    if (!silent) { mountMomo(); }
  }
  function openStage(title, g) {
    closeStage(true);
    var e = el('<div class="stage" role="dialog" aria-modal="true"><div class="shead"><button class="ibtn" data-close aria-label="关闭">✕</button><h2></h2><div class="bar"><i style="width:0%"></i></div><span class="hearts"></span></div><div class="sbody"></div><div class="mini-momo"></div></div>');
    $("h2", e).textContent = title;
    document.body.appendChild(e); document.body.style.overflow = "hidden";
    var ctx = {
      el: e, body: $(".sbody", e), alive: true, timers: [], ints: [], g: g,
      prog: function (i, n) { $(".shead .bar i", e).style.width = Math.round(i / n * 100) + "%"; },
      hearts: function (n, m) { $(".hearts", e).textContent = n == null ? "" : "❤️".repeat(n) + "🤍".repeat(Math.max(0, (m || 3) - n)); },
      later: function (f, ms) { var t = setTimeout(function () { if (ctx.alive) f(); }, ms); ctx.timers.push(t); return t; },
      every: function (f, ms) { var t = setInterval(function () { if (ctx.alive) f(); }, ms); ctx.ints.push(t); return t; }
    };
    $("[data-close]", e).onclick = function () { closeStage(); };
    stage = ctx;
    M3.mount($(".mini-momo", e));
    return ctx;
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && stage) closeStage(); });

  function right(it) { S0.fx("right"); M3.play("jump"); if (it) { S.learned[it.en] = 1; } }
  function wrong(it, g, uk) { S0.fx("wrong"); M3.play("sad"); if (it && !it.say) { var w = S.wrong[it.en] || { zh: it.zh, emoji: it.emoji, g: g, u: uk, n: 0 }; w.n++; S.wrong[it.en] = w; } }
  function addCoins(n) { S.coins += n; S.coinsTotal += n; }

  /* 完成一个活动 */
  function finish(ctx, g, uk, a, ratio, fixed) {
    if (!ctx.alive) return;
    var stars = fixed != null ? fixed : ratio >= .9 ? 3 : ratio >= .6 ? 2 : ratio >= .25 ? 1 : 0;
    var key = pk(g, uk, a), prev = S.prog[key] || 0;
    if (uk !== "review") S.prog[key] = Math.max(prev, stars);
    var gain = Math.max(0, stars - prev);
    S.stars += gain;
    var coins = stars * 5 + 2, xp = stars * 10 + 5;
    addCoins(coins); S.xp += xp;
    S.cnt[a] = (S.cnt[a] || 0) + 1; if (stars === 3) S.cnt.three = (S.cnt.three || 0) + 1;
    var sk = ACTS[a].sk; var sv = S.skill[sk] || [0, 0]; sv[0] += Math.round(ratio * 100); sv[1]++; S.skill[sk] = sv;
    // 每日 & 连续
    var td = dayStr();
    if (S.lastDay !== td) { var y = new Date(); y.setDate(y.getDate() - 1); S.streak = S.lastDay === dayStr(y) ? S.streak + 1 : 1; S.lastDay = td; }
    var dd = S.days[td] || { n: 0, min: 0 }; dd.n++; dd.min += Math.max(1, Math.round((Date.now() - ctx.t0) / 60000)); S.days[td] = dd;
    S.daily.acts++; if (SPEAK[a]) S.daily.speak++; if (GAMES[a]) S.daily.game++;
    var nb = checkBadges();
    save(); renderTop();
    if (stars >= 2) { confetti(stars === 3 ? 200 : 90); S0.fx("win"); M3.play(stars === 3 ? "dance" : "happy"); } else { S0.fx("star"); M3.play("wave"); }
    var msg = stars === 3 ? pick(["太棒了！完美通关！", "Excellent! 你是英语小明星！", "满分！Momo 为你骄傲！"]) : stars === 2 ? pick(["很不错哦！", "Good job! 再来一次冲三星！"]) : stars === 1 ? "完成啦！多练几次会更棒～" : "别灰心，再试一次吧！";
    var list = uk === "review" ? [] : actsFor(g, uk), nx = list[list.indexOf(a) + 1];
    var m = modal('<div class="bigstars"><i>⭐</i><i>⭐</i><i>⭐</i></div><h2>' + msg + '</h2><p class="muted">' + esc(ACTS[a].n) + " · 正确率 " + Math.round(ratio * 100) + "%</p>" +
      '<div class="rewards"><span class="chip">🪙 +' + coins + '</span><span class="chip">✨ +' + xp + " 经验</span>" + (gain ? '<span class="chip">⭐ +' + gain + "</span>" : "") + "</div>" +
      (nb.length ? '<div class="advice" style="margin-bottom:16px">🏅 解锁新徽章：' + nb.map(function (b) { return b.e + " " + b.n; }).join("、") + "</div>" : "") +
      '<div class="row"><button class="btn ghost" data-again>🔁 再来一次</button>' + (nx ? '<button class="btn mint" data-next>下一个：' + ACTS[nx].n + "</button>" : "") + '<button class="btn" data-back>完成</button></div>');
    $$(".bigstars i", m).forEach(function (s, i) { if (i < stars) setTimeout(function () { s.classList.add("on"); S0.fx("star"); }, 300 + i * 320); });
    $("[data-again]", m).onclick = function () { m.remove(); uk === "review" ? startReview() : openAct(g, uk, a); };
    if (nx) $("[data-next]", m).onclick = function () { m.remove(); openAct(g, uk, nx); };
    $("[data-back]", m).onclick = function () { m.remove(); closeStage(); route(); };
  }

  function openAct(g, uk, a) {
    var u = unitOf(g, uk), A = ACTS[a];
    var ctx = openStage(A.ic + " " + A.n + " · " + u.zh, g);
    ctx.t0 = Date.now();
    var fin = function (ratio, fixed) { finish(ctx, g, uk, a, ratio, fixed); };
    var fn = { cards: actCards, listen: actListen, spell: actSpell, trace: actTrace, build: actBuild, repeat: actRepeat, talk: actTalk, read: actRead, grammar: actGrammar, balloon: actBalloon, match: actMatch, quiz: actQuiz }[a];
    fn(ctx, u, g, uk, fin);
  }

  /* ---------- 1. 认单词：3D 翻翻卡 ---------- */
  function actCards(ctx, u, g, uk, fin) {
    var items = u.items, i = 0, seen = {};
    ctx.body.innerHTML = '<div class="prompt"><h3>点卡片翻面，看看中文意思</h3><p>左右滑动或用 ← → 切换 · 全部看完就过关</p></div>' +
      '<div class="flip" tabindex="0"><div class="in"><div class="face front"></div><div class="face back"></div></div></div>' +
      '<div class="ctrls"><button class="ibtn" data-p aria-label="上一个">◀</button><button class="btn blue" data-s>🔊 再听一遍</button><button class="btn ghost" data-slow>🐢 慢速</button><button class="ibtn" data-n aria-label="下一个">▶</button></div><div class="dots"></div>';
    var flip = $(".flip", ctx.body), fr = $(".front", ctx.body), bk = $(".back", ctx.body), dots = $(".dots", ctx.body);
    dots.innerHTML = items.map(function () { return "<i></i>"; }).join("");
    function show() {
      var it = items[i], ex = u.abc ? null : findSentence(u, it.en);
      flip.classList.remove("on");
      fr.innerHTML = u.abc ? '<div class="blob letter">' + esc(it.show) + '</div><div class="word-big">' + it.emoji + " " + esc(it.ex) + "</div>"
        : '<div class="blob">' + it.emoji + '</div><div class="word-big">' + esc(it.en) + '</div><span class="muted">点我翻面 ↻</span>';
      bk.innerHTML = u.abc ? '<div class="zh-big">' + esc(it.zh) + '</div><div class="ex">字母 ' + esc(it.L || it.en) + " 发音：/" + esc(it.say) + "/ · 小写是 " + esc(it.low) + "</div>"
        : '<div style="font-size:70px">' + it.emoji + '</div><div class="zh-big">' + esc(it.zh) + '</div><div class="word-big" style="font-size:28px">' + esc(it.en) + "</div>" + (ex ? '<div class="ex">' + esc(ex[0]) + "<br><small>" + esc(ex[1]) + "</small></div>" : "");
      seen[i] = 1; S.learned[it.en] = 1;
      $$("i", dots).forEach(function (d, k) { d.className = k === i ? "on" : seen[k] ? "ok" : ""; });
      ctx.prog(Object.keys(seen).length, items.length);
      S0.say(it.say || it.en);
      if (u.abc) ctx.later(function () { S0.say(it.say + ". " + it.say + " is for " + it.ex + "."); }, 900);
      if (Object.keys(seen).length === items.length && !ctx.done) { ctx.done = 1; ctx.later(function () { save(); fin(1, 3); }, 2200); }
    }
    function go(d) { i = (i + d + items.length) % items.length; S0.fx("flip"); show(); }
    var sx = null, swiped = false;
    flip.onclick = function () { if (swiped) { swiped = false; return; } flip.classList.toggle("on"); S0.fx("flip"); if (flip.classList.contains("on") && !u.abc) S0.sayZh(items[i].zh.split("/")[0]); };
    $("[data-p]", ctx.body).onclick = function () { go(-1); };
    $("[data-n]", ctx.body).onclick = function () { go(1); };
    $("[data-s]", ctx.body).onclick = function () { S0.say(items[i].say || items[i].en); };
    $("[data-slow]", ctx.body).onclick = function () { S0.say(items[i].say || items[i].en, { slow: true }); };
    flip.addEventListener("pointerdown", function (e) { sx = e.clientX; });
    flip.addEventListener("pointerup", function (e) { if (sx != null && Math.abs(e.clientX - sx) > 60) { swiped = true; go(e.clientX < sx ? 1 : -1); setTimeout(function () { swiped = false; }, 400); } sx = null; });
    ctx.key = function (e) { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    show();
  }
  document.addEventListener("keydown", function (e) { if (stage && stage.key) stage.key(e); });

  /* ---------- 通用：选择题 ---------- */
  function optsHTML(list, mode) {
    return '<div class="opts">' + list.map(function (o, k) {
      var inner = mode === "pic" ? '<span class="e">' + o.emoji + "</span>" : mode === "picz" ? '<span class="e">' + o.emoji + '</span><span class="z">' + esc(o.zh) + "</span>" : mode === "letter" ? '<span class="t" style="font-size:44px">' + esc(o.show) + "</span>" : mode === "zh" ? '<span class="z" style="font-size:20px;color:inherit">' + esc(o.zh) + "</span>" : '<span class="t">' + esc(o.en) + "</span>";
      return '<button class="opt' + (mode === "zh" || mode === "word" ? " txt" : "") + '" data-k="' + k + '">' + inner + "</button>";
    }).join("") + "</div>";
  }
  function distract(items, it, n) { return shuffle([it].concat(sample(items.filter(function (x) { return x.en !== it.en && x.emoji !== it.emoji; }), n - 1))); }

  /* ---------- 2. 听音选图 ---------- */
  function actListen(ctx, u, g, uk, fin) {
    var rounds = sample(u.items, Math.min(8, u.items.length)), r = 0, ok = 0, lock = false;
    var mode = u.abc ? "letter" : g <= 4 ? "pic" : "picz";
    function q() {
      if (r >= rounds.length) return fin(ok / rounds.length);
      lock = false; ctx.prog(r, rounds.length);
      var it = rounds[r], opts = distract(u.items, it, 4);
      ctx.body.innerHTML = '<div class="prompt"><h3>听一听，选出正确的' + (u.abc ? "字母" : "图片") + '</h3><p>第 ' + (r + 1) + " / " + rounds.length + ' 题 · 点喇叭可以再听</p></div><button class="speaker" aria-label="播放">🔊</button>' + optsHTML(opts, mode);
      var sp = $(".speaker", ctx.body);
      var play = function () { sp.classList.remove("ping"); void sp.offsetWidth; sp.classList.add("ping"); S0.say(it.say || it.en); };
      sp.onclick = play; ctx.later(play, 350);
      $$(".opt", ctx.body).forEach(function (b) { b.onclick = function () {
        if (lock) return; var o = opts[+b.dataset.k];
        if (o.en === it.en) { lock = true; b.classList.add("right"); right(it); if (!b.dataset.miss) ok++; ctx.later(function () { r++; q(); }, 900); }
        else { b.classList.add("wrong"); wrong(it, g, uk); $$(".opt", ctx.body).forEach(function (x) { x.dataset.miss = 1; }); ctx.later(function () { b.classList.remove("wrong"); }, 500); }
      }; });
    }
    q();
  }

  /* ---------- 3. 拼单词 ---------- */
  function actSpell(ctx, u, g, uk, fin) {
    var pool = u.items.filter(function (x) { return x.en.replace(/[^a-z]/gi, "").length <= 11; });
    var rounds = sample(pool.length >= 3 ? pool : u.items, Math.min(6, pool.length || u.items.length)), r = 0, score = 0;
    function q() {
      if (r >= rounds.length) return fin(score / rounds.length);
      ctx.prog(r, rounds.length);
      var it = rounds[r], chars = it.en.split(""), letters = [], blanks = {}, mistakes = 0;
      chars.forEach(function (c, i) { if (/[a-z]/i.test(c)) letters.push(i); });
      if (g <= 2) { var n = Math.max(1, Math.floor(letters.length * 0.45)); sample(letters, n).forEach(function (i) { blanks[i] = 1; }); }
      else letters.forEach(function (i) { blanks[i] = 1; });
      var need = Object.keys(blanks).map(Number).sort(function (a, b) { return a - b; });
      var extra = "abcdefghijklmnopqrstuvwxyz".split("").filter(function (c) { return it.en.toLowerCase().indexOf(c) < 0; });
      var tiles = shuffle(need.map(function (i) { return chars[i].toLowerCase(); }).concat(sample(extra, g >= 7 ? 3 : 2)));
      var fill = {};
      ctx.body.innerHTML = '<div class="prompt"><div style="font-size:84px;line-height:1.1">' + it.emoji + '</div><h3>' + esc(it.zh) + '</h3><p>把字母积木放进格子里，拼出这个单词</p></div>' +
        '<div class="slots">' + chars.map(function (c, i) { return c === " " ? '<span class="slot sp"></span>' : blanks[i] ? '<button class="slot" data-i="' + i + '"></button>' : '<span class="slot fixed">' + esc(c) + "</span>"; }).join("") + "</div>" +
        '<div class="tiles">' + tiles.map(function (t, k) { return '<button class="tile" data-k="' + k + '">' + t + "</button>"; }).join("") + "</div>" +
        '<div class="ctrls"><button class="btn blue sm" data-s>🔊 听发音</button><button class="btn ghost sm" data-h>💡 提示</button></div>';
      S0.say(it.en);
      function next() { return need.find(function (i) { return fill[i] == null; }); }
      function put(k) {
        var i = next(); if (i == null) return;
        fill[i] = k; var t = $('.tile[data-k="' + k + '"]', ctx.body); t.classList.add("used");
        var s = $('.slot[data-i="' + i + '"]', ctx.body); s.textContent = tiles[k]; s.classList.add("f"); S0.fx("pop");
        if (next() == null) check();
      }
      function check() {
        var good = need.every(function (i) { return tiles[fill[i]] === chars[i].toLowerCase(); });
        if (good) {
          need.forEach(function (i) { $('.slot[data-i="' + i + '"]', ctx.body).classList.add("good"); });
          right(it); score += mistakes === 0 ? 1 : mistakes === 1 ? .7 : .4; S0.say(it.en);
          ctx.later(function () { r++; q(); }, 1300);
        } else {
          mistakes++; wrong(it, g, uk);
          need.forEach(function (i) { if (tiles[fill[i]] !== chars[i].toLowerCase()) { var s = $('.slot[data-i="' + i + '"]', ctx.body); s.classList.add("bad"); } });
          ctx.later(function () { need.forEach(function (i) { if (tiles[fill[i]] !== chars[i].toLowerCase()) { var s = $('.slot[data-i="' + i + '"]', ctx.body); $('.tile[data-k="' + fill[i] + '"]', ctx.body).classList.remove("used"); s.textContent = ""; s.className = "slot"; delete fill[i]; } }); }, 800);
        }
      }
      $$(".tile", ctx.body).forEach(function (t) { t.onclick = function () { put(+t.dataset.k); }; });
      $$("button.slot", ctx.body).forEach(function (s) { s.onclick = function () { var i = +s.dataset.i; if (fill[i] == null || s.classList.contains("good")) return; $('.tile[data-k="' + fill[i] + '"]', ctx.body).classList.remove("used"); delete fill[i]; s.textContent = ""; s.className = "slot"; }; });
      $("[data-s]", ctx.body).onclick = function () { S0.say(it.en, { slow: true }); };
      $("[data-h]", ctx.body).onclick = function () { var i = next(); if (i == null) return; mistakes += .5; var k = tiles.findIndex(function (t, kk) { return t === chars[i].toLowerCase() && !$('.tile[data-k="' + kk + '"]', ctx.body).classList.contains("used"); }); if (k >= 0) put(k); };
      ctx.key = function (e) { var c = e.key.toLowerCase(); if (/^[a-z]$/.test(c)) { var k = tiles.findIndex(function (t, kk) { return t === c && !$('.tile[data-k="' + kk + '"]', ctx.body).classList.contains("used"); }); if (k >= 0) put(k); } };
    }
    q();
  }

  /* ---------- 4. 描红书写 ---------- */
  function actTrace(ctx, u, g, uk, fin) {
    var list = u.abc ? sample(u.items, 6).map(function (x) { return { t: x.show, say: x.say, sub: x.emoji + " " + x.ex }; })
      : sample(u.items.filter(function (x) { return x.en.length <= 7 && x.en.indexOf(" ") < 0; }), 4).map(function (x) { return { t: x.en, say: x.en, sub: x.emoji + " " + x.zh }; });
    var r = 0, score = 0, color = "#ff5f9e";
    var COLS = ["#ff5f9e", "#3b8bff", "#2fd39a", "#ff9f1c", "#7b5cff"];
    function q() {
      if (r >= list.length) return fin(score / list.length);
      ctx.prog(r, list.length);
      var it = list[r], tries = 0;
      ctx.body.innerHTML = '<div class="prompt"><h3>沿着虚线写一写：<span class="en">' + esc(it.t) + "</span></h3><p>" + esc(it.sub) + " · 用手指或鼠标描红</p></div>" +
        '<div class="trace"><canvas class="cg"></canvas><canvas class="cd"></canvas></div>' +
        '<div class="colors">' + COLS.map(function (c) { return '<button style="background:' + c + '" data-c="' + c + '"' + (c === color ? ' class="on"' : "") + ' aria-label="颜色"></button>'; }).join("") + "</div>" +
        '<div class="ctrls"><button class="btn ghost" data-clr>🧽 擦掉</button><button class="btn blue" data-s>🔊 读一读</button><button class="btn mint" data-ok>✅ 写好了</button></div>';
      var box = $(".trace", ctx.body), cg = $(".cg", ctx.body), cd = $(".cd", ctx.body);
      var dpr = Math.min(2, window.devicePixelRatio || 1), W = box.clientWidth * dpr, H = box.clientHeight * dpr;
      [cg, cd].forEach(function (c) { c.width = W; c.height = H; });
      var gx = cg.getContext("2d"), dx = cd.getContext("2d");
      var font = function (fs) { return "700 " + fs + 'px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif'; };
      gx.font = font(100); var fs = Math.min(H * 0.6, W * 0.86 / (gx.measureText(it.t).width / 100));
      gx.font = font(fs); gx.textAlign = "center"; gx.textBaseline = "alphabetic";
      var bx = W / 2, by = H * 0.72;
      gx.fillStyle = "rgba(150,170,220,.18)"; gx.fillText(it.t, bx, by);
      gx.setLineDash([3 * dpr, 9 * dpr]); gx.lineWidth = 3 * dpr; gx.strokeStyle = (getComputedStyle(document.documentElement).getPropertyValue("--g1") || "#3b8bff").trim(); gx.lineCap = "round"; gx.strokeText(it.t, bx, by);
      // 遮罩：文字区域（加粗）
      var mk = document.createElement("canvas"); mk.width = W; mk.height = H; var mx = mk.getContext("2d");
      mx.font = font(fs); mx.textAlign = "center"; mx.fillStyle = mx.strokeStyle = "#000"; mx.lineWidth = fs * 0.07; mx.lineJoin = "round"; mx.fillText(it.t, bx, by); mx.strokeText(it.t, bx, by);
      var md = mx.getImageData(0, 0, W, H).data, step = Math.round(5 * dpr), pts = [];
      for (var y = 0; y < H; y += step) for (var x = 0; x < W; x += step) if (md[(y * W + x) * 4 + 3] > 0) pts.push(y * W + x);
      var drawing = false, last = null;
      dx.lineCap = dx.lineJoin = "round"; dx.lineWidth = fs * 0.11;
      function P(e) { var b = cd.getBoundingClientRect(); return { x: (e.clientX - b.left) * dpr, y: (e.clientY - b.top) * dpr }; }
      cd.onpointerdown = function (e) { drawing = true; last = P(e); try { cd.setPointerCapture(e.pointerId); } catch (er) {} dx.strokeStyle = color; dx.beginPath(); dx.arc(last.x, last.y, dx.lineWidth / 2, 0, 7); dx.fillStyle = color; dx.fill(); };
      cd.onpointermove = function (e) { if (!drawing) return; var p = P(e); dx.beginPath(); dx.moveTo(last.x, last.y); dx.lineTo(p.x, p.y); dx.stroke(); last = p; };
      cd.onpointerup = cd.onpointercancel = function () { drawing = false; };
      $$("[data-c]", ctx.body).forEach(function (b) { b.onclick = function () { color = b.dataset.c; $$("[data-c]", ctx.body).forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
      $("[data-clr]", ctx.body).onclick = function () { dx.clearRect(0, 0, W, H); };
      $("[data-s]", ctx.body).onclick = function () { S0.say(it.say); };
      ctx.later(function () { S0.say(it.say); }, 300);
      $("[data-ok]", ctx.body).onclick = function () {
        var dd = dx.getImageData(0, 0, W, H).data, hit = 0, inMask = {}, drawn = 0, out = 0;
        pts.forEach(function (p) { inMask[p] = 1; if (dd[p * 4 + 3] > 0) hit++; });
        for (var y2 = 0; y2 < H; y2 += step) for (var x2 = 0; x2 < W; x2 += step) { var p2 = y2 * W + x2; if (dd[p2 * 4 + 3] > 0) { drawn++; if (!inMask[p2]) out++; } }
        var cov = pts.length ? hit / pts.length : 0, outR = drawn ? out / drawn : 1;
        if (cov >= 0.55 && outR < 0.6) { right(); score += tries === 0 ? 1 : .7; S0.say("Great! " + it.say); toast(cov > .8 ? "写得真漂亮！🌟" : "写好啦！👍"); ctx.later(function () { r++; q(); }, 1200); }
        else { tries++; S0.fx("wrong"); M3.play("sad"); toast(cov < 0.55 ? "还有地方没描到哦，再描一描～" : "写到线外面啦，擦掉重来试试"); }
      };
    }
    q();
  }

  /* ---------- 5. 连词成句 ---------- */
  function actBuild(ctx, u, g, uk, fin) {
    var src = (u.sents || []).concat((u.dialog || []).map(function (d) { return [d[1], d[2]]; }));
    var seen = {}, list = [];
    src.forEach(function (s) { var n = s[0].split(" ").length; if (!seen[s[0]] && n >= 3 && n <= 11) { seen[s[0]] = 1; list.push(s); } });
    list = sample(list, Math.min(5, list.length));
    var r = 0, score = 0;
    function q() {
      if (r >= list.length) return fin(score / list.length);
      ctx.prog(r, list.length);
      var s = list[r], m = s[0].match(/^(.*?)([.!?]*)$/), words = m[1].split(" "), end = m[2] || "", ans = [], tries = 0;
      var chips = shuffle(words.map(function (w, k) { return { w: w, k: k }; }));
      ctx.body.innerHTML = '<div class="prompt"><h3>' + esc(s[1]) + '</h3><p>点击单词，按顺序组成英文句子</p></div><div class="answer" aria-live="polite"></div><div class="wchips">' +
        chips.map(function (c, i) { return '<button class="wc" data-i="' + i + '">' + esc(c.w) + "</button>"; }).join("") + '</div><div class="ctrls"><button class="btn ghost sm" data-clr>↩ 重来</button><button class="btn blue sm" data-s>🔊 听原句</button><button class="btn mint" data-ok>✅ 检查</button></div>';
      var box = $(".answer", ctx.body);
      function draw() { box.innerHTML = ans.map(function (i, k) { return '<button class="wc" data-a="' + k + '">' + esc(chips[i].w) + (k === ans.length - 1 && ans.length === words.length ? esc(end) : "") + "</button>"; }).join(""); $$("[data-a]", box).forEach(function (b) { b.onclick = function () { var k = +b.dataset.a, i = ans[k]; ans.splice(k, 1); $('.wchips [data-i="' + i + '"]', ctx.body).classList.remove("used"); draw(); }; }); }
      $$(".wchips .wc", ctx.body).forEach(function (b) { b.onclick = function () { if (b.classList.contains("used")) return; ans.push(+b.dataset.i); b.classList.add("used"); S0.fx("pop"); draw(); }; });
      $("[data-clr]", ctx.body).onclick = function () { ans = []; $$(".wchips .wc", ctx.body).forEach(function (b) { b.classList.remove("used"); }); draw(); };
      $("[data-s]", ctx.body).onclick = function () { tries += .5; S0.say(s[0]); };
      $("[data-ok]", ctx.body).onclick = function () {
        if (ans.length < words.length) { toast("还有单词没放进去哦"); return; }
        var got = ans.map(function (i) { return chips[i].w; }).join(" ");
        if (got === words.join(" ")) { box.classList.add("good"); right(); score += tries === 0 ? 1 : tries <= 1 ? .7 : .4; S0.say(s[0]); ctx.later(function () { r++; q(); }, 1700); }
        else { tries++; box.classList.remove("bad"); void box.offsetWidth; box.classList.add("bad"); S0.fx("wrong"); M3.play("sad"); if (tries >= 2) toast("提示：句子开头是 “" + words[0] + "”"); }
      };
    }
    q();
  }

  /* ---------- 6. 跟读打卡（语音评分） ---------- */
  var micBroken = !S0.canListen;
  function micNote() { return '<div class="note">' + (micBroken ? "🎧 当前浏览器/环境无法使用麦克风识别（建议用 Chrome 或 Edge 打开，并允许麦克风）。现在可以：先听示范 → 大声跟读 → 点“我读好了”。" : "点击红色麦克风，听到“叮”后大声读出来，Momo 会给你的发音打分。") + "</div>"; }
  function scoreStars(sc) { return sc >= 85 ? 3 : sc >= 65 ? 2 : sc >= 40 ? 1 : 0; }
  function colorHeard(heard, target) {
    var tw = target.toLowerCase().replace(/[^a-z' ]/g, "").split(/\s+/);
    return heard.split(/\s+/).map(function (w) { var c = w.toLowerCase().replace(/[^a-z']/g, ""); return '<span class="' + (tw.indexOf(c) >= 0 ? "ok" : "no") + '">' + esc(w) + "</span>"; }).join(" ");
  }
  /* 公用：录音并评分，回调 cb(score 0-100) */
  function speakTry(target, area, cb) {
    var mic = $(".mic", area), heard = $(".heard", area), ss = $(".score-stars", area);
    if (micBroken) { heard.textContent = "自评模式：大声跟读就好，Momo 相信你！"; ss.textContent = "⭐⭐"; cb(75); return; }
    mic.classList.add("rec"); heard.textContent = "🎙 正在听……请大声读"; S0.fx("tap");
    S0.listen(target).then(function (res) {
      mic.classList.remove("rec");
      heard.innerHTML = "你读的是：" + colorHeard(res.text, target);
      var st = scoreStars(res.score); ss.textContent = starsTxt(st) + "  " + res.score + " 分";
      cb(res.score);
    }).catch(function (err) {
      mic.classList.remove("rec");
      if (/not-allowed|service-not-allowed|unsupported|audio-capture|network/.test(err.message)) { micBroken = true; heard.textContent = "麦克风不可用，已切换为自评模式"; var n = $(".note", area); if (n) n.outerHTML = micNote(); }
      else heard.textContent = "没听清楚，再试一次吧～";
      cb(null);
    });
  }
  function actRepeat(ctx, u, g, uk, fin) {
    var list = u.items.slice(0, g <= 4 ? 5 : 3).map(function (x) { return [x.en, x.zh, x.emoji]; }).concat((u.sents || []).map(function (s) { return [s[0], s[1], ""]; }));
    var r = 0, total = 0;
    function q() {
      if (r >= list.length) return fin(total / list.length / 100);
      ctx.prog(r, list.length);
      var it = list[r], best = 0;
      ctx.body.innerHTML = '<div class="prompt"><h3>跟着 Momo 读一读</h3><p>第 ' + (r + 1) + " / " + list.length + " 句</p></div>" +
        '<div class="say-card">' + (it[2] ? '<div style="font-size:70px">' + it[2] + "</div>" : "") + '<div class="t">' + esc(it[0]) + '</div><div class="z">' + esc(it[1]) + "</div>" +
        '<div class="ctrls" style="margin-top:18px"><button class="btn blue sm" data-s>🔊 听示范</button><button class="btn ghost sm" data-slow>🐢 慢速</button></div>' +
        '<div style="margin-top:20px"><button class="mic" aria-label="开始录音">🎤</button></div><div class="heard"></div><div class="score-stars"></div>' + micNote() +
        '<div class="ctrls"><button class="btn mint" data-n>' + (micBroken ? "✅ 我读好了" : "下一句 ▶") + "</button></div></div>";
      var area = $(".say-card", ctx.body);
      $("[data-s]", area).onclick = function () { S0.say(it[0]); };
      $("[data-slow]", area).onclick = function () { S0.say(it[0], { slow: true }); };
      ctx.later(function () { S0.say(it[0]); }, 300);
      $(".mic", area).onclick = function () { speakTry(it[0], area, function (sc) { if (sc == null) { $("[data-n]", area).textContent = "✅ 我读好了"; return; } best = Math.max(best, sc); if (sc >= 65) { right(); } else { S0.fx("star"); } }); };
      $("[data-n]", area).onclick = function () { total += micBroken ? 80 : Math.max(best, 30); r++; q(); };
    }
    q();
  }

  /* ---------- 7. 情景对话 ---------- */
  function actTalk(ctx, u, g, uk, fin) {
    var lines = u.dialog, i = 0, scores = [];
    ctx.body.innerHTML = '<div class="prompt"><h3>情景对话 · 你来演 B 角色</h3><p>Momo 先说，轮到你时大声说出来</p></div><div class="chat"></div><div class="tarea" style="width:min(720px,100%)"></div>';
    var chat = $(".chat", ctx.body), ta = $(".tarea", ctx.body);
    function add(who, en, zh, extra) {
      var m = el('<div class="msg' + (who === "B" ? " me" : "") + '"><span class="av">' + (who === "B" ? "🧒" : "🐰") + '</span><div class="bb"><b></b><small></small>' + (extra || "") + "</div></div>");
      $("b", m).textContent = en; $("small", m).textContent = zh; m.onclick = function () { S0.say(en); };
      chat.appendChild(m); m.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    function step() {
      ctx.prog(i, lines.length);
      if (i >= lines.length) { ta.innerHTML = ""; var avg = scores.length ? scores.reduce(function (a, b) { return a + b; }, 0) / scores.length : 80; ctx.later(function () { fin(avg / 100); }, 700); return; }
      var L = lines[i];
      if (L[0] === "A") { add("A", L[1], L[2]); M3.play("wave"); S0.say(L[1], { onend: function () { ctx.later(function () { i++; step(); }, 400); } }); ta.innerHTML = ""; return; }
      var best = null;
      ta.innerHTML = '<div class="turn"><span class="muted">轮到你啦，请说：</span><div class="t">' + esc(L[1]) + '</div><div class="muted">' + esc(L[2]) + '</div><div class="ctrls" style="margin-top:14px"><button class="btn blue sm" data-s>🔊 听示范</button><button class="mic" aria-label="开始录音" style="width:84px;height:84px;font-size:38px">🎤</button><button class="btn ghost sm" data-k>' + (micBroken ? "✅ 我说完了" : "跳过 ▶") + '</button></div><div class="heard"></div><div class="score-stars"></div>' + (micBroken ? micNote() : "") + "</div>";
      var area = $(".turn", ta);
      $("[data-s]", area).onclick = function () { S0.say(L[1]); };
      $(".mic", area).onclick = function () { speakTry(L[1], area, function (sc) {
        if (sc == null) { $("[data-k]", area).textContent = "✅ 我说完了"; return; }
        best = Math.max(best || 0, sc);
        if (sc >= 55) { right(); scores.push(sc); add("B", L[1], L[2], '<div class="sayb">' + starsTxt(scoreStars(sc)) + " " + sc + "</div>"); ctx.later(function () { i++; step(); }, 900); }
        else S0.fx("star");
      }); };
      $("[data-k]", area).onclick = function () { scores.push(micBroken ? 80 : best || 30); add("B", L[1], L[2]); i++; step(); };
    }
    step();
  }

  /* ---------- 8. 阅读理解 ---------- */
  function lookup(w) { w = w.toLowerCase().replace(/[^a-z'-]/g, ""); return DICT[w] || DICT[w.replace(/(es|s)$/, "")] || DICT[w.replace(/ies$/, "y")] || DICT[w.replace(/ed$/, "")] || null; }
  function actRead(ctx, u, g, uk, fin) {
    var R = u.reading, toks = R.text.split(" "), pos = [], c = 0;
    toks.forEach(function (t) { pos.push(c); c += t.length + 1; });
    var answered = 0, ok = 0;
    ctx.body.innerHTML = '<div class="prompt"><h3>阅读小故事</h3><p>点任意单词听发音、看意思 · 点“朗读全文”跟着高亮读</p></div>' +
      '<article class="passage"><h3>' + esc(R.title) + "</h3>" + toks.map(function (t, k) { return '<span class="w" data-k="' + k + '">' + esc(t) + "</span>"; }).join(" ") + "</article>" +
      '<div class="ctrls"><button class="btn blue" data-play>▶ 朗读全文</button><button class="btn ghost" data-slow>🐢 慢速朗读</button></div>' +
      R.qs.map(function (q, qi) { return '<div class="qbox" data-q="' + qi + '"><h4>Q' + (qi + 1) + ". " + esc(q[0]) + "</h4>" + '<div class="opts">' + q[1].map(function (o, k) { return '<button class="opt txt" data-k="' + k + '">' + esc(String.fromCharCode(65 + k) + ". " + o) + "</button>"; }).join("") + "</div></div>"; }).join("");
    var spans = $$(".passage .w", ctx.body), tm = null;
    function hl(k) { spans.forEach(function (s, j) { s.classList.toggle("hl", j === k); }); }
    function play(slow) {
      clearInterval(tm); var gotB = false, k = 0;
      S0.say(R.text, { slow: slow, onword: function (ci) { gotB = true; clearInterval(tm); var j = 0; while (j + 1 < pos.length && pos[j + 1] <= ci) j++; hl(j); }, onend: function () { clearInterval(tm); hl(-1); } });
      var per = 60000 / (150 * (S0.opts.rate || .9) * (slow ? .7 : 1));
      ctx.later(function () { if (!gotB) { hl(0); tm = setInterval(function () { if (!ctx.alive) return clearInterval(tm); k++; if (k >= spans.length) { clearInterval(tm); hl(-1); } else hl(k); }, per); ctx.ints.push(tm); } }, 600);
    }
    $("[data-play]", ctx.body).onclick = function () { play(false); };
    $("[data-slow]", ctx.body).onclick = function () { play(true); };
    spans.forEach(function (s) { s.onclick = function () {
      var w = s.textContent.replace(/[^A-Za-z'-]/g, ""), d = lookup(w); S0.say(w);
      $$(".pop").forEach(function (p) { p.remove(); });
      var b = s.getBoundingClientRect(), p = el('<div class="pop"></div>'); p.textContent = d ? d.emoji + " " + w + " · " + d.zh : "🔊 " + w;
      p.style.left = b.left + b.width / 2 + "px"; p.style.top = b.top + "px"; document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1800);
    }; });
    $$(".qbox", ctx.body).forEach(function (qb) {
      var q = R.qs[+qb.dataset.q], done = false, miss = false;
      $$(".opt", qb).forEach(function (b) { b.onclick = function () {
        if (done) return;
        if (+b.dataset.k === q[2]) { done = true; b.classList.add("right"); right(); answered++; if (!miss) ok++; ctx.prog(answered, R.qs.length); if (answered === R.qs.length) ctx.later(function () { fin(ok / R.qs.length); }, 1200); }
        else { miss = true; b.classList.add("wrong"); S0.fx("wrong"); M3.play("sad"); }
      }; });
    });
    ctx.prog(0, R.qs.length);
  }

  /* ---------- 9. 语法闯关 ---------- */
  function actGrammar(ctx, u, g, uk, fin) {
    var Gm = u.grammar;
    ctx.body.innerHTML = '<div class="prompt"><h3>🧩 ' + esc(Gm.title) + '</h3><p>先看知识卡，再来闯关</p></div><div class="gcard"><b style="font-size:18px">Momo 知识卡</b><ol>' + Gm.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ol></div><div class="ctrls"><button class="btn big pink" data-go>开始闯关 ▶</button></div>';
    $("[data-go]", ctx.body).onclick = function () { quiz(); };
    function quiz() {
      var qs = shuffle(Gm.quiz), r = 0, ok = 0;
      function q() {
        if (r >= qs.length) return fin(ok / qs.length);
        ctx.prog(r, qs.length);
        var Q = qs[r], opts = shuffle(Q[1].map(function (o, k) { return { o: o, ok: k === Q[2] }; })), lock = false, miss = false;
        ctx.body.innerHTML = '<div class="prompt"><h3>选择正确答案</h3><p>第 ' + (r + 1) + " / " + qs.length + ' 题</p></div><div class="fill">' + esc(Q[0]).replace("___", "<u>&nbsp;?&nbsp;</u>") + '</div><div class="opts" style="grid-template-columns:repeat(' + Math.min(3, opts.length) + ',minmax(0,1fr))">' +
          opts.map(function (o, k) { return '<button class="opt txt" data-k="' + k + '"><span class="t">' + esc(o.o === "/" ? "不填 /" : o.o) + "</span></button>"; }).join("") + '</div><div class="ex-slot"></div>';
        $$(".opt", ctx.body).forEach(function (b) { b.onclick = function () {
          if (lock) return; var o = opts[+b.dataset.k];
          if (o.ok) {
            lock = true; b.classList.add("right"); right(); if (!miss) ok++;
            var full = Q[0].replace("___", o.o === "/" ? "" : o.o).replace(/\s+/g, " ");
            $(".fill u", ctx.body).textContent = o.o === "/" ? "∅" : o.o;
            $(".ex-slot", ctx.body).innerHTML = '<div class="explain">💡 ' + esc(Q[3]) + '</div><div class="ctrls"><button class="btn mint" data-n>下一题 ▶</button></div>';
            S0.say(full.replace(/—/g, " "));
            $("[data-n]", ctx.body).onclick = function () { r++; q(); };
          } else { miss = true; b.classList.add("wrong"); S0.fx("wrong"); M3.play("sad"); $(".ex-slot", ctx.body).innerHTML = '<div class="explain">再想想：' + esc(Q[3]) + "</div>"; }
        }; });
      }
      q();
    }
  }

  /* ---------- 10. 气球爆爆乐 ---------- */
  function actBalloon(ctx, u, g, uk, fin) {
    var targets = sample(u.items, Math.min(8, u.items.length)), ti = 0, hits = 0, miss = 0, time = 60, showPic = u.abc || g <= 4;
    var BC = ["#ff7eb6", "#ffd23f", "#6fd0ff", "#7ee8a6", "#b79bff", "#ffa36b"];
    ctx.body.innerHTML = '<div class="hud"><span class="chip">🎯 <b data-h>0</b> / ' + targets.length + '</span><button class="btn blue sm" data-s>🔊 再听一次</button><span class="chip">⏱ <b data-t>60</b>s</span></div><div class="sky-game"></div><p class="muted" style="text-align:center">听 Momo 说的单词，戳破对应的气球！</p>';
    var sky = $(".sky-game", ctx.body), tgt = function () { return targets[ti]; };
    function sayT() { S0.say(tgt().say || tgt().en); }
    $("[data-s]", ctx.body).onclick = sayT;
    ctx.later(sayT, 400);
    function spawn() {
      if (!tgt()) return;
      var onScreen = $$(".balloon", sky).some(function (b) { return b.dataset.en === tgt().en && !b.classList.contains("popped"); });
      var it = !onScreen || Math.random() < .3 ? tgt() : pick(u.items);
      var b = el('<button class="balloon" aria-label="balloon"></button>');
      b.dataset.en = it.en; b.style.setProperty("--bc", pick(BC));
      b.style.left = (4 + Math.random() * 78) + "%"; b.style.animationDuration = (g >= 5 ? 6 : 7.5) + Math.random() * 2 + "s";
      b.innerHTML = showPic ? (u.abc ? '<span style="font-size:34px">' + esc(it.show) + "</span>" : '<span class="e">' + it.emoji + "</span>") : esc(it.en);
      b.onclick = function () {
        if (b.classList.contains("popped")) return;
        if (it.en === tgt().en) {
          b.classList.add("popped"); S0.fx("pop"); right(it); hits++; ti++; $("[data-h]", ctx.body).textContent = hits; ctx.prog(hits, targets.length);
          ctx.later(function () { b.remove(); }, 300);
          if (ti >= targets.length) return end(); ctx.later(sayT, 500);
        } else { miss++; b.animate([{ transform: "rotate(0)" }, { transform: "rotate(15deg)" }, { transform: "rotate(-15deg)" }, { transform: "rotate(0)" }], { duration: 400, composite: "add" }); wrong(tgt(), g, uk); }
      };
      b.addEventListener("animationend", function () { b.remove(); });
      sky.appendChild(b);
    }
    var ended = false;
    function end() { if (ended) return; ended = true; ctx.ints.forEach(clearInterval); var ratio = Math.max(0, hits / targets.length - miss * 0.05); ctx.later(function () { fin(ratio); }, 600); }
    spawn(); ctx.every(spawn, g >= 5 ? 850 : 1050);
    ctx.every(function () { time--; $("[data-t]", ctx.body).textContent = time; if (time <= 0) end(); }, 1000);
  }

  /* ---------- 11. 翻牌记忆 ---------- */
  function actMatch(ctx, u, g, uk, fin) {
    var its = sample(u.items, Math.min(6, u.items.length)), moves = 0, done = 0, open = [], lock = false;
    var cards = shuffle(its.reduce(function (a, it) { a.push({ it: it, t: "p" }, { it: it, t: "w" }); return a; }, []));
    ctx.body.innerHTML = '<div class="prompt"><h3>翻开两张卡，找到' + (u.abc ? "大小写字母" : "图片和单词") + '配对</h3><p>步数：<b data-m>0</b> · 越少越厉害</p></div><div class="mgrid">' +
      cards.map(function (c, k) { var face = u.abc ? '<span style="font-size:48px;font-weight:700">' + esc(c.t === "p" ? c.it.en : c.it.low) + "</span>" : c.t === "p" ? '<span class="e">' + c.it.emoji + "</span>" : esc(c.it.en);
        return '<button class="mc" data-k="' + k + '" aria-label="卡片"><div class="in"><div class="f">?</div><div class="b">' + face + "</div></div></button>"; }).join("") + "</div>";
    $$(".mc", ctx.body).forEach(function (b) { b.onclick = function () {
      if (lock || b.classList.contains("open") || b.classList.contains("done")) return;
      b.classList.add("open"); S0.fx("flip"); open.push(b);
      var c = cards[+b.dataset.k]; if (c.t === "w") S0.say(c.it.say || c.it.en);
      if (open.length === 2) {
        moves++; $("[data-m]", ctx.body).textContent = moves; lock = true;
        var a1 = cards[+open[0].dataset.k], a2 = cards[+open[1].dataset.k];
        if (a1.it.en === a2.it.en) {
          ctx.later(function () { open.forEach(function (x) { x.classList.remove("open"); x.classList.add("done"); }); open = []; lock = false; done++; right(a1.it); S0.say(a1.it.say || a1.it.en); ctx.prog(done, its.length);
            if (done === its.length) { var n = its.length, st = moves <= n + 3 ? 3 : moves <= n * 2 + 1 ? 2 : 1; ctx.later(function () { fin(st === 3 ? 1 : st === 2 ? .75 : .45, st); }, 900); } }, 500);
        } else ctx.later(function () { open.forEach(function (x) { x.classList.remove("open"); }); open = []; lock = false; S0.fx("tap"); }, 900);
      }
    }; });
  }

  /* ---------- 12. 单元大挑战 / 错词复习 ---------- */
  function actQuiz(ctx, u, g, uk, fin, reviewItems) {
    var pool = reviewItems || u.items, N = Math.min(reviewItems ? pool.length : 10, 10), qs = [], hearts = 3, r = 0, ok = 0;
    for (var i = 0; i < N; i++) {
      var it = pool[i % pool.length], types = ["pic2word", "word2zh", "listen"];
      var sn = u && !reviewItems ? findSentence(u, it.en) : null;
      if (sn && new RegExp("\\b" + it.en + "\\b", "i").test(sn[0])) types.push("sent", "sent");
      qs.push({ it: it, t: pick(types), sn: sn });
    }
    qs = shuffle(qs);
    var allItems = reviewItems ? Object.keys(DICT).map(function (k) { return DICT[k]; }) : u.items;
    ctx.hearts(hearts);
    function q() {
      if (r >= qs.length || hearts <= 0) return fin(ok / qs.length);
      ctx.prog(r, qs.length);
      var Q = qs[r], it = Q.it, opts = distract(allItems.filter(function (x) { return x.en !== it.en; }).concat([it]), it, 4), lock = false, head = "";
      if (Q.t === "pic2word") head = '<div style="font-size:90px;line-height:1.1">' + it.emoji + "</div><h3>这是哪个单词？</h3>";
      else if (Q.t === "word2zh") head = '<h3 class="en" style="font-size:40px">' + esc(it.en) + "</h3><p>选出正确的中文意思</p>";
      else if (Q.t === "listen") head = '<button class="speaker" aria-label="播放">🔊</button><h3>听音选单词</h3>';
      else head = '<div class="fill">' + esc(Q.sn[0]).replace(new RegExp("\\b" + it.en + "\\b", "i"), "<u>&nbsp;?&nbsp;</u>") + '</div><p>' + esc(Q.sn[1]) + "</p>";
      ctx.body.innerHTML = '<div class="prompt">' + head + '<p class="muted">第 ' + (r + 1) + " / " + qs.length + " 题</p></div>" + optsHTML(opts, Q.t === "word2zh" ? "zh" : "word");
      var sp = $(".speaker", ctx.body); if (sp) { sp.onclick = function () { S0.say(it.en); }; ctx.later(function () { S0.say(it.en); }, 300); }
      $$(".opt", ctx.body).forEach(function (b) { b.onclick = function () {
        if (lock) return; var o = opts[+b.dataset.k];
        lock = true;
        if (o.en === it.en) { b.classList.add("right"); right(it); ok++; if (reviewItems) delete S.wrong[it.en]; S0.say(it.en); }
        else { b.classList.add("wrong"); wrong(it, g, uk); hearts--; ctx.hearts(hearts); var c = $$(".opt", ctx.body).find(function (x) { return opts[+x.dataset.k].en === it.en; }); if (c) c.classList.add("right"); }
        ctx.later(function () { r++; q(); }, 1100);
      }; });
    }
    q();
  }
  function startReview() {
    var keys = Object.keys(S.wrong);
    if (!keys.length) { toast("错题本是空的，太棒了！🎉"); return; }
    var items = sample(keys, Math.min(10, keys.length)).map(function (k) { var w = S.wrong[k]; return { en: k, zh: w.zh, emoji: w.emoji }; });
    var ctx = openStage("📕 错词复习 · 消灭错题", S.grade); ctx.t0 = Date.now();
    actQuiz(ctx, null, S.grade, "review", function (ratio, fx) { finish(ctx, S.grade, "review", "quiz", ratio, fx); }, items);
  }

  /* ================= Momo 老师（智能体对话） ================= */
  var chatLog = [], pendingQ = null;
  function vTutor() {
    view.innerHTML = '<div class="sec-t" style="margin-top:0"><h2>💬 Momo 老师 · 你的英语智能伙伴</h2><span class="muted">查单词 · 翻译 · 纠语法 · 出题 · 讲笑话 · 讲故事</span></div>' +
      '<div class="tutor"><div><div class="stage3d"><div class="momo-slot"></div><div class="stage-name">点我会跳舞哦</div></div>' +
      '<div class="modes"><button data-q="考考我"><span>🎯</span>考考我</button><button data-q="讲个笑话"><span>😂</span>英语笑话</button><button data-q="讲个故事"><span>📚</span>听故事</button><button data-q="今天学什么"><span>🗺️</span>学习建议</button></div></div>' +
      '<div class="tchat"><div class="tlog" aria-live="polite"></div><div class="quick">' + ["你好", "苹果用英语怎么说", "elephant 是什么意思", "he go to school", "语法小贴士", "How are you?", "What's your name?"].map(function (q) { return '<button data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join("") + "</div>" +
      '<form class="tin"><input id="tq" autocomplete="off" placeholder="用中文或英文问 Momo，例如：猫用英语怎么说" aria-label="输入消息"><button type="button" class="ibtn" id="tmic" aria-label="语音输入">🎤</button><button class="btn sm" type="submit">发送</button></form></div></div>';
    mountMomo(); M3.play("wave");
    var log = $(".tlog", view);
    if (!chatLog.length) botSay("Hi " + S.nick + "! I'm Momo. 👋", "我是你的英语智能伙伴 Momo！你可以用中文或英文问我任何单词、让我翻译、帮你检查句子，或者说“考考我”来做小测验～");
    else chatLog.forEach(function (m) { log.appendChild(renderMsg(m)); });
    log.scrollTop = log.scrollHeight;
    $$("[data-q]", view).forEach(function (b) { b.onclick = function () { send(b.dataset.q); }; });
    $(".tin", view).onsubmit = function (e) { e.preventDefault(); var v = $("#tq").value.trim(); if (v) { send(v); $("#tq").value = ""; } };
    $("#tmic").onclick = function () {
      if (micBroken) { toast("当前环境无法使用麦克风，请直接输入文字～"); return; }
      var b = $("#tmic"); b.textContent = "⏺"; S0.fx("tap");
      S0.listen("").then(function (r) { b.textContent = "🎤"; if (r.text) send(r.text); }).catch(function (e) { b.textContent = "🎤"; if (/not-allowed|service-not-allowed|unsupported|audio-capture|network/.test(e.message)) micBroken = true; toast("没听清楚，再试一次或直接输入吧"); });
    };
  }
  function renderMsg(m) {
    var n = el('<div class="msg' + (m.me ? " me" : "") + '"><span class="av">' + (m.me ? "🧒" : "🐰") + '</span><div class="bb"></div></div>'), bb = $(".bb", n);
    if (m.en) { var b = document.createElement("b"); b.textContent = m.en; bb.appendChild(b); }
    if (m.zh) { var s = document.createElement("small"); s.textContent = m.zh; bb.appendChild(s); }
    (m.say || []).forEach(function (t) { var x = el('<button class="sayb">🔊 </button>'); x.appendChild(document.createTextNode(t)); x.onclick = function () { S0.say(t); }; bb.appendChild(x); });
    return n;
  }
  function pushMsg(m) { chatLog.push(m); if (chatLog.length > 80) chatLog.shift(); var log = $("#view .tlog"); if (log) { log.appendChild(renderMsg(m)); log.scrollTop = log.scrollHeight; } }
  function botSay(en, zh, say, anim) { pushMsg({ en: en, zh: zh, say: say }); if (say && say[0]) S0.say(say[0]); else if (en && /[a-z]/i.test(en)) S0.say(en.replace(/[^\x00-\x7F]/g, "")); M3.play(anim || "talk"); }
  function send(text) { pushMsg({ me: 1, en: text }); setTimeout(function () { reply(text); }, 450); }

  function grammarCheck(s) {
    var fixes = [], out = " " + s.trim() + " ";
    var rules = [
      [/(\s)i(\s|'m|')/g, "$1I$2", "“I（我）”永远要大写"],
      [/\b(I) (is|are)\b/gi, "$1 am", "I 搭配 am"],
      [/\b(you|we|they) is\b/gi, "$1 are", "you / we / they 搭配 are"],
      [/\b(he|she|it) are\b/gi, "$1 is", "he / she / it 搭配 is"],
      [/\b(he|she|it) have\b/gi, "$1 has", "第三人称单数用 has"],
      [/\b(he|she|it) (go|do|watch|wash)\b/gi, "$1 $2es", "第三人称单数，动词加 -es"],
      [/\b(he|she|it) (like|play|want|eat|read|swim|run|get|live|love|make|speak|walk|work)\b/gi, "$1 $2s", "第三人称单数，动词加 -s"],
      [/\b(a) ([aeio]\w+)/gi, function (m, a, w) { return (a === "A" ? "An " : "an ") + w; }, "元音音素开头的单词前用 an"],
      [/\b(can|will|must|should) (\w+[^s\W])s\b/gi, "$1 $2", "情态动词后用动词原形"]
    ];
    rules.forEach(function (r) { var n = out.replace(r[0], r[1]); if (n !== out) { fixes.push(r[2]); out = n; } });
    out = out.trim(); out = out.charAt(0).toUpperCase() + out.slice(1);
    if (!/[.!?]$/.test(out)) out += /^(what|where|how|who|why|when|can|do|does|is|are)\b/i.test(out) ? "?" : ".";
    return { fixes: fixes, out: out };
  }
  function quizQ() {
    var gr = G(), u = pick(gr.units), it = pick(u.items), t = pick(["zh", "en"]);
    pendingQ = { it: it, t: t };
    if (t === "zh") botSay("Quiz time! 🎯", "“" + it.zh + "”用英语怎么说？（直接输入英文）", null, "dance");
    else botSay("Quiz time! 🎯  " + it.en, "这个单词是什么意思？（输入中文）", [it.en], "dance");
  }
  function reply(text) {
    var t = text.trim(), low = t.toLowerCase(), m;
    if (pendingQ && !/考考|quiz|笑话|故事|joke|story/.test(low)) {
      var P = pendingQ; pendingQ = null;
      var good = P.t === "zh" ? S0.similarity(low, P.it.en) >= 80 : P.it.zh.split(/[\/（）()]/).some(function (z) { return z && (t.indexOf(z) >= 0 || z.indexOf(t) >= 0); });
      if (good) { addCoins(3); S.learned[P.it.en] = 1; save(); renderTop(); S0.fx("coin"); botSay("Correct! You're amazing! ✨", "答对啦！奖励 3 金币 🪙 再来一题吗？说“考考我”就行～", [P.it.en], "happy"); }
      else { S0.fx("wrong"); botSay("Almost! " + P.it.emoji, "正确答案是：" + P.it.en + " = " + P.it.zh + "。没关系，Momo 已经帮你记进错题本啦！", [P.it.en], "sad"); S.wrong[P.it.en] = { zh: P.it.zh, emoji: P.it.emoji, g: S.grade, u: 0, n: 1 }; save(); }
      return;
    }
    if (/考考|quiz|test me|出题|测验/.test(low)) return quizQ();
    if (/笑话|joke/.test(low)) { var j = pick(FUN.jokes); return botSay(j[0] + "\n— " + j[1] + " 😆", j[2], [j[0] + " " + j[1]], "dance"); }
    if (/故事|story/.test(low)) { var st = pick(FUN.stories); return botSay("📖 " + st.t + "\n" + st.s, st.zh, [st.s], "wave"); }
    if (/语法|grammar/.test(low)) {
      var gu = G().units.filter(function (x) { return x.grammar; }), src = gu.length ? pick(gu).grammar : null;
      if (!src) return botSay("Grammar tip! 📐", "小提示：英语句子开头字母要大写，句末别忘了标点。I（我）永远大写！问句用问号 ?", null);
      return botSay("Grammar tip: " + src.title, src.points.join("\n"), null, "wave");
    }
    if (/今天学什么|学什么|推荐|建议|plan/.test(low)) { var w = weakest(); return botSay("Here's my plan for you! 🗺️", w.t + "：" + w.d + (Object.keys(S.wrong).length ? "\n另外你还有 " + Object.keys(S.wrong).length + " 个错词，记得去首页复习哦！" : ""), null, "wave"); }
    if (/^(hi|hello|hey|你好|嗨|哈喽|hiya)\b|^你好/.test(low)) return botSay("Hello, " + S.nick + "! Nice to see you! 😊", "你好呀！今天想学点什么？可以问我单词，或者说“考考我”。", null, "wave");
    if (/how are you/.test(low)) return botSay("I'm great, thank you! And you?", "我很好，谢谢！你呢？（可以回答：I'm fine / I'm happy!）", null, "happy");
    if (/(i'm|i am) (fine|good|great|ok|happy|well)/.test(low)) return botSay("That's wonderful! Let's learn something fun!", "太好啦！我们一起学点好玩的吧！", null, "happy");
    if (/your name|你叫什么|你是谁/.test(low)) return botSay("My name is Momo. I'm a star bunny from the English Planet! 🌟", "我叫 Momo，是来自英语星球的星星兔！", null, "wave");
    if (/how old|几岁/.test(low)) return botSay("I'm 100 star-years old! Haha, just kidding. I'm 8!", "我 100 星球岁啦！哈哈开玩笑的，我 8 岁～", null, "dance");
    if (/谢谢|thank/.test(low)) return botSay("You're welcome! 💖", "不客气！", null, "happy");
    if (/再见|bye|goodbye|see you/.test(low)) return botSay("Goodbye! See you tomorrow! 👋", "再见！明天见！", null, "wave");
    if (/爱你|love you|喜欢你/.test(low)) return botSay("I love you too! You're my best friend! 💕", "我也爱你！你是我最好的朋友！", null, "dance");
    // 中英混合：先找英文单词（如 “elephant 是什么意思”）
    var latin = t.match(/[A-Za-z][A-Za-z' -]*[A-Za-z]|[A-Za-z]/g);
    if (latin && /[一-龥]/.test(t)) {
      var lw = latin.map(function (x) { return x.trim(); }).sort(function (a, b) { return b.length - a.length; })[0], d1 = DICT[lw.toLowerCase()] || lookup(lw);
      if (d1) { var g1 = C[d1.g - 1], sn1 = findSentence(g1.units[d1.u], d1.en); return botSay(d1.emoji + " " + d1.en + " = " + d1.zh, "来自 " + g1.name + "《" + g1.units[d1.u].zh + "》" + (sn1 ? "\n例句：" + sn1[0] + "（" + sn1[1] + "）" : ""), [d1.en].concat(sn1 ? [sn1[0]] : []), "happy"); }
    }
    // 中文 → 英文
    if (/[一-龥]/.test(t)) {
      var hit = ZH.find(function (z) { return t.indexOf(z.z) >= 0 && (z.z.length > 1 || t.length <= 6 || /怎么说|英语|英文/.test(t)); });
      if (hit) { var d = hit.it; var sn = findSentence(C[d.g - 1].units[d.u], d.en); return botSay(d.emoji + " " + d.en, "“" + d.zh + "”的英文是 " + d.en + "（" + C[d.g - 1].name + "词汇）" + (sn ? "\n例句：" + sn[0] + "（" + sn[1] + "）" : ""), [d.en].concat(sn ? [sn[0]] : []), "happy"); }
      return botSay("Hmm… 🤔", "这个词 Momo 的词库里暂时还没有。试试问课本里的单词吧，比如“熊猫用英语怎么说”。也可以对我说“考考我”！", null, "sad");
    }
    // 英文单词 → 中文
    m = low.replace(/是什么意思|什么意思|mean(ing)?|what does|\?|！|!|\./g, " ").trim();
    var d2 = DICT[m] || lookup(m);
    if (d2 && m.split(" ").length <= 3) { var g2 = C[d2.g - 1], sn2 = findSentence(g2.units[d2.u], d2.en); return botSay(d2.emoji + " " + d2.en + " = " + d2.zh, "来自 " + g2.name + "《" + g2.units[d2.u].zh + "》" + (sn2 ? "\n例句：" + sn2[0] + "（" + sn2[1] + "）" : ""), [d2.en].concat(sn2 ? [sn2[0]] : []), "happy"); }
    // 英文句子 → 语法检查
    if (/[a-z]/i.test(t) && t.split(/\s+/).length >= 2) {
      var gc = grammarCheck(t);
      if (gc.fixes.length) return botSay("Let me help you! ✏️\n" + gc.out, "小提示：" + gc.fixes.join("；") + "。跟我读一遍吧！", [gc.out], "wave");
      return botSay("Great sentence! 👍 " + gc.out, pick(["说得很棒！再试试用今天学的单词造个句子吧～", "Perfect！你的句子没有发现语法问题。", "Excellent！继续用英语和我聊天吧！"]), [gc.out], "happy");
    }
    botSay("Let's try something! 🌈", "你可以这样问我：\n· 苹果用英语怎么说\n· tiger 是什么意思\n· 帮我检查：she like apples\n· 考考我 / 讲个笑话 / 讲个故事", null);
  }

  /* ================= 装扮小屋 ================= */
  function vShop() {
    view.innerHTML = '<div class="sec-t" style="margin-top:0"><h2>🛍️ Momo 装扮小屋</h2><span class="chip">🪙 ' + S.coins + " 金币</span></div>" +
      '<div class="shop"><div class="stage3d" style="min-height:420px"><div class="momo-slot"></div><div class="stage-name">学习赚金币，打扮你的 Momo</div></div><div>' +
      '<h3 style="font-size:22px;margin:4px 0 12px">皮肤颜色</h3><div class="items">' + SKINS.map(function (s) { var own = S.owned.indexOf(s.id) >= 0; return '<button class="item' + (S.skin === s.id ? " on" : "") + '" data-skin="' + s.id + '"><span class="sw" style="background:' + s.c + '"></span><b>' + s.n + '</b><span class="muted">' + (S.skin === s.id ? "使用中" : own ? "已拥有" : "🪙 " + s.p) + "</span></button>"; }).join("") + "</div>" +
      '<h3 style="font-size:22px;margin:22px 0 12px">配饰</h3><div class="items">' + ACCS.map(function (s) { var own = S.owned.indexOf(s.id) >= 0; return '<button class="item' + (S.acc === s.id ? " on" : "") + '" data-acc="' + s.id + '"><span class="e">' + s.e + "</span><b>" + s.n + '</b><span class="muted">' + (S.acc === s.id ? "佩戴中" : own ? "已拥有" : "🪙 " + s.p) + "</span></button>"; }).join("") + "</div></div></div>";
    mountMomo(); applyLook();
    function buy(list, id, kind) {
      var it = list.find(function (x) { return x.id === id; });
      if (S.owned.indexOf(id) < 0) {
        if (S.coins < it.p) { S0.fx("wrong"); M3.play("sad"); toast("金币不够哦，还差 " + (it.p - S.coins) + " 🪙，去完成学习活动吧！"); return; }
        S.coins -= it.p; S.owned.push(id); S0.fx("coin"); confetti(80); toast("🎉 获得「" + it.n + "」！");
      }
      S[kind] = id; save(); applyLook(); M3.play("dance"); vShop(); renderTop();
    }
    $$("[data-skin]", view).forEach(function (b) { b.onclick = function () { buy(SKINS, b.dataset.skin, "skin"); }; b.onmouseenter = function () { M3.setSkin(SKINS.find(function (x) { return x.id === b.dataset.skin; }).c); }; b.onmouseleave = applyLook; });
    $$("[data-acc]", view).forEach(function (b) { b.onclick = function () { buy(ACCS, b.dataset.acc, "acc"); }; b.onmouseenter = function () { M3.setAccessory(b.dataset.acc); }; b.onmouseleave = applyLook; });
  }

  /* ================= 成就 ================= */
  function vBadges() {
    var n = Object.keys(S.badges).length;
    view.innerHTML = '<div class="sec-t" style="margin-top:0"><h2>🏅 我的成就徽章</h2><span class="chip">已解锁 ' + n + " / " + BADGES.length + "</span></div>" +
      '<div class="badges">' + BADGES.map(function (b) { var on = S.badges[b.id]; return '<div class="bdg' + (on ? "" : " lock") + '"><div class="m" style="--a:' + b.a + ";--b:" + b.b + '">' + (on ? b.e : "🔒") + "</div><b>" + b.n + "</b><small>" + b.d + (on ? "<br>🗓 " + on : "") + "</small></div>"; }).join("") + "</div>";
  }

  /* ================= 家长中心 ================= */
  function vParent() {
    var learned = Object.keys(S.learned).length, mins = 0, acts = 0;
    Object.keys(S.days).forEach(function (k) { mins += S.days[k].min || 0; acts += S.days[k].n || 0; });
    var week = []; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var k = dayStr(d); week.push({ l: i === 0 ? "今天" : "周" + "日一二三四五六"[d.getDay()], v: (S.days[k] || {}).min || 0 }); }
    var wmax = Math.max(10, Math.max.apply(null, week.map(function (w) { return w.v; })));
    var skills = ["认", "听", "说", "读", "写", "语法"], sv = skills.map(function (k) { var v = skillAvg(k); return v == null ? 0 : v; });
    var wr = Object.keys(S.wrong);
    var w = weakest();
    view.innerHTML = '<div class="sec-t" style="margin-top:0"><h2>👨‍👩‍👧 家长中心 · 学习报告</h2><span class="muted">数据保存在本设备浏览器中</span></div>' +
      '<div class="kpis">' + [["⏱ " + mins, "累计学习（分钟）"], ["📚 " + learned, "已学单词"], ["⭐ " + S.stars, "获得星星"], ["🔥 " + S.streak, "连续学习天数"], ["✅ " + acts, "完成活动次数"], ["🏅 " + Object.keys(S.badges).length, "获得徽章"]].map(function (x) { return '<div class="kpi"><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>" +
      '<div class="advice" style="margin-top:18px">🧠 Momo 学习建议：' + esc(w.t) + " —— " + esc(w.d) + (wr.length ? " 当前错题本有 " + wr.length + " 个单词，建议每天复习一次。" : "") + "</div>" +
      '<div class="pgrid"><div class="card"><h3 style="font-size:22px">能力雷达</h3><p class="muted" style="margin:4px 0 0;font-size:14px">各项练习的平均正确率（0–100）</p><svg class="radar" viewBox="0 0 320 300" role="img" aria-label="能力雷达图"></svg></div>' +
      '<div class="card"><h3 style="font-size:22px">近 7 天学习时长（分钟）</h3><div class="week">' + week.map(function (x) { return '<div><span class="v">' + x.v + '</span><i style="height:' + Math.round(x.v / wmax * 100) + '%"></i>' + x.l + "</div>"; }).join("") + "</div>" +
      '<h3 style="font-size:22px;margin-top:22px">各年级进度</h3><div class="glist" style="margin-top:10px">' + C.map(function (gr) { var r = gradeStars(gr.id), p = Math.round(r[0] / r[1] * 100); return '<div class="grow" style="--a:' + gr.c1 + ";--b:" + gr.c2 + '"><span>' + esc(gr.name) + '</span><div class="bar"><i style="width:' + p + '%"></i></div><span>' + p + "%</span></div>"; }).join("") + "</div></div></div>" +
      '<div class="sec-t"><h2>📕 错题本</h2>' + (wr.length ? '<button class="btn sm pink" data-rv>开始复习</button>' : "") + "</div>" +
      (wr.length ? '<div class="wrong">' + wr.map(function (k) { var x = S.wrong[k]; return '<button class="wchip" data-w="' + esc(k) + '"><span class="x">×' + x.n + '</span><span class="e">' + x.emoji + "</span><b>" + esc(k) + "</b><small>" + esc(x.zh) + "</small></button>"; }).join("") + "</div>" : '<div class="card muted">还没有错词，继续保持！答错的单词会自动收录到这里。</div>') +
      '<div class="pgrid"><div class="card"><h3 style="font-size:22px;margin-bottom:12px">学习设置</h3><div class="set">' +
        '<label>孩子昵称 <input type="text" id="nick" maxlength="12" value="' + esc(S.nick) + '"></label>' +
        '<label>当前年级 <select id="sg">' + C.map(function (gr) { return '<option value="' + gr.id + '"' + (gr.id === S.grade ? " selected" : "") + ">" + gr.name + "</option>"; }).join("") + "</select></label>" +
        '<label>发音口音 <select id="sl"><option value="en-US"' + (S.set.lang === "en-US" ? " selected" : "") + '>美式 🇺🇸</option><option value="en-GB"' + (S.set.lang === "en-GB" ? " selected" : "") + ">英式 🇬🇧</option></select></label>" +
        '<label>朗读语速 <span><input type="range" id="sr" min="0.6" max="1.2" step="0.05" value="' + S.set.rate + '"> <b id="srv">' + S.set.rate + "</b></span></label>" +
        '<label>每日活动目标 <select id="sgoal">' + [2, 3, 5, 8].map(function (n) { return '<option' + (n === S.set.goal ? " selected" : "") + ">" + n + "</option>"; }).join("") + "</select></label>" +
        '<label>游戏音效 <button type="button" class="switch' + (S.set.sfx ? " on" : "") + '" id="ssfx" role="switch" aria-checked="' + S.set.sfx + '" aria-label="音效"></button></label>' +
      '</div></div><div class="card"><h3 style="font-size:22px">课程体系</h3><p class="muted" style="font-size:14px">小学 1–6 年级 + 初中 7–9 年级，共 ' + C.reduce(function (a, g) { return a + g.units.length; }, 0) + " 个单元、" + Object.keys(DICT).length + " 个核心词汇，覆盖认、听、说、读、写、语法六大能力。</p>" +
        '<div class="glist" style="font-size:14px">' + C.map(function (gr) { return "<div><b>" + gr.deco + " " + esc(gr.name) + "</b> <span class=\"muted\">" + gr.units.map(function (u) { return esc(u.zh); }).join(" · ") + "</span></div>"; }).join("") + "</div>" +
        '<div class="row" style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost sm" id="exp">📋 复制学习报告</button><button class="btn ghost sm" id="rst" style="color:var(--red)">重置所有进度</button></div></div></div>';
    drawRadar($(".radar", view), skills, sv);
    $$("[data-w]", view).forEach(function (b) { b.onclick = function () { S0.say(b.dataset.w); }; });
    var rv = $("[data-rv]", view); if (rv) rv.onclick = startReview;
    $("#nick").onchange = function () { S.nick = this.value.trim() || "小探险家"; save(); toast("昵称已保存"); };
    $("#sg").onchange = function () { S.grade = +this.value; save(); renderTop(); toast("已切换到" + G().name); };
    $("#sl").onchange = function () { S.set.lang = S0.opts.lang = this.value; save(); S0.say("Hello! This is my voice."); };
    $("#sr").oninput = function () { $("#srv").textContent = this.value; }; $("#sr").onchange = function () { S.set.rate = S0.opts.rate = +this.value; save(); S0.say("How fast do I speak?"); };
    $("#sgoal").onchange = function () { S.set.goal = +this.value; save(); };
    $("#ssfx").onclick = function () { S.set.sfx = S0.opts.sfx = !S.set.sfx; this.classList.toggle("on", S.set.sfx); this.setAttribute("aria-checked", S.set.sfx); save(); S0.fx("coin"); };
    $("#exp").onclick = function () {
      var txt = "【MoMo英语星球 学习报告】" + dayStr() + "\n昵称：" + S.nick + "  年级：" + G().name + "\n累计学习 " + mins + " 分钟，已学单词 " + learned + " 个，星星 " + S.stars + " 颗，连续 " + S.streak + " 天\n能力：" + skills.map(function (k, i) { return k + " " + sv[i]; }).join("，") + "\n错词：" + (wr.join(", ") || "无");
      try { navigator.clipboard.writeText(txt).then(function () { toast("报告已复制，可以粘贴发给老师或家人"); }, function () { modal("<h2>学习报告</h2><textarea style='width:100%;height:200px;font:14px var(--body)'>" + esc(txt) + "</textarea>"); }); } catch (e) { modal("<h2>学习报告</h2><textarea style='width:100%;height:200px'>" + esc(txt) + "</textarea>"); }
    };
    $("#rst").onclick = function () { confirmBox("所有星星、金币、徽章和学习记录都会被清空。", function () { try { localStorage.removeItem(KEY); } catch (e) {} load(); applyLook(); chatLog = []; toast("已重置"); route(); }); };
  }
  function drawRadar(svg, labels, vals) {
    var cx0 = 160, cy0 = 155, R = 105, n = labels.length, sv = "";
    function pt(i, r) { var a = -Math.PI / 2 + i / n * Math.PI * 2; return [cx0 + Math.cos(a) * r, cy0 + Math.sin(a) * r]; }
    [0.25, .5, .75, 1].forEach(function (k) { sv += '<polygon points="' + labels.map(function (_, i) { return pt(i, R * k).join(","); }).join(" ") + '" fill="none" stroke="var(--line)" stroke-width="1.5"/>'; });
    labels.forEach(function (l, i) { var p = pt(i, R), q = pt(i, R + 22); sv += '<line x1="' + cx0 + '" y1="' + cy0 + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="var(--line)"/><text x="' + q[0] + '" y="' + (q[1] + 5) + '" text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">' + l + " " + vals[i] + "</text>"; });
    sv += '<polygon points="' + vals.map(function (v, i) { return pt(i, R * Math.max(4, v) / 100).join(","); }).join(" ") + '" fill="rgba(255,95,158,.28)" stroke="#ff5f9e" stroke-width="3" stroke-linejoin="round"/>';
    vals.forEach(function (v, i) { var p = pt(i, R * Math.max(4, v) / 100); sv += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#ffcf3a" stroke="#ff5f9e" stroke-width="2"/>'; });
    svg.innerHTML = sv;
  }

  /* ================= 启动 ================= */
  // 首次交互时解锁音频
  document.addEventListener("pointerdown", function once() { S0.fx("tap"); document.removeEventListener("pointerdown", once); }, { once: true });
  if (!S.visited[S.grade]) { S.visited[S.grade] = 1; save(); }
  route();
  // 背景装饰
  var sky = $(".sky");
  for (var i = 0; i < 5; i++) { var c = el('<div class="cloud"></div>'); c.style.top = (6 + i * 17) + "%"; c.style.animationDuration = (50 + i * 14) + "s"; c.style.animationDelay = (-i * 13) + "s"; c.style.transform = "scale(" + (0.6 + (i % 3) * 0.25) + ")"; sky.appendChild(c); }
  for (i = 0; i < 40; i++) { var s = el('<i class="twinkle"></i>'); s.style.left = Math.random() * 100 + "%"; s.style.top = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * 3 + "s"; sky.appendChild(s); }
})();
