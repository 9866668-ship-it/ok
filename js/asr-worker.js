/* 离线英语语音识别（Web Worker）：Whisper tiny.en（int8，onnxruntime-web），全部在本机浏览器里运行，不上传任何声音。
 * 消息：{id, type:"load"} → 进度 {type:"progress", p} / {id, ok}
 *      {id, type:"run", pcm: Float32Array(16k 单声道), target?: string} → {id, ok, text, words:[{word, lp}]}
 * 打分方法：先自由识别出孩子说了什么；再把目标句强制对齐到这段声音，得到每个词的对数概率（发音越接近标准，概率越高）。 */
/* global ort */
var BASE = self.location.href.replace(/js\/asr-worker\.js.*$/, "");
importScripts(BASE + "vendor/ort/ort.wasm.min.js");
ort.env.wasm.wasmPaths = BASE + "vendor/ort/";
ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 2) : 1;

var M = BASE + "vendor/asr/", CACHE = "momo-asr-v1";
var FILES = [["encoder.onnx", 12937772], ["decoder.onnx", 30365977], ["tokens.txt", 835554], ["mel80.bin", 64320]];
var SOT = 50257, EOT = 50256, NOTS = 50362, NL = 4, NS = 384;
var enc, dec, vocab = [], lookup = new Map(), MEL, loading;

function fetchAll(onp) {
  var total = FILES.reduce(function (a, f) { return a + f[1]; }, 0), got = {};
  function report() { var s = 0; for (var k in got) s += got[k]; onp(Math.min(1, s / total)); }
  return caches.open(CACHE).catch(function () { return null; }).then(function (cache) {
    return Promise.all(FILES.map(function (f) {
      var url = M + f[0];
      return (cache ? cache.match(url) : Promise.resolve(null)).then(function (hit) {
        if (hit) { got[f[0]] = f[1]; report(); return hit.arrayBuffer(); }
        return fetch(url).then(function (r) {
          if (!r.ok) throw new Error("fetch " + f[0] + " " + r.status);
          var reader = r.body.getReader(), parts = [], n = 0;
          function pump() {
            return reader.read().then(function (x) {
              if (x.done) {
                var buf = new Uint8Array(n), o = 0; parts.forEach(function (p) { buf.set(p, o); o += p.length; });
                if (cache) cache.put(url, new Response(buf.slice(0))).catch(function () {});
                return buf.buffer;
              }
              parts.push(x.value); n += x.value.length; got[f[0]] = n; report(); return pump();
            });
          }
          return pump();
        });
      });
    }));
  });
}

function load(onp) {
  if (loading) return loading;
  loading = fetchAll(onp).then(function (bufs) {
    var lines = new TextDecoder().decode(bufs[2]).split("\n");
    lines.forEach(function (l) {
      var sp = l.trim().split(" "); if (sp.length !== 2) return;
      var bin = atob(sp[0]), b = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
      var id = +sp[1]; vocab[id] = b; if (id < SOT) lookup.set(bin, id);
    });
    MEL = new Float32Array(bufs[3]);
    var opt = { executionProviders: ["wasm"], graphOptimizationLevel: "all" };
    return Promise.all([ort.InferenceSession.create(bufs[0], opt), ort.InferenceSession.create(bufs[1], opt)]);
  }).then(function (s) { enc = s[0]; dec = s[1]; }).catch(function (e) { loading = null; throw e; });
  return loading;
}

/* Whisper 对数梅尔谱：25ms 汉宁窗、10ms 帧移、80 维，补齐到 30 秒 */
var COS, SIN, WIN;
function logmel(x) {
  if (!COS) {
    COS = new Float32Array(201 * 400); SIN = new Float32Array(201 * 400); WIN = new Float32Array(400);
    for (var n = 0; n < 400; n++) WIN[n] = 0.5 - 0.5 * Math.cos(2 * Math.PI * n / 400);
    for (var k = 0; k < 201; k++) for (n = 0; n < 400; n++) { COS[k * 400 + n] = Math.cos(2 * Math.PI * k * n / 400); SIN[k * 400 + n] = -Math.sin(2 * Math.PI * k * n / 400); }
  }
  var L = x.length, p = new Float32Array(L + 400);
  for (var i = 0; i < L + 400; i++) { var j = i - 200; if (j < 0) j = -j; if (j >= L) j = 2 * (L - 1) - j; p[i] = x[Math.max(0, Math.min(L - 1, j))]; }
  var nf = Math.min(3000, Math.floor((p.length - 400) / 160) + 1 - 1), T = Math.min(3000, Math.max(1000, (nf + 200) & ~1)), out = new Float32Array(80 * T), fr = new Float32Array(400), pw = new Float32Array(201), mx = -Infinity;
  for (var t = 0; t < nf; t++) {
    for (n = 0; n < 400; n++) fr[n] = p[t * 160 + n] * WIN[n];
    for (k = 0; k < 201; k++) { var re = 0, im = 0, o = k * 400; for (n = 0; n < 400; n++) { re += fr[n] * COS[o + n]; im += fr[n] * SIN[o + n]; } pw[k] = re * re + im * im; }
    for (var m = 0; m < 80; m++) { var s = 0, mo = m * 201; for (k = 0; k < 201; k++) s += MEL[mo + k] * pw[k]; var v = Math.log10(Math.max(s, 1e-10)); out[m * T + t] = v; if (v > mx) mx = v; }
  }
  var floor = mx - 8;
  for (m = 0; m < 80; m++) for (t = 0; t < T; t++) { var q = t < nf ? Math.max(out[m * T + t], floor) : floor; out[m * T + t] = (q + 4) / 4; }
  return { data: out, T: T };  // 窗口按录音长度裁剪（至少 10 秒），比固定 30 秒快好几倍，识别结果一致
}

function tokenize(text) {  // 贪心最长匹配（字节级词表）
  var bytes = new TextEncoder().encode(" " + text.trim()), s = "", ids = [];
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  for (i = 0; i < s.length;) {
    var hit = 0;
    for (var j = Math.min(s.length, i + 24); j > i; j--) { var id = lookup.get(s.slice(i, j)); if (id != null) { ids.push(id); hit = j; break; } }
    i = hit || i + 1;
  }
  return ids;
}
function piece(id) { return new TextDecoder().decode(vocab[id] || new Uint8Array()); }
function kv() { return new ort.Tensor("float32", new Float32Array(NL * 448 * NS), [NL, 1, 448, NS]); }
function feeds(ids, sk, sv, ck, cv, off) {
  return { tokens: new ort.Tensor("int64", BigInt64Array.from(ids.map(BigInt)), [1, ids.length]), in_n_layer_self_k_cache: sk, in_n_layer_self_v_cache: sv,
    n_layer_cross_k: ck, n_layer_cross_v: cv, offset: new ort.Tensor("int64", BigInt64Array.from([BigInt(off)]), [1]) };
}

function run(pcm, target) {
  var t0 = Date.now(), f = logmel(pcm), tm = { mel: Date.now() - t0 };
  return enc.run({ mel: new ort.Tensor("float32", f.data, [1, 80, f.T]) }).then(function (e) {
    tm.enc = Date.now() - t0 - tm.mel;
    var tlen = target ? tokenize(target).length : 0;
    var ck = e.n_layer_cross_k, cv = e.n_layer_cross_v, out = [], sk = kv(), sv = kv(), off = 0, ids = [SOT, NOTS];
    function step() {
      return dec.run(feeds(ids, sk, sv, ck, cv, off)).then(function (r) {
        off += ids.length; sk = r.out_n_layer_self_k_cache; sv = r.out_n_layer_self_v_cache;
        var lg = r.logits.data, V = r.logits.dims[2], b = (r.logits.dims[1] - 1) * V, best = EOT, bv = lg[b + EOT];
        for (var i = 0; i < SOT; i++) if (lg[b + i] > bv) { bv = lg[b + i]; best = i; }
        if (best === EOT || out.length > (target ? tlen + 8 : 60)) return;
        out.push(best); ids = [best]; return step();
      });
    }
    return step().then(function () {
      var text = new TextDecoder().decode(concat(out.map(function (i) { return vocab[i]; })));
      tm.dec = Date.now() - t0 - tm.mel - tm.enc;
      if (!target) return { text: text, words: [], tm: tm };
      var tid = tokenize(target);
      return dec.run(feeds([SOT, NOTS].concat(tid), kv(), kv(), ck, cv, 0)).then(function (r) {
        var lg = r.logits.data, V = r.logits.dims[2], words = [];
        tid.forEach(function (t, i) {
          var b = (i + 1) * V, mx = -Infinity, s = 0, k;
          for (k = 0; k < V; k++) if (lg[b + k] > mx) mx = lg[b + k];
          for (k = 0; k < V; k++) s += Math.exp(lg[b + k] - mx);
          var lp = lg[b + t] - mx - Math.log(s), pc = piece(t);
          if (/^\s/.test(pc) || !words.length) words.push({ word: pc.trim(), lps: [lp] }); else { words[words.length - 1].word += pc; words[words.length - 1].lps.push(lp); }
        });
        tm.forced = Date.now() - t0 - tm.mel - tm.enc - tm.dec;
        return { tm: tm, text: text, words: words.map(function (w) { return { word: w.word, lp: w.lps.reduce(function (a, b) { return a + b; }, 0) / w.lps.length }; }) };
      });
    });
  });
}
function concat(arrs) { var n = 0; arrs.forEach(function (a) { n += a.length; }); var o = new Uint8Array(n), i = 0; arrs.forEach(function (a) { o.set(a, i); i += a.length; }); return o; }

self.onmessage = function (ev) {
  var d = ev.data;
  load(function (p) { self.postMessage({ type: "progress", p: p }); }).then(function () {
    if (d.type === "load") return { ok: true };
    var t0 = Date.now();
    return run(d.pcm, d.target).then(function (r) { r.ok = true; r.ms = Date.now() - t0; return r; });
  }).then(function (r) { r.id = d.id; self.postMessage(r); })
    .catch(function (e) { self.postMessage({ id: d.id, ok: false, error: String(e && e.message || e) }); });
};
