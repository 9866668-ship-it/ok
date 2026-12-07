/* =========================================================
 * 情景小剧场 Story Theater
 * 每个单元的情景对话 = 一集动画小短剧：按话题换场景，外国小伙伴和 Tom 对话，
 * 气泡逐词高亮、字幕可切换（英 / 中英 / 无）、单句重播、慢速；看完“你来演”逐句打分。
 * 真人视频：在 js/data/videos.js 给单元挂 mp4 + 逐句时间轴，即自动出现“真人版”。
 * ========================================================= */
(function () {
  var K = window.K, Sound = window.Sound, E = K.E, esc = K.esc;
  var Th = window.Theater = {};
  var Z = function (zh, en) { return K.zhOn() ? zh : en; };

  /* Tom（B 角）的配音：借用另一位男孩角色的声音，尽量与 A 角同口音（Max 当 A 时没有第二个美式男孩，用 Kai）；见 tools/collect-speech.cjs 的 PARTNER */
  var PARTNER = { lily: "max", mia: "max", emma: "oliver", max: "kai", oliver: "kai", kai: "oliver" };
  Th.partner = function (cid) { return PARTNER[cid] || "max"; };

  /* 场景：按单元标题 / 词汇 / 台词里的关键词挑选 */
  var SCENES = [
    { id: "school", re: /school|class|teacher|pencil|ruler|book|lesson|subject|exam|homework|student|library|maths|science/i, n: ["学校", "School"], sky: ["#bfe6ff", "#e8f6ff"], floor: "#e9c99b", props: ["🏫", "📚", "✏️", "🎒", "🌳"] },
    { id: "food", re: /food|eat|lunch|breakfast|dinner|fruit|drink|restaurant|hungry|cake|milk|noodle|rice|menu|order|juice|apple|banana/i, n: ["餐厅", "Café"], sky: ["#ffe1c7", "#fff4e8"], floor: "#d9a77a", props: ["🍽️", "🍎", "🥗", "🧁", "🥤"] },
    { id: "shop", re: /shop|buy|money|price|clothes|how much|store|market|dollar|yuan|sale|cost/i, n: ["商店", "Shop"], sky: ["#ffd9ec", "#fff0f7"], floor: "#c9b4e8", props: ["🏪", "🛒", "👕", "🧸", "💰"] },
    { id: "zoo", re: /animal|zoo|farm|pet|dog|cat|panda|tiger|monkey|elephant|lion|bird|rabbit/i, n: ["动物园", "Zoo"], sky: ["#c9f2d8", "#effff4"], floor: "#a5d97f", props: ["🦁", "🐼", "🌴", "🦒", "🐵"] },
    { id: "party", re: /birthday|party|holiday|festival|christmas|new year|gift|present|celebrat/i, n: ["派对", "Party"], sky: ["#e6dcff", "#fbf7ff"], floor: "#ffc8a8", props: ["🎂", "🎈", "🎁", "🎉", "🪅"] },
    { id: "health", re: /body|ill|doctor|health|head|sick|hurt|tooth|fever|cold|hospital|medicine/i, n: ["诊所", "Clinic"], sky: ["#d5f3f5", "#f2feff"], floor: "#bfe0e6", props: ["🏥", "🩺", "💊", "🧸", "🪴"] },
    { id: "toys", re: /toy|teddy|doll|robot|kite|puzzle|game|yo-yo|block/i, n: ["游戏室", "Playroom"], sky: ["#ffe9c9", "#fff8ee"], floor: "#f3c7a0", props: ["🧸", "🚂", "🪀", "🎲", "🪁"] },
    { id: "city", re: /where|street|bus|city|travel|trip|map|direction|turn left|turn right|station|bank|museum|airport|ticket|train/i, n: ["街道", "Town"], sky: ["#cfe3ff", "#f1f7ff"], floor: "#c4c9d4", props: ["🏙️", "🚌", "🗺️", "🚦", "🌳"] },
    { id: "park", re: /park|play|sport|ball|weather|rain|sunny|swim|run|football|basketball|kite|season|spring|summer|winter|snow|weekend|bike/i, n: ["公园", "Park"], sky: ["#bfe9ff", "#f0fbff"], floor: "#9fd77c", props: ["🌳", "⚽", "🌤️", "🌼", "🪁"] },
    { id: "home", re: /family|mother|father|mum|mom|dad|sister|brother|home|room|house|bed|kitchen|grandma|grandpa|chore|tv|sofa/i, n: ["家里", "Home"], sky: ["#fff1cf", "#fffaf0"], floor: "#e4b98e", props: ["🏠", "🛋️", "🪴", "🖼️", "🧸"] }
  ];
  var DEFAULT_SCENE = { id: "garden", n: ["花园", "Garden"], sky: ["#c9ecff", "#f3fbff"], floor: "#a8dc8a", props: ["🌈", "🌳", "☁️", "🌷", "🦋"] };
  function sceneOf(u) {
    var txt = [u.t, u.z, u.w].concat(u.d[1].map(function (l) { return l[1]; })).join(" ");
    for (var i = 0; i < SCENES.length; i++) if (SCENES[i].re.test(u.t + " " + u.w)) return SCENES[i];
    for (var j = 0; j < SCENES.length; j++) if (SCENES[j].re.test(txt)) return SCENES[j];
    return DEFAULT_SCENE;
  }
  Th.sceneOf = sceneOf;

  function eps(gid) {
    var g = K.G(gid); if (!g) return [];
    return g.units.map(function (u, i) { return { g: gid, i: i, u: u, id: gid + "-" + i, sc: sceneOf(u), vid: (window.EP_VIDEOS || {})[gid + "-" + i] }; });
  }
  /* 视频标签：videos.js 里可写 label（如 { zh: "动画视频", en: "Cartoon" }），默认“真人版” */
  function vlabel(v) { return v.label ? (typeof v.label === "string" ? v.label : K.L(v.label)) : Z("真人版", "Live"); }
  function rec() { var S = K.S; S.theater = S.theater || {}; return S.theater; }

  /* ---------- 剧场大厅 ---------- */
  Th.hub = function (view, gid, onPlay) {
    var S = K.S; gid = gid || S.grade;
    var list = eps(gid), R = rec();
    var seen = list.filter(function (e) { return R[e.id]; }).length;
    view.innerHTML = '<section class="thub">' +
      '<div class="thead card"><div class="thero">' + E("🎬", "big flt") + '</div><div><h1>' + Z("情景小剧场", "Story Theater") + '</h1><p class="muted">' +
      Z("每个单元一集生活小短剧：先看外国小伙伴怎么聊，再换你来演。台词全部来自本单元，学了就能用。", "One short story per unit: watch how friends talk, then play the part yourself. Every line comes from the unit.") +
      '</p><div class="tprog"><i style="width:' + Math.round(seen / Math.max(1, list.length) * 100) + '%"></i></div><small class="muted">' + seen + " / " + list.length + " " + Z("集已看", "watched") + "</small></div></div>" +
      '<div class="gtabs">' + EP.grades.map(function (g) { return '<button class="chipbtn' + (g.id === gid ? " on" : "") + '" data-tg="' + g.id + '">' + esc(K.L(g.name)) + "</button>"; }).join("") + "</div>" +
      '<div class="tgrid">' + list.map(function (e, n) {
        var ch = K.char(e.u.d[0]), r = R[e.id];
        return '<button class="tcard" data-ep="' + e.id + '" style="--s1:' + e.sc.sky[0] + ";--s2:" + e.sc.sky[1] + ";--fl:" + e.sc.floor + '">' +
          '<span class="tposter"><span class="tp1">' + E(e.sc.props[0], "mid") + '</span><span class="tp2">' + E(ch.face, "mid") + '</span><span class="tp3">' + E("👦🏻", "mid") + "</span>" +
          (e.vid ? '<i class="tbadge vid">' + E("🎥", "xs") + " " + esc(vlabel(e.vid)) + "</i>" : "") + (r ? '<i class="tbadge done">' + "★".repeat(r.stars || 1) + "</i>" : "") + "</span>" +
          '<span class="tmeta"><small>' + Z("第 " + (n + 1) + " 集", "Ep " + (n + 1)) + " · " + esc(Z(e.sc.n[0], e.sc.n[1])) + '</small><b class="en">' + esc(e.u.t) + "</b><small>" + esc(e.u.z || "") + " · " + e.u.d[1].length + Z(" 句", " lines") + "</small></span></button>";
      }).join("") + "</div></section>";
    K.$$("[data-tg]", view).forEach(function (b) { b.onclick = function () { Sound.fx("tap"); Th.hub(view, +b.dataset.tg, onPlay); }; });
    K.$$("[data-ep]", view).forEach(function (b) { b.onclick = function () { Sound.fx("tap"); onPlay(b.dataset.ep); }; });
  };

  /* ---------- 播放 ---------- */
  var cur = null;
  Th.stop = function () { if (cur) { cur.alive = false; Sound.stop(); if (cur.video) cur.video.pause(); cur = null; } };

  Th.play = function (view, epId, onExit) {
    Th.stop();
    var p = epId.split("-"), gid = +p[0], ui = +p[1], g = K.G(gid), u = g && g.units[ui];
    if (!u) return onExit && onExit();
    var sc = sceneOf(u), cid = u.d[0], chA = K.char(cid), bRole = Th.partner(cid), chB = K.char(bRole), lines = u.d[1];
    var vid = (window.EP_VIDEOS || {})[epId];
    var st = cur = { alive: true, i: -1, mode: "watch", sub: K.zhOn() ? "both" : "en", slow: false, paused: false, scores: [], video: null };

    view.innerHTML = '<section class="theater" style="--s1:' + sc.sky[0] + ";--s2:" + sc.sky[1] + ";--fl:" + sc.floor + '">' +
      '<div class="thbar"><button class="ic" data-x aria-label="close">✕</button><div class="thtitle"><b class="en">' + esc(u.t) + "</b><small>" + esc(u.z || "") + " · " + esc(Z(sc.n[0], sc.n[1])) + "</small></div>" +
      '<div class="thopts"><button class="chipbtn" data-sub></button><button class="chipbtn" data-slow></button></div></div>' +
      (vid ? '<div class="thtabs"><button class="chipbtn on" data-tab="anim">' + E("🎬", "xs") + " " + Z("互动动画", "Interactive") + '</button><button class="chipbtn" data-tab="live">' + E("🎥", "xs") + " " + esc(vlabel(vid)) + "</button></div>" : "") +
      '<div class="stagebox">' +
        '<div class="scene"><div class="thsky"></div><div class="sun"></div><div class="cl c1"></div><div class="cl c2"></div>' +
        sc.props.map(function (e, n) { return '<span class="thprop p' + n + '">' + E(e, "big") + "</span>"; }).join("") +
        '<div class="thfloor"></div>' +
        '<div class="thactor A" data-a="A">' + '<div class="thbub"></div>' + '<div class="thbody" style="--kc:' + chA.color + '">' + E(chA.face, "aface") + "</div>" + '<div class="thtag">' + esc(chA.name) + " " + E(chA.flag, "xs") + "</div></div>" +
        '<div class="thactor B" data-a="B">' + '<div class="thbub"></div>' + '<div class="thbody" style="--kc:#5fb3ff">' + E("👦🏻", "aface") + "</div>" + '<div class="thtag" data-btag>Tom</div></div>' +
        '<div class="sublbl"></div></div>' +
        '<div class="livebox hide"></div>' +
      "</div>" +
      '<div class="thctl"><button class="ic" data-prev aria-label="previous">⏮</button><button class="ic big" data-pp aria-label="play">▶</button><button class="ic" data-next aria-label="next">⏭</button><button class="ic" data-rep aria-label="repeat">🔁</button></div>' +
      '<div class="thmodes"><button class="btn" data-watch>' + E("🎬", "xs") + " " + Z("从头看", "Watch") + '</button><button class="btn primary" data-act>' + E("🎭", "xs") + " " + Z("我来演 Tom", "I'll play Tom") + "</button></div>" +
      '<div class="thturn hide"></div>' +
      '<div class="thlines">' + lines.map(function (l, n) {
        return '<button class="tl ' + l[0] + '" data-l="' + n + '"><span class="who">' + (l[0] === "A" ? esc(chA.name) : "Tom") + '</span><span class="en">' + esc(l[1]) + "</span>" + (K.zhOn() ? '<small>' + esc(l[2] || "") + "</small>" : "") + "</button>";
      }).join("") + "</div>" +
      "</section>";
    var $ = function (s) { return view.querySelector(s); }, $$ = function (s) { return K.$$(s, view); };
    var sub = $(".sublbl"), pp = $("[data-pp]"), turn = $(".thturn"), actors = { A: $(".thactor.A"), B: $(".thactor.B") };

    function subBtn() { $("[data-sub]").innerHTML = E("💬", "xs") + " " + ({ en: Z("英文字幕", "EN subs"), both: Z("中英字幕", "EN + 中文"), off: Z("无字幕", "No subs") })[st.sub]; }
    function slowBtn() { $("[data-slow]").innerHTML = E(st.slow ? "🐢" : "🐇", "xs") + " " + (st.slow ? Z("慢速", "Slow") : Z("正常", "Normal")); }
    subBtn(); slowBtn();
    $("[data-sub]").onclick = function () { st.sub = st.sub === "en" ? "both" : st.sub === "both" ? "off" : "en"; subBtn(); showSub(st.i); };
    $("[data-slow]").onclick = function () { st.slow = !st.slow; slowBtn(); };
    $("[data-x]").onclick = function () { Th.stop(); onExit && onExit(); };

    function showSub(n) {
      var l = lines[n];
      if (!l || st.sub === "off") { sub.innerHTML = ""; sub.classList.remove("on"); return; }
      sub.innerHTML = '<span class="en">' + esc(l[1]) + "</span>" + (st.sub === "both" && l[2] ? "<small>" + esc(l[2]) + "</small>" : "");
      sub.classList.add("on");
    }
    function setActive(n) {
      $$(".tl").forEach(function (b) { b.classList.toggle("on", +b.dataset.l === n); });
      var b = $('.tl[data-l="' + n + '"]'); if (b && b.scrollIntoView) b.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    /* 气泡逐词出现：按音频时长和字符长度估算每个词的时间点 */
    function speak(who, text, done) {
      var a = actors[who], other = actors[who === "A" ? "B" : "A"], bub = a.querySelector(".thbub");
      var words = text.split(/\s+/), role = who === "A" ? cid : bRole;
      bub.innerHTML = words.map(function (w) { return '<span class="w">' + esc(w) + "</span>"; }).join(" ");
      other.querySelector(".thbub").classList.remove("on"); other.classList.remove("talk"); other.classList.add("listen");
      a.classList.remove("listen"); a.classList.add("talk"); bub.classList.add("on");
      var seq = Sound.lookup(text, role), dur = (seq ? seq.reduce(function (s, x) { return s + x.d; }, 0) : text.length * 0.07) / (st.slow ? 0.72 : 1);
      var spans = bub.querySelectorAll(".w"), total = text.replace(/\s+/g, "").length || 1, acc = 0, t0 = Date.now();
      var marks = words.map(function (w) { var m = acc; acc += w.length; return m / total * dur * 0.92 * 1000 + 120; });
      var timer = setInterval(function () {
        if (!st.alive) return clearInterval(timer);
        var el = Date.now() - t0;
        for (var n = 0; n < spans.length; n++) spans[n].classList.toggle("lit", el >= marks[n]);
      }, 60);
      Sound.say(text, { char: who === "A" ? chA : chB, slow: st.slow, onend: function () {
        clearInterval(timer); for (var n = 0; n < spans.length; n++) spans[n].classList.add("lit");
        a.classList.remove("talk"); if (st.alive) setTimeout(done, st.slow ? 700 : 450);
      } });
    }
    function play(n, chain) {
      if (!st.alive) return;
      if (n >= lines.length) return end();
      st.i = n; setActive(n); showSub(n);
      var l = lines[n];
      if (st.mode === "act" && l[0] === "B") return yourTurn(n);
      pp.textContent = "⏸"; st.paused = false;
      speak(l[0], l[1], function () { if (chain && !st.paused) play(n + 1, true); else pp.textContent = "▶"; });
    }
    /* 你来演：轮到 Tom 时出现台词卡 + 麦克风 */
    function yourTurn(n) {
      var l = lines[n];
      pp.textContent = "▶";
      actors.B.classList.add("talk"); actors.A.classList.add("listen");
      var bub = actors.B.querySelector(".thbub"); bub.innerHTML = '<span class="w">' + E("🎤", "xs") + " " + Z("轮到你啦", "Your turn") + "</span>"; bub.classList.add("on");
      turn.classList.remove("hide");
      turn.innerHTML = '<div class="tcardx"><div class="muted">' + Z("你是 Tom，大声说：", "You are Tom. Say:") + '</div><div class="t en">' + esc(l[1]) + "</div>" + (K.zhOn() && l[2] ? '<div class="muted">' + esc(l[2]) + "</div>" : "") +
        '<div class="lbtns center">' + K.spk(l[1], bRole) + K.slowSpk(l[1], bRole) + "</div></div>";
      var tries = 0;
      turn.querySelector(".tcardx").appendChild(Lesson.micWidget(l[1], chB, function (r) {
        tries++;
        if (r.self || r.score >= 50 || tries >= 3) {
          st.scores.push(r.self ? 70 : r.score); Sound.fx(r.self || r.score >= 50 ? "right" : "tap");
          turn.classList.add("hide"); turn.innerHTML = "";
          bub.innerHTML = l[1].split(/\s+/).map(function (w) { return '<span class="w lit">' + esc(w) + "</span>"; }).join(" ");
          actors.B.classList.remove("talk"); actors.B.classList.add("cheer"); setTimeout(function () { actors.B.classList.remove("cheer"); }, 900);
          setTimeout(function () { play(n + 1, true); }, 700);
        } else Sound.say("Try again!", { char: chA });
      }));
    }
    function end() {
      pp.textContent = "▶"; st.i = -1; setActive(-1);
      Object.keys(actors).forEach(function (k) { actors[k].classList.remove("talk", "listen"); actors[k].classList.add("cheer"); });
      var R = rec(), old = R[epId] || {}, acted = st.mode === "act";
      var avg = st.scores.length ? Math.round(st.scores.reduce(function (a, b) { return a + b; }, 0) / st.scores.length) : 0;
      var stars = acted ? (avg >= 85 ? 3 : avg >= 70 ? 2 : 1) : 1;
      R[epId] = { stars: Math.max(old.stars || 0, stars), acted: old.acted || acted, at: Date.now() };
      var first = !old.at;
      if (first || (acted && !old.acted)) { K.S.coins = (K.S.coins || 0) + (acted ? 10 : 5); }
      K.save();
      Sound.fx("win");
      K.modal('<div class="gres"><img class="ganim" src="img/anim/party.webp" alt=""><h2>' + (acted ? Z("演得真棒！", "Great acting!") : Z("看完啦！", "The end!")) + "</h2>" +
        (acted ? '<div class="rstars">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? "on" : "") + '">★</span>'; }).join("") + '</div><p class="muted">' + Z("平均发音分 ", "Average score ") + avg + "</p>" :
          '<p class="muted">' + Z("现在换你来演 Tom 吧！", "Now it's your turn to play Tom!") + "</p>") +
        '<div class="row">' + (acted ? '<button class="btn" data-again>' + Z("再演一次", "Act again") + "</button>" : '<button class="btn primary" data-actm>' + E("🎭", "xs") + " " + Z("我来演", "Let me act") + "</button>") +
        '<button class="btn ' + (acted ? "primary" : "") + '" data-back>' + Z("回剧场", "Back") + "</button></div></div>",
        function (m) {
          var a = m.querySelector("[data-again]") || m.querySelector("[data-actm]");
          a.onclick = function () { m.close(); start("act"); };
          m.querySelector("[data-back]").onclick = function () { m.close(); Th.stop(); onExit && onExit(); };
        }, "result");
    }
    function start(mode) {
      Sound.stop(); st.mode = mode; st.scores = []; turn.classList.add("hide"); turn.innerHTML = "";
      $('[data-btag]').textContent = mode === "act" ? Z("你 · Tom", "You · Tom") : "Tom";
      view.querySelector(".theater").classList.toggle("acting", mode === "act");
      Object.keys(actors).forEach(function (k) { actors[k].classList.remove("cheer", "talk", "listen"); actors[k].querySelector(".thbub").classList.remove("on"); });
      setTimeout(function () { play(0, true); }, 300);
    }
    $("[data-watch]").onclick = function () { Sound.fx("tap"); start("watch"); };
    $("[data-act]").onclick = function () { Sound.fx("tap"); start("act"); };
    pp.onclick = function () {
      if (pp.textContent === "⏸") { st.paused = true; Sound.stop(); pp.textContent = "▶"; return; }
      if (st.mode === "act" && st.i >= 0 && lines[st.i][0] === "B") return;
      play(st.i < 0 ? 0 : st.i, true);
    };
    $("[data-next]").onclick = function () { st.paused = true; Sound.stop(); if (st.i < lines.length - 1) play(st.i + 1, false); };
    $("[data-prev]").onclick = function () { st.paused = true; Sound.stop(); play(Math.max(0, st.i - 1), false); };
    $("[data-rep]").onclick = function () { st.paused = true; Sound.stop(); play(Math.max(0, st.i), false); };
    $$(".tl").forEach(function (b) { b.onclick = function () { st.paused = true; Sound.stop(); play(+b.dataset.l, false); }; });

    /* 真人版：视频 + 逐句时间轴（js/data/videos.js），点句子跳转、当前句高亮 */
    if (vid) {
      $$("[data-tab]").forEach(function (b) {
        b.onclick = function () {
          $$("[data-tab]").forEach(function (x) { x.classList.toggle("on", x === b); });
          var live = b.dataset.tab === "live";
          $(".scene").classList.toggle("hide", live); $(".livebox").classList.toggle("hide", !live);
          Sound.stop(); st.paused = true;
          if (live && !st.video) {
            var box = $(".livebox");
            box.innerHTML = '<video playsinline controls preload="metadata"' + (vid.poster ? ' poster="' + esc(vid.poster) + '"' : "") + ' src="' + esc(vid.src) + '"></video><div class="vsub"></div>';
            st.video = box.querySelector("video");
            var vs = box.querySelector(".vsub"), cues = vid.cues || [];
            st.video.ontimeupdate = function () {
              var t = st.video.currentTime, c = -1;
              for (var n = 0; n < cues.length; n++) if (t >= cues[n][0] && t < cues[n][1]) c = n;
              if (c >= 0 && st.sub !== "off") vs.innerHTML = '<span class="en">' + esc(cues[c][2]) + "</span>" + (st.sub === "both" && cues[c][3] ? "<small>" + esc(cues[c][3]) + "</small>" : "");
              else vs.innerHTML = "";
              var li = c >= 0 && cues[c][4] != null ? cues[c][4] : -1; setActive(li);
            };
          }
          if (!live && st.video) st.video.pause();
        };
      });
      $$(".tl").forEach(function (b) {
        var _o = b.onclick;
        b.onclick = function () {
          if (st.video && !$(".livebox").classList.contains("hide")) {
            var c = (vid.cues || []).filter(function (x) { return x[4] === +b.dataset.l; })[0];
            if (c) { st.video.currentTime = c[0]; st.video.play(); }
          } else _o();
        };
      });
    }
    setTimeout(function () { if (st.alive && st.i < 0) start("watch"); }, 600);
  };
})();
