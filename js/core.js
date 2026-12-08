/* =========================================================
 * MoMo English Planet · 核心层
 * 工具函数 · 存档 · 多语言界面 · 3D 图标 · 课程索引 · 解锁规则 · 间隔复习(SRS) · 奖励 · 通用弹窗
 * ========================================================= */
(function () {
  "use strict";
  var K = window.K = {};
  var EP = window.EP, Sound = window.Sound;

  /* ================= 工具 ================= */
  K.$ = function (s, r) { return (r || document).querySelector(s); };
  K.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  K.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  K.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  K.sample = function (a, n) { return K.shuffle(a).slice(0, n); };
  K.pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  K.el = function (html) { var t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild; };
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  K.day = function (d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  K.dayNum = function (d) { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };

  /* ================= 3D 图标（Fluent Emoji 3D） ================= */
  var MAP = window.EMOJI_MAP || {};
  var PACK = window.EMOJI_PACK || {}; // 可选：内联 data URI（用于文件数受限的托管环境）
  K.E = function (e, cls) {
    if (!e) return "";
    var f = MAP[e];
    if (!f) return '<span class="emo ' + (cls || "") + '" aria-hidden="true">' + e + "</span>";
    return '<img class="emo ' + (cls || "") + '" src="' + (PACK[f] || "img/e/" + f + ".webp") + '" alt="" draggable="false" loading="lazy" onerror="this.outerHTML=\'<span class=&quot;emo ' + (cls || "") + '&quot;>' + e + '</span>\'">';
  };

  /* ================= 存档 ================= */
  var KEY = "momo-english-v2";
  var DEF = {
    v: 2, onboarded: false, nick: "", grade: 1, age: 0,
    xp: 0, coins: 50, coinsTotal: 50, gems: 0,
    streak: 0, lastDay: "", bestStreak: 0, shields: 0,
    done: {}, nodeAcc: {}, srs: {}, wrong: {}, skill: {}, cnt: {}, days: {}, badges: {}, talks: {},
    owned: ["sky", "none"], skin: "sky", acc: "none", friend: "lily",
    set: { ui: "zh", accent: "en-US", rate: 1, sfx: true, goal: 30, unlockAll: false, voiceMode: "auto", native: "Chinese", limit: 0, eye: true }
  };
  var S;
  K.load = function () {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    S = JSON.parse(JSON.stringify(DEF));
    if (d && typeof d === "object") Object.keys(d).forEach(function (k) { S[k] = d[k]; });
    S.set = Object.assign({}, DEF.set, S.set || {});
    K.S = S;
    Sound.opts.lang = S.set.accent; Sound.opts.rate = S.set.rate; Sound.opts.sfx = S.set.sfx; Sound.opts.voiceMode = S.set.voiceMode;
    return S;
  };
  K.save = function () { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  K.reset = function () { localStorage.removeItem(KEY); K.load(); };
  K.load();
  if (!S.onboarded && !S.nick && navigator.language && !/^zh/i.test(navigator.language)) S.set.ui = "en";

  /* ================= 界面多语言 ================= */
  var I18N = {
    zh: {
      nmap: "地图", nphonics: "拼读", ntheater: "剧场", ntalk: "伙伴", home: "首页", map: "学习地图", phonics: "自然拼读", theater: "小剧场", talk: "外教伙伴", games: "游戏", review: "复习", me: "我的", parent: "家长", shop: "装扮", badges: "成就",
      start: "开始", cont: "继续学习", next: "下一题", check: "检查", skip: "跳过", again: "再来一次", close: "关闭", ok: "好的", back: "返回",
      locked: "完成上一关后解锁", unitTest: "单元测验", pass: "通过", passNeed: "正确率达到 70% 解锁下一单元",
      right: ["太棒了！", "答对啦！", "Excellent!", "真厉害！", "Great job!", "Perfect!"], wrong: "再想想～正确答案是：",
      listen: "听一听", slow: "慢速", speakNow: "点麦克风，大声说", tapToSpeak: "按下说话", listening: "正在听……", selfCheck: "我读好了", noMic: "没有检测到麦克风，大声跟读后点“我读好了”",
      dailyGoal: "今日目标", streak: "连续天数", wordsLearned: "已学单词", dueReview: "待复习", reviewNow: "立即复习", noReview: "今天没有需要复习的单词，太棒了！",
      chooseGrade: "选择年级星球", placement: "测一测我的水平", lessonDone: "闯关成功！", lessonFail: "还差一点点！",
      xp: "经验", coins: "金币", acc: "正确率", combo: "连对",
      nodes: ["单词 I", "单词 II", "拼读", "语法", "口语", "阅读", "写作", "测验"],
      nodeDesc: ["认识前 5 个核心词", "学会后 5 个核心词", "自然拼读 / 构词法", "句型与语法规则", "和外国小伙伴对话", "读懂短文", "动手写句子", "综合测验 ≥70% 过关"],
      freeTalk: "自由聊天", aiOff: "离线模式：使用内置对话", hint: "提示", typeHere: "用英文输入，或点麦克风说话……", send: "发送",
      yourTurn: "轮到你说", say: "说", writeHere: "在这里写英语……", submit: "提交", model: "范文", feedback: "批改",
      settings: "设置", uiLang: "界面语言", accent: "发音口音", rate: "语速", sfx: "音效", goal: "每日目标", unlockAll: "解锁全部关卡（家长）", resetAll: "清除学习数据",
      friendsTitle: "我的外国小伙伴", friendsSub: "每位小伙伴都有标准的母语口音，陪你练习真实对话", chatWith: "和 TA 聊天", from: "来自"
    },
    en: {
      nmap: "Learn", nphonics: "Phonics", ntheater: "Theater", ntalk: "Talk", home: "Home", map: "Learn", phonics: "Phonics", theater: "Theater", talk: "Friends", games: "Games", review: "Review", me: "Me", parent: "Parents", shop: "Closet", badges: "Badges",
      start: "Start", cont: "Continue", next: "Next", check: "Check", skip: "Skip", again: "Try again", close: "Close", ok: "OK", back: "Back",
      locked: "Finish the previous step to unlock", unitTest: "Unit test", pass: "Passed", passNeed: "Score 70% to unlock the next unit",
      right: ["Awesome!", "Correct!", "Excellent!", "Amazing!", "Great job!", "Perfect!"], wrong: "Not quite. The answer is:",
      listen: "Listen", slow: "Slow", speakNow: "Tap the mic and speak", tapToSpeak: "Tap to speak", listening: "Listening…", selfCheck: "I said it", noMic: "No microphone found. Say it out loud, then tap “I said it”.",
      dailyGoal: "Daily goal", streak: "Day streak", wordsLearned: "Words learned", dueReview: "To review", reviewNow: "Review now", noReview: "Nothing to review today. Great!",
      chooseGrade: "Choose your grade", placement: "Placement check", lessonDone: "Lesson complete!", lessonFail: "Almost there!",
      xp: "XP", coins: "Coins", acc: "Accuracy", combo: "Combo",
      nodes: ["Words I", "Words II", "Sounds", "Grammar", "Speak", "Read", "Write", "Test"],
      nodeDesc: ["First 5 key words", "Next 5 key words", "Phonics & word power", "Patterns & grammar", "Talk with a friend", "Read a story", "Write sentences", "Score 70% to pass"],
      freeTalk: "Free talk", aiOff: "Offline mode: built-in chat", hint: "Hint", typeHere: "Type in English or tap the mic…", send: "Send",
      yourTurn: "Your turn", say: "Say", writeHere: "Write in English here…", submit: "Submit", model: "Model text", feedback: "Feedback",
      settings: "Settings", uiLang: "App language", accent: "Accent", rate: "Speed", sfx: "Sound effects", goal: "Daily goal", unlockAll: "Unlock all steps (parents)", resetAll: "Reset progress",
      friendsTitle: "My friends around the world", friendsSub: "Native-accent friends to practise real conversations", chatWith: "Chat", from: "From"
    }
  };
  K.T = function (k) { var d = I18N[S.set.ui] || I18N.zh; return d[k] != null ? d[k] : (I18N.zh[k] != null ? I18N.zh[k] : k); };
  K.L = function (o) { return o == null ? "" : typeof o === "string" ? o : (o[S.set.ui] || o.zh || o.en); };
  K.zhOn = function () { return S.set.ui === "zh"; };

  /* ================= 课程索引 ================= */
  function words(str) { return str.split(";").map(function (x, i) { var p = x.split("|"); return { en: p[0], zh: p[1], e: p[2], i: i }; }); }
  K.grades = EP.grades;
  EP.grades.forEach(function (gr) {
    gr.units.forEach(function (u, ui) {
      u.gid = gr.id; u.ui = ui; u.items = words(u.w);
      u.items.forEach(function (it) { it.g = gr.id; it.u = ui; it.key = gr.id + ":" + ui + ":" + it.i; });
      u.ph = (EP.phonics[gr.id] || [])[ui];
      if (u.ph) u.phon = { title: u.ph[0], rule: u.ph[1], ipa: u.ph[2], items: words(u.ph[3]),
        groups: u.ph[4].split("|").map(function (gp) { var k = gp.indexOf(":"); var body = gp.slice(k + 1); return { label: gp.slice(0, k), items: (body.indexOf(",") >= 0 ? body.split(",") : body.split(/\s+/)).map(function (s) { return s.trim(); }).filter(Boolean) }; }) };
    });
  });
  K.G = function (g) { return EP.grades[(g || S.grade) - 1]; };
  K.U = function (g, u) { return K.G(g).units[u]; };
  K.char = function (id) { return EP.chars[id] || EP.chars.lily; };
  K.stageOf = function (g) { return EP.stages.find(function (s) { return s.grades.indexOf(g) >= 0; }); };
  /* 全部单词词典（查词/复习用） */
  K.dict = {};
  EP.grades.forEach(function (gr) { gr.units.forEach(function (u) { u.items.forEach(function (it) { var k = it.en.toLowerCase(); if (!K.dict[k]) K.dict[k] = it; }); }); });
  K.itemByKey = function (key) { var p = key.split(":"); var u = K.U(+p[0], +p[1]); return u && u.items[+p[2]]; };

  /* ================= 关卡解锁 ================= */
  K.NODES = 8;
  K.NODE_IC = ["🔤", "🧸", "🔊", "🧩", "💬", "📖", "✍️", "🏆"];
  K.nk = function (g, u, n) { return g + "-" + u + "-" + n; };
  K.stars = function (g, u, n) { return S.done[K.nk(g, u, n)] || 0; };
  K.unitPassed = function (g, u) { return K.stars(g, u, 7) > 0; };
  K.unlocked = function (g, u, n) {
    if (S.set.unlockAll) return true;
    if (n > 0) return K.stars(g, u, n - 1) > 0;
    return u === 0 || K.unitPassed(g, u - 1);
  };
  K.unitProgress = function (g, u) { var d = 0; for (var n = 0; n < K.NODES; n++) if (K.stars(g, u, n)) d++; return d; };
  K.gradeProgress = function (g) { var d = 0; K.G(g).units.forEach(function (_, u) { d += K.unitProgress(g, u); }); return d / (K.G(g).units.length * K.NODES); };
  K.nextNode = function (g) {
    g = g || S.grade;
    var units = K.G(g).units;
    for (var u = 0; u < units.length; u++) for (var n = 0; n < K.NODES; n++) if (!K.stars(g, u, n) && K.unlocked(g, u, n)) return { g: g, u: u, n: n };
    return null;
  };

  /* ================= 间隔复习 SRS（莱特纳盒子） ================= */
  var IV = [0, 1, 2, 4, 7, 15, 30, 60];
  K.srsAdd = function (it) { if (!S.srs[it.key]) S.srs[it.key] = { b: 0, due: K.dayNum() + 1, n: 0 }; };
  K.srsGrade = function (key, ok) {
    var r = S.srs[key] || (S.srs[key] = { b: 0, due: 0, n: 0 });
    r.n++;
    if (ok) { r.b = Math.min(IV.length - 1, r.b + 1); delete S.wrong[key]; }
    else { r.b = Math.max(0, r.b - 2); S.wrong[key] = (S.wrong[key] || 0) + 1; }
    r.due = K.dayNum() + (ok ? IV[r.b] : 0) + (ok ? 0 : 1);
  };
  K.srsDue = function () { var t = K.dayNum(); return Object.keys(S.srs).filter(function (k) { return S.srs[k].due <= t && K.itemByKey(k); }); };
  K.learnedCount = function () { return Object.keys(S.srs).length; };
  K.mastered = function () { return Object.keys(S.srs).filter(function (k) { return S.srs[k].b >= 4; }).length; };

  /* ================= 奖励 & 每日 ================= */
  K.today = function () { var d = K.day(); return S.days[d] || (S.days[d] = { xp: 0, min: 0, lessons: 0 }); };
  K.touchStreak = function () {
    var t = K.day();
    if (S.lastDay === t) return false;
    var y = new Date(); y.setDate(y.getDate() - 1);
    if (S.lastDay === K.day(y)) S.streak++;
    else if (S.lastDay && S.shields > 0) { S.shields--; S.streak++; }
    else S.streak = 1;
    S.lastDay = t; S.bestStreak = Math.max(S.bestStreak, S.streak);
    return true;
  };
  K.gain = function (xp, coins) {
    S.xp += xp; S.coins += coins; S.coinsTotal += coins;
    var d = K.today(); d.xp += xp;
    var ns = K.touchStreak();
    K.save(); K.onStats && K.onStats();
    return ns;
  };
  K.level = function () { var lv = Math.floor(Math.sqrt(S.xp / 50)) + 1, cur = Math.pow(lv - 1, 2) * 50, nxt = Math.pow(lv, 2) * 50; return { lv: lv, p: (S.xp - cur) / (nxt - cur), need: nxt - S.xp }; };
  K.skill = function (k, ok) { var s = S.skill[k] || (S.skill[k] = [0, 0]); s[1]++; if (ok) s[0]++; };

  /* ================= 通用 UI ================= */
  /* ---------- 家长反馈 / 订阅预约：提交到配置的地址，失败时存入本机待发队列，下次打开自动补发 ---------- */
  var CFG = window.MOMO_CONFIG || {};
  K.endpoint = function () { return CFG.feedbackUrl || (window.Sound && Sound.api.server && Sound.api.feedback ? "api/feedback" : ""); };
  K.send = function (kind, data) {
    var rec = Object.assign({ kind: kind, at: Date.now(), meta: { grade: String(S.grade), ui: S.set.ui, ver: CFG.version || "" } }, data);
    S.outbox = (S.outbox || []).concat([rec]).slice(-50); K.save();
    return K.flush().then(function () { return { sent: !(S.outbox || []).some(function (x) { return x === rec || x.at === rec.at; }) }; });
  };
  K.flush = function () {
    var url = K.endpoint(), box = S.outbox || [];
    if (!url || !box.length) return Promise.resolve();
    return box.reduce(function (p, rec) {
      return p.then(function () {
        return fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(rec) })
          .then(function (r) { if (r.ok || r.status === 400) { S.outbox = (S.outbox || []).filter(function (x) { return x.at !== rec.at; }); K.save(); } });
      });
    }, Promise.resolve()).catch(function () {});
  };
  /* ---------- 会员权益（支付接通前 paywall=false，全部开放）---------- */
  K.PLANS = {
    free: ["units1", "games", "review", "phonics1"],
    starter: ["units1", "games", "review", "phonics", "lowGrades"],
    plus: ["units1", "games", "review", "phonics", "lowGrades", "allUnits", "assess", "friends", "report"],
    pro: ["units1", "games", "review", "phonics", "lowGrades", "allUnits", "assess", "friends", "report", "aiChat", "aiWrite"]
  };
  K.plan = function () { return (S.sub && S.sub.status === "active" && K.PLANS[S.sub.plan]) ? S.sub.plan : "free"; };
  K.can = function (f) { return !CFG.paywall || K.PLANS[K.plan()].indexOf(f) >= 0; };
  K.gate = function (f, ok) { if (K.can(f)) return ok(); window.App && App.go("plans"); };

  K.toast = function (msg, ms) { var t = K.el('<div class="toast" role="status"></div>'); t.innerHTML = msg; document.body.appendChild(t); setTimeout(function () { t.parentNode && t.parentNode.removeChild(t); }, ms || 2200); };
  K.modal = function (html, onMount, cls) {
    var m = K.el('<div class="modal" role="dialog" aria-modal="true"><div class="mbox ' + (cls || "") + '">' + html + "</div></div>");
    document.body.appendChild(m);
    m.close = function () { m.parentNode && m.parentNode.removeChild(m); };
    m.addEventListener("click", function (e) { if (e.target === m) m.close(); });
    onMount && onMount(m);
    return m;
  };
  var cf, cx, parts = [], cfOn = false;
  K.confetti = function (n) {
    cf = cf || K.$("#confetti"); cx = cx || cf.getContext("2d");
    cf.width = innerWidth; cf.height = innerHeight;
    var cols = ["#ff5f9e", "#ffcf3a", "#2fd39a", "#3b8bff", "#b79bff", "#ff8a3d"];
    for (var i = 0; i < (n || 140); i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: Math.random() * 6 + 4, c: K.pick(cols), a: Math.random() * 6, s: Math.random() < .3 });
    if (!cfOn) { cfOn = true; requestAnimationFrame(loop); }
  };
  function loop() {
    cx.clearRect(0, 0, cf.width, cf.height);
    parts = parts.filter(function (p) { return p.y < cf.height + 20; });
    parts.forEach(function (p) {
      p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += .15;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c;
      if (p.s) { cx.font = p.r * 3 + "px sans-serif"; cx.fillText("★", 0, 0); } else cx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 1.6);
      cx.restore();
    });
    if (parts.length) requestAnimationFrame(loop); else { cfOn = false; cx.clearRect(0, 0, cf.width, cf.height); }
  }
  K.theme = function (g) { var gr = K.G(g); var r = document.documentElement.style; r.setProperty("--g1", gr.c1); r.setProperty("--g2", gr.c2); r.setProperty("--ring", gr.ring); };

  /* 外国小伙伴头像（3D 图标 + 国旗 + 说话动画） */
  K.avatar = function (id, size) {
    var c = K.char(id);
    return '<span class="kid ' + (size || "") + '" data-kid="' + id + '" style="--kc:' + c.color + '">' + K.E(c.face, "kface") + '<span class="kflag">' + K.E(c.flag) + "</span></span>";
  };
  Sound.onTalk = function (ch, secs) {
    if (!ch) return;
    K.$$('.kid[data-kid]').forEach(function (k) {
      if (K.char(k.dataset.kid) !== ch) return;
      k.classList.add("talking"); clearTimeout(k._t); k._t = setTimeout(function () { k.classList.remove("talking"); }, secs * 1000);
    });
  };
  /* 朗读按钮：data-say="text" data-char="id" */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-say]");
    if (!b) return;
    e.stopPropagation();
    b.classList.remove("ping"); void b.offsetWidth; b.classList.add("ping");
    Sound.say(b.dataset.say, { char: b.dataset.char ? K.char(b.dataset.char) : null, slow: b.hasAttribute("data-slow") });
  }, true);
  /* 中文朗读：data-zsay="中文" [data-kid] */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-zsay]");
    if (!b) return;
    e.stopPropagation();
    Sound.sayZh(b.dataset.zsay, b.hasAttribute("data-kid"));
  }, true);
  K.spk = function (text, ch, cls) { return '<button class="spk ' + (cls || "") + '" data-say="' + K.esc(text) + '"' + (ch ? ' data-char="' + ch + '"' : "") + ' aria-label="play">' + K.E("🔊") + "</button>"; };
  K.slowSpk = function (text, ch) { return '<button class="spk slow" data-slow data-say="' + K.esc(text) + '"' + (ch ? ' data-char="' + ch + '"' : "") + ' aria-label="slow">' + K.E("🐢") + "</button>"; };
})();
