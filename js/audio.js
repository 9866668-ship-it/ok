/* =========================================================
 * 声音系统：英文朗读(TTS) · 音效(WebAudio 合成) · 语音识别打分
 * ========================================================= */
(function () {
  var A = {};
  window.Sound = A;

  /* ---------- 朗读 ---------- */
  var synth = window.speechSynthesis, voices = [];
  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }

  var PREFER = {
    "en-US": ["Samantha", "Google US English", "Microsoft Aria", "Microsoft Jenny", "Microsoft Ana", "Allison", "Ava", "Karen"],
    "en-GB": ["Google UK English Female", "Microsoft Libby", "Microsoft Sonia", "Serena", "Kate", "Daniel", "Google UK English Male"]
  };
  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    var list = PREFER[lang] || [];
    for (var i = 0; i < list.length; i++) {
      var v = voices.find(function (x) { return x.name.indexOf(list[i]) === 0; });
      if (v) return v;
    }
    return voices.find(function (x) { return x.lang && x.lang.replace("_", "-") === lang; }) ||
      voices.find(function (x) { return /^en/i.test(x.lang); }) || null;
  }
  A.canSpeak = !!synth;
  A.opts = { lang: "en-US", rate: 0.9, sfx: true };

  /* text: 要读的英文；o.onword(charIndex) 用于逐词高亮；o.onend */
  A.say = function (text, o) {
    o = o || {};
    if (!synth) { o.onend && setTimeout(o.onend, 400); return; }
    try {
      synth.cancel();
      var u = new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}]/gu, ""));
      u.lang = o.lang || A.opts.lang;
      var v = pickVoice(u.lang); if (v) u.voice = v;
      u.rate = (o.rate || A.opts.rate) * (o.slow ? 0.7 : 1);
      u.pitch = o.pitch || 1.08;
      if (o.onword) u.onboundary = function (e) { if (e.name === "word" || e.name == null) o.onword(e.charIndex); };
      var done = false, fin = function () { if (!done) { done = true; o.onend && o.onend(); } };
      u.onend = fin; u.onerror = fin;
      // 安全兜底：某些浏览器 onend 不触发
      setTimeout(fin, 1200 + text.length * 110 / u.rate);
      synth.speak(u);
      window.Momo3D && Momo3D.talk(Math.min(6, 0.5 + text.length * 0.065 / u.rate));
    } catch (e) { o.onend && o.onend(); }
  };
  A.sayZh = function (text) {
    if (!synth) return;
    try { var u = new SpeechSynthesisUtterance(text); u.lang = "zh-CN"; u.rate = 1.05; var v = voices.find(function (x) { return /zh[-_]CN/i.test(x.lang); }); if (v) u.voice = v; synth.speak(u); } catch (e) {}
  };
  A.stop = function () { try { synth && synth.cancel(); } catch (e) {} };

  /* ---------- 音效 ---------- */
  var ctx = null;
  function ac() {
    if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(f, t, d, type, vol, slide) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain(), s = c.currentTime + (t || 0);
    o.type = type || "sine"; o.frequency.setValueAtTime(f, s);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + d);
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(vol || 0.18, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
    o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + d + 0.05);
  }
  var FX = {
    tap: function () { tone(660, 0, 0.07, "triangle", 0.08); },
    pop: function () { tone(900, 0, 0.09, "sine", 0.2, 220); tone(1400, 0.02, 0.05, "triangle", 0.06); },
    right: function () { tone(784, 0, 0.12, "triangle", 0.16); tone(1046, 0.1, 0.12, "triangle", 0.16); tone(1318, 0.2, 0.22, "triangle", 0.16); },
    wrong: function () { tone(220, 0, 0.18, "sawtooth", 0.07, 150); tone(180, 0.15, 0.22, "sawtooth", 0.06, 120); },
    coin: function () { tone(988, 0, 0.08, "square", 0.07); tone(1318, 0.07, 0.25, "square", 0.07); },
    flip: function () { tone(500, 0, 0.08, "sine", 0.1, 900); },
    win: function () { [523, 659, 784, 1046, 784, 1046, 1318].forEach(function (f, i) { tone(f, i * 0.1, 0.22, "triangle", 0.15); }); },
    star: function () { tone(1568, 0, 0.12, "sine", 0.12); tone(2093, 0.08, 0.2, "sine", 0.1); },
    whoosh: function () { tone(300, 0, 0.25, "sine", 0.06, 1200); }
  };
  A.fx = function (n) { if (!A.opts.sfx) return; try { FX[n] && FX[n](); } catch (e) {} };

  /* ---------- 语音识别 ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  A.canListen = !!SR;
  /* 返回 Promise<{text, score}>，score 0-100 */
  A.listen = function (target, o) {
    o = o || {};
    return new Promise(function (resolve, reject) {
      if (!SR) return reject(new Error("unsupported"));
      var r, done = false;
      try { r = new SR(); } catch (e) { return reject(e); }
      r.lang = A.opts.lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      r.onresult = function (e) {
        var best = { text: e.results[0][0].transcript, score: -1 };
        for (var i = 0; i < e.results[0].length; i++) {
          var t = e.results[0][i].transcript, s = A.similarity(t, target);
          if (s > best.score) best = { text: t, score: s };
        }
        done = true; resolve(best);
      };
      r.onerror = function (e) { if (!done) { done = true; reject(new Error(e.error || "error")); } };
      r.onend = function () { if (!done) { done = true; reject(new Error("no-speech")); } };
      try { r.start(); o.onstart && o.onstart(); } catch (e) { reject(e); }
      setTimeout(function () { try { r.stop(); } catch (e) {} }, o.timeout || 7000);
    });
  };

  /* 文本相似度：按单词的编辑距离，返回 0-100 */
  var NUM = { "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten" };
  function norm(s) {
    return String(s).toLowerCase().replace(/[’']/g, "'").replace(/i'm/g, "i am").replace(/it's/g, "it is").replace(/what's/g, "what is").replace(/let's/g, "let us").replace(/can't/g, "can not").replace(/don't/g, "do not")
      .replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean).map(function (w) { return NUM[w] || w; });
  }
  function charCost(p, q) {
    if (p === q) return 0;
    var m = p.length, n = q.length, prev = [], cur, i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) { cur = [i]; for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (p[i - 1] === q[j - 1] ? 0 : 1)); prev = cur; }
    return Math.min(1, prev[n] / Math.max(m, n) * 1.4);
  }
  A.similarity = function (a, b) {
    var x = norm(a), y = norm(b);
    if (!y.length) return 0;
    var m = x.length, n = y.length, d = [];
    for (var i = 0; i <= m; i++) { d[i] = [i]; }
    for (var j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + charCost(x[i - 1], y[j - 1]));
    }
    return Math.max(0, Math.round((1 - d[m][n] / Math.max(m, n)) * 100));
  };
})();
