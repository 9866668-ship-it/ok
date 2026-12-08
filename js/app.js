/* =========================================================
 * MoMo English Planet · 页面层
 * 首次引导 → 首页（继续学习 / 每日目标 / 复习）→ 学习地图（9 年级 × 8 单元 × 8 关）
 * → 外教伙伴（情景自由聊）→ 复习（SRS + 错词）→ 我的（成就 / 装扮 / 家长中心 / 设置）
 * ========================================================= */
(function () {
  "use strict";
  var K = window.K, Sound = window.Sound, M3 = window.Momo3D, Lesson = window.Lesson, EP = window.EP;
  var $ = K.$, $$ = K.$$, esc = K.esc, E = K.E, T = K.T, S = K.S;
  var App = window.App = {};
  function Z(zh, en) { return K.zhOn() ? zh : en; }
  var view = $("#view");

  /* ================= 徽章 ================= */
  var BADGES = [
    { id: "first", n: { zh: "第一步", en: "First step" }, d: { zh: "完成第一节课", en: "Finish your first lesson" }, e: "🚀", ok: function () { return total() >= 1; } },
    { id: "w50", n: { zh: "词汇萌芽", en: "Word sprout" }, d: { zh: "学会 50 个单词", en: "Learn 50 words" }, e: "🌱", ok: function () { return K.learnedCount() >= 50; } },
    { id: "w200", n: { zh: "词汇大树", en: "Word tree" }, d: { zh: "学会 200 个单词", en: "Learn 200 words" }, e: "🌳", ok: function () { return K.learnedCount() >= 200; } },
    { id: "unit1", n: { zh: "单元通关", en: "Unit cleared" }, d: { zh: "通过第一个单元测验", en: "Pass a unit test" }, e: "🏆", ok: function () { return (S.cnt.n7 || 0) >= 1; } },
    { id: "talk5", n: { zh: "小小外交官", en: "Little diplomat" }, d: { zh: "完成 5 次口语对话", en: "Finish 5 speaking lessons" }, e: "🗣️", ok: function () { return (S.cnt.n4 || 0) + (S.cnt.chat || 0) >= 5; } },
    { id: "friends", n: { zh: "环球朋友", en: "World friends" }, d: { zh: "和 4 位外国小伙伴聊过天", en: "Chat with 4 friends" }, e: "🌍", ok: function () { return Object.keys(S.talks).length >= 4; } },
    { id: "reader", n: { zh: "阅读小书虫", en: "Bookworm" }, d: { zh: "完成 5 篇阅读", en: "Finish 5 readings" }, e: "📚", ok: function () { return (S.cnt.n5 || 0) >= 5; } },
    { id: "writer", n: { zh: "小作家", en: "Young writer" }, d: { zh: "完成 5 次写作", en: "Finish 5 writing tasks" }, e: "✍️", ok: function () { return (S.cnt.n6 || 0) >= 5; } },
    { id: "grammar", n: { zh: "语法小博士", en: "Grammar pro" }, d: { zh: "完成 5 节语法课", en: "Finish 5 grammar lessons" }, e: "🧩", ok: function () { return (S.cnt.n3 || 0) >= 5; } },
    { id: "review", n: { zh: "温故知新", en: "Memory master" }, d: { zh: "完成 5 次复习", en: "Finish 5 reviews" }, e: "🧠", ok: function () { return (S.cnt.review || 0) >= 5; } },
    { id: "s3", n: { zh: "坚持 3 天", en: "3-day streak" }, d: { zh: "连续学习 3 天", en: "Learn 3 days in a row" }, e: "🔥", ok: function () { return S.bestStreak >= 3; } },
    { id: "s7", n: { zh: "七日之星", en: "7-day star" }, d: { zh: "连续学习 7 天", en: "Learn 7 days in a row" }, e: "📅", ok: function () { return S.bestStreak >= 7; } },
    { id: "s30", n: { zh: "月度冠军", en: "Monthly champ" }, d: { zh: "连续学习 30 天", en: "30-day streak" }, e: "👑", ok: function () { return S.bestStreak >= 30; } },
    { id: "rich", n: { zh: "金币小富翁", en: "Coin collector" }, d: { zh: "累计获得 500 金币", en: "Earn 500 coins" }, e: "💰", ok: function () { return S.coinsTotal >= 500; } },
    { id: "grade", n: { zh: "星球征服者", en: "Planet conqueror" }, d: { zh: "通过一个年级全部 8 个单元", en: "Pass all 8 units of a grade" }, e: "🪐", ok: function () { return EP.grades.some(function (g) { return g.units.every(function (_, u) { return K.unitPassed(g.id, u); }); }); } }
  ];
  function total() { var t = 0; for (var i = 0; i < 8; i++) t += S.cnt["n" + i] || 0; return t; }
  App.checkBadges = function () { var got = []; BADGES.forEach(function (b) { if (!S.badges[b.id] && b.ok()) { S.badges[b.id] = K.day(); got.push(b); } }); K.save(); return got; };

  /* ================= 装扮 ================= */
  var SKINS = [
    { id: "sky", n: { zh: "天空蓝", en: "Sky" }, c: "#6fcfff", p: 0 }, { id: "pink", n: { zh: "草莓粉", en: "Strawberry" }, c: "#ff9cc9", p: 60 }, { id: "mint", n: { zh: "薄荷绿", en: "Mint" }, c: "#7ee8c0", p: 60 },
    { id: "lemon", n: { zh: "柠檬黄", en: "Lemon" }, c: "#ffe066", p: 80 }, { id: "grape", n: { zh: "葡萄紫", en: "Grape" }, c: "#b79bff", p: 100 }, { id: "peach", n: { zh: "蜜桃橙", en: "Peach" }, c: "#ffb38a", p: 100 }, { id: "gold", n: { zh: "闪耀金", en: "Gold" }, c: "#ffc93c", p: 300 }
  ];
  var ACCS = [
    { id: "none", n: { zh: "不戴配饰", en: "None" }, e: "🚫", p: 0 }, { id: "bow", n: { zh: "蝴蝶结", en: "Bow" }, e: "🎀", p: 80 }, { id: "glasses", n: { zh: "学霸眼镜", en: "Glasses" }, e: "👓", p: 120 },
    { id: "headphones", n: { zh: "听力耳机", en: "Headphones" }, e: "🎧", p: 150 }, { id: "scarf", n: { zh: "温暖围巾", en: "Scarf" }, e: "🧣", p: 150 }, { id: "gradcap", n: { zh: "博士帽", en: "Grad cap" }, e: "🎓", p: 200 }, { id: "crown", n: { zh: "皇冠", en: "Crown" }, e: "👑", p: 250 }
  ];
  var SHIELD_PRICE = 120;
  function applyLook() { var s = SKINS.find(function (x) { return x.id === S.skin; }) || SKINS[0]; M3.setSkin(s.c); M3.setAccessory(S.acc); }
  applyLook();

  /* ================= 顶栏 ================= */
  function renderTop() {
    var gr = K.G();
    K.theme(S.grade);
    $("#sStreak").textContent = S.streak; $("#sCoins").textContent = S.coins; $("#sXp").textContent = K.today().xp;
    $("#gchip").innerHTML = E(gr.deco, "xs") + " " + esc(K.L(gr.name));
    $$("[data-t]").forEach(function (x) { x.textContent = T(x.dataset.t); });
    document.documentElement.lang = S.set.ui === "zh" ? "zh-CN" : "en";
    var due = K.srsDue().length, b = $("#revBadge"); if (b) { b.textContent = due; b.classList.toggle("hide", !due); }
  }
  K.onStats = renderTop;
  $("#gchip").onclick = function () { gradePicker(function (g) { S.grade = g; K.save(); location.hash = "map-" + g; route(); }); };

  function gradePicker(cb, title) {
    var h = "<h2>" + (title || T("chooseGrade")) + '</h2><div class="gpick">' + EP.grades.map(function (gr) {
      var st = K.stageOf(gr.id);
      return '<button class="gp" data-g="' + gr.id + '" style="--a:' + gr.c1 + ';--b:' + gr.c2 + '"><span class="orb sm">' + E(gr.deco) + "</span><b>" + esc(K.L(gr.name)) + "</b><small>" + esc(K.L(gr.planet)) + " · " + st.cefr + "</small></button>";
    }).join("") + "</div>";
    K.modal(h, function (m) { $$("[data-g]", m).forEach(function (b) { b.onclick = function () { m.close(); Sound.fx("whoosh"); cb(+b.dataset.g); }; }); }, "wide");
  }

  /* ================= 路由 ================= */
  window.addEventListener("hashchange", route);
  /* 手机底部导航的实际高度（含全面屏底部安全区）写进 --bnav-h，内容区按它留白，最下面的内容不会被挡住 */
  function navH() { var n = document.querySelector(".bnav"); if (n && n.offsetHeight) document.documentElement.style.setProperty("--bnav-h", n.offsetHeight + "px"); }
  window.addEventListener("resize", navH); window.addEventListener("load", navH); setTimeout(navH, 300);
  function route() {
    Lesson.close();
    window.Games && Games.stop();
    window.Theater && Theater.stop();
    var h = (location.hash || "#home").slice(1), m;
    if (!S.onboarded && h !== "onboard") { location.replace("#onboard"); h = "onboard"; }
    $$(".nav a, .bnav a").forEach(function (a) { a.classList.toggle("on", h.indexOf(a.dataset.r) === 0); });
    document.body.dataset.view = h.split("-")[0];
    window.scrollTo(0, 0);
    if (h === "onboard") return vOnboard();
    if ((m = h.match(/^map(?:-(\d))?$/))) { if (m[1]) S.grade = +m[1]; K.save(); return vMap(); }
    if ((m = h.match(/^chat-(\w+)$/))) return vChat(m[1]);
    if (h === "talk") return vTalk();
    if (h === "games") return vGames();
    if (h === "theater") return vTheater();
    if ((m = h.match(/^show-(\d-\d+)$/))) return vShow(m[1]);
    if (h === "phonics") return vPhonics();
    if ((m = h.match(/^game-(\w+)$/))) return vGame(m[1]);
    if (h === "parents") return vParents();
    if (h === "plans") return vPlans();
    if (h === "feedback") return vFeedback();
    if (h === "review") return vReview();
    if (h === "me") return vMe();
    return vHome();
  }
  App.go = function (h) { if (location.hash === "#" + h) route(); else location.hash = h; };

  /* ================= 首次引导 ================= */
  function vOnboard() {
    var step = 0, data = { ui: S.set.ui, nick: S.nick || "", grade: S.grade, goal: S.set.goal };
    function draw() {
      var h = '<section class="onb card">';
      if (step === 0) {
        h += '<div class="onb-hero"><div class="momo-slot"></div></div><h1>' + Z("嗨！我是 Momo", "Hi! I'm Momo") + "</h1><p class='muted'>" + Z("一起去 9 颗英语星球探险吧！", "Let's explore 9 English planets together!") + "</p>" +
          '<div class="seg"><button data-ui="zh" class="' + (data.ui === "zh" ? "on" : "") + '">中文界面</button><button data-ui="en" class="' + (data.ui === "en" ? "on" : "") + '">English UI</button></div>' +
          '<label class="fld">' + Z("你的英文名 / 昵称", "Your name") + '<input id="nick" maxlength="16" value="' + esc(data.nick) + '" placeholder="Tom / Lucy / ..."></label>' +
          '<button class="btn big" data-next>' + T("start") + " →</button>";
      } else if (step === 1) {
        h += "<h2>" + Z("你在读几年级？", "Which grade are you in?") + '</h2><p class="muted">' + Z("每颗星球的内容难度都不同", "Each planet has its own level") + '</p><div class="gpick">' +
          EP.grades.map(function (gr) { return '<button class="gp ' + (data.grade === gr.id ? "on" : "") + '" data-g="' + gr.id + '" style="--a:' + gr.c1 + ";--b:" + gr.c2 + '"><span class="orb sm">' + E(gr.deco) + "</span><b>" + esc(K.L(gr.name)) + "</b><small>" + K.stageOf(gr.id).cefr + "</small></button>"; }).join("") +
          '</div><button class="btn ghost" data-place>' + E("🧭") + " " + Z("不确定？做个 2 分钟水平测试", "Not sure? Take a 2-minute check") + '</button><button class="btn big" data-next>' + T("next") + " →</button>";
      } else if (step === 2) {
        h += "<h2>" + Z("每天学多少？", "Set a daily goal") + '</h2><div class="goals">' + [[15, "🐣", Z("轻松", "Easy"), "5 min"], [30, "🐥", Z("标准", "Regular"), "10 min"], [50, "🦅", Z("认真", "Serious"), "15 min"], [80, "🚀", Z("学霸", "Intense"), "20 min"]].map(function (g) {
          return '<button class="goal ' + (data.goal === g[0] ? "on" : "") + '" data-goal="' + g[0] + '">' + E(g[1], "mid") + "<b>" + g[2] + "</b><small>" + g[3] + " · " + g[0] + " XP</small></button>"; }).join("") + '</div><button class="btn big" data-next>' + T("next") + " →</button>";
      } else {
        h += "<h2>" + Z("认识你的外国小伙伴", "Meet your friends") + '</h2><p class="muted">' + T("friendsSub") + '</p><div class="kids">' +
          Object.keys(EP.chars).filter(function (k) { return k !== "brown"; }).map(function (id) { var c = K.char(id); return '<button class="kidcard" data-hi="' + id + '">' + K.avatar(id, "lg") + "<b>" + esc(c.name) + "</b><small>" + esc(K.L(c.from)) + "</small></button>"; }).join("") +
          '</div><button class="btn big pink" data-next>' + Z("出发探险！", "Let's go!") + " 🚀</button>";
      }
      view.innerHTML = h + '<div class="dots">' + [0, 1, 2, 3].map(function (i) { return "<i class='" + (i === step ? "on" : i < step ? "ok" : "") + "'></i>"; }).join("") + "</div></section>";
      if (step === 0) { M3.mount($(".momo-slot", view)); M3.play("wave"); setTimeout(function () { Sound.say("Hi! I'm Momo. Let's learn English together!"); }, 500); }
      $$("[data-ui]", view).forEach(function (b) { b.onclick = function () { data.ui = S.set.ui = b.dataset.ui; data.nick = $("#nick").value; renderTop(); draw(); }; });
      $$("[data-g]", view).forEach(function (b) { b.onclick = function () { data.grade = +b.dataset.g; Sound.fx("tap"); draw(); }; });
      $$("[data-goal]", view).forEach(function (b) { b.onclick = function () { data.goal = +b.dataset.goal; Sound.fx("tap"); draw(); }; });
      $$("[data-hi]", view).forEach(function (b) { b.onclick = function () { var c = K.char(b.dataset.hi); Sound.say("Hi! I'm " + c.name + ". I'm from " + c.from.en + ". I like " + c.like.en + ".", { char: c }); }; });
      var pl = $("[data-place]", view); if (pl) pl.onclick = function () { placement(function (g) { data.grade = g; draw(); }); };
      $("[data-next]", view).onclick = function () {
        if (step === 0) { data.nick = ($("#nick").value || "").trim() || (data.ui === "zh" ? "小探险家" : "Explorer"); }
        Sound.fx("whoosh");
        if (step < 3) { step++; return draw(); }
        S.nick = data.nick; S.grade = data.grade; S.set.goal = data.goal; S.set.ui = data.ui; S.onboarded = true; K.save(); renderTop();
        App.go("home");
      };
    }
    draw();
  }

  /* ================= 水平测试（自适应） ================= */
  function placement(cb) {
    var g = 1, right = 0, streakWrong = 0, best = 1, asked = 0;
    function q() {
      var gr = K.G(g), u = K.pick(gr.units), item;
      if (g <= 2 || (g <= 4 && Math.random() < .5)) { var it = K.pick(u.items); item = { p: E(it.e, "big"), q: Z("这是什么？", "What is this?"), opts: K.shuffle([it.en].concat(K.sample(u.items.filter(function (x) { return x !== it; }), 3).map(function (x) { return x.en; }))), a: it.en }; }
      else { var gq = K.pick(u.g[3]); item = { p: "", q: '<span class="en">' + esc(gq[0]) + "</span>", opts: K.shuffle(gq[1].slice()), a: gq[1][gq[2]] }; }
      return item;
    }
    var m = K.modal('<div class="pl"></div>', null, "wide");
    function draw() {
      if (asked >= 12 || g > 9 || streakWrong >= 2) return end();
      var it = q(); asked++;
      $(".pl", m).innerHTML = '<p class="muted">' + T("placement") + " · " + asked + '/12</p><div class="center">' + it.p + "</div><h3>" + it.q + '</h3><div class="opts txt">' + it.opts.map(function (o) { return '<button class="opt"><span class="t en">' + esc(o) + "</span></button>"; }).join("") + "</div>";
      $$(".opt", m).forEach(function (b, i) { b.onclick = function () {
        var ok = it.opts[i] === it.a; Sound.fx(ok ? "right" : "wrong"); b.classList.add(ok ? "right" : "wrong");
        if (ok) { right++; best = g; streakWrong = 0; g++; } else { streakWrong++; }
        setTimeout(draw, 450);
      }; });
    }
    function end() {
      var rec = Math.max(1, Math.min(9, best));
      $(".pl", m).innerHTML = E("🧭", "big") + "<h2>" + Z("推荐从 ", "We recommend ") + esc(K.L(K.G(rec).name)) + Z(" 开始", "") + '</h2><p class="muted">' + Z("随时可以在顶部切换年级", "You can switch grades any time") + '</p><button class="btn big">' + T("ok") + "</button>";
      $(".btn", m).onclick = function () { m.close(); cb(rec); };
    }
    draw();
  }

  /* ================= 首页 ================= */
  function vHome() {
    var gr = K.G(), nx = K.nextNode(S.grade), d = K.today(), goal = S.set.goal, due = K.srsDue().length, lv = K.level();
    var fid = Object.keys(EP.chars)[K.dayNum() % 6];
    var f = K.char(fid);
    var nu = nx ? K.U(nx.g, nx.u) : null;
    var hour = new Date().getHours(), hi = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    view.innerHTML =
      '<section class="hero">' +
        '<div class="stage3d"><div class="bubble"><span class="en">' + hi + ", " + esc(S.nick) + "!</span><small>" + Z("今天也一起闯关吧！", "Ready for today's adventure?") + '</small></div><div class="momo-slot"></div><div class="stage-name">' + E(gr.deco, "xs") + " " + esc(K.L(gr.planet)) + "</div></div>" +
        '<div class="welcome">' +
          '<div class="goalcard card"><div class="ring" style="--p:' + Math.min(1, d.xp / goal) + '"><span>' + E(d.xp >= goal ? "🏅" : "🎯", "mid") + "</span></div><div><b>" + T("dailyGoal") + "</b><div class='en big2'>" + d.xp + " / " + goal + " XP</div><small class='muted'>" + E("🔥", "xs") + " " + S.streak + " " + T("streak") + " · Lv." + lv.lv + "</small></div></div>" +
          (nx ? '<button class="cont card" id="contBtn" style="--a:' + gr.c1 + ";--b:" + gr.c2 + '"><span class="cic">' + E(K.NODE_IC[nx.n], "mid") + '</span><span class="ctx"><small>' + T("cont") + " · " + esc(K.L(gr.name)) + " Unit " + (nx.u + 1) + "</small><b>" + esc(nu.t) + " · " + T("nodes")[nx.n] + "</b><small>" + esc(T("nodeDesc")[nx.n]) + '</small></span><span class="go">▶</span></button>'
            : '<div class="card">' + E("🏆", "mid") + " " + Z("本年级已全部通关！去下一颗星球吧", "You've finished this grade!") + "</div>") +
          '<div class="tiles2">' +
            '<button class="tile2" data-h="review">' + E("🧠", "mid") + "<b>" + T("review") + "</b><small>" + (due ? due + " " + T("dueReview") : Z("已全部完成", "All done")) + "</small>" + (due ? '<i class="dot">' + due + "</i>" : "") + "</button>" +
            '<button class="tile2" data-h="chat-' + fid + '">' + K.avatar(fid, "sm") + "<b>" + esc(f.name) + "</b><small>" + T("freeTalk") + "</small></button>" +
            '<button class="tile2 phon" data-h="phonics">' + E("🔤", "mid") + "<b>" + T("phonics") + "</b><small>" + phonDone() + " / " + phonTotal() + " " + Z("课", "lessons") + "</small></button>" +
            '<button class="tile2 hot" data-h="games">' + E("🎮", "mid") + "<b>" + T("games") + "</b><small>" + Z("3D 小游戏", "3D mini-games") + "</small></button>" +
          "</div></div></section>" +
      '<button class="tbanner card" data-h="theater"><span class="tbe">' + E("🎬", "big flt") + '</span><span><b>' + Z("情景小剧场", "Story Theater") + "</b><small>" +
        Z("看外国小伙伴怎么聊天，再换你来演 · 每个单元一集", "Watch friends talk, then act it out · one episode per unit") + '</small></span><span class="tbk">' + E("🍿", "mid") + "</span><i>›</i></button>" +
      '<button class="trust card" data-h="parents">' + E("🛡️", "mid") + '<span><b>' + Z("家长放心", "Made for families") + "</b><small>" +
        Z("无广告 · 不和陌生人聊天 · AI 儿童安全过滤 · 用时管理与护眼提醒 · 数据只存本机", "No ads · no strangers · child-safe AI · screen-time & eye-care · data stays on device") + "</small></span><i>›</i></button>" +
      '<div class="sec-t"><h2>' + Z("学习路径：一个单元 8 关", "How each unit works") + "</h2></div>" +
      '<div class="howto">' + T("nodes").map(function (n, i) { return '<div class="hw">' + E(K.NODE_IC[i], "mid") + "<b>" + n + "</b><small>" + T("nodeDesc")[i] + "</small></div>"; }).join('<span class="arr">→</span>') + "</div>" +
      '<div class="sec-t"><h2>' + Z("四个学习阶段", "Four stages") + "</h2></div>" +
      '<div class="stages">' + EP.stages.map(function (st) { return '<div class="stg card' + (st.grades.indexOf(S.grade) >= 0 ? " cur" : "") + '"><b>' + esc(K.L(st.name)) + ' <span class="cefr">' + st.cefr + "</span></b><small>" + st.grades.map(function (g) { return esc(K.L(K.G(g).name)); }).join(" · ") + "</small><p>" + esc(K.L(st.goal)) + "</p></div>"; }).join("") + "</div>";
    M3.mount($(".momo-slot", view)); M3.play("wave");
    var cb = $("#contBtn"); if (cb) cb.onclick = function () { startNode(nx.g, nx.u, nx.n); };
    $$("[data-h]", view).forEach(function (b) { b.onclick = function () { App.go(b.dataset.h); }; });
  }
  M3.onClick(function () { M3.play("jump"); Sound.say(K.pick(["You can do it!", "Let's learn English!", "Practice makes perfect!", "I believe in you!"])); });

  /* ================= 自然拼读课 ================= */
  function phonList() { var a = []; PHONICS.levels.forEach(function (l) { l.lessons.forEach(function (x) { a.push(x.id); }); }); return a; }
  function phonTotal() { return phonList().length; }
  function phonDone() { return phonList().filter(function (id) { return (S.phon || {})[id]; }).length; }
  function phonOpen(id) { var a = phonList(), i = a.indexOf(id); return S.set.unlockAll || i === 0 || !!(S.phon || {})[a[i - 1]]; }
  function vPhonics() {
    var P = window.PHONICS, done = S.phon || {}, next = phonList().filter(function (id) { return !done[id]; })[0];
    var steps = [["👂", Z("认识音", "Meet"), Z("关键词 + 口型", "Keyword & mouth tip")], ["🔎", Z("听音选词", "Hear"), Z("听到的是哪个词", "Which word?")], ["🧩", Z("拼读", "Blend"), Z("一个音一个音连起来", "Push sounds together")],
      ["🧱", Z("拆音拼词", "Build"), Z("听音拼出单词", "Hear it, spell it")], ["🎙️", Z("朗读句子", "Read"), Z("发音逐词打分", "Scored read-aloud")]];
    view.innerHTML = '<section class="phonics">' +
      '<div class="phero card phon-hero"><div class="ph-abc"><b>a</b><b>b</b><b>c</b></div><div><h1>' + Z("自然拼读 · 看到单词就会读", "Phonics: read any word you see") + '</h1><p class="muted">' +
        Z("8 个级别、" + phonTotal() + " 节课，从字母发音一步步学到拼读长单词。每节课只用学过的字母组合，学完就能读、能写。", "8 levels, " + phonTotal() + " lessons — from letter sounds to long words, using only patterns you've learned.") +
        '</p><div class="ph-prog"><i style="width:' + Math.round(phonDone() / phonTotal() * 100) + '%"></i></div><small class="muted">' + phonDone() + " / " + phonTotal() + " " + Z("节课已完成", "lessons done") + "</small></div></div>" +
      '<div class="howto ph-how">' + steps.map(function (x) { return '<div class="hw">' + E(x[0], "mid") + "<b>" + x[1] + "</b><small>" + x[2] + "</small></div>"; }).join('<span class="arr">→</span>') + "</div>" +
      P.levels.map(function (lv) {
        var n = lv.lessons.filter(function (x) { return done[x.id]; }).length;
        return '<div class="plevel card"><div class="plh">' + E(lv.e, "mid") + '<div><small class="muted">Level ' + lv.id + "</small><h2>" + esc(K.zhOn() ? lv.z : lv.t) + ' <span class="en muted small">' + (K.zhOn() ? esc(lv.t) : "") + "</span></h2><p class='muted small'>" + esc(K.L(lv.d)) + '</p></div><span class="chip">' + n + " / " + lv.lessons.length + "</span></div>" +
          '<div class="plessons">' + lv.lessons.map(function (x) {
            var open = phonOpen(x.id), st = done[x.id] || 0;
            return '<button class="plb ' + (open ? "" : "lock ") + (x.id === next ? "next " : "") + (st ? "done" : "") + '" data-ph="' + x.id + '"' + (open ? "" : " disabled") + '><b class="en">' + esc(x.t) + "</b><span>" + (open ? (st ? "⭐".repeat(st) : x.id === next ? Z("开始", "Start") : "") : "🔒") + "</span></button>";
          }).join("") + "</div></div>";
      }).join("") +
      '<p class="muted small center">' + Z("音频全部由标准美式发音朗读并经过语音识别核验；字母组合的单独发音通过关键词和“拉长音”示范，避免机器合成的孤立音误导孩子。", "All audio is standard American English, machine-verified. Sounds are modelled inside real keywords and stretched words.") + "</p></section>";
    $$("[data-ph]", view).forEach(function (b) { b.onclick = function () { Sound.fx("tap"); Lesson.play(Lesson.buildPhonics(b.dataset.ph), function () { vPhonics(); renderTop(); }); }; });
  }

  /* ================= 3D 游戏乐园 ================= */
  function vTheater() { Theater.hub(view, K.S.grade, function (id) { App.go("show-" + id); }); }
  function vShow(id) { Theater.play(view, id, function () { App.go("theater"); renderTop(); }); }
  function vGames() { Games.hub(view, function (id) { App.go("game-" + id); }); }
  function vGame(id) {
    if (!Games.byId(id)) return App.go("games");
    document.body.dataset.view = "game";
    Games.play(id, view, function () { App.go("games"); renderTop(); });
  }

  /* ================= 家长中心：安全承诺 · 用时管理 · 会员方案 ================= */
  function vParents() {
    var st = S.set, d = K.today();
    var promises = [
      ["🚫", Z("零广告、零外链", "No ads, no outside links"), Z("孩子不会被广告打扰，也不会被引导到其他网站或 App。", "No ads and no links that lead kids out of the app.")],
      ["🧑‍🤝‍🧑", Z("不和陌生人聊天", "No chatting with strangers"), Z("对话伙伴全部是 AI 角色，没有任何真人社交功能。", "All conversation partners are AI characters — no social features.")],
      ["🧠", Z("AI 儿童安全规则", "Child-safe AI"), Z("AI 不索取姓名住址等个人信息，遇到敏感话题会温和地建议找家长或老师。", "AI never asks for personal info and gently redirects sensitive topics to parents.")],
      ["⏰", Z("用时管理 + 护眼提醒", "Screen-time & eye care"), Z("可设每日时长上限；每连续 20 分钟提醒看远处休息 20 秒。", "Daily limits and a 20-20-20 eye break every 20 minutes.")],
      ["🔒", Z("数据只存本机", "Data stays on this device"), Z("学习记录保存在本机浏览器，不注册也能用；家长随时可一键清除。", "Progress is stored locally; no sign-up needed; erase anytime.")],
      ["🎧", Z("标准发音", "Standard pronunciation"), Z("全部课文由神经语音逐句生成，并用语音识别逐条质检；美式 / 英式口音，成人与童声。", "Every line is neural-voiced and machine-checked; US & UK accents, adult and kid voices.")]
    ];
    view.innerHTML = '<section class="parents">' +
      '<div class="phero card"><div>' + E("👨‍👩‍👧", "big") + '</div><div><h1>' + Z("家长中心", "For Parents") + '</h1><p class="muted">' + Z("我们把孩子的安全和专注放在第一位。", "Your child's safety and focus come first.") + "</p></div></div>" +
      '<div class="promise">' + promises.map(function (p) { return '<div class="pm card">' + E(p[0], "mid") + "<b>" + p[1] + "</b><small>" + p[2] + "</small></div>"; }).join("") + "</div>" +
      '<div class="sec-t"><h2>' + E("⏰", "xs") + " " + Z("用时管理", "Screen time") + "</h2></div>" +
      '<div class="card set">' +
        "<label>" + Z("今日已使用", "Used today") + "<b>" + (d.use || 0) + " " + Z("分钟", "min") + "</b></label>" +
        "<label>" + Z("每日时长上限", "Daily limit") + '<select data-lim><option value="0">' + Z("不限制", "No limit") + '</option><option value="15">15 min</option><option value="20">20 min</option><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select></label>' +
        "<label>" + Z("每 20 分钟护眼休息", "Eye break every 20 min") + '<button class="switch ' + (st.eye !== false ? "on" : "") + '" data-eye></button></label>' +
      "</div>" +
      '<div class="sec-t"><h2>' + E("👑", "xs") + " " + Z("会员订阅", "Membership") + "</h2></div>" +
      '<button class="pcta card" data-h="plans">' + E("👑", "mid") + "<span><b>" + Z("启蒙版 · 进阶版 · 全能版", "Starter · Plus · Pro") + "</b><small>" +
        (S.sub ? Z("您已预约：", "You reserved: ") + planName(S.sub.plan) : Z("三档会员方案，按孩子阶段选择；目前全部内容免费开放", "Three plans for every stage — everything is free for now")) + '</small></span><i class="go">›</i></button>' +
      '<div class="sec-t"><h2>' + E("💌", "xs") + " " + Z("给我们提意见", "Send us feedback") + "</h2></div>" +
      '<div class="fbslot"></div>' +
      "</section>";
    var lim = $("[data-lim]", view); lim.value = String(st.limit || 0);
    lim.onchange = function () { var v = +lim.value; parentGate(function () { st.limit = v; K.save(); K.toast(Z("已保存", "Saved")); }); lim.value = String(st.limit || 0); };
    $("[data-eye]", view).onclick = function () { st.eye = st.eye === false; K.save(); vParents(); };
    $$("[data-h]", view).forEach(function (b) { b.onclick = function () { App.go(b.dataset.h); }; });
    feedbackForm($(".fbslot", view));
  }

  /* ================= 会员订阅（三档，暂不显示价格） ================= */
  var PLANS = [
    { id: "starter", e: "🌱", n: Z("启蒙版", "Starter"), who: Z("适合刚开始学英语的孩子（1–2 年级）", "For beginners, Grades 1–2"),
      f: [Z("自然拼读完整课程（字母音 → 拼读 → 读句子）", "Full phonics course"), Z("1–2 年级全部单元", "All Grade 1–2 units"), Z("标准发音跟读 + 离线发音评分", "Read-along with pronunciation scoring"), Z("3D 游戏乐园 + 每日复习", "3D games & daily review")] },
    { id: "plus", e: "🚀", n: Z("进阶版", "Plus"), hot: Z("最受欢迎", "Most popular"), who: Z("系统学完小学到初中（1–9 年级）", "The full Grade 1–9 path"),
      f: [Z("启蒙版全部内容", "Everything in Starter"), Z("1–9 年级全部 72 单元", "All 72 units, Grades 1–9"), Z("单词 → 拼读 → 语法 → 口语 → 阅读 → 写作 → 测验", "Words → phonics → grammar → speaking → reading → writing → test"), Z("外国小伙伴情景对话", "Role-play with foreign friends"), Z("学习报告 + 六维能力雷达", "Progress report & skill radar")] },
    { id: "pro", e: "👑", n: Z("全能版", "Pro"), who: Z("想要 AI 外教一对一陪练", "With 1-on-1 AI tutoring"),
      f: [Z("进阶版全部内容", "Everything in Plus"), Z("AI 外教自由对话 + 随时纠错", "Free AI conversation with corrections"), Z("AI 作文逐句批改 + 打分", "AI writing feedback & scores"), Z("新课程与新游戏优先体验", "Early access to new lessons & games")] }
  ];
  function planName(id) { var p = PLANS.filter(function (x) { return x.id === id; })[0]; return p ? p.n : id; }
  function vPlans() {
    var mine = S.sub && S.sub.plan;
    view.innerHTML = '<section class="parents plans-page">' +
      '<div class="phero card plans-hero"><div>' + E("👑", "big flt") + '</div><div><h1>' + Z("选择适合孩子的会员", "Choose a plan") + '</h1><p class="muted">' +
        Z("一个产品，从字母学到初三。按孩子现在的阶段选择，随时可以升级。", "One app from ABC to Grade 9. Pick your child's stage and upgrade anytime.") + "</p></div></div>" +
      '<div class="plans p3">' + PLANS.map(function (p) {
        return '<div class="plan card ' + (p.hot ? "hot " : "") + (mine === p.id ? "mine" : "") + '">' + (p.hot ? '<i class="tag">' + p.hot + "</i>" : "") +
          '<div class="pico">' + E(p.e, "mid") + "</div><b>" + p.n + '</b><small class="who">' + p.who + "</small>" +
          '<div class="price soon">' + Z("价格即将公布", "Pricing coming soon") + "</div>" +
          "<ul>" + p.f.map(function (f) { return "<li>" + E("✅", "xs") + " " + f + "</li>"; }).join("") + "</ul>" +
          '<button class="btn ' + (p.hot ? "" : "ghost") + '" data-plan="' + p.id + '">' + (mine === p.id ? E("✅", "xs") + " " + Z("已预约", "Reserved") : Z("预约订阅", "Reserve")) + "</button></div>";
      }).join("") + "</div>" +
      '<div class="card note">' + E("🎁", "sm") + "<div><b>" + Z("现在全部内容免费开放", "Everything is free right now") + "</b><small>" +
        Z("会员正式上线前不收取任何费用，也不会自动扣费。预约后我们会在上线时第一时间通知您，并为早期家庭保留优惠。", "No charges before launch and no auto-renewal. Reserve now and we'll let you know first, with an early-family discount.") + "</small></div></div>" +
      '<p class="muted small center">' + Z("订阅、支付等操作只对家长开放（需家长验证），孩子端不会出现任何付款入口。", "Subscriptions are for parents only (parent check); kids never see a payment screen.") + "</p>" +
      '<div class="row center"><button class="btn ghost sm" data-h="parents">' + E("🛡️", "xs") + " " + Z("返回家长中心", "Back to parents") + "</button></div></section>";
    $$("[data-h]", view).forEach(function (b) { b.onclick = function () { App.go(b.dataset.h); }; });
    $$("[data-plan]", view).forEach(function (b) { b.onclick = function () { parentGate(function () { reserve(b.dataset.plan); }); }; });
  }
  function reserve(id) {
    var cyc = "year";
    K.modal(E("👑", "big") + "<h2>" + Z("预约", "Reserve ") + planName(id) + '</h2><p class="muted small">' + Z("上线时我们会通知您。现在不收费。", "We'll notify you at launch. Nothing is charged now.") + "</p>" +
      '<div class="seg cyc"><button data-c="month">' + Z("按月", "Monthly") + '</button><button data-c="year" class="on">' + Z("按年（更优惠）", "Yearly (save more)") + "</button></div>" +
      '<label class="fld">' + Z("联系方式（选填：手机 / 微信 / 邮箱）", "Contact (optional: phone / email)") + '<input data-ct maxlength="120" autocomplete="off"></label>' +
      '<label class="fld">' + Z("想对我们说的话（选填）", "Anything to tell us? (optional)") + '<textarea data-tx maxlength="500" rows="2"></textarea></label>' +
      '<div class="row"><button class="btn" data-ok>' + Z("确认预约", "Reserve") + "</button></div>", function (m) {
      $$("[data-c]", m).forEach(function (b) { b.onclick = function () { cyc = b.dataset.c; $$("[data-c]", m).forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
      $("[data-ok]", m).onclick = function () {
        var btn = this; btn.disabled = true;
        S.sub = { plan: id, cycle: cyc, status: "reserved", at: Date.now() }; K.save();
        K.send("subscribe", { plan: id, cycle: cyc, contact: $("[data-ct]", m).value.trim(), text: $("[data-tx]", m).value.trim() }).then(function () {
          m.close(); Sound.fx("win"); K.confetti && K.confetti(60);
          K.toast(Z("预约成功！上线时第一时间通知您 🎉", "Reserved! We'll let you know at launch 🎉"), 3000); vPlans();
        });
      };
    }, "wide");
  }

  /* ================= 家长反馈 ================= */
  var FB_TYPES = [["idea", "💡", Z("功能建议", "Idea")], ["bug", "🐞", Z("遇到问题", "Problem")], ["content", "📚", Z("内容纠错", "Content fix")], ["voice", "🎧", Z("发音 / 声音", "Audio")], ["praise", "💖", Z("表扬一下", "Praise")]];
  function feedbackForm(slot) {
    var st = { type: "idea", rating: 0 };
    slot.innerHTML = '<div class="card fbform">' +
      '<p class="muted small">' + Z("您的每一条意见我们都会认真阅读，用来把课程做得更好。", "We read every message and use it to make lessons better.") + "</p>" +
      '<div class="fbtypes">' + FB_TYPES.map(function (t) { return '<button class="chipbtn ' + (t[0] === st.type ? "on" : "") + '" data-t="' + t[0] + '">' + E(t[1], "xs") + " " + t[2] + "</button>"; }).join("") + "</div>" +
      '<div class="stars" role="radiogroup" aria-label="rating">' + [1, 2, 3, 4, 5].map(function (i) { return '<button data-s="' + i + '" aria-label="' + i + '">★</button>'; }).join("") + '<small class="muted">' + Z("整体满意度", "Overall rating") + "</small></div>" +
      '<textarea data-tx maxlength="2000" rows="4" placeholder="' + esc(Z("例如：希望增加……；第 3 单元的某个单词读音……；孩子最喜欢……", "e.g. I wish there were…; a word in Unit 3 sounds…; my child loves…")) + '"></textarea>' +
      '<input data-ct maxlength="120" autocomplete="off" placeholder="' + esc(Z("联系方式（选填，方便我们回复您）", "Contact (optional, so we can reply)")) + '">' +
      '<div class="row"><button class="btn" data-send disabled>' + E("💌", "xs") + " " + Z("提交意见", "Send") + "</button></div>" +
      ((S.fbLog || []).length ? '<p class="muted small">' + Z("您已提交 " + S.fbLog.length + " 条意见，谢谢！", "Messages sent: " + S.fbLog.length + " — thank you!") + "</p>" : "") + "</div>";
    var tx = $("[data-tx]", slot), send = $("[data-send]", slot);
    function upd() { send.disabled = tx.value.trim().length < 4 && !st.rating; }
    $$("[data-t]", slot).forEach(function (b) { b.onclick = function () { st.type = b.dataset.t; $$("[data-t]", slot).forEach(function (x) { x.classList.toggle("on", x === b); }); }; });
    $$("[data-s]", slot).forEach(function (b) { b.onclick = function () { st.rating = +b.dataset.s; $$("[data-s]", slot).forEach(function (x) { x.classList.toggle("on", +x.dataset.s <= st.rating); }); Sound.fx("tap"); upd(); }; });
    tx.oninput = upd;
    send.onclick = function () {
      send.disabled = true;
      var rec = { type: st.type, rating: st.rating, text: tx.value.trim(), contact: $("[data-ct]", slot).value.trim() };
      K.send("feedback", rec).then(function () {
        S.fbLog = (S.fbLog || []).concat([{ at: Date.now(), type: st.type }]).slice(-100); K.save();
        Sound.fx("coin"); K.toast(Z("收到啦！谢谢您的宝贵意见 💖", "Got it — thank you! 💖"), 2600); feedbackForm(slot);
      });
    };
  }
  function vFeedback() {
    view.innerHTML = '<section class="parents"><div class="phero card"><div>' + E("💌", "big") + '</div><div><h1>' + Z("给我们提意见", "Send us feedback") + '</h1><p class="muted">' +
      Z("功能建议、遇到的问题、内容纠错，都欢迎告诉我们。", "Ideas, problems, content fixes — we'd love to hear them.") + '</p></div></div><div class="fbslot"></div></section>';
    feedbackForm($(".fbslot", view));
  }

  /* 用时统计 + 护眼休息 + 每日上限（只在页面可见且最近 2 分钟有操作时计时） */
  (function guard() {
    var last = Date.now(), run = 0, locked = false;
    ["pointerdown", "keydown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { last = Date.now(); }, true); });
    setInterval(function () {
      if (document.hidden || Date.now() - last > 120000) { run = Math.max(0, run - 1); return; }
      var d = K.today(); d.use = (d.use || 0) + 1; run++; K.save();
      var lim = S.set.limit || 0;
      if (lim && d.use >= lim && !locked) { locked = true; timeUp(); }
      else if (S.set.eye !== false && run >= 20 && !locked) { run = 0; eyeBreak(); }
    }, 60000);
    function eyeBreak() {
      Sound.stop(); window.Games && Games.stop();
      var left = 20;
      K.modal('<div class="eyeb">' + E("👀", "big flt") + "<h2>" + Z("休息一下眼睛吧", "Time for an eye break!") + "</h2><p>" + Z("看看窗外远处的东西 20 秒", "Look at something far away for 20 seconds") + '</p><div class="cd">20</div></div>', function (m) {
        Sound.sayZh("休息一下眼睛吧", true);
        var iv = setInterval(function () { left--; var c = m.querySelector(".cd"); if (c) c.textContent = left; if (left <= 0) { clearInterval(iv); Sound.fx("win"); m.close(); } }, 1000);
      }, "eye");
    }
    function timeUp() {
      Sound.stop(); window.Games && Games.stop();
      var o = K.el('<div class="timeup"><div class="card">' + E("🌙", "big flt") + "<h2>" + Z("今天的学习时间到啦！", "That's all for today!") + "</h2><p>" + Z("你今天很棒，明天再来闯关吧～", "Great work today — see you tomorrow!") + '</p><button class="btn ghost" data-more>' + Z("家长：再加 10 分钟", "Parents: +10 minutes") + "</button></div></div>");
      document.body.appendChild(o);
      Sound.sayZh("今天的学习时间到啦！", true);
      o.querySelector("[data-more]").onclick = function () { parentGate(function () { S.set.limit = (S.set.limit || 0) + 10; K.save(); o.remove(); locked = false; }); };
    }
  })();

  /* ================= 学习地图 ================= */
  function vMap() {
    var gr = K.G(), st = K.stageOf(gr.id);
    var h = '<section class="gbanner" style="--a:' + gr.c1 + ";--b:" + gr.c2 + '"><span class="orb">' + E(gr.deco, "big") + "</span><div><small>" + esc(K.L(st.name)) + " · CEFR " + st.cefr + "</small><h1>" + esc(K.L(gr.name)) + " · " + esc(K.L(gr.planet)) + "</h1><p>" + esc(K.L(gr.focus)) + '</p><div class="bar"><i style="width:' + Math.round(K.gradeProgress() * 100) + '%"></i></div></div></section>' +
      '<div class="gtabs">' + EP.grades.map(function (g) { return '<button data-g="' + g.id + '" class="' + (g.id === S.grade ? "on" : "") + '">' + E(g.deco, "xs") + " " + esc(K.L(g.name)) + "</button>"; }).join("") + "</div>";
    var nxt = K.nextNode(gr.id);
    gr.units.forEach(function (u, ui) {
      var locked = !K.unlocked(gr.id, ui, 0), prog = K.unitProgress(gr.id, ui);
      h += '<section class="unit' + (locked ? " locked" : "") + '" id="u' + ui + '"><div class="uhead"><span class="unum">' + (ui + 1) + "</span><div><h2 class='en'>" + esc(u.t) + "</h2>" + (K.zhOn() ? "<small>" + esc(u.z) + "</small>" : "") + '</div><span class="uprog">' + prog + "/8</span>" + K.avatar(u.d[0], "sm") + "</div>" +
        '<div class="wordrow">' + u.items.map(function (it) { return '<button class="wchip" data-say="' + esc(it.en) + '" data-char="' + u.d[0] + '">' + E(it.e, "xs") + '<b class="en">' + esc(it.en) + "</b></button>"; }).join("") + "</div>" +
        '<div class="path">';
      for (var n = 0; n < K.NODES; n++) {
        var s = K.stars(gr.id, ui, n), ul = K.unlocked(gr.id, ui, n), isNext = nxt && nxt.u === ui && nxt.n === n;
        h += '<button class="node n' + n + (s ? " done" : "") + (ul ? "" : " lock") + (isNext ? " next" : "") + '" data-u="' + ui + '" data-n="' + n + '">' +
          '<span class="disc">' + (ul ? E(K.NODE_IC[n], "mid") : E("🔒", "sm")) + "</span><b>" + T("nodes")[n] + '</b><span class="st">' + (s ? "★".repeat(s) + "☆".repeat(3 - s) : "") + "</span></button>";
      }
      h += "</div></section>";
    });
    view.innerHTML = h;
    $$("[data-g]", view).forEach(function (b) { b.onclick = function () { App.go("map-" + b.dataset.g); }; });
    $$(".node", view).forEach(function (b) { b.onclick = function () { nodeSheet(S.grade, +b.dataset.u, +b.dataset.n); }; });
    var nx = K.nextNode(S.grade); if (nx) { var e = $("#u" + nx.u, view); e && setTimeout(function () { e.scrollIntoView({ behavior: "smooth", block: "start" }); }, 200); }
  }
  function nodeSheet(g, u, n) {
    var un = K.U(g, u), ul = K.unlocked(g, u, n), s = K.stars(g, u, n);
    Sound.fx("tap");
    var extra = "";
    if (n === 2) extra = '<p class="en">' + esc(un.phon.title) + " · " + esc(un.phon.ipa) + "</p>";
    if (n === 3) extra = '<p class="en">' + esc(un.g[0]) + "</p>";
    if (n === 4) extra = '<p>' + K.avatar(un.d[0], "sm") + " " + esc(K.char(un.d[0]).name) + " " + E(K.char(un.d[0]).flag, "xs") + "</p>";
    if (n === 5) extra = '<p class="en">' + E("📖", "xs") + " " + esc(un.r[0]) + "</p>";
    if (n === 6 && K.zhOn()) extra = "<p>" + esc(un.x[0]) + "</p>";
    var h = E(K.NODE_IC[n], "big") + "<h2>" + T("nodes")[n] + '</h2><p class="muted en">Unit ' + (u + 1) + " · " + esc(un.t) + "</p><p>" + T("nodeDesc")[n] + "</p>" + extra +
      (s ? '<p class="st big2">' + "★".repeat(s) + "☆".repeat(3 - s) + "</p>" : "") +
      (ul ? '<div class="row"><button class="btn big" data-go>' + (s ? T("again") : T("start")) + "</button>" + (n === 4 ? '<button class="btn mint" data-chat>' + T("freeTalk") + "</button>" : "") + "</div>" : '<p class="lockmsg">' + E("🔒", "xs") + " " + T("locked") + "</p>");
    K.modal(h, function (m) {
      var b = $("[data-go]", m); if (b) b.onclick = function () { m.close(); startNode(g, u, n); };
      var c = $("[data-chat]", m); if (c) c.onclick = function () { m.close(); App.freeTalk(un.d[0], un); };
    });
  }
  function startNode(g, u, n) {
    Sound.fx("whoosh");
    var les = Lesson.build(g, u, n);
    Lesson.play(les, function (r) {
      if (r.passed && n === 7) { Sound.fx("unlock"); K.toast(E("🔓", "xs") + " " + Z("新单元已解锁！", "New unit unlocked!")); }
      renderTop();
      if (location.hash.indexOf("#map") === 0) vMap(); else route();
    });
  }

  /* ================= 外教伙伴 ================= */
  function vTalk() {
    var gr = K.G();
    view.innerHTML = '<div class="sec-t"><div><h1>' + T("friendsTitle") + '</h1><p class="muted">' + T("friendsSub") + "</p></div>" +
      '<span class="chip ' + (Sound.api.ai ? "ok" : "") + '">' + E(Sound.api.ai ? "🤖" : "📴", "xs") + " " + (Sound.api.ai ? "AI · " + Z("自由对话已开启", "AI chat on") : T("aiOff")) + "</span></div>" +
      '<div class="kids big">' + Object.keys(EP.chars).map(function (id) {
        var c = K.char(id), n = S.talks[id] || 0;
        return '<div class="kidcard card" style="--kc:' + c.color + '">' + K.avatar(id, "xl") + "<h3>" + esc(c.name) + " " + E(c.flag, "xs") + "</h3><small>" + esc(K.L(c.from)) + "</small><p>" + Z("喜欢", "Likes ") + esc(K.L(c.like)) + "</p>" +
          '<div class="row"><button class="btn sm ghost" data-hi="' + id + '">' + E("👋", "xs") + " Hi</button><button class=\"btn sm\" data-chat=\"" + id + "\">" + E("💬", "xs") + " " + T("chatWith") + "</button></div>" + (n ? '<small class="muted">' + n + Z(" 次对话", " chats") + "</small>" : "") + "</div>";
      }).join("") + "</div>" +
      '<div class="sec-t"><h2>' + Z("按单元主题练对话", "Practise by topic") + "</h2></div>" +
      '<div class="topics">' + gr.units.map(function (u, ui) { return '<button class="topic card" data-u="' + ui + '">' + E(u.items[0].e, "mid") + '<b class="en">' + esc(u.t) + "</b>" + (K.zhOn() ? "<small>" + esc(u.z) + "</small>" : "") + K.avatar(u.d[0], "xs") + "</button>"; }).join("") + "</div>";
    $$("[data-hi]", view).forEach(function (b) { b.onclick = function () { var c = K.char(b.dataset.hi); Sound.say("Hi! I'm " + c.name + ". I'm from " + c.from.en + ". I like " + c.like.en + ". Let's talk!", { char: c }); }; });
    $$("[data-chat]", view).forEach(function (b) { b.onclick = function () { App.freeTalk(b.dataset.chat); }; });
    $$("[data-u]", view).forEach(function (b) { var u = K.U(S.grade, +b.dataset.u); b.onclick = function () { App.freeTalk(u.d[0], u); }; });
  }
  var chatCtx = null;
  App.freeTalk = function (id, unit) { chatCtx = { id: id, unit: unit || nearestUnit() }; App.go("chat-" + id); };
  function nearestUnit() { var nx = K.nextNode(S.grade); return K.U(S.grade, nx ? nx.u : 0); }

  function vChat(id) {
    var c = K.char(id);
    if (!chatCtx || chatCtx.id !== id) chatCtx = { id: id, unit: nearestUnit() };
    var u = chatCtx.unit, hist = [], turns = 0, local = LocalChat(id, u);
    S.talks[id] = (S.talks[id] || 0) + 1; K.save();
    view.innerHTML = '<section class="chatv"><div class="chead card">' + K.avatar(id, "lg") + "<div><h2>" + esc(c.name) + " " + E(c.flag, "xs") + '</h2><small class="muted">' + esc(K.L(c.from)) + ' · <span class="en">' + esc(u.t) + "</span></small></div>" +
      '<span class="chip">' + (Sound.api.ai ? E("🤖", "xs") + " AI" : E("📴", "xs") + " " + T("aiOff")) + '</span><button class="ibtn" data-topic aria-label="topic">' + E("🔁", "xs") + "</button></div>" +
      '<div class="chat clog"></div><div class="hints"></div>' +
      '<div class="cin"><button class="mic sm" aria-label="mic">' + E("🎙️") + '</button><input class="en" placeholder="' + esc(T("typeHere")) + '" maxlength="300"><button class="btn sm" data-send>' + T("send") + "</button></div></section>";
    var log = $(".clog", view), hints = $(".hints", view), inp = $(".cin input", view), mic = $(".cin .mic", view), busy = false;
    function addMsg(role, en, sub, extra) {
      var me = role === "learner";
      var m = K.el('<div class="msg ' + (me ? "me" : "") + '">' + (me ? '<span class="av">' + E("🧒") + "</span>" : K.avatar(id, "sm")) + '<div class="bb"><b class="en">' + esc(en) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "") + (extra || "") + "</div>" + (me ? "" : K.spk(en, id)) + "</div>");
      log.appendChild(m); m.scrollIntoView({ behavior: "smooth", block: "end" });
      return m;
    }
    function showHints(list) {
      hints.innerHTML = (list || []).slice(0, 3).map(function (h) { return '<button class="hint en">' + E("💡", "xs") + " " + esc(h) + "</button>"; }).join("");
      $$(".hint", hints).forEach(function (b, i) { b.onclick = function () { inp.value = list[i]; inp.focus(); Sound.say(list[i]); }; });
    }
    function botTurn(text) {
      if (text) { hist.push({ role: "learner", text: text }); turns++; }
      busy = true; var typing = addMsg("friend", "…", ""); typing.classList.add("typing");
      var payload = { grade: u.gid, topic: u.t + (K.zhOn() ? " (" + u.z + ")" : ""), words: u.items.map(function (x) { return x.en; }), patterns: [u.g[0]].concat(u.s.map(function (s) { return s[0]; })),
        character: { name: c.name, from: c.from.en, like: c.like.en, accent: { "en-GB": "British", "en-AU": "Australian" }[c.lang] || "American" }, native: K.zhOn() ? "Chinese" : "English", history: hist };
      var p = Sound.api.ai ? fetch("api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { if (j.error) throw new Error(j.error); return j; })
        .catch(function () { return local.reply(text); }) : Promise.resolve(local.reply(text));
      p.then(function (j) {
        typing.parentNode && typing.parentNode.removeChild(typing);
        busy = false;
        if (text && (j.better || j.feedback)) {
          var last = $$(".msg.me", log).pop();
          if (last) $(".bb", last).insertAdjacentHTML("beforeend", '<div class="fix">' + E("✏️", "xs") + " " + (j.better ? '<b class="en">' + esc(j.better) + "</b> " : "") + (j.feedback ? "<small>" + esc(j.feedback) + "</small>" : "") + "</div>");
        }
        if (text && j.stars) { K.skill("说", j.stars >= 2); }
        hist.push({ role: "friend", text: j.reply });
        addMsg("friend", j.reply, K.zhOn() ? j.translation : "");
        Sound.say(j.reply, { char: c });
        showHints(j.hints);
        if (turns === 5) { K.gain(10, 5); S.cnt.chat = (S.cnt.chat || 0) + 1; K.save(); var b = App.checkBadges(); K.toast(E("🎉", "xs") + " +10 XP · +5 " + E("🪙", "xs") + (b.length ? " · " + K.L(b[0].n) : "")); }
      });
    }
    function send() { var t = inp.value.trim(); if (!t || busy) return; inp.value = ""; Sound.fx("tap"); addMsg("learner", t); botTurn(t); }
    $("[data-send]", view).onclick = send;
    inp.onkeydown = function (e) { if (e.key === "Enter") send(); };
    $("[data-topic]", view).onclick = function () {
      var gr = K.G();
      K.modal("<h2>" + Z("换个话题", "Change topic") + '</h2><div class="topics">' + gr.units.map(function (x, i) { return '<button class="topic card" data-i="' + i + '">' + E(x.items[0].e, "sm") + '<b class="en">' + esc(x.t) + "</b></button>"; }).join("") + "</div>", function (m) {
        $$("[data-i]", m).forEach(function (b) { b.onclick = function () { m.close(); chatCtx.unit = gr.units[+b.dataset.i]; vChat(id); }; });
      }, "wide");
    };
    if (!Sound.canHear()) mic.classList.add("off");
    mic.onclick = function () {
      if (busy) return;
      if (mic.classList.contains("rec")) { Sound.stopRecording(); return; }
      if (!Sound.canHear()) { K.toast(T("noMic")); return; }
      mic.classList.add("rec");
      Sound.hear("", { char: c, onbusy: function () { mic.classList.remove("rec"); mic.classList.add("think"); } })
        .then(function (r) { mic.classList.remove("rec", "think"); if (r.ok && r.text) { inp.value = r.text; send(); } else K.toast(Z("没听清，再说一次吧", "I didn't catch that.")); })
        .catch(function (e) { mic.classList.remove("rec", "think"); K.toast(/denied|not-allowed|NotAllowed/i.test(e.message) ? T("noMic") : Z("没听清，再说一次吧", "I didn't catch that.")); });
    };
    botTurn("");
  }

  /* 离线对话引擎：用本单元的对话、句型和单词组织一场“像真人”的聊天 */
  function LocalChat(id, u) {
    var c = K.char(id), orig = K.char(u.d[0]).name, step = 0;
    var swap = function (t, who) { return t.split(orig).join(who); };
    var a = u.d[1].filter(function (l) { return l[0] === "A"; }).map(function (l) { return ["A", swap(l[1], c.name), l[2]]; });
    var b = u.d[1].filter(function (l) { return l[0] === "B"; });
    var qs = a.map(function (l) { return [l[1], l[2]]; }).concat(u.s.filter(function (s) { return /\?$/.test(s[0]); }));
    var cheers = [["Cool!", "酷！"], ["Nice!", "不错！"], ["Wow, great!", "哇，太棒了！"], ["Me too!", "我也是！"], ["That's interesting!", "真有意思！"]];
    function hints() { var hs = b.map(function (l) { return l[1]; }).concat(u.s.filter(function (s) { return !/\?$/.test(s[0]); }).map(function (s) { return s[0]; })).map(function (t) { return swap(t, /^[A-Za-z ]+$/.test(S.nick) ? S.nick : "Tom"); }); return K.sample(hs, 3); }
    return {
      reply: function (text) {
        var r, zh = "", fb = "", better = "";
        if (!text) { r = "Hi! I'm " + c.name + " from " + c.from.en + ". Today let's talk about \"" + u.t.replace(/[!?.]+$/, "") + "\". " + (qs[0] ? qs[0][0] : "How are you?"); zh = "嗨！我是来自" + c.from.zh + "的" + c.name + "。今天我们聊聊" + u.z + "吧！" + (qs[0] ? qs[0][1] : ""); step = 1; }
        else {
          var t = text.trim();
          if (/[一-鿿]/.test(t)) { fb = "试着用英语说说看，可以点下面的提示～"; }
          else {
            if (/^[a-z]/.test(t)) { better = t.charAt(0).toUpperCase() + t.slice(1); fb = "句子开头要大写哦"; }
            if (/\bi\b/.test(t)) { better = (better || t).replace(/\bi\b/g, "I"); fb = "“我” I 要大写"; }
            if (better && !/[.!?]$/.test(better)) better += ".";
          }
          var used = u.items.filter(function (it) { return new RegExp("\\b" + it.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(t); });
          var ch = K.pick(cheers);
          // 只有孩子自己说了“I like / love … X”才回应“I like X too.”，避免出现 “I like played too.” 这类病句
          var likes = used.length && new RegExp("\\bI\\s+(really\\s+)?(like|love)\\b.*\\b" + used[0].en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(t);
          if (used.length && !likes && !fb && K.zhOn()) fb = "用上了学过的词 " + used[0].en + "，真棒！";
          var pre = likes ? ch[0] + " I like " + used[0].en + " too. " : used.length ? ch[0] + " " : /\b(yes|yeah|sure|ok)\b/i.test(t) ? "Great! " : /\b(no|not|don't)\b/i.test(t) ? "Oh, I see. " : /\?$/.test(t) ? "Good question! I think so. " : ch[0] + " ";
          var q = qs[step % Math.max(1, qs.length)] || ["What do you like?", "你喜欢什么？"]; step++;
          r = pre + q[0]; zh = (likes ? ch[1] + "我也喜欢" + used[0].zh + "。" : used.length ? ch[1] : "") + q[1];
        }
        return { reply: r, translation: zh, feedback: K.zhOn() ? fb : "", better: better, hints: hints(), stars: text ? 2 : 0 };
      }
    };
  }

  /* ================= 复习 ================= */
  function vReview() {
    var due = K.srsDue(), wrong = Object.keys(S.wrong).filter(K.itemByKey), all = Object.keys(S.srs);
    var boxes = [0, 0, 0, 0]; all.forEach(function (k) { var b = S.srs[k].b; boxes[b >= 5 ? 3 : b >= 3 ? 2 : b >= 1 ? 1 : 0]++; });
    view.innerHTML = '<section class="revhero card">' + E("🧠", "big") + "<div><h1>" + T("review") + '</h1><p class="muted">' + Z("根据遗忘曲线安排复习：1 天 → 2 天 → 4 天 → 1 周 → 半个月 → 1 个月", "Spaced repetition: 1 → 2 → 4 → 7 → 15 → 30 days") + "</p>" +
      (due.length ? '<button class="btn big" data-rev>' + T("reviewNow") + " (" + due.length + ")</button>" : "<p><b>" + T("noReview") + "</b></p>") +
      (wrong.length ? ' <button class="btn pink" data-wrong>' + E("📕", "xs") + " " + Z("错词本练习", "Practise mistakes") + " (" + wrong.length + ")</button>" : "") + "</div></section>" +
      '<div class="kpis">' + [[Z("新学", "New"), boxes[0], "🌱"], [Z("熟悉", "Familiar"), boxes[1], "🌿"], [Z("掌握", "Strong"), boxes[2], "🌳"], [Z("精通", "Mastered"), boxes[3], "🏆"]].map(function (k) { return '<div class="kpi card">' + E(k[2], "mid") + "<b>" + k[1] + "</b><span>" + k[0] + "</span></div>"; }).join("") + "</div>" +
      '<div class="sec-t"><h2>' + Z("我的单词本", "My words") + " (" + all.length + ")</h2></div>" +
      '<div class="wordrow wrap">' + all.slice(-300).reverse().map(function (k) { var it = K.itemByKey(k); if (!it) return ""; var b = S.srs[k].b; return '<button class="wchip lv' + Math.min(3, Math.ceil(b / 2)) + '" data-say="' + esc(it.en) + '">' + E(it.e, "xs") + '<b class="en">' + esc(it.en) + "</b>" + (K.zhOn() ? "<small>" + esc(it.zh) + "</small>" : "") + (S.wrong[k] ? '<i class="x">!</i>' : "") + "</button>"; }).join("") +
      (all.length ? "" : '<p class="muted">' + Z("完成“单词”关卡后，学过的单词会出现在这里", "Words you learn will appear here") + "</p>") + "</div>";
    var r = $("[data-rev]", view); if (r) r.onclick = function () { Lesson.play(Lesson.buildReview(K.shuffle(due)), function () { renderTop(); vReview(); }); };
    var w = $("[data-wrong]", view); if (w) w.onclick = function () { Lesson.play(Lesson.buildReview(K.shuffle(wrong)), function () { renderTop(); vReview(); }); };
  }

  /* ================= 我的（成就 / 装扮 / 家长） ================= */
  var meTab = "stats";
  function vMe() {
    var lv = K.level();
    var h = '<section class="mehero card"><div class="momo-mini"><div class="momo-slot"></div></div><div><h1>' + esc(S.nick) + '</h1><p class="muted">Lv.' + lv.lv + " · " + esc(K.L(K.G().name)) + " · " + S.xp + ' XP</p><div class="bar"><i style="width:' + Math.round(lv.p * 100) + '%"></i></div>' +
      '<div class="chips">' + '<span class="chip">' + E("🔥", "xs") + " " + S.streak + "</span><span class='chip'>" + E("🛡️", "xs") + " " + S.shields + "</span><span class='chip'>" + E("📚", "xs") + " " + K.learnedCount() + "</span><span class='chip'>" + E("🪙", "xs") + " " + S.coins + "</span></div></div></section>" +
      '<div class="seg tabs">' + [["stats", Z("学习报告", "Report")], ["badges", T("badges")], ["shop", T("shop")], ["set", T("settings")]].map(function (t) { return '<button data-tab="' + t[0] + '" class="' + (meTab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + "</div><div class='tabbody'></div>";
    view.innerHTML = h;
    M3.mount($(".momo-slot", view)); M3.play("wave");
    $$("[data-tab]", view).forEach(function (b) { b.onclick = function () { meTab = b.dataset.tab; Sound.fx("tap"); vMe(); }; });
    var tb = $(".tabbody", view);
    ({ stats: tabStats, badges: tabBadges, shop: tabShop, set: tabSet })[meTab](tb);
  }
  function tabStats(tb) {
    var SK = [["认", Z("认词", "Words")], ["听", Z("听力", "Listening")], ["说", Z("口语", "Speaking")], ["读", Z("阅读", "Reading")], ["写", Z("写作", "Writing")], ["语法", Z("语法", "Grammar")]];
    var vals = SK.map(function (s) { var v = S.skill[s[0]]; return v && v[1] ? v[0] / v[1] : 0; });
    var days = []; for (var i = 6; i >= 0; i--) { var d = new Date(); d.setDate(d.getDate() - i); var k = K.day(d); days.push({ l: (d.getMonth() + 1) + "/" + d.getDate(), v: (S.days[k] || {}).xp || 0, m: (S.days[k] || {}).min || 0 }); }
    var mx = Math.max(S.set.goal, Math.max.apply(null, days.map(function (x) { return x.v; })));
    var mins = 0; Object.keys(S.days).forEach(function (k) { mins += S.days[k].min || 0; });
    tb.innerHTML = '<div class="kpis">' + [[Z("学习时长", "Minutes"), mins, "⏱️"], [T("wordsLearned"), K.learnedCount(), "📚"], [Z("已掌握", "Mastered"), K.mastered(), "🏆"], [Z("最长连续", "Best streak"), S.bestStreak, "🔥"]].map(function (k) { return '<div class="kpi card">' + E(k[2], "mid") + "<b>" + k[1] + "</b><span>" + k[0] + "</span></div>"; }).join("") + "</div>" +
      '<div class="pgrid2"><div class="card"><h3>' + Z("能力雷达", "Skills") + "</h3>" + radar(SK.map(function (s) { return s[1]; }), vals) + '</div><div class="card"><h3>' + Z("近 7 天经验", "Last 7 days") + '</h3><div class="week">' +
      days.map(function (x) { return '<div><span class="v">' + x.v + '</span><i style="height:' + Math.max(4, x.v / mx * 140) + 'px" class="' + (x.v >= S.set.goal ? "hit" : "") + '"></i><small>' + x.l + "</small></div>"; }).join("") + "</div></div></div>" +
      '<div class="card"><h3>' + Z("各年级进度", "Progress by grade") + "</h3>" + EP.grades.map(function (g) { var p = K.gradeProgress(g.id); return '<div class="grow"><span>' + E(g.deco, "xs") + " " + esc(K.L(g.name)) + '</span><div class="bar"><i style="width:' + Math.round(p * 100) + '%"></i></div><span>' + Math.round(p * 100) + "%</span></div>"; }).join("") + "</div>" +
      '<div class="card advice"><h3>' + E("💡", "xs") + " " + Z("学习建议", "Tips") + "</h3><p>" + advice(SK, vals) + '</p><button class="btn sm ghost" data-copy>' + E("📋", "xs") + " " + Z("复制学习报告", "Copy report") + "</button></div>";
    $("[data-copy]", tb).onclick = function () {
      var t = S.nick + " · " + K.L(K.G().name) + " · Lv." + K.level().lv + "\n" + Z("连续学习 ", "Streak ") + S.streak + Z(" 天，已学单词 ", " days, words ") + K.learnedCount() + Z("，掌握 ", ", mastered ") + K.mastered() + "\n" + SK.map(function (s, i) { return s[1] + " " + Math.round(vals[i] * 100) + "%"; }).join(" · ");
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { K.toast(Z("已复制", "Copied")); }, function () { K.toast(t, 5000); });
    };
  }
  function advice(SK, vals) {
    var have = vals.some(function (v) { return v > 0; });
    if (!have) return Z("先完成几节课，Momo 会根据孩子的表现给出建议。", "Finish a few lessons and Momo will suggest what to focus on.");
    var mi = 0; vals.forEach(function (v, i) { if (v < vals[mi]) mi = i; });
    var tips = { "认": Z("多做“单词”关和复习，坚持每天清空待复习单词。", "Do the Words steps and clear your daily review."), "听": Z("每次先听再看，用“慢速”按钮多听几遍。", "Listen before reading; use the slow button."),
      "说": Z("每天和外国小伙伴聊 5 句，大声跟读比默读有效得多。", "Chat 5 lines a day with a friend and read aloud."), "读": Z("阅读时点不认识的单词，读完再大声朗读一遍。", "Tap unknown words, then read the story aloud."),
      "写": Z("写作先用句子框架，再试着加一句自己的话。", "Start with the sentence frame, then add your own idea."), "语法": Z("先看语法卡的要点，再做题；错题会在课末再出现。", "Read the grammar card first; missed items come back.") };
    return Z("目前最需要加强：", "Focus on: ") + "<b>" + SK[mi][1] + "</b>。" + tips[SK[mi][0]];
  }
  function radar(labels, vals) {
    var n = labels.length, cx = 130, cy = 120, r = 88, pts = function (k) { return vals.map(function (v, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return (cx + Math.cos(a) * r * k(v)) + "," + (cy + Math.sin(a) * r * k(v)); }).join(" "); };
    var grid = [0.25, 0.5, 0.75, 1].map(function (s) { return '<polygon points="' + pts(function () { return s; }) + '" fill="none" stroke="var(--line)"/>'; }).join("");
    var lab = labels.map(function (l, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return '<text x="' + (cx + Math.cos(a) * (r + 22)) + '" y="' + (cy + Math.sin(a) * (r + 18) + 4) + '" text-anchor="middle" font-size="12" fill="currentColor">' + esc(l) + " " + Math.round(vals[i] * 100) + "</text>"; }).join("");
    return '<svg class="radar" viewBox="0 0 260 240" role="img">' + grid + '<polygon points="' + pts(function (v) { return Math.max(0.04, v); }) + '" fill="color-mix(in srgb, var(--g1) 35%, transparent)" stroke="var(--g1)" stroke-width="3"/>' + lab + "</svg>";
  }
  function tabBadges(tb) {
    tb.innerHTML = '<div class="badges">' + BADGES.map(function (b) { var got = S.badges[b.id]; return '<div class="bdg card ' + (got ? "" : "lock") + '"><span class="m">' + E(b.e, "big") + "</span><b>" + esc(K.L(b.n)) + "</b><small>" + esc(K.L(b.d)) + "</small>" + (got ? '<small class="muted">' + got + "</small>" : "") + "</div>"; }).join("") + "</div>";
  }
  function tabShop(tb) {
    function item(list, kind) { return list.map(function (x) { var own = S.owned.indexOf(x.id) >= 0, on = S[kind] === x.id; return '<button class="item card ' + (on ? "on" : "") + '" data-k="' + kind + '" data-id="' + x.id + '">' + (x.c ? '<span class="sw" style="background:' + x.c + '"></span>' : E(x.e, "mid")) + "<b>" + esc(K.L(x.n)) + "</b><small>" + (on ? "✓" : own ? Z("已拥有", "Owned") : E("🪙", "xs") + " " + x.p) + "</small></button>"; }).join(""); }
    tb.innerHTML = '<h3>' + Z("Momo 的颜色", "Momo colors") + '</h3><div class="items">' + item(SKINS, "skin") + "</div><h3>" + Z("配饰", "Accessories") + '</h3><div class="items">' + item(ACCS, "acc") + "</div>" +
      "<h3>" + Z("道具", "Power-ups") + '</h3><div class="items"><button class="item card" data-shield>' + E("🛡️", "mid") + "<b>" + Z("连胜护盾", "Streak shield") + "</b><small>" + Z("漏学一天也不断连胜", "Protects your streak for a day") + "</small><small>" + E("🪙", "xs") + " " + SHIELD_PRICE + "</small></button></div>";
    $$("[data-k]", tb).forEach(function (b) {
      b.onclick = function () {
        var kind = b.dataset.k, list = kind === "skin" ? SKINS : ACCS, x = list.find(function (y) { return y.id === b.dataset.id; });
        if (S.owned.indexOf(x.id) < 0) { if (S.coins < x.p) { Sound.fx("wrong"); K.toast(Z("金币不够，还差 ", "Need ") + (x.p - S.coins) + " 🪙"); return; } S.coins -= x.p; S.owned.push(x.id); Sound.fx("coin"); }
        S[kind] = x.id; K.save(); applyLook(); M3.play("dance"); renderTop(); vMe();
      };
    });
    $("[data-shield]", tb).onclick = function () { if (S.coins < SHIELD_PRICE) { Sound.fx("wrong"); K.toast(Z("金币不够", "Not enough coins")); return; } S.coins -= SHIELD_PRICE; S.shields++; Sound.fx("coin"); K.save(); renderTop(); vMe(); };
  }
  function tabSet(tb) {
    var st = S.set, api = Sound.api;
    tb.innerHTML = '<div class="card set">' +
      "<label>" + T("uiLang") + '<select data-s="ui"><option value="zh">中文</option><option value="en">English</option></select></label>' +
      "<label>" + T("accent") + '<select data-s="accent"><option value="en-US">🇺🇸 American</option><option value="en-GB">🇬🇧 British</option></select></label>' +
      "<label>" + T("rate") + '<select data-s="rate"><option value="0.8">0.8×</option><option value="1">1×</option><option value="1.1">1.1×</option></select></label>' +
      "<label>" + T("goal") + '<select data-s="goal"><option value="15">15 XP</option><option value="30">30 XP</option><option value="50">50 XP</option><option value="80">80 XP</option></select></label>' +
      "<label>" + T("sfx") + '<button class="switch ' + (st.sfx ? "on" : "") + '" data-sw="sfx"></button></label>' +
      "<label>" + T("unlockAll") + '<button class="switch ' + (st.unlockAll ? "on" : "") + '" data-sw="unlockAll"></button></label>' +
      '</div><div class="card"><h3>' + Z("AI 与语音服务状态", "AI & voice services") + "</h3>" +
      '<p>' + E(api.ai ? "✅" : "⚪", "xs") + " Claude " + Z("情景对话 / 作文批改", "chat & writing feedback") + "：" + (api.ai ? Z("已开启", "on") : Z("未连接（使用内置对话与规则批改）", "offline (built-in)")) + "</p>" +
      "<p>" + E(Sound.libSize() ? "✅" : "⚪", "xs") + " " + Z("离线标准发音库", "Offline standard voice library") + "：" + Sound.libSize() + " " + Z("条神经语音（成人 / 童声，美式 / 英式 / 中文）", "neural clips (adult/kid, US/UK/Chinese)") + "</p>" +
      "<p>" + E(api.tts ? "✅" : "⚪", "xs") + " Azure " + Z("神经语音（标准母语童声）", "neural voices") + "：" + (api.tts ? Z("已开启", "on") : Z("未连接（使用离线发音库）", "offline (voice library)")) + "</p>" +
      "<p>" + E(api.assess ? "✅" : "⚪", "xs") + " Azure " + Z("发音评测", "pronunciation scoring") + "：" + (api.assess ? Z("已开启", "on") : Z("未连接（使用浏览器识别打分）", "offline (browser recognition)")) + "</p>" +
      '<p class="muted small">' + Z("所有学习数据只保存在本机浏览器。", "Progress is stored only in this browser.") + '</p><button class="btn ghost sm" data-h="parents">' + E("🛡️", "xs") + " " + Z("家长中心：用时管理 / 会员", "Parents: screen time & plans") + '</button> <button class="btn ghost sm" data-h="feedback">' + E("💌", "xs") + " " + Z("意见反馈", "Feedback") + '</button> <button class="btn ghost sm" data-reset>' + T("resetAll") + "</button></div>";
    $$("[data-s]", tb).forEach(function (s) { s.value = String(st[s.dataset.s]); s.onchange = function () { var v = s.value; st[s.dataset.s] = /^[\d.]+$/.test(v) ? +v : v; Sound.opts.lang = st.accent; Sound.opts.rate = st.rate; K.save(); renderTop(); if (s.dataset.s === "ui") vMe(); else Sound.say("Hello! This is how I sound."); }; });
    $$("[data-sw]", tb).forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.sw;
        var flip = function () { st[k] = !st[k]; Sound.opts.sfx = st.sfx; K.save(); vMe(); };
        if (k === "unlockAll" && !st[k]) parentGate(flip); else flip();
      };
    });
    $$("[data-h]", tb).forEach(function (b) { b.onclick = function () { App.go(b.dataset.h); }; });
    $("[data-reset]", tb).onclick = function () { parentGate(function () { if (confirm(Z("确定清除所有学习数据？", "Erase all progress?"))) { K.reset(); location.hash = "onboard"; location.reload(); } }); };
  }
  function parentGate(ok) {
    var a = 6 + Math.floor(Math.random() * 7), b = 6 + Math.floor(Math.random() * 7);
    K.modal(E("👨‍👩‍👧", "big") + "<h2>" + Z("家长验证", "Parents only") + '</h2><p class="en big2">' + a + " × " + b + ' = ?</p><input class="tin en" inputmode="numeric"><div class="row"><button class="btn" data-ok>' + T("ok") + "</button></div>", function (m) {
      var i = $("input", m); i.focus();
      $("[data-ok]", m).onclick = function () { if (+i.value === a * b) { m.close(); ok(); } else { Sound.fx("wrong"); i.value = ""; } };
    });
  }

  /* ================= 启动 ================= */
  renderTop();
  route();
  Sound.ready.then(function () { K.flush(); renderTop(); if (document.body.dataset.view === "me" || document.body.dataset.view === "talk") route(); });
})();
