/* =========================================================
 * 课程引擎：把“单元 × 关卡”编排成一节课（学 → 练 → 用），并负责播放每道题
 * 题型：learn 学词卡 · pickImg 听音选图 · pickWord 看图选词 · pickZh 词义 · match 配对 · spell 字母拼写 · type 键盘拼写
 *      speak 跟读评测 · phon 拼读规则卡 · phonListen 听音辨类 · sort 分类 · gcard 语法卡 · gq 语法题 · order 连词成句
 *      sentPick 听句选义 · dialog 情景对话 · passage 阅读 · rq 阅读题 · trace 描红 · write 写作
 * 机制：答错的题会在本课末尾再出现一次；连对有 combo；按正确率给 1–3 星；测验 ≥70% 才算通过。
 * ========================================================= */
(function () {
  "use strict";
  var K = window.K, Sound = window.Sound, $ = K.$, $$ = K.$$, esc = K.esc, E = K.E, T = K.T;
  var L = window.Lesson = {};

  /* ================= 编排 ================= */
  function distract(u, it, n) { return K.sample(u.items.filter(function (x) { return x.en !== it.en; }), n); }
  function sentFor(u, word) {
    var re = new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(s|es|ed|ing)?\\b", "i");
    var all = u.s.concat(u.d[1].map(function (d) { return [d[1], d[2]]; }));
    return all.find(function (s) { return re.test(s[0]); }) || null;
  }
  function spellEx(u, it) {
    if (/[^a-zA-Z' -]/.test(it.en) || it.en.length > 14) return { t: "pickWord", it: it, opts: distract(u, it, 3), sk: "写" };
    return { t: u.gid >= 5 ? "type" : "spell", it: it, sk: "写", gaps: u.gid <= 2 };
  }
  function wordsLesson(u, part) {
    var its = u.items.slice(part * 5, part * 5 + 5), ex = [], prac = [];
    its.forEach(function (it) { ex.push({ t: "learn", it: it, sent: sentFor(u, it.en) }); });
    its.forEach(function (it) {
      prac.push({ t: "pickImg", it: it, opts: distract(u, it, 3), sk: "听", key: it.key });
      prac.push({ t: "pickWord", it: it, opts: distract(u, it, 3), sk: "认", key: it.key });
    });
    if (K.zhOn() && u.gid >= 3) K.sample(its, 2).forEach(function (it) { prac.push({ t: "pickZh", it: it, opts: distract(u, it, 3), sk: "认", key: it.key }); });
    prac = K.shuffle(prac);
    prac.splice(4, 0, { t: "match", items: its, sk: "认" });
    K.sample(its, u.gid <= 2 ? 2 : 3).forEach(function (it) { prac.push(spellEx(u, it)); });
    K.sample(its, 2).forEach(function (it) { prac.push({ t: "speak", text: it.en, zh: it.zh, e: it.e, sk: "说" }); });
    return { learn: its, items: ex.concat(prac) };
  }
  function soundsLesson(u) {
    var p = u.phon, ex = [{ t: "phon", p: p }];
    var listenable = p.items.filter(function (it) { return /^[a-zA-Z' -]+$/.test(it.en); });
    K.sample(listenable, 4).forEach(function (it) { ex.push({ t: "pickImg", it: it, opts: K.sample(p.items.filter(function (x) { return x !== it; }), 3), sk: "听" }); });
    ex.push({ t: "sort", p: p, sk: "认" });
    K.sample(listenable, 2).forEach(function (it) { ex.push({ t: "speak", text: it.en, zh: it.zh, e: it.e, sk: "说" }); });
    if (u.gid <= 4) K.sample(listenable.filter(function (it) { return it.en.length <= 8 && it.en.indexOf(" ") < 0; }), 2).forEach(function (it) { ex.push({ t: "spell", it: it, sk: "写", gaps: u.gid <= 2 }); });
    return { items: ex };
  }
  function grammarLesson(u) {
    var ex = [{ t: "gcard", gr: u.g }];
    var qs = u.g[3].map(function (q) { return { t: "gq", q: q, sk: "语法" }; });
    ex = ex.concat(K.shuffle(qs));
    K.sample(u.s, 2).forEach(function (s) { ex.push({ t: "order", s: s, sk: "写" }); });
    K.sample(u.s, 2).forEach(function (s) { ex.push({ t: "sentPick", s: s, others: K.sample(u.s.filter(function (x) { return x !== s; }), 2), sk: "听" }); });
    return { items: ex };
  }
  function speakLesson(u) {
    var ex = [{ t: "dialog", d: u.d, sk: "说" }];
    K.sample(u.s, 2).forEach(function (s) { ex.push({ t: "speak", text: s[0], zh: s[1], sk: "说", char: u.d[0] }); });
    return { items: ex, char: u.d[0] };
  }
  function readLesson(u) {
    var ex = [{ t: "passage", r: u.r }];
    u.r[2].forEach(function (q) { ex.push({ t: "rq", r: u.r, q: q, sk: "读" }); });
    return { items: ex };
  }
  function writeLesson(u) {
    var ex = [];
    if (u.gid <= 2) {
      K.sample(u.items.filter(function (it) { return it.en.length <= 7 && /^[a-z]+$/i.test(it.en); }), 3).forEach(function (it) { ex.push({ t: "trace", it: it, sk: "写" }); });
    }
    var model = u.x[2].match(/[^.!?]+[.!?]/g) || [u.x[2]];
    model.slice(0, u.gid <= 2 ? 1 : 2).forEach(function (m) { if (m.trim().split(/\s+/).length >= 3) ex.push({ t: "order", s: [m.trim(), ""], sk: "写" }); });
    if (u.gid >= 2) ex.push({ t: "write", x: u.x, u: u, sk: "写" });
    else K.sample(u.items, 1).forEach(function (it) { ex.push(spellEx(u, it)); });
    return { items: ex };
  }
  function testLesson(u) {
    var ex = [];
    K.sample(u.items, 6).forEach(function (it, i) {
      var t = i % 3 === 0 ? spellEx(u, it) : { t: i % 3 === 1 ? "pickImg" : "pickWord", it: it, opts: distract(u, it, 3), sk: i % 3 === 1 ? "听" : "认" };
      t.key = it.key; ex.push(t);
    });
    var p = u.phon, li = p.items.filter(function (it) { return /^[a-zA-Z' -]+$/.test(it.en); });
    K.sample(li, 1).forEach(function (it) { ex.push({ t: "pickImg", it: it, opts: K.sample(p.items.filter(function (x) { return x !== it; }), 3), sk: "听" }); });
    K.sample(u.g[3], 3).forEach(function (q) { ex.push({ t: "gq", q: q, sk: "语法" }); });
    K.sample(u.r[2], 1).forEach(function (q) { ex.push({ t: "rq", r: u.r, q: q, sk: "读", showText: true }); });
    K.sample(u.s, 1).forEach(function (s) { ex.push({ t: "order", s: s, sk: "写" }); });
    ex = K.shuffle(ex);
    ex.forEach(function (e) { e.noRetry = true; });
    return { items: ex, test: true };
  }
  L.build = function (g, ui, n) {
    var u = K.U(g, ui), r;
    if (n === 0 || n === 1) r = wordsLesson(u, n);
    else if (n === 2) r = soundsLesson(u);
    else if (n === 3) r = grammarLesson(u);
    else if (n === 4) r = speakLesson(u);
    else if (n === 5) r = readLesson(u);
    else if (n === 6) r = writeLesson(u);
    else r = testLesson(u);
    r.g = g; r.u = ui; r.n = n; r.unit = u; r.char = r.char || u.d[0];
    r.title = T("nodes")[n] + " · " + u.t;
    return r;
  };
  /* ================= 自然拼读课 ================= */
  var GRAPHEMES = ["igh", "air", "ear", "ore", "tch", "sh", "ch", "th", "ng", "nk", "ck", "wh", "ph", "qu", "kn", "wr", "mb", "ee", "ea", "ai", "ay", "oa", "ow", "ie", "oo", "ue", "ew", "ar", "or", "er", "ir", "ur", "ou", "oi", "oy", "ff", "ll", "ss", "zz", "le"];
  L.pword = function (tok) {
    var P = window.PHONICS, raw = tok.replace(/\./g, ""), d = P.dict[raw] || P.dict[raw.toLowerCase()] || "", parts;
    if (tok.indexOf(".") >= 0) parts = tok.split(".");
    else { parts = []; for (var i = 0; i < raw.length;) { var g = GRAPHEMES.filter(function (x) { return raw.substr(i, x.length).toLowerCase() === x; })[0] || raw[i]; parts.push(raw.substr(i, g.length)); i += g.length; } }
    var magic = /^[^aeiou]*[aeiou][^aeiou]e$/i.test(raw) && parts.length >= 3 && parts[parts.length - 1] === "e";
    return { en: raw, parts: parts, zh: d.split("|")[0] || "", e: d.split("|")[1] || "", magic: magic, key: "ph:" + raw };
  };
  L.phLesson = function (id) {
    var P = window.PHONICS, lv, x;
    P.levels.forEach(function (l) { l.lessons.forEach(function (y) { if (y.id === id) { lv = l; x = y; } }); });
    return x ? { lv: lv, x: x } : null;
  };
  L.buildPhonics = function (id) {
    var f = L.phLesson(id), x = f.x, words = x.w.split(" ").map(L.pword), pics = words.filter(function (w) { return w.e; });
    var prev = [];  // 以前学过的词做干扰项
    window.PHONICS.levels.forEach(function (l) { l.lessons.forEach(function (y) { if (y.id < id) prev = prev.concat(y.w.split(" ").map(L.pword)); }); });
    var ex = x.g.map(function (g) { return { t: "psound", g: g, lv: f.lv }; });
    function near(w, o) {  // 和目标词共享的字母组合越多越像，逼孩子真正去拼读，而不是瞎猜
      var a = w.parts.map(function (p) { return p.toLowerCase(); }), b = o.parts.map(function (p) { return p.toLowerCase(); }), n = 0;
      b.forEach(function (p, i) { if (a[i] === p) n += 2; else if (a.indexOf(p) >= 0) n += 1; });
      return n - Math.abs(a.length - b.length);
    }
    K.sample(words, Math.min(3, words.length)).forEach(function (w) {
      var pool = words.concat(prev).filter(function (o, i, arr) { return o.en.toLowerCase() !== w.en.toLowerCase() && arr.findIndex(function (z) { return z.en === o.en; }) === i; });
      pool = K.shuffle(pool).sort(function (a, b) { return near(w, b) - near(w, a); });
      ex.push({ t: "pfind", w: w, opts: pool.slice(0, 2), sk: "听" });
    });
    K.sample(pics, Math.min(4, pics.length)).forEach(function (w) {
      var others = K.sample(pics.concat(prev.filter(function (o) { return o.e; })).filter(function (o) { return o.en !== w.en && o.e !== w.e; }), 2);
      if (others.length === 2) ex.push({ t: "pblend", w: w, opts: others, sk: "读" });
    });
    K.sample(words.filter(function (w) { return w.parts.length <= 6; }), 2).forEach(function (w) { ex.push({ t: "pbuild", w: w, sk: "写" }); });
    var np = words.filter(function (w) { return !w.e; }), nb = ex.filter(function (e) { return e.t === "pblend"; }).length;
    K.sample(np, Math.max(1, Math.min(3 - Math.min(2, nb), np.length))).forEach(function (w) { ex.push({ t: "pread", w: w, sk: "读" }); });
    if (x.tr) ex.push({ t: "ptricky", tr: x.tr.split(" ") });
    x.s.forEach(function (s) { ex.push({ t: "speak", text: s[0], zh: s[1], sk: "读" }); });
    return { items: ex, ph: id, title: Z("自然拼读", "Phonics") + " · " + x.t, char: "brown" };
  };

  /* 复习课：从 SRS 到期词中出题 */
  L.buildReview = function (keys) {
    var ex = [];
    keys.slice(0, 12).forEach(function (k, i) {
      var it = K.itemByKey(k); if (!it) return;
      var u = K.U(it.g, it.u);
      var t = i % 3 === 0 ? spellEx(u, it) : { t: i % 3 === 1 ? "pickImg" : "pickWord", it: it, opts: distract(u, it, 3), sk: "认" };
      t.key = it.key; t.review = true; ex.push(t);
    });
    return { items: K.shuffle(ex), review: true, title: T("review"), g: K.S.grade };
  };

  /* ================= 播放器 ================= */
  var cur = null;
  L.close = function () { if (cur) { Sound.stop(); cur.root.parentNode && cur.root.parentNode.removeChild(cur.root); cur = null; document.body.classList.remove("in-lesson"); } };
  L.play = function (les, onDone) {
    L.close();
    var root = K.el('<section class="stage" role="dialog" aria-modal="true">' +
      '<div class="shead"><button class="ibtn" data-x aria-label="close">✕</button><div class="bar"><i style="width:0"></i></div><span class="combo hide"></span></div>' +
      '<div class="sbody"></div><div class="sfoot"><div class="fb"></div><button class="btn big" data-go disabled>' + T("check") + "</button></div></section>");
    document.body.appendChild(root); document.body.classList.add("in-lesson");
    var st = cur = { root: root, les: les, q: les.items.slice(), i: 0, total: 0, right: 0, combo: 0, best: 0, retried: {}, t0: Date.now(), onDone: onDone };
    $("[data-x]", root).onclick = function () { if (st.i > 1 && !confirm(K.zhOn() ? "确定退出本课吗？进度不会保存。" : "Quit this lesson? Progress will be lost.")) return; L.close(); };
    show();
  };
  function scoredCount(st) { return st.q.filter(function (x) { return !isInfo(x); }).length; }
  function isInfo(ex) { return ex.t === "learn" || ex.t === "phon" || ex.t === "gcard" || ex.t === "passage" || ex.t === "psound" || ex.t === "ptricky"; }
  function show() {
    var st = cur; if (!st) return;
    var body = $(".sbody", st.root), foot = $(".sfoot", st.root), go = $("[data-go]", st.root);
    $(".bar i", st.root).style.width = Math.round(st.i / st.q.length * 100) + "%";
    if (st.i >= st.q.length) return finish();
    var ex = st.q[st.i];
    body.innerHTML = ""; body.scrollTop = 0;
    foot.className = "sfoot"; $(".fb", foot).innerHTML = "";
    go.disabled = true; go.textContent = T("check"); go.onclick = null; go.classList.remove("hide");
    var api = {
      ex: ex,
      /* 让底部按钮成为“检查”，fn 返回 true/false */
      check: function (fn) { go.disabled = false; go.textContent = T("check"); go.onclick = function () { var r = fn(); if (r != null) api.result(r.ok, r.ans, r.note); }; },
      disable: function () { go.disabled = true; },
      cont: function (label) { go.disabled = false; go.textContent = label || T("next"); go.onclick = function () { Sound.fx("tap"); st.i++; show(); }; },
      hideGo: function () { go.classList.add("hide"); },
      result: function (ok, ans, note) {
        if (api.done) return; api.done = true;
        var first = !st.retried[st.i];
        if (!ex.isRetry) { st.total++; if (ok) st.right++; }
        if (ex.sk) K.skill(ex.sk, ok);
        if (ex.key) K.srsGrade(ex.key, ok);
        if (ok) { st.combo++; st.best = Math.max(st.best, st.combo); Sound.fx(st.combo >= 3 && st.combo % 3 === 0 ? "combo" : "right"); }
        else { st.combo = 0; Sound.fx("wrong"); if (!ex.noRetry && !ex.isRetry && first) { var c = Object.assign({}, ex, { isRetry: true }); st.q.push(c); st.retried[st.i] = 1; } }
        var cb = $(".combo", st.root); cb.classList.toggle("hide", st.combo < 2); cb.innerHTML = E("🔥") + " " + st.combo;
        foot.className = "sfoot " + (ok ? "good" : "bad");
        var coach = K.avatar(st.les.char || "lily", "sm");
        $(".fb", foot).innerHTML = coach + '<div><b>' + (ok ? K.pick(T("right")) : T("wrong")) + "</b>" + (ans && !ok ? '<div class="ans">' + ans + "</div>" : "") + (note ? '<div class="note">' + note + "</div>" : "") + "</div>";
        if (ok && Math.random() < .5) Sound.say(K.pick(["Great!", "Awesome!", "Well done!", "Nice!", "Super!"]), { char: K.char(st.les.char || "lily") });
        api.cont();
      }
    };
    var r = R[ex.t];
    try { r(ex, body, api, st); } catch (e) { console.error(e); api.cont(); }
  }
  function finish() {
    var st = cur, les = st.les;
    var acc = st.total ? st.right / st.total : 1;
    var stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
    var passed = !les.test || acc >= 0.7;
    var S = K.S, xp = 0, coins = 0;
    if (passed) {
      xp = 10 + Math.round(acc * 10) + (les.test ? 10 : 0) + Math.min(10, st.best);
      coins = stars * 5 + (les.test ? 10 : 0);
      if (les.review) { xp = 5 + st.right * 2; coins = st.right; }
      if (les.ph) { S.phon = S.phon || {}; S.phon[les.ph] = Math.max(S.phon[les.ph] || 0, stars); }
      else if (!les.review) {
        var k = K.nk(les.g, les.u, les.n), prev = S.done[k] || 0;
        S.done[k] = Math.max(prev, stars);
        S.nodeAcc[k] = Math.max(S.nodeAcc[k] || 0, Math.round(acc * 100));
        (les.learn || []).forEach(K.srsAdd);
        if (les.n === 6) les.unit.items.forEach(K.srsAdd);
      }
      var ck = les.ph ? "phon" : les.review ? "review" : "n" + les.n; S.cnt[ck] = (S.cnt[ck] || 0) + 1;
      K.today().lessons++;
    }
    K.today().min += Math.max(1, Math.round((Date.now() - st.t0) / 60000));
    var newDay = K.gain(xp, coins);
    var badges = window.App && App.checkBadges ? App.checkBadges() : [];
    var done = st.onDone; L.close();
    if (passed) { Sound.fx("win"); K.confetti(passed && stars === 3 ? 220 : 120); }
    var ch = K.char(les.char || "lily");
    var h = '<img class="anim" src="img/anim/' + (passed ? (stars === 3 ? "star" : "party") : "clap") + '.webp" alt="" onerror="this.style.display=\'none\'">' +
      "<h2>" + (passed ? T("lessonDone") : T("lessonFail")) + "</h2>" +
      (les.test && !passed ? '<p class="muted">' + T("passNeed") + "</p>" : "") +
      '<div class="bigstars">' + [1, 2, 3].map(function (i) { return "<i>" + E("⭐") + "</i>"; }).join("") + "</div>" +
      '<div class="rewards"><span class="chip">' + E("🎯") + " " + T("acc") + " " + Math.round(acc * 100) + '%</span><span class="chip">' + E("⚡") + " +" + xp + " " + T("xp") + '</span><span class="chip">' + E("🪙") + " +" + coins + "</span>" +
      (st.best >= 3 ? '<span class="chip">' + E("🔥") + " " + T("combo") + " ×" + st.best + "</span>" : "") + "</div>" +
      (newDay ? '<p class="streakup">' + E("🔥") + " " + K.S.streak + " " + T("streak") + "!</p>" : "") +
      badges.map(function (b) { return '<p class="newbadge">' + E(b.e) + " " + esc(K.L(b.n)) + "</p>"; }).join("") +
      '<div class="row">' + (passed ? "" : '<button class="btn ghost" data-again>' + T("again") + "</button>") +
      (passed && les.n === 4 && !les.review ? '<button class="btn mint" data-talk>' + K.avatar(les.char, "xs") + " " + T("freeTalk") + "</button>" : "") +
      '<button class="btn" data-ok>' + T("cont") + "</button></div>";
    K.modal(h, function (m) {
      $$(".bigstars i", m).forEach(function (s, i) { if (passed && i < stars) setTimeout(function () { s.classList.add("on"); Sound.fx("star"); }, 300 + i * 260); });
      $("[data-ok]", m).onclick = function () { m.close(); done && done({ passed: passed, stars: stars, acc: acc }); };
      var a = $("[data-again]", m); if (a) a.onclick = function () { m.close(); L.play(les.review ? les : les.ph ? L.buildPhonics(les.ph) : L.build(les.g, les.u, les.n), done); };
      var t = $("[data-talk]", m); if (t) t.onclick = function () { m.close(); done && done({ passed: passed }); window.App && App.freeTalk(les.char, les.unit); };
      Sound.say(passed ? (stars === 3 ? "Perfect! You are a star!" : "Well done! Keep going!") : "Almost there. Let's try again!", { char: ch });
    }, "result");
  }

  /* ================= 题型渲染 ================= */
  var R = {};
  function img(it, cls) { return E(it.e, cls || "big"); }
  function gloss(z) { return K.zhOn() && z ? '<small class="gloss" data-zsay="' + esc(z) + '" title="听中文">' + esc(z) + "</small>" : ""; }
  function prompt(title, sub) {
    var zbtn = K.zhOn() && /[\u4e00-\u9fff]/.test(title) ? '<button class="zspk" data-zsay="' + esc(title) + '" data-kid aria-label="听中文提示">' + E("🔈", "xs") + "</button>" : "";
    return '<div class="prompt"><h3>' + title + zbtn + "</h3>" + (sub ? "<p>" + sub + "</p>" : "") + "</div>";
  }
  function Z(zh, en) { return K.zhOn() ? zh : en; }

  /* --- 学词卡 --- */
  R.learn = function (ex, body, api, st) {
    var it = ex.it, ch = st.les.char;
    body.innerHTML = prompt(Z("新单词", "New word")) +
      '<div class="lcard">' + '<div class="lpic">' + img(it, "huge flt") + "</div>" +
      '<div class="lword en">' + esc(it.en) + "</div>" + gloss(it.zh) +
      '<div class="lbtns">' + K.spk(it.en, ch, "big") + K.slowSpk(it.en, ch) + "</div>" +
      (ex.sent ? '<div class="lsent">' + K.spk(ex.sent[0], ch) + '<span><b class="en">' + hl(ex.sent[0], it.en) + "</b>" + gloss(ex.sent[1]) + "</span></div>" : "") + "</div>";
    setTimeout(function () { Sound.say(it.en, { char: K.char(ch) }); }, 250);
    api.cont(T("next"));
  };
  function hl(s, w) { var re = new RegExp("\\b(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\w*)", "i"); return esc(s).replace(re, "<mark>$1</mark>"); }

  /* --- 选择题通用 --- */
  function choices(body, list, render, correct, api, done) {
    var box = K.el('<div class="opts"></div>');
    K.shuffle(list).forEach(function (o) {
      var b = K.el('<button class="opt"></button>'); b.innerHTML = render(o); b._o = o;
      b.onclick = function () {
        if (api.done) return;
        Sound.fx("tap");
        var ok = o === correct;
        $$(".opt", box).forEach(function (x) { x.disabled = true; if (x._o === correct) x.classList.add("right"); });
        if (!ok) b.classList.add("wrong");
        done(ok, o);
      };
      box.appendChild(b);
    });
    body.appendChild(box);
    return box;
  }
  R.pickImg = function (ex, body, api, st) {
    var it = ex.it, ch = st.les.char;
    body.innerHTML = prompt(Z("听一听，选出正确的图", "Listen and choose the picture")) + '<div class="center">' + K.spk(it.en, ch, "huge") + K.slowSpk(it.en, ch) + "</div>";
    setTimeout(function () { Sound.say(it.en, { char: K.char(ch) }); }, 300);
    var box = choices(body, [it].concat(ex.opts), function (o) { return img(o, "mid"); }, it, api, function (ok) { api.result(ok, img(it, "sm") + " <b class='en'>" + esc(it.en) + "</b>" + gloss(it.zh)); });
    box.classList.add("pics");
  };
  R.pickWord = function (ex, body, api, st) {
    var it = ex.it;
    body.innerHTML = prompt(Z("这是什么？", "What is this?")) + '<div class="center">' + img(it, "huge flt") + "</div>";
    choices(body, [it].concat(ex.opts), function (o) { return '<span class="t en">' + esc(o.en) + "</span>"; }, it, api, function (ok) {
      Sound.say(it.en, { char: K.char(st.les.char) });
      api.result(ok, "<b class='en'>" + esc(it.en) + "</b>" + gloss(it.zh));
    }).classList.add("txt");
  };
  R.pickZh = function (ex, body, api, st) {
    var it = ex.it;
    body.innerHTML = prompt(Z("选出正确的意思", "Choose the meaning")) + '<div class="center"><div class="word-big en">' + esc(it.en) + "</div>" + K.spk(it.en, st.les.char) + "</div>";
    setTimeout(function () { Sound.say(it.en, { char: K.char(st.les.char) }); }, 250);
    choices(body, [it].concat(ex.opts), function (o) { return '<span class="t">' + esc(o.zh) + "</span>"; }, it, api, function (ok) { api.result(ok, esc(it.en) + " = " + esc(it.zh)); }).classList.add("txt");
  };

  /* --- 配对 --- */
  R.match = function (ex, body, api, st) {
    body.innerHTML = prompt(Z("把单词和图片配成对", "Match the words and pictures"));
    var wrap = K.el('<div class="match"><div class="mcol l"></div><div class="mcol r"></div></div>');
    var sel = null, left = 0, miss = 0;
    K.shuffle(ex.items).forEach(function (it) { var b = K.el('<button class="mt en"></button>'); b.textContent = it.en; b._it = it; b._side = "l"; $(".l", wrap).appendChild(b); });
    K.shuffle(ex.items).forEach(function (it) { var b = K.el('<button class="mt pic"></button>'); b.innerHTML = img(it, "sm"); b._it = it; b._side = "r"; $(".r", wrap).appendChild(b); });
    $$(".mt", wrap).forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains("ok")) return;
        if (b._side === "l") Sound.say(b._it.en, { char: K.char(st.les.char) }); else Sound.fx("tap");
        if (!sel || sel._side === b._side) { if (sel) sel.classList.remove("on"); sel = b; b.classList.add("on"); return; }
        if (sel._it === b._it) {
          sel.classList.remove("on"); sel.classList.add("ok"); b.classList.add("ok"); sel = null; left++; Sound.fx("pop");
          if (left === ex.items.length) setTimeout(function () { api.result(miss <= 1, "", miss ? Z("配错 " + miss + " 次", miss + " mistakes") : ""); }, 300);
        } else { miss++; Sound.fx("wrong"); [sel, b].forEach(function (x) { x.classList.add("bad"); setTimeout(function () { x.classList.remove("bad", "on"); }, 400); }); sel = null; }
      };
    });
    body.appendChild(wrap);
  };

  /* --- 拼写（字母块） --- */
  R.spell = function (ex, body, api, st) {
    var it = ex.it, w = it.en, ch = st.les.char;
    var letters = w.split(""), idx = [];
    letters.forEach(function (c, i) { if (/[a-zA-Z]/.test(c)) idx.push(i); });
    var hide = ex.gaps ? K.sample(idx, Math.max(1, Math.min(idx.length - 1, Math.ceil(idx.length / 2)))) : idx;
    hide.sort(function (a, b) { return a - b; });
    body.innerHTML = prompt(Z("拼出这个单词", "Spell the word")) + '<div class="center">' + img(it, "big flt") + gloss(it.zh) + "<div>" + K.spk(w, ch) + "</div></div>";
    setTimeout(function () { Sound.say(w, { char: K.char(ch) }); }, 250);
    var slots = K.el('<div class="slots"></div>'), tiles = K.el('<div class="tiles"></div>'), fill = [];
    letters.forEach(function (c, i) {
      var s = K.el('<span class="slot"></span>');
      if (c === " ") s.className = "slot sp";
      else if (hide.indexOf(i) < 0) { s.className = "slot fixed"; s.textContent = c; }
      else { s.dataset.i = i; s.onclick = function () { if (s._tile) { s._tile.classList.remove("used"); s._tile = null; s.textContent = ""; s.classList.remove("f"); fill.splice(fill.indexOf(s), 1); upd(); } }; }
      slots.appendChild(s);
    });
    var pool = hide.map(function (i) { return letters[i].toLowerCase(); });
    var extra = "aeioustrnlm".split("").filter(function (c) { return pool.indexOf(c) < 0; });
    pool = K.shuffle(pool.concat(K.sample(extra, Math.min(3, Math.max(1, 8 - pool.length)))));
    pool.forEach(function (c) {
      var t = K.el('<button class="tile en"></button>'); t.textContent = c;
      t.onclick = function () {
        var s = $$(".slot[data-i]", slots).find(function (x) { return !x._tile; }); if (!s) return;
        Sound.fx("pop"); s._tile = t; s.textContent = c; s.classList.add("f"); t.classList.add("used"); fill.push(s); upd();
      };
      tiles.appendChild(t);
    });
    function upd() { var full = $$(".slot[data-i]", slots).every(function (x) { return x._tile; }); if (full) api.check(check); else api.disable(); }
    function check() {
      var ok = $$(".slot[data-i]", slots).every(function (s) { return s.textContent.toLowerCase() === letters[+s.dataset.i].toLowerCase(); });
      $$(".slot[data-i]", slots).forEach(function (s) { s.classList.add(s.textContent.toLowerCase() === letters[+s.dataset.i].toLowerCase() ? "good" : "bad"); });
      Sound.say(w, { char: K.char(ch) });
      return { ok: ok, ans: "<b class='en'>" + esc(w) + "</b>" };
    }
    body.appendChild(slots); body.appendChild(tiles);
  };
  R.type = function (ex, body, api, st) {
    var it = ex.it, ch = st.les.char;
    body.innerHTML = prompt(Z("听写：输入你听到的单词", "Type what you hear")) + '<div class="center">' + img(it, "big flt") + gloss(it.zh) + "<div>" + K.spk(it.en, ch) + K.slowSpk(it.en, ch) + "</div></div>" +
      '<input class="tin en" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(it.en.replace(/[a-z]/gi, "_").split("").join(" ")) + '">';
    setTimeout(function () { Sound.say(it.en, { char: K.char(ch) }); }, 250);
    var inp = $("input", body);
    inp.oninput = function () { if (inp.value.trim()) api.check(check); else api.disable(); };
    inp.onkeydown = function (e) { if (e.key === "Enter" && inp.value.trim() && !api.done) { var r = check(); api.result(r.ok, r.ans, r.note); } };
    function check() {
      var v = inp.value.trim().toLowerCase().replace(/\s+/g, " "), w = it.en.toLowerCase();
      var close = !(v === w) && Sound.similarity(v, w) >= 75 && Math.abs(v.length - w.length) <= 1;
      inp.classList.add(v === w ? "good" : "bad"); inp.disabled = true;
      return { ok: v === w, ans: "<b class='en'>" + esc(it.en) + "</b>", note: close ? Z("差一点点，注意拼写！", "So close — check the spelling!") : "" };
    }
    setTimeout(function () { inp.focus(); }, 300);
  };

  /* --- 跟读评测 --- */
  function micWidget(target, ch, api, onScore) {
    var hasHear = Sound.canHear();
    var w = K.el('<div class="micbox"><button class="mic" aria-label="mic">' + E("🎙️") + '</button><div class="mlab">' + (hasHear ? T("tapToSpeak") : T("noMic")) + '</div><div class="heard"></div>' +
      '<button class="btn ghost sm selfok">' + E("✅") + " " + T("selfCheck") + "</button></div>");
    var mic = $(".mic", w), lab = $(".mlab", w), heard = $(".heard", w), busy = false;
    $(".selfok", w).onclick = function () { if (busy) return; onScore({ score: 70, self: true }); };
    if (!hasHear) { mic.classList.add("off"); return w; }
    if (!(Sound.api.assess) && Sound.offlineASR) Sound.prepareASR().catch(function () {});  // 提前在后台准备离线识别
    mic.onclick = function () {
      if (busy) { Sound.stopRecording(); return; }
      busy = true; mic.classList.add("rec"); lab.textContent = T("listening");
      var off = Sound.onAsrProgress(function (p) { if (!mic.classList.contains("rec")) lab.textContent = Z("正在准备语音小耳朵 ", "Getting my ears ready ") + Math.round(p * 100) + "%"; });
      Sound.hear(target, { char: ch, onLevel: function (l) { mic.style.setProperty("--lv", Math.min(1, l * 8)); },
        onbusy: function () { mic.classList.remove("rec"); mic.classList.add("think"); lab.textContent = Sound.asrState().ready ? Z("正在认真听…", "Checking…") : Z("正在准备语音小耳朵…", "Getting my ears ready…"); } }).then(function (r) {
        off(); mic.classList.remove("think");
        busy = false; mic.classList.remove("rec"); lab.textContent = T("tapToSpeak");
        if (!r || !r.ok) { heard.innerHTML = Z("没听清，再说一次吧", "I didn't catch that. Try again!"); return; }
        heard.innerHTML = renderHeard(r, target);
        onScore(r);
      }).catch(function (e) {
        off(); mic.classList.remove("think");
        busy = false; mic.classList.remove("rec"); lab.textContent = T("tapToSpeak");
        heard.innerHTML = /not-allowed|denied|unsupported/i.test(e.message) ? T("noMic") : Z("没听清，再说一次吧", "I didn't catch that. Try again!");
      });
    };
    return w;
  }
  L.micWidget = function (target, ch, onScore) { return micWidget(target, ch, null, onScore); };
  function renderHeard(r, target) {
    var h = "";
    if (r.words && r.words.length) {
      h += '<div class="wscore">' + r.words.map(function (x) { var c = x.error === "Omission" ? "om" : x.score >= 80 ? "g" : x.score >= 60 ? "m" : "b"; return '<span class="' + c + '">' + esc(x.word) + "<i>" + (x.error === "Omission" ? "–" : x.score) + "</i></span>"; }).join("") + "</div>";
      h += '<div class="pscore"><span>' + Z("准确", "Accuracy") + " <b>" + r.accuracy + "</b></span>" + (r.fluency != null ? "<span>" + Z("流利", "Fluency") + " <b>" + r.fluency + "</b></span>" : "") + "<span>" + Z("完整", "Complete") + " <b>" + r.completeness + "</b></span></div>";
      if (r.text && r.engine === "offline") h += '<div class="htext">' + Z("我听到：", "I heard: ") + '<i class="en">' + esc(r.text) + "</i></div>";
    } else if (r.text) {
      var tw = Sound.norm(target);
      h += '<div class="wscore">' + Sound.norm(r.text).map(function (x) { return '<span class="' + (tw.indexOf(x) >= 0 ? "g" : "b") + '">' + esc(x) + "</span>"; }).join("") + "</div>";
    }
    return h;
  }
  function scoreStars(s) { return s >= 85 ? 3 : s >= 70 ? 2 : s >= 50 ? 1 : 0; }
  R.speak = function (ex, body, api, st) {
    var ch = K.char(ex.char || st.les.char);
    body.innerHTML = prompt(Z("大声读出来", "Read it out loud"), Z("先听示范，再按麦克风跟读", "Listen first, then tap the mic")) +
      '<div class="saycard">' + (ex.e ? E(ex.e, "big flt") : K.avatar(ex.char || st.les.char, "lg")) +
      '<div class="t en">' + esc(ex.text) + "</div>" + gloss(ex.zh) + '<div class="lbtns">' + K.spk(ex.text, ex.char || st.les.char, "big") + K.slowSpk(ex.text, ex.char || st.les.char) + "</div></div>";
    setTimeout(function () { Sound.say(ex.text, { char: ch }); }, 300);
    var tries = 0;
    body.appendChild(micWidget(ex.text, ch, api, function (r) {
      tries++;
      var s = r.score, stars = scoreStars(s);
      if (r.self) return api.result(true, "", Z("自评完成，记得大声读哦", "Self-check done — keep reading aloud!"));
      if (stars >= 1 || tries >= 3) api.result(stars >= 1, "", (stars ? "⭐".repeat(stars) + " " : "") + Z("得分 ", "Score ") + s);
      else { Sound.fx("wrong"); Sound.say("Let's try again. Listen.", { char: ch, onend: function () { Sound.say(ex.text, { char: ch, slow: true }); } }); }
    }));
    api.hideGo();
    var go = $("[data-go]", st.root); var _cont = api.cont; api.cont = function (l) { go.classList.remove("hide"); _cont(l); };
  };

  /* --- 拼读规则卡 --- */
  R.phon = function (ex, body, api, st) {
    var p = ex.p, ch = st.les.char;
    body.innerHTML = prompt(esc(p.title), esc(p.ipa)) +
      '<div class="rule card">' + E("💡") + " " + esc(p.rule) + "</div>" +
      '<div class="pgrid">' + p.items.map(function (it) { return '<button class="pitem" data-say="' + esc(it.en) + '" data-char="' + ch + '">' + E(it.e, "mid") + '<b class="en">' + esc(it.en) + "</b>" + gloss(it.zh) + "</button>"; }).join("") + "</div>" +
      '<div class="pgroups">' + p.groups.map(function (g) { return '<div class="pg"><b>' + esc(g.label) + "</b>" + g.items.map(function (w) { return '<button class="pw en" data-say="' + esc(w) + '" data-char="' + ch + '">' + esc(w) + "</button>"; }).join("") + "</div>"; }).join("") + "</div>";
    api.cont(T("next"));
  };
  /* --- 自然拼读题型 --- */
  var TEACH = function () { return K.char("brown"); };
  function tiles(w, cls) {
    return '<div class="ptiles ' + (cls || "") + '">' + w.parts.map(function (p, i) {
      var vow = /^[aeiouy]/i.test(p) && !(i === 0 && /^y/i.test(p)), magic = w.magic && i === w.parts.length - 1;
      return '<span class="pt ' + (magic ? "magic" : vow ? "v" : "c") + '" data-i="' + i + '">' + esc(p) + "<i></i></span>";
    }).join("") + (w.magic ? '<svg class="arc" viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M5 18 Q50 -6 95 18" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="5 5"/></svg>' : "") + "</div>";
  }
  /* 拉长音朗读，字母块按顺序亮起；再正常语速读一遍 */
  function stretch(box, w, done) {
    var ts = $$(".pt", box), hit = Sound.lookup(w.en, "brown"), d = (hit && hit[0] && hit[0].d) || 0.6, dur = d / 0.6 * 1000;
    ts.forEach(function (t) { t.classList.remove("on"); });
    Sound.say(w.en, { char: TEACH(), slow: true, rate: 0.6, onend: function () { setTimeout(function () { ts.forEach(function (t) { t.classList.add("on"); }); Sound.say(w.en, { char: TEACH(), onend: done }); }, 250); } });
    ts.forEach(function (t, i) { setTimeout(function () { ts.forEach(function (x) { x.classList.remove("on"); }); t.classList.add("on"); }, 120 + dur * (0.1 + 0.8 * i / Math.max(1, ts.length))); });
  }
  function hasPure(g) { var L2 = window.PHON_LIB || {}; return L2[g] ? "audio/ph/" + g + ".mp3" : null; }
  R.psound = function (ex, body, api) {
    var g = ex.g, kw = L.pword(g[2].split(" ")[0]), pure = hasPure(g[0]);
    body.innerHTML = prompt(Z("认识新的音", "Meet a new sound"), esc(K.L({ zh: ex.lv.z, en: ex.lv.t }))) +
      '<div class="psound card"><div class="pgraph">' + g[0].split(" ").map(function (x) { return "<b>" + esc(x) + "</b>"; }).join("") + '</div><div class="pipa">/' + esc(g[1]) + "/</div>" +
      '<div class="pkey">' + (kw.e ? E(kw.e, "big flt") : "") + '<div class="pkwbox"></div></div>' +
      '<div class="ptip">' + E("👄", "xs") + " " + esc(K.zhOn() ? g[3] : g[4]) + "</div>" +
      '<div class="lbtns">' + (pure ? '<button class="btn sm" data-pure>' + E("🔈", "xs") + " /" + esc(g[1]) + "/</button>" : "") +
      '<button class="btn sm ghost" data-kw>' + E("🔊", "xs") + " " + esc(kw.en) + '</button><button class="btn sm ghost" data-st>' + E("🐢", "xs") + " " + Z("拉长音", "Stretch it") + "</button></div></div>";
    var box = $(".psound", body);
    var pw = K.el(tiles(kw, "big")); $(".pkwbox", body).appendChild(pw);
    if (kw.zh && K.zhOn()) $(".pkwbox", body).insertAdjacentHTML("beforeend", gloss(kw.zh));
    var gk = g[0].split(" ")[0].replace(/_.*/, "").toLowerCase();  // 标出这个音在关键词里的位置
    $$(".pt", pw).forEach(function (t, i) { if (kw.parts[i].toLowerCase() === gk) t.classList.add("focus"); });
    $("[data-kw]", body).onclick = function () { Sound.say(kw.en, { char: TEACH() }); };
    $("[data-st]", body).onclick = function () { stretch(pw, kw); };
    if (pure) $("[data-pure]", body).onclick = function () { new Audio(pure).play().catch(function () {}); };
    setTimeout(function () { stretch(pw, kw); }, 350);
    api.cont(T("next"));
  };
  R.pfind = function (ex, body, api) {
    var w = ex.w, opts = K.shuffle([w].concat(ex.opts));
    body.innerHTML = prompt(Z("听一听，选出你听到的单词", "Listen and pick the word you hear"), Z("看着字母拼一拼再选", "Sound out the letters")) +
      '<div class="lbtns center">' + K.spk(w.en, "brown", "big") + K.slowSpk(w.en, "brown") + "</div>";
    setTimeout(function () { Sound.say(w.en, { char: TEACH() }); }, 250);
    var box = K.el('<div class="opts pwords"></div>');
    opts.forEach(function (o) {
      var b = K.el('<button class="opt">' + tiles(o) + "</button>");
      b.onclick = function () {
        if (api.done) return;
        $$(".opt", box).forEach(function (x) { x.disabled = true; });
        b.classList.add(o === w ? "good" : "bad");
        if (o !== w) $$(".opt", box)[opts.indexOf(w)].classList.add("good");
        api.result(o === w, '<b class="en">' + esc(w.en) + "</b>" + (w.zh && K.zhOn() ? " " + esc(w.zh) : ""));
      };
      box.appendChild(b);
    });
    body.appendChild(box); api.hideGo(); var _c = api.cont; api.cont = function (l) { $("[data-go]", document).classList.remove("hide"); _c(l); };
  };
  R.pblend = function (ex, body, api) {
    var w = ex.w, opts = K.shuffle([w].concat(ex.opts));
    body.innerHTML = prompt(Z("拼读一下，选出对应的图片", "Read it, then pick the picture"), Z("先自己一个音一个音地拼，再连起来读", "Say each sound, then push them together")) +
      '<div class="center">' + tiles(w, "big") + "</div>";
    var tb = $(".ptiles", body);
    $$(".pt", tb).forEach(function (t, i) { t.onclick = function () { t.classList.add("on"); Sound.fx("tap"); }; });
    var box = K.el('<div class="opts pics p3"></div>');
    opts.forEach(function (o) {
      var b = K.el('<button class="opt pic">' + E(o.e, "big") + "</button>");
      b.onclick = function () {
        if (api.done) return;
        $$(".opt", box).forEach(function (x) { x.disabled = true; });
        b.classList.add(o === w ? "good" : "bad");
        if (o !== w) $$(".opt", box)[opts.indexOf(w)].classList.add("good");
        stretch(tb, w);
        api.result(o === w, '<b class="en">' + esc(w.en) + "</b>" + (w.zh && K.zhOn() ? " " + esc(w.zh) : ""));
      };
      box.appendChild(b);
    });
    body.appendChild(box);
    var hint = K.el('<div class="center"><button class="btn ghost sm">' + E("🔊", "xs") + " " + Z("听一听", "Hint: listen") + "</button></div>");
    hint.firstChild.onclick = function () { stretch(tb, w); };
    body.appendChild(hint);
    api.hideGo(); var _c = api.cont; api.cont = function (l) { $("[data-go]", document).classList.remove("hide"); _c(l); };
  };
  R.pbuild = function (ex, body, api) {
    var w = ex.w, extra = K.sample(["s", "t", "p", "a", "i", "n", "m", "e", "o", "u", "sh", "ch", "ee", "ai", "ar"].filter(function (x) { return w.parts.map(function (p) { return p.toLowerCase(); }).indexOf(x) < 0; }), 2);
    body.innerHTML = prompt(Z("听音拼词：把听到的音按顺序排好", "Build the word you hear"), Z("一个音一个块", "One sound, one block")) +
      '<div class="center">' + (w.e ? E(w.e, "big flt") : "") + "<div>" + K.spk(w.en, "brown", "big") + K.slowSpk(w.en, "brown") + "</div></div>" +
      '<div class="slots pslots">' + w.parts.map(function () { return '<span class="slot"></span>'; }).join("") + "</div>";
    setTimeout(function () { Sound.say(w.en, { char: TEACH() }); }, 250);
    var pool = K.el('<div class="tiles"></div>'), filled = [];
    K.shuffle(w.parts.concat(extra)).forEach(function (p) {
      var t = K.el('<button class="tile en"></button>'); t.textContent = p.toLowerCase();
      t.onclick = function () {
        if (t.classList.contains("used") || filled.length >= w.parts.length) return;
        Sound.fx("pop"); t.classList.add("used"); filled.push(t);
        var sl = $$(".slot", body)[filled.length - 1]; sl.textContent = t.textContent; sl.classList.add("on");
        sl.onclick = function () { if (api.done) return; var k = filled.indexOf(t); filled.splice(k).forEach(function (x, j) { x.classList.remove("used"); var s2 = $$(".slot", body)[k + j]; s2.textContent = ""; s2.classList.remove("on"); }); api.disable(); };
        if (filled.length === w.parts.length) api.check(function () {
          var ok = filled.map(function (x) { return x.textContent; }).join("") === w.en.toLowerCase();
          $$(".slot", body).forEach(function (s2, i) { s2.classList.add(filled[i].textContent === w.parts[i].toLowerCase() ? "good" : "bad"); });
          return { ok: ok, ans: '<b class="en">' + esc(w.parts.join(" · ")) + "</b>" };
        });
      };
      pool.appendChild(t);
    });
    body.appendChild(pool);
  };
  R.pread = function (ex, body, api, st) {
    var w = ex.w, ch = TEACH();
    body.innerHTML = prompt(Z("自己拼读，大声读出来", "Sound it out and say it"), Z("先拼，再按麦克风读；读完听标准发音对一对", "Blend it, then tap the mic")) +
      '<div class="center">' + tiles(w, "big") + gloss(w.zh) + '<div class="lbtns center"><button class="btn ghost sm" data-hear>' + E("🔊", "xs") + " " + Z("听标准发音", "Hear it") + "</button></div></div>";
    var tb = $(".ptiles", body);
    $("[data-hear]", body).onclick = function () { stretch(tb, w); };
    body.appendChild(micWidget(w.en, ch, api, function (r) {
      stretch(tb, w);
      if (r.self) return api.result(true, "", Z("读完记得对照标准发音哦", "Compare with the model!"));
      api.result(r.score >= 50, '<b class="en">' + esc(w.en) + "</b>", Z("得分 ", "Score ") + r.score);
    }));
    api.hideGo(); var go = $("[data-go]", st.root), _c = api.cont; api.cont = function (l) { go.classList.remove("hide"); _c(l); };
  };
  R.ptricky = function (ex, body, api) {
    body.innerHTML = prompt(Z("认读词：这些词要整体记住", "Tricky words: learn them by heart"), Z("它们不完全按拼读规则发音", "They don't follow the usual rules")) +
      '<div class="pgrid">' + ex.tr.map(function (t) { return '<button class="pitem tricky" data-say="' + esc(t) + '" data-char="brown"><b class="en">' + esc(t) + "</b></button>"; }).join("") + "</div>";
    api.cont(T("next"));
  };
  R.sort = function (ex, body, api, st) {
    var p = ex.p, ch = st.les.char;
    body.innerHTML = prompt(Z("听一听，把它们放进正确的篮子", "Listen and sort them into the right basket"));
    var all = [];
    p.groups.forEach(function (g, gi) { g.items.forEach(function (w) { all.push({ w: w, gi: gi }); }); });
    var chips = K.el('<div class="wchips"></div>'), bins = K.el('<div class="bins"></div>'), sel = null, miss = 0, left = all.length;
    p.groups.forEach(function (g, gi) { var b = K.el('<button class="bin"><b>' + esc(g.label) + '</b><div class="in"></div></button>'); b._gi = gi; bins.appendChild(b); });
    K.shuffle(all).forEach(function (o) {
      var c = K.el('<button class="wc en"></button>'); c.textContent = o.w; c._o = o;
      c.onclick = function () { if (c.classList.contains("used")) return; Sound.say(o.w, { char: K.char(ch) }); $$(".wc", chips).forEach(function (x) { x.classList.remove("on"); }); c.classList.add("on"); sel = c; };
      chips.appendChild(c);
    });
    $$(".bin", bins).forEach(function (b) {
      b.onclick = function () {
        if (!sel) { b.classList.add("hint"); setTimeout(function () { b.classList.remove("hint"); }, 500); return; }
        if (sel._o.gi === b._gi) {
          Sound.fx("pop"); var t = K.el('<span class="en">' + esc(sel._o.w) + "</span>"); $(".in", b).appendChild(t); sel.classList.add("used"); sel.classList.remove("on"); sel = null; left--;
          if (!left) setTimeout(function () { api.result(miss <= Math.max(1, Math.floor(all.length / 5)), "", miss ? Z("放错 " + miss + " 次", miss + " mistakes") : ""); }, 300);
        } else { miss++; Sound.fx("wrong"); b.classList.add("bad"); setTimeout(function () { b.classList.remove("bad"); }, 400); }
      };
    });
    body.appendChild(chips); body.appendChild(bins);
  };

  /* --- 语法 --- */
  R.gcard = function (ex, body, api, st) {
    var u = st.les.unit, g = u.g, ch = st.les.char;
    body.innerHTML = prompt(esc(g[0]), esc(K.zhOn() ? g[1] : "Grammar focus")) +
      '<div class="gcard card"><ol>' + g[2].map(function (p) { return "<li>" + fmtRule(p) + "</li>"; }).join("") + "</ol></div>" +
      '<div class="exs">' + u.s.map(function (s) { return '<div class="exl">' + K.spk(s[0], ch) + '<span><b class="en">' + esc(s[0]) + "</b>" + gloss(s[1]) + "</span></div>"; }).join("") + "</div>";
    api.cont(T("next"));
  };
  function fmtRule(p) { return esc(p).replace(/([A-Za-z][A-Za-z' .,!?…\/()+-]*[A-Za-z.!?)])/g, '<b class="en">$1</b>'); }
  R.gq = function (ex, body, api, st) {
    var q = ex.q, right = q[1][q[2]];
    body.innerHTML = prompt(Z("选词填空", "Fill in the blank")) + '<div class="fill en">' + esc(q[0]).replace(/_{2,}/, '<u>&nbsp;?&nbsp;</u>') + "</div>";
    choices(body, q[1].slice(), function (o) { return '<span class="t en">' + esc(o) + "</span>"; }, right, api, function (ok) {
      var full = q[0].replace(/_{2,}/, right === "/" ? "" : right).replace(/\s+/g, " ");
      $(".fill", body).innerHTML = esc(full).replace(esc(right), "<mark>" + esc(right) + "</mark>");
      Sound.say(full.replace(/\(.*?\)/g, ""), { char: K.char(st.les.char) });
      api.result(ok, "<b class='en'>" + esc(right) + "</b>", K.zhOn() ? esc(q[3]) : "");
    }).classList.add("txt");
  };
  R.order = function (ex, body, api, st) {
    var s = ex.s[0], ch = st.les.char;
    var toks = s.match(/[A-Za-z0-9'’,:;$£%-]+|[.!?]/g) || [s];
    var words = [], punct = "";
    toks.forEach(function (t) { if (/^[.!?]$/.test(t)) punct = t; else words.push(t.replace(/,$/, "")); });
    body.innerHTML = prompt(Z("连词成句", "Build the sentence"), gloss(ex.s[1]) || "") + '<div class="center">' + K.spk(s, ch) + "</div>";
    var ans = K.el('<div class="answer en"></div>'), pool = K.el('<div class="wchips"></div>'), chosen = [];
    var mixed = K.shuffle(words.map(function (w, i) { return { w: w, i: i }; }));
    if (mixed.map(function (o) { return o.i; }).join() === words.map(function (_, i) { return i; }).join() && words.length > 1) mixed.reverse();
    mixed.forEach(function (o) {
      var c = K.el('<button class="wc en"></button>'); c.textContent = o.w;
      c.onclick = function () {
        if (api.done) return;
        if (c._in) { ans.removeChild(c); pool.appendChild(c); c._in = false; chosen.splice(chosen.indexOf(o), 1); }
        else { pool.removeChild(c); ans.appendChild(c); c._in = true; chosen.push(o); Sound.fx("tap"); }
        if (chosen.length === words.length) api.check(check); else api.disable();
      };
      pool.appendChild(c);
    });
    function check() {
      var got = chosen.map(function (o) { return o.w; }).join(" ").toLowerCase(), want = words.join(" ").toLowerCase();
      var ok = got === want;
      ans.classList.add(ok ? "good" : "bad");
      Sound.say(s, { char: K.char(ch) });
      return { ok: ok, ans: "<b class='en'>" + esc(s) + "</b>" };
    }
    body.appendChild(ans); body.appendChild(pool);
  };
  R.sentPick = function (ex, body, api, st) {
    var s = ex.s, ch = st.les.char, zh = K.zhOn();
    body.innerHTML = prompt(zh ? "听句子，选出正确的意思" : "Listen and choose what you heard") + '<div class="center">' + K.spk(s[0], ch, "huge") + K.slowSpk(s[0], ch) + "</div>";
    setTimeout(function () { Sound.say(s[0], { char: K.char(ch) }); }, 300);
    var list = [s].concat(ex.others);
    choices(body, list, function (o) { return '<span class="t' + (zh ? "" : " en") + '">' + esc(zh ? o[1] : o[0]) + "</span>"; }, s, api, function (ok) { api.result(ok, "<b class='en'>" + esc(s[0]) + "</b>" + gloss(s[1])); }).classList.add("txt", "one");
  };

  /* --- 情景对话（孩子扮演 B） --- */
  R.dialog = function (ex, body, api, st) {
    var cid = ex.d[0], ch = K.char(cid), lines = ex.d[1], i = 0, scores = [];
    body.innerHTML = '<div class="dhead">' + K.avatar(cid, "lg") + '<div><h3>' + esc(ch.name) + " " + E(ch.flag) + '</h3><p class="muted">' + esc(K.L(ch.from)) + " · " + Z("喜欢", "Likes ") + esc(K.L(ch.like)) + "</p></div></div>" +
      '<div class="chat"></div><div class="turnbox"></div>';
    var chat = $(".chat", body), turn = $(".turnbox", body);
    api.hideGo();
    function add(who, l) {
      var me = who === "B";
      var m = K.el('<div class="msg ' + (me ? "me" : "") + '">' + (me ? '<span class="av">' + E("🧒") + "</span>" : K.avatar(cid, "sm")) +
        '<div class="bb"><b class="en">' + esc(l[1]) + "</b>" + gloss(l[2]) + "</div>" + K.spk(l[1], me ? "" : cid) + "</div>");
      chat.appendChild(m); m.scrollIntoView({ behavior: "smooth", block: "end" });
    }
    function step() {
      if (i >= lines.length) {
        var avg = scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) : 70;
        turn.innerHTML = "";
        var go = $("[data-go]", st.root); go.classList.remove("hide");
        return api.result(avg >= 50, "", Z("对话平均分 ", "Average score ") + avg);
      }
      var l = lines[i];
      if (l[0] === "A") { add("A", l); turn.innerHTML = '<div class="muted center">' + E("👂") + "</div>"; Sound.say(l[1], { char: ch, onend: function () { i++; setTimeout(step, 350); } }); }
      else {
        turn.innerHTML = '<div class="turn"><div class="muted">' + T("yourTurn") + '</div><div class="t en">' + esc(l[1]) + "</div>" + gloss(l[2]) + '<div class="lbtns">' + K.spk(l[1]) + K.slowSpk(l[1]) + "</div></div>";
        var tries = 0;
        $(".turn", turn).appendChild(micWidget(l[1], ch, api, function (r) {
          tries++;
          if (r.self || r.score >= 50 || tries >= 3) { scores.push(r.self ? 70 : r.score); Sound.fx(r.score >= 50 || r.self ? "right" : "tap"); add("B", l); i++; setTimeout(step, 500); }
          else Sound.say("Try again!", { char: ch });
        }));
      }
    }
    setTimeout(step, 400);
  };

  /* --- 阅读 --- */
  function passageHtml(r, ch) {
    return '<div class="passage card"><div class="ph"><h3 class="en">' + esc(r[0]) + "</h3>" + K.spk(r[1], ch) + "</div><p class=\"en\">" +
      r[1].split(/(\s+)/).map(function (w) { if (/^\s+$/.test(w)) return w; var k = w.toLowerCase().replace(/[^a-z'-]/g, ""); return '<span class="w" data-w="' + esc(k) + '">' + esc(w) + "</span>"; }).join("") + "</p></div>";
  }
  function bindWords(box, ch) {
    $$(".w", box).forEach(function (s) {
      s.onclick = function () {
        var k = s.dataset.w; Sound.say(k, { char: K.char(ch) });
        var it = K.dict[k] || K.dict[k.replace(/(es|s|ed|ing)$/, "")] || K.dict[k.replace(/s$/, "")];
        $$(".pop", box).forEach(function (p) { p.parentNode.removeChild(p); });
        if (it) { var p = K.el('<span class="pop">' + E(it.e, "xs") + " " + esc(it.en) + (K.zhOn() ? " · " + esc(it.zh) : "") + "</span>"); s.appendChild(p); setTimeout(function () { p.parentNode && p.parentNode.removeChild(p); }, 2500); }
      };
    });
  }
  R.passage = function (ex, body, api, st) {
    body.innerHTML = prompt(Z("读一读短文", "Read the story"), Z("点任意单词听发音、看意思", "Tap any word to hear it")) + passageHtml(ex.r, st.les.char);
    bindWords(body, st.les.char);
    api.cont(T("next"));
  };
  R.rq = function (ex, body, api, st) {
    var q = ex.q, right = q[1][q[2]];
    body.innerHTML = (ex.showText ? passageHtml(ex.r, st.les.char) : '<details class="peek"><summary>' + E("📖") + " " + esc(ex.r[0]) + "</summary>" + passageHtml(ex.r, st.les.char) + "</details>") +
      prompt('<span class="en">' + esc(q[0]) + "</span>");
    bindWords(body, st.les.char);
    choices(body, q[1].slice(), function (o) { return '<span class="t en">' + esc(o) + "</span>"; }, right, api, function (ok) { api.result(ok, "<b class='en'>" + esc(right) + "</b>"); }).classList.add("txt", "one");
  };

  /* --- 描红 --- */
  R.trace = function (ex, body, api, st) {
    var it = ex.it;
    body.innerHTML = prompt(Z("用手指描一描", "Trace the word")) + '<div class="center">' + E(it.e, "mid") + K.spk(it.en, st.les.char) + "</div>" +
      '<div class="trace"><canvas class="tpl"></canvas><canvas class="ink"></canvas></div><div class="center"><button class="btn ghost sm" data-clr>' + E("🧽") + " " + Z("擦掉", "Clear") + "</button></div>";
    var box = $(".trace", body), tpl = $(".tpl", body), ink = $(".ink", body);
    var dpr = Math.min(2, window.devicePixelRatio || 1), W, H, tc, ic, lw;
    function setup() {
      W = box.clientWidth; H = box.clientHeight;
      [tpl, ink].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; });
      tc = tpl.getContext("2d"); ic = ink.getContext("2d"); tc.scale(dpr, dpr); ic.scale(dpr, dpr);
      var fs = Math.min(H * 0.6, W * 1.5 / Math.max(3, it.en.length));
      tc.font = "600 " + fs + "px Fredoka, Arial Rounded MT Bold, sans-serif"; tc.textAlign = "center"; tc.textBaseline = "middle";
      tc.lineWidth = Math.max(10, fs * 0.16); tc.lineJoin = "round"; tc.strokeStyle = "rgba(150,170,220,.35)"; tc.strokeText(it.en, W / 2, H * 0.55);
      tc.setLineDash([4, 6]); tc.lineWidth = 2; tc.strokeStyle = "rgba(90,110,170,.8)"; tc.strokeText(it.en, W / 2, H * 0.55);
      lw = Math.max(12, fs * 0.17);
    }
    setTimeout(setup, 30);
    var drawing = false, last = null, strokes = 0;
    function pos(e) { var r = ink.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    ink.onpointerdown = function (e) { drawing = true; last = pos(e); ink.setPointerCapture(e.pointerId); strokes++; };
    ink.onpointermove = function (e) {
      if (!drawing) return; var p = pos(e);
      ic.strokeStyle = "#ff5f9e"; ic.lineWidth = lw; ic.lineCap = "round"; ic.beginPath(); ic.moveTo(last.x, last.y); ic.lineTo(p.x, p.y); ic.stroke(); last = p;
      if (strokes) api.check(check);
    };
    ink.onpointerup = ink.onpointercancel = function () { drawing = false; };
    $("[data-clr]", body).onclick = function () { ic.clearRect(0, 0, W, H); strokes = 0; api.disable(); };
    function check() {
      var a = tc.getImageData(0, 0, tpl.width, tpl.height).data, b = ic.getImageData(0, 0, ink.width, ink.height).data, need = 0, got = 0, extra = 0;
      for (var i = 3; i < a.length; i += 4 * 7) { var inT = a[i] > 40, inI = b[i] > 40; if (inT) { need++; if (inI) got++; } else if (inI) extra++; }
      var cov = need ? got / need : 0;
      Sound.say(it.en, { char: K.char(st.les.char) });
      return { ok: cov >= 0.55 && extra < need * 1.6, ans: "<b class='en'>" + esc(it.en) + "</b>", note: Z("覆盖 ", "Coverage ") + Math.round(cov * 100) + "%" };
    }
  };

  /* --- 写作（AI 批改 / 本地检查） --- */
  R.write = function (ex, body, api, st) {
    var x = ex.x, u = ex.u, frames = x[1].split("|");
    body.innerHTML = prompt(Z("写作小任务", "Writing task"), K.zhOn() ? esc(x[0]) : "") +
      '<div class="frames">' + frames.map(function (f) { return '<button class="frame en">' + esc(f) + "</button>"; }).join("") + "</div>" +
      '<div class="wbank">' + u.items.map(function (it) { return '<button class="wb en">' + esc(it.en) + "</button>"; }).join("") + "</div>" +
      '<textarea class="wtext en" rows="5" placeholder="' + esc(T("writeHere")) + '"></textarea><div class="wcount muted"></div><div class="wfb"></div>';
    var ta = $("textarea", body), cnt = $(".wcount", body), fb = $(".wfb", body);
    function ins(t) { var v = ta.value; ta.value = v + (v && !/\s$/.test(v) ? " " : "") + t; ta.focus(); ta.oninput(); }
    $$(".frame", body).forEach(function (b) { b.onclick = function () { ins(b.textContent.replace(/_{2,}/g, "").replace(/\s+\./, ".").trim()); }; });
    $$(".wb", body).forEach(function (b) { b.onclick = function () { ins(b.textContent); }; });
    var minW = u.gid <= 3 ? 6 : u.gid <= 6 ? 15 : 30;
    ta.oninput = function () {
      var n = (ta.value.match(/[A-Za-z']+/g) || []).length;
      cnt.textContent = n + " / " + minW + " words";
      if (n >= Math.ceil(minW / 2)) api.check(function () { submit(); return null; }); else api.disable();
    };
    ta.oninput();
    function submit() {
      api.disable(); ta.disabled = true;
      fb.innerHTML = '<div class="loading">' + E("✍️", "spin") + " " + Z("老师批改中……", "Checking…") + "</div>";
      var text = ta.value.trim();
      var done = function (r) {
        fb.innerHTML = r.html;
        var go = $("[data-go]", st.root);
        api.result(true, "", "");
        $(".sfoot", st.root).className = "sfoot good";
        $(".fb", st.root).innerHTML = K.avatar("brown", "sm") + "<div><b>" + Z("写作完成！", "Writing done!") + " " + (r.score != null ? r.score + "/100" : "") + "</b></div>";
        go.focus();
      };
      if (Sound.api.ai) {
        fetch("api/write", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ grade: u.gid, task: x[0] + " / " + u.t, frame: x[1], text: text, native: K.S.set.ui === "zh" ? "Chinese" : "English" }) })
          .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
          .then(function (j) { if (j.error) throw new Error(j.error); done({ score: j.score, html: aiFeedback(j, x) }); })
          .catch(function () { done(localFeedback(text, x, u, minW)); });
      } else done(localFeedback(text, x, u, minW));
    }
  };
  function aiFeedback(j, x) {
    return '<div class="card wres"><div class="wscore-big">' + j.score + '<small>/100</small></div><p>' + E("🌟") + " " + esc(j.praise) + "</p>" +
      (j.corrections.length ? '<div class="corr">' + j.corrections.map(function (c) { return '<div><s class="en">' + esc(c.original) + '</s> → <b class="en">' + esc(c.fixed) + "</b> <small>" + esc(c.why) + "</small></div>"; }).join("") + "</div>" : "") +
      '<h4>' + E("✨") + " " + Z("升级版", "Polished version") + '</h4><p class="en model">' + esc(j.improved) + " " + K.spk(j.improved, "brown") + "</p>" +
      "<p>" + E("💡") + " " + esc(j.tip) + "</p>" +
      '<details><summary>' + T("model") + '</summary><p class="en model">' + esc(x[2]) + "</p></details></div>";
  }
  function localFeedback(text, x, u, minW) {
    var tips = [], sents = text.split(/(?<=[.!?])\s+/).filter(Boolean), n = (text.match(/[A-Za-z']+/g) || []).length, score = 60;
    var noCap = sents.filter(function (s) { return /^[a-z]/.test(s); }).length;
    if (noCap) tips.push(Z("句子开头要大写字母（" + noCap + " 处）", "Start each sentence with a capital letter (" + noCap + ")")); else score += 10;
    if (/\bi\b/.test(text)) tips.push(Z("“我” I 永远大写", "Always write “I” as a capital letter")); else score += 5;
    if (!/[.!?]\s*$/.test(text)) tips.push(Z("句末别忘了标点 . ! ?", "End sentences with . ! or ?")); else score += 10;
    var used = u.items.filter(function (it) { return new RegExp("\\b" + it.en.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(text); });
    if (used.length >= 2) score += 10; else tips.push(Z("试着用上本单元的单词", "Try to use words from this unit"));
    if (n >= minW) score += 5; else tips.push(Z("再多写几句吧（建议 " + minW + " 词以上）", "Write a bit more (" + minW + "+ words)"));
    score = Math.min(100, score);
    return { score: score, html: '<div class="card wres"><div class="wscore-big">' + score + "<small>/100</small></div>" +
      (used.length ? "<p>" + E("🌟") + " " + Z("用到了单元词：", "Unit words used: ") + used.map(function (it) { return '<b class="en">' + esc(it.en) + "</b>"; }).join(", ") + "</p>" : "") +
      (tips.length ? "<ul>" + tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" : "<p>" + E("✅") + " " + Z("格式都对，真棒！", "Great formatting!") + "</p>") +
      '<h4>' + T("model") + '</h4><p class="en model">' + esc(x[2]) + " " + K.spk(x[2], "brown") + "</p>" +
      '<p class="muted small">' + T("aiOff") + "</p></div>" };
  }
})();
