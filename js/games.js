/* =========================================================
 * 3D 互动小游戏（Three.js）
 *   🎈 气球大作战  听音 → 戳破对应图片的气球（听力 / 认词）
 *   🐹 地鼠乐园    看单词 → 敲出举着对应图片的小地鼠（认读）
 *   🧱 字母积木    看图听音 → 按顺序点字母积木拼单词（拼写）
 *   🃏 记忆翻翻乐  翻牌找“图片 + 单词”配对（记忆）
 *   更多游戏见 games-more.js（通过 G._lib 复用这里的舞台、贴图与特效）
 * 动漫打击感：答对连击（COMBO）弹字、闪白、震屏、速度线，所有游戏共用（ctx.pop / flash / shake / speed）
 * 全部用学过的单词出题；大按钮、轻触即可，没有倒计时压力；答错温柔提示，两次后自动给提示。
 * 不支持 WebGL 时显示提示并回到列表。
 * ========================================================= */
(function () {
  var K = window.K, Sound = window.Sound, E = K.E, esc = K.esc;
  var T3 = window.THREE;
  var G = window.Games = {};
  var Z = function (zh, en) { return K.zhOn() ? zh : en; };
  /* 指令语音：zsay → 中文童声，esay → Momo 英文（见 tools/collect-speech.cjs） */
  function zsay(t) { return t; }
  function esay(t) { return t; }
  var INTRO = {
    balloon: [zsay("听一听，戳破正确的气球！"), esay("Listen and pop the right balloon!")],
    mole: [zsay("看单词，敲一敲举着对的图片的小地鼠！"), esay("Read the word and tap the right friend!")],
    blocks: [zsay("看图听音，按顺序点字母积木拼出单词！"), esay("Listen and spell the word with the blocks!")],
    memory: [zsay("翻开卡片，找出图片和单词的好朋友！"), esay("Flip the cards and find the pairs!")]
  };
  var DONE_LINES = [esay("Fantastic! You did it!"), esay("Great job! Let's play again!")];

  G.list = [
    { id: "balloon", e: "🎈", name: { zh: "气球大作战", en: "Balloon Pop" }, skill: "听", tag: { zh: "听力 · 认词", en: "Listening" }, c1: "#7dd3ff", c2: "#c3f0ff" },
    { id: "mole", e: "🐹", name: { zh: "地鼠乐园", en: "Whack-a-Word" }, skill: "读", tag: { zh: "认读 · 反应", en: "Reading" }, c1: "#8be08b", c2: "#e0ffd0" },
    { id: "blocks", e: "🧱", name: { zh: "字母积木", en: "Letter Blocks" }, skill: "写", tag: { zh: "拼写", en: "Spelling" }, c1: "#ffb86b", c2: "#fff0d8" },
    { id: "memory", e: "🃏", name: { zh: "记忆翻翻乐", en: "Memory Flip" }, skill: "认", tag: { zh: "记忆 · 配对", en: "Memory" }, c1: "#b69cff", c2: "#efe6ff" }
  ];
  G.byId = function (id) { return G.list.find(function (g) { return g.id === id; }); };

  /* ---------- 出题词库：本年级学过的单元，没学过就用第一个单元 ---------- */
  G.pool = function (g) {
    var S = K.S, gr = K.G(g), MAP = window.EMOJI_MAP || {};
    var units = gr.units.filter(function (u, i) { return K.unitProgress(gr.id, i) > 0; });
    if (!units.length) units = [gr.units[0]];
    var items = [], sents = [];
    units.forEach(function (u) {
      u.items.forEach(function (it) { if (MAP[it.e]) items.push(it); });
      (u.s || []).forEach(function (x) { sents.push({ en: x[0], zh: x[1] }); });
      ((u.d || [])[1] || []).forEach(function (x) { sents.push({ en: x[1], zh: x[2] }); });
    });
    return { items: items, sents: sents, ch: (units[units.length - 1].d || ["lily"])[0] };
  };

  G.webgl = (function () { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl"))) && !!T3; } catch (e) { return false; } })();

  /* =========================================================
   * 3D 舞台：渲染器 / 灯光 / 环境反射 / 点击拾取 / 补间 / 粒子
   * ========================================================= */
  function Stage(host, opt) {
    opt = opt || {};
    var st = this;
    var r = this.renderer = new T3.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputEncoding = T3.sRGBEncoding;
    r.toneMapping = T3.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = T3.PCFSoftShadowMap;
    host.appendChild(r.domElement);
    r.domElement.className = "g3d";
    var scene = this.scene = new T3.Scene();
    var cam = this.camera = new T3.PerspectiveCamera(opt.fov || 38, 1, 0.1, 100);
    cam.position.set(0, opt.camY || 0, opt.camZ || 14);
    cam.lookAt(0, opt.lookY || 0, 0);
    // 柔和环境光照 + 环境反射（让塑料/糖果质感有高光）
    scene.add(new T3.HemisphereLight(0xffffff, 0xd0dcff, 0.75));
    var sun = new T3.DirectionalLight(0xffffff, 1.15);
    sun.position.set(5, 10, 8); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; sun.shadow.bias = -0.0005;
    var sc = sun.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 1; sc.far = 40;
    scene.add(sun);
    var fill = new T3.DirectionalLight(0xffe7f3, 0.35); fill.position.set(-6, 3, 6); scene.add(fill);
    scene.environment = envMap(r);
    this.updaters = []; this.tweens = []; this.pickables = []; this.alive = true;
    this.clock = new T3.Clock();
    var ray = new T3.Raycaster(), v2 = new T3.Vector2();
    this.onPick = null;
    this.pickAt = function (cx, cy) {
      var b = r.domElement.getBoundingClientRect();
      v2.set(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1);
      ray.setFromCamera(v2, cam);
      var hit = ray.intersectObjects(st.pickables, true)[0];
      var o = hit && hit.object; while (o && !o.userData.pick) o = o.parent;
      return o ? { pick: o.userData.pick, obj: o, point: hit.point, ray: ray } : null;
    };
    r.domElement.addEventListener("pointerdown", function (e) {
      if (!st.onPick) return;
      var h = st.pickAt(e.clientX, e.clientY);
      if (h) { try { navigator.vibrate && navigator.vibrate(12); } catch (x) {} st.onPick(h.pick, h.obj, h.point); }
    });
    function resize() {
      var w = host.clientWidth || 600, h = host.clientHeight || 400;
      r.setSize(w, h, false); cam.aspect = w / h;
      // 竖屏手机：拉远镜头，保证所有物体都在画面内
      st.portrait = cam.aspect < 0.8;
      var need = (st.portrait && opt.widthP) || opt.width || 12, vfov = cam.fov * Math.PI / 180;
      var dist = Math.max(opt.camZ || 14, (need / 2) / Math.tan(vfov / 2) / cam.aspect + 1.5);
      var ly = st.portrait && opt.lookYP != null ? opt.lookYP : opt.lookY || 0;  // 竖屏可单独设注视高度，避免场景被顶部提示挡住
      var dir = new T3.Vector3(0, (opt.camY || 0) - (opt.lookY || 0), opt.camZ || 14).normalize();
      cam.position.copy(dir.multiplyScalar(dist)).add(new T3.Vector3(0, ly, 0));
      cam.lookAt(0, ly, 0);
      cam.updateProjectionMatrix();
    }
    this.resize = resize;
    this.ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
    if (this.ro) this.ro.observe(host); else window.addEventListener("resize", resize);
    resize();
    function loop() {
      if (!st.alive) return;
      requestAnimationFrame(loop);
      var dt = Math.min(0.05, st.clock.getDelta()), t = st.clock.elapsedTime;
      for (var i = st.tweens.length - 1; i >= 0; i--) { var tw = st.tweens[i]; tw.t += dt; var k = Math.min(1, tw.t / tw.d); tw.f(tw.ease(k)); if (k >= 1) { st.tweens.splice(i, 1); tw.done && tw.done(); } }
      st.updaters.forEach(function (f) { f(dt, t); });
      r.render(scene, cam);
    }
    loop();
  }
  Stage.prototype.tween = function (d, f, ease, done) { this.tweens.push({ t: 0, d: d, f: f, ease: ease || EASE.out, done: done }); };
  Stage.prototype.dispose = function () {
    this.alive = false;
    if (this.ro) this.ro.disconnect();
    this.scene.traverse(function (o) {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); });
    });
    this.renderer.dispose();
    try { this.renderer.forceContextLoss(); } catch (e) {}
    this.renderer.domElement.remove();
  };
  /* 地面阴影接收板 */
  Stage.prototype.ground = function (y, op) {
    var g = new T3.Mesh(new T3.PlaneGeometry(60, 60), new T3.ShadowMaterial({ opacity: op || 0.18 }));
    g.rotation.x = -Math.PI / 2; g.position.y = y; g.receiveShadow = true; this.scene.add(g); return g;
  };
  /* 彩色粒子爆炸 */
  Stage.prototype.burst = function (pos, colors, n) {
    var st = this, grp = new T3.Group(); n = n || 36;
    var geo = new T3.IcosahedronGeometry(0.11, 0);
    var parts = [];
    for (var i = 0; i < n; i++) {
      var m = new T3.Mesh(geo, new T3.MeshStandardMaterial({ color: C(colors[i % colors.length]), roughness: 0.35, metalness: 0.1, transparent: true }));
      m.position.copy(pos);
      var a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI - Math.PI / 2, sp = 3 + Math.random() * 4;
      parts.push({ m: m, v: new T3.Vector3(Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp + 2.5, Math.sin(a) * Math.cos(b) * sp * 0.6), r: new T3.Vector3(Math.random() * 8, Math.random() * 8, 0) });
      m.scale.setScalar(0.6 + Math.random() * 0.9);
      grp.add(m);
    }
    st.scene.add(grp);
    var life = 0;
    var up = function (dt) {
      life += dt;
      parts.forEach(function (p) { p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.r.x * dt; p.m.rotation.y += p.r.y * dt; p.m.material.opacity = Math.max(0, 1 - life / 1.1); });
      if (life > 1.15) { st.updaters.splice(st.updaters.indexOf(up), 1); st.scene.remove(grp); parts.forEach(function (p) { p.m.material.dispose(); }); geo.dispose(); }
    };
    st.updaters.push(up);
  };

  var EASE = {
    out: function (k) { return 1 - Math.pow(1 - k, 3); },
    inOut: function (k) { return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; },
    back: function (k) { var c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); },
    elastic: function (k) { return k === 0 || k === 1 ? k : Math.pow(2, -10 * k) * Math.sin((k * 10 - 0.75) * (2 * Math.PI / 3)) + 1; },
    lin: function (k) { return k; }
  };

  /* 自制柔光棚环境贴图（不用外部 HDR 文件） */
  var envCache = null;
  function envMap(r) {
    if (envCache) return envCache;
    var es = new T3.Scene();
    var sky = new T3.Mesh(new T3.SphereGeometry(20, 32, 16), new T3.MeshBasicMaterial({ side: T3.BackSide, vertexColors: true }));
    var pos = sky.geometry.attributes.position, cols = [];
    var top = new T3.Color(0xdff3ff), mid = new T3.Color(0xffffff), bot = new T3.Color(0xffe6f2);
    for (var i = 0; i < pos.count; i++) { var y = pos.getY(i) / 20; var c = y > 0 ? mid.clone().lerp(top, y) : mid.clone().lerp(bot, -y); cols.push(c.r, c.g, c.b); }
    sky.geometry.setAttribute("color", new T3.Float32BufferAttribute(cols, 3));
    es.add(sky);
    [[0, 15, 4, 14, 3.2], [-14, 6, 6, 8, 1.6], [13, 4, 8, 7, 1.3]].forEach(function (p) {
      var b = new T3.Mesh(new T3.PlaneGeometry(p[3], p[3] * 0.6), new T3.MeshBasicMaterial({ color: new T3.Color(p[4], p[4], p[4]), side: T3.DoubleSide }));
      b.position.set(p[0], p[1], p[2]); b.lookAt(0, 0, 0); es.add(b);
    });
    var pm = new T3.PMREMGenerator(r);
    envCache = pm.fromScene(es, 0.03).texture;
    pm.dispose();
    return envCache;
  }

  /* ---------- 贴图 ---------- */
  var loader = null, texCache = {};
  function emojiTex(e) {
    var code = (window.EMOJI_MAP || {})[e]; if (!code) return null;
    if (texCache[code]) return texCache[code];
    loader = loader || new T3.TextureLoader();
    var src = (window.EMOJI_PACK || {})[code] || "img/e/" + code + ".webp";
    var t = loader.load(src); t.encoding = T3.sRGBEncoding; t.anisotropy = 4;
    return (texCache[code] = t);
  }
  function emojiSprite(e, size) {
    var s = new T3.Sprite(new T3.SpriteMaterial({ map: emojiTex(e), transparent: true, depthWrite: false }));
    s.scale.set(size, size, 1); return s;
  }
  /* 圆角卡片文字贴图 */
  function textTex(text, o) {
    o = o || {};
    var W = o.w || 512, H = o.h || 512, c = document.createElement("canvas"); c.width = W; c.height = H;
    var x = c.getContext("2d");
    if (o.base) { x.fillStyle = o.base; x.fillRect(0, 0, W, H); }
    if (o.bg) {
      var rad = o.r != null ? o.r : 70, g = x.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, o.bg[0]); g.addColorStop(1, o.bg[1]);
      x.fillStyle = g; roundRect(x, 0, 0, W, H, rad); x.fill();
      if (o.border) { x.lineWidth = o.borderW || 18; x.strokeStyle = o.border; roundRect(x, x.lineWidth / 2, x.lineWidth / 2, W - x.lineWidth, H - x.lineWidth, rad - x.lineWidth / 2); x.stroke(); }
    }
    if (text) {
      var fs = o.size || 300;
      x.font = "700 " + fs + "px Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif";
      while (x.measureText(text).width > W * 0.86 && fs > 30) { fs -= 6; x.font = "700 " + fs + "px Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif"; }
      x.textAlign = "center"; x.textBaseline = "middle";
      if (o.shadow) { x.fillStyle = o.shadow; x.fillText(text, W / 2 + 6, H / 2 + 12); }
      x.fillStyle = o.color || "#fff"; x.fillText(text, W / 2, H / 2 + fs * 0.04);
    }
    var t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

  /* 圆角方块几何体（保留 6 个面的材质分组） */
  function roundedBox(w, h, d, r, seg) {
    seg = seg || 6;
    var g = new T3.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new T3.Vector3(), inner = new T3.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    for (var i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      var c = new T3.Vector3(Math.max(-inner.x, Math.min(inner.x, v.x)), Math.max(-inner.y, Math.min(inner.y, v.y)), Math.max(-inner.z, Math.min(inner.z, v.z)));
      var n = v.clone().sub(c); if (n.lengthSq() > 0) n.normalize().multiplyScalar(r); v.copy(c.add(n));
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals(); return g;
  }
  function candy(color, o) {
    o = o || {};
    return new T3.MeshPhysicalMaterial({ color: C(color), roughness: o.rough != null ? o.rough : 0.28, metalness: 0, clearcoat: o.coat != null ? o.coat : 1, clearcoatRoughness: 0.12, sheen: o.sheen || 0, envMapIntensity: 1 });
  }
  /* ---------- 场景装饰：程序化贴图 + 远景（不依赖外部资源，体积为 0） ---------- */
  function canvasTex(w, h, draw, rep) {
    var c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    var t = new T3.CanvasTexture(c); t.encoding = T3.sRGBEncoding; t.anisotropy = 8;
    if (rep) { t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
    return t;
  }
  var _wood = null;
  function woodTex() {  // 暖色枫木纹
    return _wood || (_wood = canvasTex(1024, 512, function (x, W, H) {
      x.fillStyle = "#e0a86e"; x.fillRect(0, 0, W, H);
      for (var p = 0; p < 6; p++) { x.fillStyle = p % 2 ? "rgba(150,85,35,.10)" : "rgba(255,230,190,.10)"; x.fillRect(0, p * H / 6, W, H / 6); }
      for (var i = 0; i < 140; i++) {
        var y = Math.random() * H, a = 0.04 + Math.random() * 0.1;
        x.strokeStyle = "rgba(120,62,20," + a + ")"; x.lineWidth = 0.6 + Math.random() * 2.2; x.beginPath(); x.moveTo(0, y);
        for (var X = 0; X <= W; X += 32) x.lineTo(X, y + Math.sin(X / (90 + i % 40) + i) * (3 + i % 7));
        x.stroke();
      }
      for (var k = 0; k < 3; k++) {  // 木节
        var kx = Math.random() * W, ky = Math.random() * H;
        for (var r = 22; r > 2; r -= 4) { x.strokeStyle = "rgba(110,55,18,.16)"; x.lineWidth = 1.5; x.beginPath(); x.ellipse(kx, ky, r * 2.2, r * 0.7, 0, 0, Math.PI * 2); x.stroke(); }
      }
      x.strokeStyle = "rgba(90,45,15,.18)"; x.lineWidth = 3;
      for (var b = 1; b < 6; b++) { x.beginPath(); x.moveTo(0, b * H / 6); x.lineTo(W, b * H / 6); x.stroke(); }
    }, [1, 1]));
  }
  var _grass = null;
  function grassTex() {  // 有层次的草地
    return _grass || (_grass = canvasTex(512, 512, function (x, W, H) {
      x.fillStyle = "#86d46f"; x.fillRect(0, 0, W, H);
      for (var i = 0; i < 900; i++) {
        var px = Math.random() * W, py = Math.random() * H, l = Math.random();
        x.strokeStyle = l > 0.5 ? "rgba(70,160,60," + (0.25 + l * 0.3) + ")" : "rgba(200,245,160," + (0.25 + l * 0.4) + ")";
        x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 3, py - 6, px + (Math.random() - 0.5) * 8, py - 12); x.stroke();
      }
      for (var j = 0; j < 40; j++) { x.fillStyle = "rgba(255,255,255,.35)"; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, 2, 0, Math.PI * 2); x.fill(); }
    }, [6, 6]));
  }
  function glowSprite(color, size, op) {
    var t = canvasTex(256, 256, function (x, W) {
      var g = x.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, W / 2);
      g.addColorStop(0, color); g.addColorStop(0.35, color.replace(/[\d.]+\)$/, (op || 0.5) + ")")); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, W, W);
    });
    var s = new T3.Sprite(new T3.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.scale.set(size, size, 1); return s;
  }
  /* 蓬松云朵：上亮下微蓝，带体积感 */
  function puffCloud(scale) {
    var g = new T3.Group(), top = new T3.MeshStandardMaterial({ color: C(0xffffff), roughness: 1, emissive: C(0xffffff), emissiveIntensity: 0.18 }),
      bot = new T3.MeshStandardMaterial({ color: C(0xdfeaff), roughness: 1, emissive: C(0xcfe0ff), emissiveIntensity: 0.12 });
    var n = 5 + Math.floor(Math.random() * 3);
    for (var j = 0; j < n; j++) {
      var r = 0.7 + Math.random() * 0.7, s = new T3.Mesh(new T3.SphereGeometry(r, 24, 16), bot);
      s.position.set((j - (n - 1) / 2) * 0.85, -0.35 + Math.random() * 0.15, Math.random() * 0.3); s.scale.y = 0.75; g.add(s);
      if (j > 0 && j < n - 1) { var t = new T3.Mesh(new T3.SphereGeometry(r * 0.95, 24, 16), top); t.position.set(s.position.x + 0.2, 0.25 + Math.random() * 0.35, s.position.z + 0.15); g.add(t); }
    }
    g.scale.setScalar(scale || 1); return g;
  }
  /* 远景：起伏小山 + 棒棒糖小树 */
  function backdrop(st, o) {
    o = o || {};
    var grp = new T3.Group(), y = o.y != null ? o.y : -6, z = o.z != null ? o.z : -14;
    var hillCols = o.cols || [0x86cf6f, 0x6dbd5c, 0x9ad884];
    [[-14, 7.5, 0], [-4, 6, 1], [7, 8.5, 2], [17, 6.5, 0], [-22, 6, 1]].forEach(function (h, i) {
      var m = new T3.Mesh(new T3.SphereGeometry(h[1], 40, 24), new T3.MeshStandardMaterial({ color: C(hillCols[h[2]]), roughness: 1, envMapIntensity: 0.25 }));
      m.scale.set(1.5, 0.6, 0.6); m.position.set(h[0], y, z - (i % 2) * 2); grp.add(m);
    });
    var trunkM = new T3.MeshStandardMaterial({ color: C(0xa0683f), roughness: 0.9 });
    var leafCols = [0x4fbf5a, 0x6fd16a, 0x3aa957, 0xffa9c6];
    (o.trees || [[-9, 0], [-6.5, 1], [5.5, 2], [9.5, 0], [12.5, 3], [-12.5, 2]]).forEach(function (tp, i) {
      var t = new T3.Group();
      var tr = new T3.Mesh(new T3.CylinderGeometry(0.12, 0.16, 1.1, 10), trunkM); tr.position.y = 0.55; t.add(tr);
      var lf = new T3.Mesh(new T3.SphereGeometry(0.75, 24, 18), candy(leafCols[tp[1] % leafCols.length], { rough: 0.55, coat: 0.3 })); lf.position.y = 1.5; t.add(lf);
      var lf2 = new T3.Mesh(new T3.SphereGeometry(0.5, 20, 14), lf.material); lf2.position.set(0.35, 1.9, 0.1); t.add(lf2);
      t.position.set(tp[0], y + (o.treeY != null ? o.treeY : 3.2) - Math.abs(tp[0]) * 0.06, z + 2.5); t.scale.setScalar(o.treeS || 1);
      t.userData.ph = i; grp.add(t);
    });
    st.scene.add(grp);
    st.updaters.push(function (dt, t) { grp.children.forEach(function (c) { if (c.userData.ph != null) c.rotation.z = Math.sin(t * 1.2 + c.userData.ph) * 0.03; }); });
    return grp;
  }

  /* r149 默认 legacy 色彩管理：把 sRGB 十六进制色转成线性，颜色才饱满不发灰 */
  function C(hex) { return new T3.Color(hex).convertSRGBToLinear(); }
  var PALETTE = [0xff5d8f, 0xffb02e, 0x3fc1ff, 0x7ed957, 0xb07cff, 0xff7a45, 0x2ed3b7, 0xffd23f];

  /* =========================================================
   * 通用外壳：HUD、语音、计分、结算
   * ========================================================= */
  G.play = function (id, view, onExit) {
    var meta = G.byId(id), g = K.S.grade, pool = G.pool(g);
    view.innerHTML = '<section class="gwrap g-' + id + '" style="--a:' + meta.c1 + ";--b:" + meta.c2 + '">' +
      '<div class="ghud"><button class="gx" data-exit aria-label="exit">✕</button><div class="gdots"></div><div class="gscore">' + E("⭐", "xs") + ' <b>0</b></div></div>' +
      '<div class="gstage"><div class="gfx"><i class="gspeed"></i><i class="gflash"></i></div><div class="gprompt"></div></div>' +
      '<div class="gfoot"><button class="gbtn" data-replay>' + E("🔊", "mid") + "<span>" + Z("再听一遍", "Listen again") + "</span></button></div></section>";
    var host = view.querySelector(".gstage"), hud = view.querySelector(".ghud"), prompt = view.querySelector(".gprompt"), fx = view.querySelector(".gfx");
    if (!G.webgl) { K.toast(Z("这台设备不支持 3D，换一台试试吧", "3D is not supported on this device")); onExit && onExit(); return; }
    if (pool.items.length < 4) { K.toast(Z("先学完一个单元的单词再来玩吧", "Learn a unit's words first")); onExit && onExit(); return; }
    var ctx = {
      meta: meta, host: host, prompt: prompt, ch: K.char(pool.ch), items: pool.items, sents: pool.sents, grade: g,
      right: 0, wrong: 0, score: 0, rounds: 8, round: 0, combo: 0, best: 0,
      say: function (t, o) { Sound.say(t, Object.assign({ char: ctx.ch }, o || {})); },
      replay: function () {}, stage: null,
      dots: function () {
        hud.querySelector(".gdots").innerHTML = Array.from({ length: ctx.rounds }, function (_, i) { return '<i class="' + (i < ctx.round ? "on" : i === ctx.round ? "cur" : "") + '"></i>'; }).join("");
        hud.querySelector(".gscore b").textContent = ctx.score;
      },
      good: function (pts, quiet) {
        ctx.right++; ctx.combo++; ctx.best = Math.max(ctx.best, ctx.combo);
        var bonus = ctx.combo >= 3 ? 2 * Math.min(5, ctx.combo - 2) : 0;  // 连击加分，最多 +10
        ctx.score += (pts || 10) + bonus; Sound.fx("right"); ctx.dots();
        if (quiet) return;
        if (ctx.combo >= 3) { ctx.pop("COMBO ×" + ctx.combo, "combo"); Sound.fx("combo"); }
        else ctx.pop(pts >= 10 || pts == null ? K.pick(["GREAT!", "NICE!", "SUPER!", "PERFECT!"]) : K.pick(["GOOD!", "YES!"]));
      },
      bad: function () { ctx.wrong++; ctx.combo = 0; Sound.fx("wrong"); },
      /* 动漫风特效：弹字 / 闪白 / 震屏 / 速度线 */
      pop: function (text, kind) {
        var el = document.createElement("div"); el.className = "gpop " + (kind || "");
        el.innerHTML = "<span>" + esc(text) + "</span>"; fx.appendChild(el);
        setTimeout(function () { el.remove(); }, 1100);
      },
      flash: function () { var f = fx.querySelector(".gflash"); f.classList.remove("on"); void f.offsetWidth; f.classList.add("on"); },
      shake: function (big) { host.classList.remove("shake", "shake2"); void host.offsetWidth; host.classList.add(big ? "shake2" : "shake"); },
      speed: function (ms) { var s = fx.querySelector(".gspeed"); s.classList.add("on"); clearTimeout(ctx._spd); ctx._spd = setTimeout(function () { s.classList.remove("on"); }, ms || 700); },
      finish: function () { finish(); }
    };
    view.querySelector("[data-exit]").onclick = function () { cleanup(); onExit && onExit(); };
    view.querySelector("[data-replay]").onclick = function () { ctx.replay(); };
    function cleanup() { Sound.stop(); if (ctx.stage) ctx.stage.dispose(); ctx.stage = null; ctx.alive = false; }
    ctx.alive = true;
    G._cleanup = cleanup; G._ctx = ctx;
    function finish() {
      if (!ctx.alive) return;
      var acc = ctx.right / Math.max(1, ctx.right + ctx.wrong);
      var stars = acc >= 0.9 ? 3 : acc >= 0.7 ? 2 : 1;
      var xp = 8 + stars * 4, coins = 4 + stars * 2;
      K.gain(xp, coins); K.skill(meta.skill, acc >= 0.7);
      var S = K.S; S.games = S.games || {}; var rec = S.games[id] || (S.games[id] = { n: 0, best: 0 }); rec.n++; rec.best = Math.max(rec.best, ctx.score); K.save();
      Sound.fx("win"); K.confetti(140);
      ctx.say(DONE_LINES[stars === 3 ? 0 : 1], { char: null });
      K.modal('<div class="gres"><img class="ganim" src="img/anim/party.webp" alt=""><h2>' + Z("太棒了！", "Fantastic!") + '</h2><div class="rstars">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= stars ? "on" : "") + '">★</span>'; }).join("") + "</div>" +
        '<p class="muted">' + Z("得分", "Score") + " <b>" + ctx.score + "</b> · " + Z("最高", "Best") + " " + rec.best + (ctx.best >= 3 ? " · " + Z("最高连击 ", "Best combo ") + ctx.best : "") + "</p>" +
        '<div class="rew">' + E("⚡", "xs") + " +" + xp + " XP　" + E("🪙", "xs") + " +" + coins + "</div>" +
        '<div class="row"><button class="btn ghost" data-back>' + Z("换个游戏", "Other games") + '</button><button class="btn" data-again>' + Z("再玩一次", "Play again") + "</button></div></div>",
        function (m) {
          m.querySelector("[data-again]").onclick = function () { m.close(); cleanup(); G.play(id, view, onExit); };
          m.querySelector("[data-back]").onclick = function () { m.close(); cleanup(); onExit && onExit(); };
        }, "result");
    }
    // 开场：中文提示（中文界面）+ 英文指令，然后开始
    var intro = INTRO[id];
    prompt.innerHTML = '<div class="gintro">' + E(meta.e, "big flt") + "<h2>" + esc(K.L(meta.name)) + "</h2><p>" + esc(K.zhOn() ? intro[0] : intro[1]) + '</p><button class="btn big" data-go>' + Z("开始！", "Start!") + "</button></div>";
    prompt.classList.add("show");
    if (K.zhOn()) Sound.sayZh(intro[0], true); else Sound.say(intro[1]);
    prompt.querySelector("[data-go]").onclick = function () {
      prompt.classList.remove("show"); prompt.innerHTML = "";
      Sound.fx("whoosh");
      try { GAMES[id](ctx); } catch (e) { console.error(e); K.toast("3D error"); cleanup(); onExit && onExit(); }
      ctx.dots();
    };
  };
  G.stop = function () { G._cleanup && G._cleanup(); G._cleanup = null; };

  function showWord(ctx, html) { ctx.prompt.innerHTML = html; ctx.prompt.classList.add("show", "ontop"); }

  var GAMES = {};

  /* =========================================================
   * 🎈 气球大作战
   * ========================================================= */
  GAMES.balloon = function (ctx) {
    var st = ctx.stage = new Stage(ctx.host, { camZ: 15, width: 13, widthP: 8.2 });
    // 远处的云朵
    var clouds = [];
    for (var c = 0; c < 5; c++) {
      var cl = puffCloud(0.55 + Math.random() * 0.4);
      cl.position.set(-16 + c * 8, 4 + Math.random() * 3.5, -10 - Math.random() * 5); cl.userData.sp = 0.2 + Math.random() * 0.3;
      st.scene.add(cl); clouds.push(cl);
    }
    st.updaters.push(function (dt) { clouds.forEach(function (cl) { cl.position.x += dt * cl.userData.sp; if (cl.position.x > 20) cl.position.x = -20; }); });
    var sunG = glowSprite("rgba(255,236,150,1)", 9, 0.35); sunG.position.set(-9, 7.5, -16); st.scene.add(sunG);
    var sunB = new T3.Mesh(new T3.SphereGeometry(1.3, 32, 20), new T3.MeshBasicMaterial({ color: C(0xffe27a) })); sunB.position.copy(sunG.position); st.scene.add(sunB);
    st.updaters.push(function (dt, t) { sunG.scale.setScalar(9 + Math.sin(t * 1.5) * 0.6); });
    backdrop(st, { y: -9.5, z: -12, treeY: 3.6 });

    // 气球外形（车床旋转体）
    var prof = [];
    for (var i = 0; i <= 24; i++) { var t = i / 24, a = t * Math.PI; prof.push(new T3.Vector2(Math.sin(a) * (0.95 + 0.25 * Math.sin(a * 0.5 + 0.4)) * (1 - 0.18 * t * t), -Math.cos(a) * 1.25 - t * 0.12)); }
    prof.reverse();
    var bGeo = new T3.LatheGeometry(prof, 48);
    var knotGeo = new T3.ConeGeometry(0.16, 0.22, 16);
    var balloons = [];
    function makeBalloon(it, color, x) {
      var g = new T3.Group();
      var bm = candy(color, { rough: 0.3 }); bm.envMapIntensity = 0.55; var body = new T3.Mesh(bGeo, bm); body.castShadow = true; g.add(body);
      var knot = new T3.Mesh(knotGeo, candy(color)); knot.position.y = -1.45; knot.rotation.x = Math.PI; g.add(knot);
      var pts = []; for (var k = 0; k <= 12; k++) pts.push(new T3.Vector3(Math.sin(k * 0.9) * 0.08, -1.55 - k * 0.2, 0));
      var str = new T3.Line(new T3.BufferGeometry().setFromPoints(pts), new T3.LineBasicMaterial({ color: C(0x8a8a9a) }));
      g.add(str);
      var sp = emojiSprite(it.e, 1.4); sp.position.set(0, 0.05, 1.5); sp.material.depthTest = false; sp.renderOrder = 5; g.add(sp);
      var hit = new T3.Mesh(new T3.SphereGeometry(1.5, 8, 8), new T3.MeshBasicMaterial({ visible: false })); g.add(hit);
      g.userData.pick = { it: it, g: g };
      g.position.set(x, -9, 0);
      g.userData.ph = Math.random() * 6;
      st.scene.add(g); st.pickables.push(g);
      return g;
    }
    var target, tries = 0, busy = false;
    st.updaters.push(function (dt, t) {
      balloons.forEach(function (b) {
        if (b.userData.gone) return;
        b.position.y += (b.userData.ty - b.position.y) * Math.min(1, dt * 2.2);
        b.rotation.z = Math.sin(t * 1.3 + b.userData.ph) * 0.07;
        b.position.x = b.userData.tx + Math.sin(t * 0.8 + b.userData.ph) * 0.15;
        b.children[0].scale.setScalar(1 + Math.sin(t * 2 + b.userData.ph) * 0.012);
        if (b.userData.hint) b.scale.setScalar(1 + Math.abs(Math.sin(t * 6)) * 0.08);
      });
    });
    function clear(cb) {
      balloons.forEach(function (b) { if (!b.userData.gone) { b.userData.ty = 12; } });
      setTimeout(function () { balloons.forEach(function (b) { st.scene.remove(b); st.pickables.splice(st.pickables.indexOf(b), 1); }); balloons = []; cb && cb(); }, 700);
    }
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      tries = 0; busy = false;
      var n = ctx.round < 3 ? 3 : 4;
      var opts = K.sample(ctx.items, n); target = opts[0]; opts = K.shuffle(opts);
      var P = st.portrait, gap = P ? (n === 3 ? 2.7 : 2.05) : (n === 3 ? 3.6 : 3.1), cols = K.shuffle(PALETTE);
      opts.forEach(function (it, i) { var b = makeBalloon(it, cols[i], (i - (n - 1) / 2) * gap); if (P) b.scale.setScalar(0.92); b.userData.tx = b.position.x; b.userData.ty = 0.4 + (i % 2 ? -1 : 1) * (P ? 1.1 : 0.35); b.position.y = -9 - i * 0.8; balloons.push(b); });
      ctx.replay = function () { ctx.say(target.en); };
      setTimeout(function () { ctx.say(target.en); }, 650);
      ctx.dots();
    }
    st.onPick = function (p) {
      if (busy || p.g.userData.gone) return;
      if (p.it === target) {
        busy = true; p.g.userData.gone = true;
        Sound.fx("pop");
        var wp = new T3.Vector3(); p.g.getWorldPosition(wp);
        st.burst(wp, [p.g.children[0].material.color.getHex(), 0xffffff, 0xffd23f]);
        st.tween(0.16, function (k) { p.g.scale.setScalar(1 + k * 0.4); }, EASE.lin, function () { p.g.visible = false; });
        ctx.good(tries ? 5 : 10);
        ctx.say(target.en);
        showWord(ctx, '<div class="gword">' + E(target.e, "mid") + '<b class="en">' + esc(target.en) + "</b>" + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + "</div>");
        setTimeout(function () { ctx.prompt.classList.remove("show"); ctx.round++; clear(round); }, 1500);
      } else {
        ctx.bad(); tries++;
        var b = p.g, x0 = b.userData.tx;
        st.tween(0.5, function (k) { b.userData.tx = x0 + Math.sin(k * Math.PI * 6) * 0.25 * (1 - k); }, EASE.lin);
        setTimeout(function () { ctx.say(target.en, { slow: tries > 1 }); }, 450);
        if (tries >= 2) balloons.forEach(function (bb) { if (bb.userData.pick.it === target) bb.userData.hint = true; });
      }
    };
    round();
  };

  /* =========================================================
   * 🐹 地鼠乐园
   * ========================================================= */
  GAMES.mole = function (ctx) {
    var st = ctx.stage = new Stage(ctx.host, { camZ: 12, camY: 9, lookY: -0.6, width: 11.5, widthP: 9, fov: 38 });
    st.ground(-1.2, 0.2);
    // 草地小岛
    var island = new T3.Mesh(new T3.CylinderGeometry(7.8, 8.2, 1, 64), [new T3.MeshStandardMaterial({ color: C(0x6cc35c), roughness: 0.9 }), new T3.MeshStandardMaterial({ map: grassTex(), roughness: 0.9 }), new T3.MeshStandardMaterial({ color: C(0x6cc35c) })]);
    backdrop(st, { y: -5.5, z: -13, treeY: 2.0, treeS: 0.95, trees: [[-10, 0], [-7, 1], [-3.5, 3], [3, 0], [7, 2], [10.5, 1]] });
    [[-8, 5.5, -16], [6, 6.5, -18]].forEach(function (p) { var cl = puffCloud(1.1); cl.position.set(p[0], p[1], p[2]); st.scene.add(cl); });
    island.position.y = -1.7; island.receiveShadow = true; st.scene.add(island);
    var dirt = new T3.Mesh(new T3.CylinderGeometry(8.2, 7.6, 1.2, 64), new T3.MeshStandardMaterial({ color: C(0xc58a5b), roughness: 0.95 }));
    dirt.position.y = -2.75; st.scene.add(dirt);
    // 小花装饰
    for (var f = 0; f < 14; f++) {
      var a = f / 14 * Math.PI * 2, rr = 6.9 + Math.random() * 0.6;
      var stem = new T3.Mesh(new T3.CylinderGeometry(0.03, 0.03, 0.4, 6), new T3.MeshStandardMaterial({ color: C(0x3f9b3a) }));
      stem.position.set(Math.cos(a) * rr, -1.0, Math.sin(a) * rr); st.scene.add(stem);
      var fl = new T3.Mesh(new T3.SphereGeometry(0.14, 16, 12), candy(PALETTE[f % PALETTE.length]));
      fl.position.set(stem.position.x, -0.78, stem.position.z); st.scene.add(fl);
    }
    var holes = [], moleBody = new T3.CapsuleGeometry ? new T3.CapsuleGeometry(0.62, 0.7, 8, 24) : new T3.SphereGeometry(0.8, 24, 18);
    var furCols = [0xb98560, 0xd9a273, 0xa7a7b8, 0xf2c79a];
    var spots = [[-3.4, -2.3], [0, -2.6], [3.4, -2.3], [-3.6, 2.0], [0, 1.8], [3.6, 2.0]];
    spots.forEach(function (p, i) {
      var rim = new T3.Mesh(new T3.TorusGeometry(0.95, 0.22, 16, 40), new T3.MeshStandardMaterial({ color: C(0x9b6a45), roughness: 0.9 }));
      rim.rotation.x = Math.PI / 2; rim.position.set(p[0], -1.15, p[1]); rim.receiveShadow = true; st.scene.add(rim);
      var hole = new T3.Mesh(new T3.CircleGeometry(0.92, 40), new T3.MeshBasicMaterial({ color: C(0x2b1b12) }));
      hole.rotation.x = -Math.PI / 2; hole.position.set(p[0], -1.18, p[1]); st.scene.add(hole);
      // 小地鼠
      var m = new T3.Group(), fur = candy(furCols[i % furCols.length], { rough: 0.55, coat: 0.3, sheen: 1 });
      var body = new T3.Mesh(moleBody, fur); body.castShadow = true; m.add(body);
      var belly = new T3.Mesh(new T3.SphereGeometry(0.5, 24, 16), candy(0xfff0dd, { rough: 0.6, coat: 0.2 })); belly.scale.set(1, 1.1, 0.5); belly.position.set(0, -0.15, 0.42); m.add(belly);
      [-0.24, 0.24].forEach(function (x) {
        var eye = new T3.Mesh(new T3.SphereGeometry(0.1, 16, 12), new T3.MeshStandardMaterial({ color: C(0x1b1b2b), roughness: 0.2 })); eye.position.set(x, 0.45, 0.55); m.add(eye);
        var hl = new T3.Mesh(new T3.SphereGeometry(0.035, 8, 8), new T3.MeshBasicMaterial({ color: C(0xffffff) })); hl.position.set(x + 0.03, 0.49, 0.64); m.add(hl);
        var ear = new T3.Mesh(new T3.SphereGeometry(0.17, 16, 12), fur); ear.position.set(x * 2.1, 0.85, 0); m.add(ear);
        var ch = new T3.Mesh(new T3.SphereGeometry(0.1, 12, 10), new T3.MeshStandardMaterial({ color: C(0xff9bb3), roughness: 0.6 })); ch.position.set(x * 1.6, 0.25, 0.5); m.add(ch);
      });
      var nose = new T3.Mesh(new T3.SphereGeometry(0.11, 16, 12), candy(0xff6f91)); nose.position.set(0, 0.3, 0.66); m.add(nose);
      // 举着的牌子
      var sign = new T3.Group();
      var board = new T3.Mesh(roundedBox(1.3, 1.3, 0.12, 0.18, 4), candy(0xffffff, { rough: 0.4 })); board.castShadow = true; sign.add(board);
      var sp = new T3.Mesh(new T3.PlaneGeometry(1.05, 1.05), new T3.MeshBasicMaterial({ transparent: true })); sp.position.z = 0.07; sign.add(sp);
      var stick = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.05, 0.9, 8), new T3.MeshStandardMaterial({ color: C(0xc58a5b) })); stick.position.y = -1.1; sign.add(stick);
      sign.position.set(0, 1.85, 0.2); m.add(sign);
      var hit = new T3.Mesh(new T3.CylinderGeometry(0.85, 0.85, 3.6, 8), new T3.MeshBasicMaterial({ visible: false })); hit.position.y = 0.9; m.add(hit);
      m.position.set(p[0], -4.6, p[1]);
      m.userData = { pick: { i: i }, up: 0, ty: -4.6, img: sp, sign: sign };
      st.scene.add(m); st.pickables.push(m);
      holes.push(m);
    });
    // 小锤子跟随点击
    var hammer = new T3.Group();
    var head = new T3.Mesh(new T3.CylinderGeometry(0.38, 0.38, 0.9, 24), candy(0xff5d8f)); head.rotation.z = Math.PI / 2; hammer.add(head);
    var handle = new T3.Mesh(new T3.CylinderGeometry(0.08, 0.08, 1.6, 12), candy(0xffd23f)); handle.position.y = -0.8; hammer.add(handle);
    hammer.visible = false; st.scene.add(hammer);
    st.updaters.push(function (dt, t) {
      holes.forEach(function (m, i) {
        m.position.y += (m.userData.ty - m.position.y) * Math.min(1, dt * 10);
        m.rotation.z = Math.sin(t * 3 + i) * 0.05;
        if (m.userData.hint) m.userData.sign.rotation.z = Math.sin(t * 10) * 0.12; else m.userData.sign.rotation.z *= 0.9;
      });
    });
    var target, tries = 0, busy = false, shown = [];
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      tries = 0; busy = false;
      var n = ctx.round < 3 ? 3 : 4;
      var opts = K.sample(ctx.items, n); target = opts[0];
      var idx = K.sample([0, 1, 2, 3, 4, 5], n);
      shown = [];
      idx.forEach(function (h, j) {
        var m = holes[h], it = opts[j];
        m.userData.it = it; m.userData.hint = false;
        m.userData.img.material.map = emojiTex(it.e); m.userData.img.material.needsUpdate = true;
        setTimeout(function () { m.userData.ty = -0.65; Sound.fx("flip"); }, 200 + j * 160);
        shown.push(m);
      });
      showWord(ctx, '<div class="gword big"><b class="en">' + esc(target.en) + "</b></div>");
      ctx.replay = function () { ctx.say(target.en); };
      setTimeout(function () { ctx.say(target.en); }, 300);
      ctx.dots();
    }
    function down(cb) { shown.forEach(function (m) { m.userData.ty = -4.6; }); setTimeout(cb, 450); }
    st.onPick = function (p, obj) {
      var m = holes[p.i];
      if (busy || shown.indexOf(m) < 0) return;
      hammer.visible = true; hammer.position.set(m.position.x + 0.9, 2.6, m.position.z + 0.6);
      st.tween(0.18, function (k) { hammer.rotation.z = 0.9 - k * 1.5; }, EASE.out, function () { setTimeout(function () { hammer.visible = false; hammer.rotation.z = 0; }, 160); });
      if (m.userData.it === target) {
        busy = true; Sound.fx("pop");
        st.tween(0.35, function (k) { m.scale.set(1 + Math.sin(k * Math.PI) * 0.25, 1 - Math.sin(k * Math.PI) * 0.2, 1); }, EASE.lin);
        var wp = m.position.clone(); wp.y += 1.8; st.burst(wp, [0xffd23f, 0xff5d8f, 0x3fc1ff]);
        ctx.good(tries ? 5 : 10); ctx.say(target.en);
        if (K.zhOn()) showWord(ctx, '<div class="gword big"><b class="en">' + esc(target.en) + "</b><small>" + esc(target.zh) + "</small></div>");
        setTimeout(function () { ctx.round++; down(round); }, 1300);
      } else {
        ctx.bad(); tries++;
        st.tween(0.4, function (k) { m.rotation.y = Math.sin(k * Math.PI * 4) * 0.4 * (1 - k); }, EASE.lin);
        setTimeout(function () { ctx.say(target.en, { slow: tries > 1 }); }, 350);
        if (tries >= 2) shown.forEach(function (x) { if (x.userData.it === target) x.userData.hint = true; });
      }
    };
    round();
  };

  /* =========================================================
   * 🧱 字母积木
   * ========================================================= */
  GAMES.blocks = function (ctx) {
    ctx.rounds = 6;
    var words = ctx.items.filter(function (it) { return /^[a-z]{3,8}$/i.test(it.en); });
    if (words.length < 3) words = ctx.items.filter(function (it) { return /^[a-z ]{2,10}$/i.test(it.en); });
    var st = ctx.stage = new Stage(ctx.host, { camZ: 8.5, camY: 10.5, lookY: -0.4, width: 12.5, widthP: 8.4 });
    st.ground(-1.6, 0.22);
    var wt = woodTex();
    var table = new T3.Mesh(roundedBox(15, 0.6, 10, 0.25, 4), new T3.MeshPhysicalMaterial({ map: wt, color: C(0xe9cfae), roughness: 0.55, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.6 }));
    // 桌面上的软垫托盘，承托字母槽
    var mat = new T3.Mesh(roundedBox(11.5, 0.06, 2.0, 0.03, 2), new T3.MeshStandardMaterial({ color: C(0x5aa9ff), roughness: 0.8 }));
    mat.position.set(0, -1.57, 2.7); mat.receiveShadow = true; st.scene.add(mat); var matRef = mat;
    table.position.set(0, -1.9, 0.4); table.receiveShadow = true; st.scene.add(table);
    var boxGeo = roundedBox(1.15, 1.15, 1.15, 0.2, 5);
    var blocks = [], slots = [], target, word, pos = 0, tries = 0, busy = false, slotW = 1.35;
    st.updaters.push(function (dt, t) {
      blocks.forEach(function (b, i) { if (!b.userData.placed && !b.userData.moving) { b.position.y = b.userData.y0 + Math.abs(Math.sin(t * 2 + i)) * (b.userData.hint ? 0.45 : 0.06); } });
    });
    function letterMat(ch, col) {
      var hex = "#" + new T3.Color(col).getHexString(), dark = "#" + new T3.Color(col).multiplyScalar(0.7).getHexString();
      var tex = textTex(ch, { base: dark, bg: [hex, dark], color: "#ffffff", shadow: "rgba(0,0,0,.18)", size: 330, r: 60 });
      return new T3.MeshPhysicalMaterial({ map: tex, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15 });
    }
    function clear() {
      blocks.concat(slots).forEach(function (o) { st.scene.remove(o); var i = st.pickables.indexOf(o); if (i >= 0) st.pickables.splice(i, 1); [].concat(o.material || []).forEach(function (m) { m.map && m.map.dispose(); m.dispose(); }); });
      blocks = []; slots = [];
    }
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      clear(); tries = 0; busy = false; pos = 0;
      target = K.pick(words); word = target.en.toLowerCase().replace(/ /g, "");
      var L = word.length, sw = slotW = Math.min(1.35, (st.portrait ? 8 : 10) / L);
      for (var i = 0; i < L; i++) {
        var s = new T3.Mesh(roundedBox(sw * 0.92, 0.18, sw * 0.92, 0.08, 3), new T3.MeshStandardMaterial({ color: C(0xfff6e8), roughness: 0.5 }));
        s.position.set((i - (L - 1) / 2) * sw, -1.5, st.portrait ? 3.4 : 2.7); st.scene.add(s); slots.push(s);
      }
      matRef.scale.set((L * sw + 0.5) / 11.5, 1, (sw + 0.5) / 2.0); matRef.position.z = st.portrait ? 3.4 : 2.7;
      // 字母 = 单词字母 + 干扰字母（低年级少一些）
      var extra = Math.min(3, Math.max(1, 9 - L)), letters = word.split("");
      var abc = "abcdefghijklmnopqrstuvwxyz".split("").filter(function (c) { return word.indexOf(c) < 0; });
      letters = letters.concat(K.sample(abc, extra));
      letters = K.shuffle(letters);
      var n = letters.length, nRows = st.portrait && n > 6 ? 3 : 2, perRow = Math.ceil(n / nRows), cols = K.shuffle(PALETTE);
      letters.forEach(function (ch, i) {
        var row = Math.floor(i / perRow), col = i - row * perRow, rowN = Math.min(perRow, n - row * perRow);
        var b = new T3.Mesh(boxGeo, letterMat(ch.toUpperCase() + ch, cols[i % cols.length]));
        b.castShadow = true;
        b.position.set((col - (rowN - 1) / 2) * 1.5, -0.9, -1.7 + row * 1.85 - (nRows - 2) * 1.0);
        b.rotation.y = (Math.random() - 0.5) * 0.3;
        b.userData = { pick: { b: null }, ch: ch, y0: -0.9 };
        b.userData.pick.b = b;
        b.scale.setScalar(0.01);
        st.scene.add(b); st.pickables.push(b); blocks.push(b);
        (function (bb, d) { setTimeout(function () { st.tween(0.5, function (k) { bb.scale.setScalar(Math.max(0.01, k)); }, EASE.back); }, d); })(b, i * 60);
      });
      ctx.replay = function () { ctx.say(target.en, { slow: true }); };
      setTimeout(function () { ctx.say(target.en); }, 400);
      showWord(ctx, '<div class="gword">' + E(target.e, "big") + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + '<b class="en spell">' + word.split("").map(function () { return "_"; }).join(" ") + "</b></div>");
      ctx.dots();
    }
    function updateWord() {
      var b = ctx.prompt.querySelector(".spell"); if (b) b.textContent = word.split("").map(function (c, i) { return i < pos ? c : "_"; }).join(" ");
    }
    st.onPick = function (p) {
      var b = p.b; if (busy || b.userData.placed || b.userData.moving) return;
      Sound.fx("tap");
      if (b.userData.ch === word[pos]) {
        var slot = slots[pos]; pos++;
        b.userData.placed = true; b.userData.moving = true; blocks.forEach(function (x) { x.userData.hint = false; });
        var sc = Math.min(1, slotW * 0.9 / 1.15), r0 = b.rotation.y;
        var from = b.position.clone(), to = slot.position.clone().add(new T3.Vector3(0, 0.1 + 0.575 * sc, 0));
        st.tween(0.45, function (k) { b.position.lerpVectors(from, to, k); b.position.y += Math.sin(k * Math.PI) * 1.4; b.rotation.y = r0 * (1 - k); b.rotation.x = k * Math.PI * 2; b.scale.setScalar(1 + (sc - 1) * k); }, EASE.inOut, function () { b.rotation.x = 0; b.userData.moving = false; Sound.fx("tap"); });
        updateWord();
        if (pos >= word.length) {
          busy = true;
          setTimeout(function () {
            ctx.good(tries ? 6 : 10); ctx.say(target.en);
            blocks.filter(function (x) { return x.userData.placed; }).forEach(function (x, i) { setTimeout(function () { var y0 = x.position.y; st.tween(0.4, function (k) { x.position.y = y0 + Math.sin(k * Math.PI) * 0.8; }, EASE.lin); }, i * 70); });
            st.burst(new T3.Vector3(0, 0.5, 2.7), [0xffd23f, 0xff5d8f, 0x7ed957, 0x3fc1ff], 50);
            setTimeout(function () { ctx.round++; round(); }, 1700);
          }, 480);
        }
      } else {
        ctx.bad(); tries++;
        var x0 = b.position.x;
        st.tween(0.45, function (k) { b.position.x = x0 + Math.sin(k * Math.PI * 6) * 0.15 * (1 - k); }, EASE.lin);
        if (tries % 2 === 0) blocks.forEach(function (x) { x.userData.hint = !x.userData.placed && x.userData.ch === word[pos]; });
      }
    };
    round();
  };

  /* =========================================================
   * 🃏 记忆翻翻乐
   * ========================================================= */
  GAMES.memory = function (ctx) {
    var pairs = ctx.items.length >= 6 ? 6 : 4;
    ctx.rounds = pairs;
    var st = ctx.stage = new Stage(ctx.host, { camZ: 15, camY: 4, lookY: 0, width: 12, widthP: 8.6 });
    st.ground(-3.6, 0.15);
    var its = K.sample(ctx.items, pairs);
    var cards = [];
    its.forEach(function (it) { cards.push({ it: it, kind: "pic" }, { it: it, kind: "word" }); });
    cards = K.shuffle(cards);
    var cols = st.portrait ? 3 : 4, rows = Math.ceil(cards.length / cols);
    var W = 2.3, H = 2.9, geo = roundedBox(W, H, 0.16, 0.2, 4);
    var backTex = textTex("?", { base: "#ffffff", bg: ["#ffb3d1", "#8f6bff"], color: "rgba(255,255,255,.97)", shadow: "rgba(40,0,120,.28)", size: 300, r: 60, border: "#ffffff", borderW: 22 });
    (function () {  // 卡背加一圈小星星花纹，更像真正的卡牌
      var cv = backTex.image, x = cv.getContext("2d"), W = cv.width, H = cv.height;
      x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(255,255,255,.22)";
      for (var yy = 60; yy < H; yy += 78) for (var xx = 50 + (yy / 78 % 2) * 39; xx < W; xx += 78) {
        if (Math.abs(xx - W / 2) < 150 && Math.abs(yy - H / 2) < 170) continue;
        x.beginPath(); for (var k = 0; k < 10; k++) { var rr = k % 2 ? 6 : 14, a = k * Math.PI / 5 - Math.PI / 2; x.lineTo(xx + Math.cos(a) * rr, yy + Math.sin(a) * rr); } x.closePath(); x.fill();
      }
      x.restore(); backTex.needsUpdate = true;
    })();
    var backMat = new T3.MeshPhysicalMaterial({ map: backTex, color: C(0xb4b4b4), roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25, envMapIntensity: 0.45 });
    var edgeMat = candy(0xffffff, { rough: 0.4 });
    // 卡片后面的绒面展示板，衬托卡片
    var bw = cols * (W + 0.35) + 0.5, bh = rows * (H + 0.3) + 0.4;
    var board = new T3.Mesh(roundedBox(bw, bh, 0.3, 0.3, 4), new T3.MeshPhysicalMaterial({ color: C(0x6a4fd6), roughness: 0.95, sheen: 1, sheenColor: new T3.Color(0xc9b8ff), envMapIntensity: 0.4 }));
    board.position.set(0, 0, -1.45); board.receiveShadow = true; st.scene.add(board);
    var frame = new T3.Mesh(roundedBox(bw + 0.4, bh + 0.4, 0.2, 0.35, 4), candy(0xffffff, { rough: 0.35 }));
    frame.position.set(0, 0, -1.65); st.scene.add(frame);
    var meshes = cards.map(function (c, i) {
      var front;
      if (c.kind === "pic") {
        front = new T3.MeshPhysicalMaterial({ map: textTex("", { base: "#ffffff", bg: ["#ffffff", "#fff3d6"], r: 60, border: "#ffd23f", borderW: 22 }), roughness: 0.4, clearcoat: 0.6 });
      } else {
        front = new T3.MeshPhysicalMaterial({ map: textTex(c.it.en, { base: "#ffffff", bg: ["#ffffff", "#e8f6ff"], color: "#2a3a66", size: 120, r: 60, border: "#3fc1ff", borderW: 22, w: 512, h: 640 }), roughness: 0.4, clearcoat: 0.6 });
      }
      // 盒子 6 个面：+x -x +y -y +z(背面朝外) -z(正面)
      var m = new T3.Mesh(geo, [edgeMat, edgeMat, edgeMat, edgeMat, backMat, front]);
      m.castShadow = true;
      if (c.kind === "pic") { var pl = new T3.Mesh(new T3.PlaneGeometry(1.7, 1.7), new T3.MeshBasicMaterial({ map: emojiTex(c.it.e), transparent: true })); pl.position.z = -0.1; pl.rotation.y = Math.PI; m.add(pl); }
      var r = Math.floor(i / cols), col = i % cols;
      m.userData = { pick: { i: i }, c: c, open: false, done: false, x: (col - (cols - 1) / 2) * (W + 0.35), y: ((rows - 1) / 2 - r) * (H + 0.3) };
      m.position.set(m.userData.x, 12, 0);
      st.scene.add(m); st.pickables.push(m);
      (function (mm, d) { setTimeout(function () { var y0 = 12; st.tween(0.7, function (k) { mm.position.y = y0 + (mm.userData.y - y0) * k; }, EASE.back); Sound.fx("flip"); }, d); })(m, 150 + i * 70);
      return m;
    });
    var open = [], busy = false, found = 0;
    ctx.replay = function () { if (open[0]) ctx.say(open[0].userData.c.it.en); };
    function flip(m, to, cb) {
      var r0 = m.rotation.y, r1 = to ? Math.PI : 0;
      Sound.fx("flip");
      st.tween(0.35, function (k) { m.rotation.y = r0 + (r1 - r0) * k; m.position.z = Math.sin(k * Math.PI) * 0.8; }, EASE.inOut, cb);
    }
    st.updaters.push(function (dt, t) { meshes.forEach(function (m, i) { if (!m.userData.done && !m.userData.open) m.rotation.x = Math.sin(t * 1.5 + i) * 0.03; }); });
    st.onPick = function (p) {
      var m = meshes[p.i]; if (busy || m.userData.open || m.userData.done) return;
      m.userData.open = true; open.push(m);
      flip(m, true);
      ctx.say(m.userData.c.it.en);
      if (open.length === 2) {
        busy = true;
        var a = open[0], b = open[1];
        if (a.userData.c.it === b.userData.c.it) {
          setTimeout(function () {
            found++; ctx.round = found; ctx.good(10);
            [a, b].forEach(function (x) { x.userData.done = true; var y0 = x.position.y; st.tween(0.5, function (k) { x.position.y = y0 + Math.sin(k * Math.PI) * 0.6; x.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.1); }, EASE.lin); });
            st.burst(a.position.clone().lerp(b.position, 0.5).setZ(1), [0xffd23f, 0xb69cff, 0x7ed957], 40);
            if (K.zhOn()) showWord(ctx, '<div class="gword">' + E(a.userData.c.it.e, "mid") + '<b class="en">' + esc(a.userData.c.it.en) + "</b><small>" + esc(a.userData.c.it.zh) + "</small></div>");
            setTimeout(function () { ctx.prompt.classList.remove("show"); }, 1400);
            open = []; busy = false;
            if (found >= pairs) setTimeout(function () { ctx.finish(); }, 1200);
          }, 600);
        } else {
          setTimeout(function () { ctx.wrong++; flip(a, false); flip(b, false); a.userData.open = b.userData.open = false; open = []; busy = false; }, 1300);
        }
      }
    };
  };

  /* ---------- 给 games-more.js 用的工具箱 ---------- */
  G._lib = { Stage: Stage, EASE: EASE, C: C, candy: candy, emojiTex: emojiTex, emojiSprite: emojiSprite, textTex: textTex, roundRect: roundRect,
    roundedBox: roundedBox, canvasTex: canvasTex, glowSprite: glowSprite, puffCloud: puffCloud, backdrop: backdrop, grassTex: grassTex, woodTex: woodTex,
    PALETTE: PALETTE, showWord: showWord, GAMES: GAMES, INTRO: INTRO };

  /* ---------- 游戏大厅 ---------- */
  G.hub = function (view, onPlay) {
    var S = K.S, gr = K.G(S.grade), pool = G.pool(S.grade);
    view.innerHTML = '<section class="ghub">' +
      '<div class="ghead card"><div><h1>' + E("🎮") + " " + Z("3D 游戏乐园", "3D Game Park") + '</h1><p class="muted">' +
      Z("用本年级学过的 " + pool.items.length + " 个单词出题 · 每局 2–3 分钟 · 玩完还能得金币", "Built from " + pool.items.length + " words you've learned · 2–3 min per game · earn coins") + "</p></div>" +
      '<span class="chip">' + E(gr.deco, "xs") + " " + esc(K.L(gr.name)) + "</span></div>" +
      '<div class="ggrid">' + G.list.map(function (g) {
        var rec = (S.games || {})[g.id] || { n: 0, best: 0 };
        return '<button class="gcardx" data-game="' + g.id + '" style="--a:' + g.c1 + ";--b:" + g.c2 + '">' +
          '<span class="gic">' + E(g.e, "big") + "</span><b>" + esc(K.L(g.name)) + "</b><small>" + esc(K.L(g.tag)) + "</small>" +
          '<i class="gmeta">' + (rec.n ? Z("最高 ", "Best ") + rec.best : Z("新游戏", "New")) + "</i></button>";
      }).join("") + "</div>" +
      (G.webgl ? "" : '<p class="muted center">' + Z("这台设备不支持 3D 画面", "This device doesn't support 3D") + "</p>") +
      "</section>";
    K.$$("[data-game]", view).forEach(function (b) { b.onclick = function () { Sound.fx("tap"); onPlay(b.dataset.game); }; });
  };
})();
