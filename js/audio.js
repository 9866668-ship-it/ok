/* =========================================================
 * 声音系统 v2
 *  · 朗读：优先用服务器的 Azure 神经语音（每个外国小伙伴有自己的标准口音童声），
 *          没有服务器时自动改用浏览器语音并调高音高模拟童声
 *  · 录音：16kHz 单声道 WAV，发给 /api/assess 做专业发音评测（准确度/流利度/逐词）
 *  · 兜底：浏览器语音识别 + 编辑距离打分；都没有时进入“自评”模式
 *  · 音效：WebAudio 合成，无需素材
 * ========================================================= */
(function () {
  var A = {};
  window.Sound = A;
  A.opts = { lang: "en-US", rate: 1, sfx: true, voiceMode: "auto" };
  A.api = { server: false, ai: false, tts: false, assess: false };

  /* ---------- 能力探测 ---------- */
  A.ready = fetch("api/status", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.server) A.api = j; return A.api; })
    .catch(function () { return A.api; });

  /* ---------- 浏览器语音（兜底） ---------- */
  var synth = window.speechSynthesis, voices = [];
  function loadVoices() { voices = synth ? synth.getVoices() : []; }
  if (synth) { loadVoices(); synth.onvoiceschanged = loadVoices; }
  var PREFER = {
    "en-US": ["Microsoft Ana", "Microsoft Aria", "Microsoft Jenny", "Google US English", "Samantha", "Allison", "Ava"],
    "en-GB": ["Microsoft Maisie", "Microsoft Libby", "Microsoft Sonia", "Google UK English Female", "Serena", "Kate", "Daniel"],
    "en-AU": ["Microsoft Natasha", "Karen", "Google UK English Female"]
  };
  function pickVoice(lang) {
    if (!voices.length) loadVoices();
    var list = PREFER[lang] || PREFER["en-US"];
    for (var i = 0; i < list.length; i++) {
      var v = voices.find(function (x) { return x.name.indexOf(list[i]) === 0; });
      if (v) return v;
    }
    return voices.find(function (x) { return x.lang && x.lang.replace("_", "-") === lang; }) ||
      voices.find(function (x) { return /^en/i.test(x.lang); }) || null;
  }
  A.canSpeak = !!synth;

  /* ---------- 神经语音（服务器） ---------- */
  var player = new Audio(), cache = {}, playing = null;
  function clean(t) { return String(t).replace(/\p{Extended_Pictographic}/gu, "").replace(/_{2,}/g, " blank ").trim(); }
  function neural(text, o) {
    var ch = o.char || {};
    var body = { text: text, voice: ch.voice || (A.opts.lang === "en-GB" ? "en-GB-MaisieNeural" : "en-US-AnaNeural"), pitch: ch.vpitch || "+0%",
      rate: o.slow ? "-25%" : (A.opts.rate < 0.95 ? "-10%" : "+0%") };
    var key = JSON.stringify(body);
    var p = cache[key] || (cache[key] = fetch("api/tts", { method: "POST", headers: { "Content-Type": "application/json" }, body: key })
      .then(function (r) { if (!r.ok) throw new Error("tts " + r.status); return r.blob(); })
      .then(function (b) { return URL.createObjectURL(b); }));
    p.catch(function () { delete cache[key]; });
    return p;
  }

  /* ---------- 离线标准发音库（audio/<声音>/<hash>.mp3，见 tools/gen-audio.py） ---------- */
  var LIB = window.AUDIO_LIB || {};
  A.key = function (s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ("0000000" + h.toString(16)).slice(-8); };
  function nt(t) { return String(t).replace(/\s+/g, " ").trim(); }
  function roleOf(ch) {
    if (!ch) return null; if (typeof ch === "string") return ch;
    var C = (window.EP && EP.chars) || {}; for (var k in C) if (C[k] === ch || C[k].name === ch.name) return k; return null;
  }
  function find(role, t) { var k = A.key(role + "|" + t); return LIB[role] && LIB[role][k] != null ? { url: "audio/" + role + "/" + k + ".mp3", d: LIB[role][k] } : null; }
  /* 找到一组能完整读出 text 的音频（同一个声音），优先指定角色 */
  A.lookup = function (text, role) {
    var t = nt(text); if (!t) return null;
    var roles = [role].concat(Object.keys(LIB)).filter(function (r, i, a) { return r && r !== "zh" && r !== "zhkid" && a.indexOf(r) === i; });
    var pieces = t.match(/[^.!?]+[.!?]+["')]*|[^.!?]+$/g) || [t];
    pieces = pieces.map(nt).filter(Boolean);
    for (var i = 0; i < roles.length; i++) {
      var one = find(roles[i], t); if (one) return [one];
      if (pieces.length > 1) { var seq = pieces.map(function (p) { return find(roles[i], p); }); if (seq.every(Boolean)) return seq; }
    }
    return null;
  };
  A.libSize = function () { var n = 0; for (var k in LIB) n += Object.keys(LIB[k]).length; return n; };
  function playSeq(seq, o, fin, token, onfail) {
    var i = 0;
    function next() {
      if (playing !== token) return;
      if (i >= seq.length) return fin();
      player.src = seq[i++].url;
      player.playbackRate = o.rate || (o.slow ? 0.72 : (A.opts.rate || 1));
      try { player.preservesPitch = true; player.webkitPreservesPitch = true; } catch (e) {}
      player.onended = function () { setTimeout(next, 90); };
      player.onerror = onfail;
      var pr = player.play(); if (pr && pr.catch) pr.catch(onfail);
    }
    next();
  }

  /* text: 英文；o: { char, slow, onend, onword } */
  A.say = function (text, o) {
    o = o || {};
    text = clean(text);
    A.stop();
    var token = {}; playing = token;
    var done = false, fin = function () { if (!done) { done = true; o.onend && o.onend(); } };
    var role = roleOf(o.char) || (o.char ? null : "momo");
    var seq = A.opts.voiceMode === "browser" ? null : A.lookup(text, role);
    var dur = seq ? seq.reduce(function (a, x) { return a + x.d; }, 0) : text.length * 0.065;
    var talkFor = Math.min(9, 0.4 + dur / (o.slow ? 0.72 : 1));
    window.Momo3D && !o.char && Momo3D.talk(talkFor);
    A.onTalk && A.onTalk(o.char, talkFor);
    var useNeural = A.api.tts && A.opts.voiceMode !== "browser" && A.opts.voiceMode !== "library";
    var fallback = function () { if (playing !== token) return; if (useNeural) neuralSay(); else browserSay(text, o, fin); };
    function neuralSay() {
      neural(text, o).then(function (url) {
        if (playing !== token) return;
        player.src = url; player.playbackRate = 1; player.onended = fin; player.onerror = function () { browserSay(text, o, fin); };
        var pr = player.play(); if (pr && pr.catch) pr.catch(function () { browserSay(text, o, fin); });
      }).catch(function () { if (playing === token) browserSay(text, o, fin); });
    }
    // 服务器配置了 Azure（真人童声）时优先用它；否则用离线标准发音库；都没有才用浏览器语音
    if (useNeural && !(seq && A.opts.voiceMode === "library")) neuralSay();
    else if (seq) playSeq(seq, o, fin, token, function () { if (playing === token) { useNeural ? neuralSay() : browserSay(text, o, fin); } });
    else fallback();
  };
  /* 中文朗读（释义 / 指令）：kid=true 用中文童声 */
  /* 中文朗读前去掉音标（/ʃiːp/），“姐姐/妹妹”读作“姐姐或妹妹”；须与 tools/collect-speech.cjs 的 zhSpeak 一致 */
  function zhSpeak(t) { return String(t).replace(/\s*\/[^\/\u4e00-\u9fff]+\/\s*/g, " ").replace(/([\u4e00-\u9fff）)])\s*\/\s*(?=[\u4e00-\u9fff])/g, "$1或").trim(); }
  A.zhSpeak = zhSpeak;
  A.sayZh = function (text, kid, onend) {
    text = nt(zhSpeak(text)); A.stop(); var token = {}; playing = token;
    var hit = find(kid ? "zhkid" : "zh", text) || find(kid ? "zh" : "zhkid", text);
    if (hit) playSeq([hit], {}, function () { onend && onend(); }, token, function () { A.sayNative(text, "zh-CN"); });
    else A.sayNative(text, "zh-CN");
  };
  function browserSay(text, o, fin) {
    if (!synth) { setTimeout(fin, 400); return; }
    try {
      synth.cancel();
      var ch = o.char || {};
      var u = new SpeechSynthesisUtterance(text);
      u.lang = ch.lang || A.opts.lang;
      var v = pickVoice(u.lang); if (v) u.voice = v;
      u.rate = (A.opts.rate || 1) * (o.slow ? 0.7 : 0.95);
      u.pitch = ch.pitch || 1.15;
      if (o.onword) u.onboundary = function (e) { if (e.name === "word" || e.name == null) o.onword(e.charIndex); };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, 1500 + text.length * 120 / u.rate);
      synth.speak(u);
    } catch (e) { fin(); }
  }
  A.sayNative = function (text, lang) {
    if (!synth) return;
    try { synth.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = lang || "zh-CN"; u.rate = 1.05;
      var v = voices.find(function (x) { return x.lang && x.lang.replace("_", "-").indexOf(u.lang) === 0; }); if (v) u.voice = v; synth.speak(u); } catch (e) {}
  };
  A.stop = function () { playing = null; try { player.pause(); } catch (e) {} try { synth && synth.cancel(); } catch (e) {} };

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
  function noise(d, vol, freq, hp) {  // 滤波白噪声：爆炸 / 挥刀 / 踢球
    var c = ac(); if (!c) return;
    var n = Math.floor(c.sampleRate * d), buf = c.createBuffer(1, n, c.sampleRate), ch = buf.getChannelData(0);
    for (var i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = hp ? "bandpass" : "lowpass"; f.frequency.value = freq || 1000; g.gain.value = vol || 0.2;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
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
    combo: function () { [880, 1108, 1318, 1760].forEach(function (f, i) { tone(f, i * 0.06, 0.12, "triangle", 0.12); }); },
    whoosh: function () { tone(300, 0, 0.25, "sine", 0.06, 1200); },
    laser: function () { tone(1800, 0, 0.18, "sawtooth", 0.06, 300); tone(2400, 0.01, 0.12, "square", 0.03, 600); },
    boom: function () { noise(0.45, 0.35, 1200); tone(120, 0, 0.35, "sine", 0.25, 40); },
    slash: function () { noise(0.16, 0.18, 5000, 1); tone(1200, 0, 0.1, "triangle", 0.05, 2400); },
    kick: function () { tone(160, 0, 0.12, "sine", 0.3, 60); noise(0.06, 0.15, 2500); },
    toot: function () { tone(392, 0, 0.35, "square", 0.06); tone(494, 0, 0.35, "square", 0.05); tone(392, 0.4, 0.5, "square", 0.06); tone(494, 0.4, 0.5, "square", 0.05); },
    jump: function () { tone(400, 0, 0.16, "square", 0.05, 900); },
    unlock: function () { tone(523, 0, 0.1, "square", 0.06); tone(784, 0.1, 0.1, "square", 0.06); tone(1046, 0.2, 0.3, "triangle", 0.12); }
  };
  A.fx = function (n) { if (!A.opts.sfx) return; try { FX[n] && FX[n](); } catch (e) {} };

  /* ---------- 录音（WAV 16k）---------- */
  A.canRecord = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  function recordWav(ms, onLevel) {
    return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      return new Promise(function (resolve) {
        var C = window.AudioContext || window.webkitAudioContext, c = new C();
        var src = c.createMediaStreamSource(stream), proc = c.createScriptProcessor(4096, 1, 1), bufs = [], silentFor = 0, heard = false, t0 = Date.now();
        proc.onaudioprocess = function (e) {
          var d = e.inputBuffer.getChannelData(0); bufs.push(new Float32Array(d));
          var s = 0; for (var i = 0; i < d.length; i += 16) s += d[i] * d[i]; var lvl = Math.sqrt(s / (d.length / 16));
          onLevel && onLevel(lvl);
          if (lvl > 0.04) { heard = true; silentFor = 0; } else silentFor += d.length / c.sampleRate * 1000;
          if (Date.now() - t0 > ms || (heard && silentFor > 1300 && Date.now() - t0 > 1200)) stop();
        };
        src.connect(proc); proc.connect(c.destination);
        var stopped = false;
        function stop() {
          if (stopped) return; stopped = true;
          try { proc.disconnect(); src.disconnect(); } catch (e) {}
          stream.getTracks().forEach(function (t) { t.stop(); });
          var rate = c.sampleRate; c.close();
          var w = toWav(bufs, rate);
          resolve({ wav: w.blob, pcm: w.pcm, heard: heard });
        }
        A._stopRec = stop;
      });
    });
  }
  A.stopRecording = function () { A._stopRec && A._stopRec(); };
  function toWav(bufs, rate) {
    var len = bufs.reduce(function (n, b) { return n + b.length; }, 0), all = new Float32Array(len), o = 0;
    bufs.forEach(function (b) { all.set(b, o); o += b.length; });
    var ratio = rate / 16000, n = Math.floor(len / ratio), pcm = new Int16Array(n), f32 = new Float32Array(n);
    for (var i = 0; i < n; i++) {  // 线性插值 + 简单平均抗混叠，降到 16k
      var x = i * ratio, i0 = Math.floor(x), s = 0, c = 0;
      for (var k = Math.max(0, Math.floor(x - ratio / 2)); k <= Math.min(len - 1, Math.ceil(x + ratio / 2)); k++) { s += all[k]; c++; }
      s = c ? s / c : all[i0] || 0; s = Math.max(-1, Math.min(1, s)); f32[i] = s; pcm[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    var buf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(buf);
    function w(p, s) { for (var k = 0; k < s.length; k++) v.setUint8(p + k, s.charCodeAt(k)); }
    w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
    new Int16Array(buf, 44).set(pcm);
    return { blob: new Blob([buf], { type: "audio/wav" }), pcm: f32 };
  }

  /* ---------- 浏览器识别（兜底） ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  A.canListen = !!SR;
  function browserListen(target, o) {
    return new Promise(function (resolve, reject) {
      var r, done = false;
      try { r = new SR(); } catch (e) { return reject(e); }
      r.lang = (o.char && o.char.lang) || A.opts.lang; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
      r.onresult = function (e) {
        var best = { text: e.results[0][0].transcript, score: -1 };
        for (var i = 0; i < e.results[0].length; i++) {
          var t = e.results[0][i].transcript, s = target ? A.similarity(t, target) : 80;
          if (s > best.score) best = { text: t, score: s };
        }
        done = true; resolve({ ok: true, text: best.text, score: best.score, engine: "browser" });
      };
      r.onerror = function (e) { if (!done) { done = true; reject(new Error(e.error || "error")); } };
      r.onend = function () { if (!done) { done = true; reject(new Error("no-speech")); } };
      try { r.start(); o.onstart && o.onstart(); } catch (e) { reject(e); }
      A._stopRec = function () { try { r.stop(); } catch (e) {} };
      setTimeout(function () { try { r.stop(); } catch (e) {} }, o.timeout || 7000);
    });
  }

  /* ---------- 离线语音识别（Whisper tiny.en，浏览器本地运行，不上传声音）---------- */
  var asr = { worker: null, ready: false, p: 0, n: 0, wait: {}, listeners: [] };
  A.offlineASR = !!(window.Worker && window.WebAssembly && A.canRecord && window.BigInt64Array);
  function asrCall(msg) {
    if (!asr.worker) {
      asr.worker = new Worker("js/asr-worker.js");
      asr.worker.onmessage = function (e) {
        var d = e.data;
        if (d.type === "progress") { asr.p = d.p; asr.listeners.forEach(function (f) { f(d.p); }); return; }
        var w = asr.wait[d.id]; delete asr.wait[d.id];
        if (w) { if (d.ok) { asr.ready = true; w[0](d); } else w[1](new Error(d.error || "asr")); }
      };
      asr.worker.onerror = function () { Object.keys(asr.wait).forEach(function (k) { asr.wait[k][1](new Error("asr worker")); }); asr.wait = {}; asr.worker = null; };
    }
    return new Promise(function (res, rej) { msg.id = ++asr.n; asr.wait[msg.id] = [res, rej]; asr.worker.postMessage(msg); });
  }
  A.asrState = function () { return { ready: asr.ready, p: asr.p }; };
  A.onAsrProgress = function (f) { asr.listeners.push(f); return function () { asr.listeners = asr.listeners.filter(function (x) { return x !== f; }); }; };
  A.prepareASR = function () { return A.offlineASR ? asrCall({ type: "load" }) : Promise.reject(new Error("unsupported")); };
  /* 词的对数概率 → 0-100 分（用标准发音、最小对立词 cat/cap、ship/sheep 等校准过） */
  var CURVE = [[-0.5, 100], [-1.5, 95], [-3, 86], [-5, 74], [-7, 60], [-9, 44], [-11, 28], [-13, 12]];
  function lpScore(lp) {
    if (lp >= CURVE[0][0]) return 100;
    for (var i = 1; i < CURVE.length; i++) if (lp >= CURVE[i][0]) { var a = CURVE[i - 1], b = CURVE[i]; return Math.round(b[1] + (lp - b[0]) / (a[0] - b[0]) * (a[1] - b[1])); }
    return 8;
  }
  function offlineHear(target, o) {
    o.onstart && o.onstart();
    var prep = A.prepareASR();  // 第一次使用时一边录音一边下载识别模型（约 45MB，之后离线缓存）
    prep.catch(function () {});
    return recordWav(o.timeout || 8000, o.onLevel).then(function (rec) {
      if (!rec.heard) return { ok: false, text: "", score: 0, engine: "offline", reason: "silence" };
      return offlineScore(rec, target, o, prep);
    });
  }
  function offlineScore(rec, target, o, prep) {
    o.onbusy && o.onbusy();
    return (prep || A.prepareASR()).then(function () { return asrCall({ type: "run", pcm: rec.pcm, target: target ? clean(target) : "" }); }).then(function (r) {
        var text = String(r.text || "").replace(/\[[^\]]*\]|\([^)]*\)/g, "").trim();
        if (!target) return { ok: !!text, text: text, engine: "offline" };
        var hw = norm(text);
        var words = (r.words || []).filter(function (w) { return /[a-z0-9]/i.test(w.word); }).map(function (w) {
          var s = lpScore(w.lp), n = norm(w.word)[0];
          if (n && hw.indexOf(n) >= 0) s = Math.max(s, 82);  // 识别结果里清楚地听到了这个词
          return { word: w.word.replace(/[^\w'’-]+$/, ""), score: s, error: s < 35 ? "Mispronunciation" : "None" };
        });
        if (!words.length) return { ok: false, text: text, score: 0, engine: "offline" };
        var acc = Math.round(words.reduce(function (a, w) { return a + w.score; }, 0) / words.length);
        var comp = Math.round(words.filter(function (w) { return w.score >= 50; }).length / words.length * 100);
        var sim = A.similarity(text, target), cap = words.length > 1 ? sim + 30 : 100;  // 整句和目标差太远时封顶，避免“读错句子也得高分”
        if (cap < 100) { acc = Math.min(acc, cap); comp = Math.min(comp, cap); }
        return { ok: true, tm: r.tm, text: text, score: Math.round(acc * 0.8 + comp * 0.2), accuracy: acc, completeness: comp, words: words, engine: "offline" };
    });
  }
  A._offlineScore = function (pcm, target) { return offlineScore({ pcm: pcm }, target, {}); };  // 测试用

  /* 统一入口：听孩子说话并打分。返回 {ok, text, score(0-100), accuracy, fluency, words:[{word,score,error}], engine}
   * target 为空表示自由说（仅识别）。 */
  A.canHear = function () { return (A.api.assess && A.canRecord) || A.offlineASR || A.canListen; };
  A.hear = function (target, o) {
    o = o || {};
    A.stop();
    if (A.api.assess && A.canRecord && target) {
      o.onstart && o.onstart();
      return recordWav(o.timeout || 8000, o.onLevel).then(function (rec) {
        if (!rec.heard) return { ok: false, text: "", score: 0, engine: "azure", reason: "silence" };
        var lang = (o.char && o.char.lang) || A.opts.lang;
        return fetch("api/assess?lang=" + encodeURIComponent(lang) + "&text=" + encodeURIComponent(clean(target)), { method: "POST", headers: { "Content-Type": "audio/wav" }, body: rec.wav })
          .then(function (r) { if (!r.ok) throw new Error("assess " + r.status); return r.json(); })
          .then(function (j) { j.engine = "azure"; if (j.ok) j.score = Math.round(j.score); return j; })
          .catch(function () { return A.offlineASR ? offlineScore(rec, target, o) : SR ? browserListen(target, o) : { ok: false, text: "", score: 0, reason: "error" }; });
      });
    }
    if (A.offlineASR) return offlineHear(target, o).catch(function (e) { if (/denied|not-allowed|NotAllowed/i.test(e.message) || !SR) throw e; return browserListen(target, o); });
    if (SR) return browserListen(target, o);
    return Promise.reject(new Error("unsupported"));
  };

  /* 文本相似度：按单词编辑距离，0-100 */
  var NUM = { "1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten", "11": "eleven", "12": "twelve", "20": "twenty" };
  function norm(s) {
    return String(s).toLowerCase().replace(/[’']/g, "'").replace(/\bi'm\b/g, "i am").replace(/\b(it|what|that|he|she|there)'s\b/g, "$1 is").replace(/\blet's\b/g, "let us")
      .replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/n't\b/g, " not").replace(/'re\b/g, " are").replace(/'ll\b/g, " will").replace(/'ve\b/g, " have").replace(/'d\b/g, " would")
      .replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean).map(function (w) { return NUM[w] || w; });
  }
  A.norm = norm;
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
    for (var i = 0; i <= m; i++) d[i] = [i];
    for (var j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + charCost(x[i - 1], y[j - 1]));
    return Math.max(0, Math.round((1 - d[m][n] / Math.max(m, n)) * 100));
  };
})();
