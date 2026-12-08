/* =========================================================
 * 更多 3D 小游戏（动漫风：卡通描边 + 色阶光影 + 打击特效）
 *   🚀 星际小飞侠  听音 → 激光击中带对应图片的星球（听力 · 反应）
 *   🏃 单词跑酷    看单词 → 换跑道冲进有对应图片的门（认读 · 反应）
 *   ⚽ 点球大师    看图（+中文）→ 把球踢向正确的英文单词（词义）
 *   🍉 字母切切乐  听音看图 → 按顺序切开字母球拼单词（拼写）
 *   🚂 句子火车    听句子（+中文）→ 按顺序把单词装上火车（句子 · 语序）
 * 和 games.js 一样：只用学过的词句出题，答错温柔提示，两次后给提示；复用 G._lib 的舞台与特效。
 * ========================================================= */
(function () {
  var K = window.K, Sound = window.Sound, E = K.E, esc = K.esc, T3 = window.THREE, G = window.Games;
  if (!G || !G._lib) return;
  var L = G._lib, Stage = L.Stage, EASE = L.EASE, C = L.C, GAMES = L.GAMES, showWord = L.showWord;
  var Z = function (zh, en) { return K.zhOn() ? zh : en; };
  function zsay(t) { return t; }
  function esay(t) { return t; }
  L.INTRO.space = [zsay("听单词，发射激光击中正确的星球！"), esay("Listen and blast the right planet!")];
  L.INTRO.runner = [zsay("看单词，跑进有正确图片的门！左右滑动或点一点换跑道。"), esay("Read the word and run through the right gate!")];
  L.INTRO.penalty = [zsay("看图片，把球踢向正确的单词！"), esay("Look at the picture and kick the ball to the right word!")];
  L.INTRO.slice = [zsay("听单词，按顺序切开字母球！"), esay("Listen and slice the letters in order!")];
  L.INTRO.train = [zsay("听句子，按顺序把单词装上小火车！"), esay("Listen and load the words onto the train in order!")];

  G.list.push(
    { id: "space", e: "🚀", name: { zh: "星际小飞侠", en: "Space Blaster" }, skill: "听", tag: { zh: "听力 · 反应", en: "Listening" }, c1: "#6a4cff", c2: "#c2b3ff" },
    { id: "runner", e: "🏃", name: { zh: "单词跑酷", en: "Word Runner" }, skill: "读", tag: { zh: "认读 · 反应", en: "Reading" }, c1: "#ff8a3d", c2: "#ffe2c2" },
    { id: "penalty", e: "⚽", name: { zh: "点球大师", en: "Penalty Star" }, skill: "认", tag: { zh: "词义 · 认读", en: "Meaning" }, c1: "#2fbf71", c2: "#d4ffe4" },
    { id: "slice", e: "🍉", name: { zh: "字母切切乐", en: "Letter Slash" }, skill: "写", tag: { zh: "拼写 · 手速", en: "Spelling" }, c1: "#ff5d8f", c2: "#ffd6e4" },
    { id: "train", e: "🚂", name: { zh: "句子火车", en: "Sentence Train" }, skill: "写", tag: { zh: "造句 · 语序", en: "Sentences" }, c1: "#3fa9ff", c2: "#d4ecff" }
  );

  /* ---------- 动漫风材质：3 级色阶 + 反向外壳描边 ---------- */
  var _grad = null;
  function grad() {
    if (_grad) return _grad;
    var d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
    var t = new T3.DataTexture(d, 3, 1, T3.RGBAFormat); t.minFilter = t.magFilter = T3.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    return (_grad = t);
  }
  function toon(color, o) {
    o = o || {};
    var m = new T3.MeshToonMaterial({ color: C(color), gradientMap: grad() });
    if (o.emissive) { m.emissive = C(o.emissive); m.emissiveIntensity = o.ei || 0.4; }
    if (o.op != null) { m.transparent = true; m.opacity = o.op; }
    return m;
  }
  var INK = 0x2a1f3d;
  function outline(mesh, w, col) {
    var o = new T3.Mesh(mesh.geometry, new T3.MeshBasicMaterial({ color: C(col || INK), side: T3.BackSide }));
    o.scale.setScalar(1 + (w || 0.06)); o.userData.outline = true; mesh.add(o); return mesh;
  }
  function M(geo, mat, ol) { var m = new T3.Mesh(geo, mat); m.castShadow = true; if (ol !== false) outline(m, typeof ol === "number" ? ol : 0.05); return m; }

  /* 二次元 Q 版小人：大头、大眼睛、腮红；userData 里有四肢关节，方便做跑 / 扑救动作 */
  function makeKid(o) {
    o = o || {};
    var g = new T3.Group(), skin = toon(0xffdcc4), shirt = toon(o.shirt || 0x3fc1ff), pants = toon(o.pants || 0x34407a), hairM = toon(o.hair || 0x5b3a29), shoe = toon(o.shoe || 0xffffff);
    var torso = M(new T3.CapsuleGeometry(0.42, 0.45, 6, 18), shirt); torso.position.y = 1.28; g.add(torso);
    if (o.num) { var nb = new T3.Mesh(new T3.PlaneGeometry(0.5, 0.5), new T3.MeshBasicMaterial({ map: L.textTex(o.num, { size: 300, color: "#fff", shadow: "rgba(0,0,0,.25)" }), transparent: true })); nb.position.set(0, 0.05, -0.43); nb.rotation.y = Math.PI; torso.add(nb); }
    var head = new T3.Group(); head.position.y = 2.28; g.add(head);
    head.add(M(new T3.SphereGeometry(0.64, 32, 24), skin, 0.04));
    var hair = M(new T3.SphereGeometry(0.69, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0.03); hair.rotation.x = -0.32; head.add(hair);
    var back = new T3.Mesh(new T3.SphereGeometry(0.67, 28, 20, 0, Math.PI * 2, Math.PI * 0.3, Math.PI * 0.45), hairM); back.rotation.x = 0.9; back.scale.set(1, 1, 1.02); head.add(back);
    [-0.3, -0.05, 0.22].forEach(function (x, i) { var b = new T3.Mesh(new T3.SphereGeometry(0.2, 16, 12), hairM); b.scale.set(1, 0.7, 0.7); b.position.set(x, 0.42 - i % 2 * 0.04, 0.48); head.add(b); });
    if (o.tail) { var tl = M(new T3.SphereGeometry(0.28, 20, 14), hairM, 0.05); tl.scale.set(0.8, 1.2, 0.8); tl.position.set(0, 0.1, -0.7); head.add(tl); }
    var eyeM = new T3.MeshBasicMaterial({ color: C(0x2b2140) }), hlM = new T3.MeshBasicMaterial({ color: C(0xffffff) }), irisM = new T3.MeshBasicMaterial({ color: C(o.eye || 0x4a7bff) });
    [-1, 1].forEach(function (s) {
      var e = new T3.Mesh(new T3.SphereGeometry(0.12, 18, 14), eyeM); e.scale.set(1, 1.5, 0.45); e.position.set(s * 0.23, 0.02, 0.58); head.add(e);
      var ir = new T3.Mesh(new T3.SphereGeometry(0.07, 14, 10), irisM); ir.scale.set(1, 1.2, 0.3); ir.position.set(s * 0.23, -0.05, 0.63); head.add(ir);
      var h = new T3.Mesh(new T3.SphereGeometry(0.04, 10, 8), hlM); h.position.set(s * 0.23 + 0.04, 0.09, 0.64); head.add(h);
      var bl = new T3.Mesh(new T3.SphereGeometry(0.1, 12, 8), new T3.MeshBasicMaterial({ color: C(0xff9db5), transparent: true, opacity: 0.6 })); bl.scale.set(1.3, 0.6, 0.3); bl.position.set(s * 0.38, -0.16, 0.5); head.add(bl);
    });
    var mouth = new T3.Mesh(new T3.TorusGeometry(0.07, 0.022, 8, 16, Math.PI), eyeM); mouth.rotation.z = Math.PI; mouth.position.set(0, -0.2, 0.61); head.add(mouth);
    function limb(x, y, r, len, mat, endMat, endR) {
      var p = new T3.Group(); p.position.set(x, y, 0);
      var a = M(new T3.CapsuleGeometry(r, len, 4, 12), mat, 0.08); a.position.y = -len / 2 - r * 0.4; p.add(a);
      var e = M(new T3.SphereGeometry(endR, 16, 12), endMat, 0.06); e.position.y = -len - r * 1.2; p.add(e);
      g.add(p); return p;
    }
    var armL = limb(-0.55, 1.62, 0.12, 0.42, shirt, o.glove ? toon(o.glove) : skin, o.glove ? 0.2 : 0.14), armR = limb(0.55, 1.62, 0.12, 0.42, shirt, o.glove ? toon(o.glove) : skin, o.glove ? 0.2 : 0.14);
    var legL = limb(-0.2, 0.86, 0.14, 0.38, pants, shoe, 0.17), legR = limb(0.2, 0.86, 0.14, 0.38, pants, shoe, 0.17);
    [legL, legR].forEach(function (l) { l.children[1].scale.set(1, 0.7, 1.4); l.children[1].position.z = 0.06; });
    armL.rotation.z = -0.25; armR.rotation.z = 0.25;
    g.userData.kid = { head: head, torso: torso, armL: armL, armR: armR, legL: legL, legR: legR };
    g.traverse(function (c) { if (c.isMesh && !c.userData.outline) c.castShadow = true; });
    return g;
  }
  function runCycle(kid, t, k) {
    var u = kid.userData.kid, s = Math.sin(t * 13), a = 0.9 * (k == null ? 1 : k);
    u.legL.rotation.x = s * a; u.legR.rotation.x = -s * a; u.armL.rotation.x = -s * a * 0.9; u.armR.rotation.x = s * a * 0.9;
    u.torso.rotation.x = 0.12; u.head.position.y = 2.28 + Math.abs(Math.cos(t * 13)) * 0.06;
    return Math.abs(Math.sin(t * 13)) * 0.18 * (k == null ? 1 : k);
  }
  function idle(kid, t) {
    var u = kid.userData.kid; u.legL.rotation.x *= 0.85; u.legR.rotation.x *= 0.85;
    u.armL.rotation.x = Math.sin(t * 2) * 0.1; u.armR.rotation.x = -Math.sin(t * 2) * 0.1; u.head.position.y = 2.28 + Math.sin(t * 2.4) * 0.03;
  }
  /* 冲击波圆环 */
  function shockwave(st, pos, color, size) {
    var m = new T3.Mesh(new T3.RingGeometry(0.6, 0.85, 48), new T3.MeshBasicMaterial({ color: C(color || 0xffffff), transparent: true, side: T3.DoubleSide, depthWrite: false }));
    m.position.copy(pos); m.lookAt(st.camera.position); st.scene.add(m);
    st.tween(0.5, function (k) { m.scale.setScalar(0.3 + k * (size || 4)); m.material.opacity = 1 - k; }, EASE.out, function () { st.scene.remove(m); m.geometry.dispose(); m.material.dispose(); });
  }
  function removeObj(st, o) {
    st.scene.remove(o); var i = st.pickables.indexOf(o); if (i >= 0) st.pickables.splice(i, 1);
    o.traverse(function (c) { if (c.material && !c.userData.keep) [].concat(c.material).forEach(function (m) { if (m.map && !m.map.userData.keep) m.map.dispose(); m.dispose(); }); });
  }
  function letterTex(ch, col) {
    return L.canvasTex(256, 256, function (x, W) {
      x.font = "700 190px Fredoka, 'Arial Rounded MT Bold', Arial, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
      x.lineWidth = 26; x.strokeStyle = col || "#2a1f3d"; x.lineJoin = "round"; x.strokeText(ch, W / 2, W / 2 + 10);
      x.fillStyle = "#fff"; x.fillText(ch, W / 2, W / 2 + 10);
    });
  }
  function bgPlane(st, draw, w, h, z, y) {
    var m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ map: L.canvasTex(1024, 512, draw), depthWrite: false, fog: false }));
    m.position.set(0, y || 0, z); st.scene.add(m); return m;
  }
  function wordCard(ctx, t) { showWord(ctx, '<div class="gword">' + t + "</div>"); }

  /* =========================================================
   * 🚀 星际小飞侠
   * ========================================================= */
  GAMES.space = function (ctx) {
    var st = ctx.stage = new Stage(ctx.host, { camZ: 16, width: 13, widthP: 8.6, fov: 40 });
    // 星空：点状星星 + 随速度拉长的光速线
    var N = 700, sp = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) { sp[i * 3] = (Math.random() - 0.5) * 70; sp[i * 3 + 1] = (Math.random() - 0.5) * 44; sp[i * 3 + 2] = -90 + Math.random() * 100; }
    var sg = new T3.BufferGeometry(); sg.setAttribute("position", new T3.BufferAttribute(sp, 3));
    var stars = new T3.Points(sg, new T3.PointsMaterial({ color: 0xffffff, size: 0.16, transparent: true, opacity: 0.95, depthWrite: false })); st.scene.add(stars);
    var NL = 140, lp = new Float32Array(NL * 6), lv = [];
    for (var j = 0; j < NL; j++) lv.push({ x: (Math.random() - 0.5) * 50, y: (Math.random() - 0.5) * 32, z: -90 + Math.random() * 100 });
    var lg = new T3.BufferGeometry(); lg.setAttribute("position", new T3.BufferAttribute(lp, 3));
    var streaks = new T3.LineSegments(lg, new T3.LineBasicMaterial({ color: C(0xbfd4ff), transparent: true, opacity: 0.7, depthWrite: false })); st.scene.add(streaks);
    var neb1 = L.glowSprite("rgba(170,110,255,1)", 40, 0.22); neb1.position.set(-14, 6, -40); st.scene.add(neb1);
    var neb2 = L.glowSprite("rgba(255,120,190,1)", 34, 0.2); neb2.position.set(16, -6, -45); st.scene.add(neb2);
    // 远处的大行星
    var big = M(new T3.SphereGeometry(4.2, 48, 32), toon(0xffa86b), 0.02); big.position.set(17, 9, -40); st.scene.add(big);
    var bring = new T3.Mesh(new T3.TorusGeometry(6.3, 0.35, 8, 64), toon(0xffe08a)); bring.rotation.set(1.25, 0.3, 0); bring.scale.z = 0.25; big.add(bring);
    var speed = 6;
    st.updaters.push(function (dt, t) {
      speed += (6 - speed) * Math.min(1, dt * 1.6);
      var a = sg.attributes.position.array;
      for (var i = 0; i < N; i++) { a[i * 3 + 2] += dt * speed * 0.6; if (a[i * 3 + 2] > 14) a[i * 3 + 2] -= 100; }
      sg.attributes.position.needsUpdate = true;
      var len = 0.3 + speed * 0.12;
      lv.forEach(function (v, i) { v.z += dt * speed * 1.4; if (v.z > 14) v.z -= 100; lp.set([v.x, v.y, v.z, v.x, v.y, v.z - len], i * 6); });
      lg.attributes.position.needsUpdate = true; streaks.material.opacity = Math.min(0.9, 0.15 + speed / 40);
      big.rotation.y += dt * 0.05;
    });
    // 小火箭
    var rocket = new T3.Group(), body = new T3.Group(); rocket.add(body);
    var prof = []; for (var k = 0; k <= 16; k++) { var u = k / 16; prof.push(new T3.Vector2(Math.max(0.001, Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.5) * 0.62 * (1 - Math.pow(u, 3) * 0.95)), -1 + u * 2.6)); }
    body.add(M(new T3.LatheGeometry(prof, 36), toon(0xffffff)));
    var nose = M(new T3.SphereGeometry(0.34, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon(0xff4f7a), 0.06); nose.position.y = 1.2; body.add(nose);
    var win = M(new T3.SphereGeometry(0.26, 20, 14), toon(0x58c8ff, { emissive: 0x2a7bff, ei: 0.35 }), 0.12); win.position.set(0, 0.45, 0.48); win.scale.z = 0.5; body.add(win);
    var band = new T3.Mesh(new T3.TorusGeometry(0.6, 0.06, 8, 32), toon(0xff4f7a)); band.rotation.x = Math.PI / 2; band.position.y = -0.3; body.add(band);
    for (var f = 0; f < 3; f++) {
      var fin = M(new T3.BoxGeometry(0.08, 0.7, 0.55), toon(0xff4f7a), 0.08), fp = new T3.Group();
      fin.position.set(0, -0.75, 0.68); fp.add(fin); fp.rotation.y = f * Math.PI * 2 / 3; body.add(fp);
    }
    var flame = new T3.Mesh(new T3.ConeGeometry(0.34, 1.1, 18), new T3.MeshBasicMaterial({ color: C(0xffb02e), transparent: true, opacity: 0.95, blending: T3.AdditiveBlending, depthWrite: false }));
    flame.rotation.x = Math.PI; flame.position.y = -1.55; body.add(flame);
    var fcore = new T3.Mesh(new T3.ConeGeometry(0.18, 0.7, 14), new T3.MeshBasicMaterial({ color: C(0xfff4c0), blending: T3.AdditiveBlending, depthWrite: false })); fcore.rotation.x = Math.PI; fcore.position.y = -1.35; body.add(fcore);
    var fglow = L.glowSprite("rgba(255,170,60,1)", 2.6, 0.5); fglow.position.y = -1.6; body.add(fglow);
    rocket.position.set(0, -4.7, 1); rocket.scale.setScalar(0.85); st.scene.add(rocket);
    var aimZ = 0;
    st.updaters.push(function (dt, t) {
      flame.scale.set(1, 0.8 + Math.random() * 0.4 + (speed - 6) * 0.03, 1); fglow.scale.setScalar(2.4 + Math.random() * 0.5);
      rocket.position.x = Math.sin(t * 0.9) * 0.25; rocket.position.y = (st.portrait ? -5.4 : -4.1) + Math.sin(t * 1.7) * 0.12;
      body.rotation.z += (aimZ - body.rotation.z) * Math.min(1, dt * 10); body.rotation.y += dt * 0.6;
    });
    // 目标星球
    var PCOL = [[0x7ed957, 0xffe08a], [0x3fc1ff, 0xffffff], [0xff7aa8, 0xffd23f], [0xb07cff, 0x7fffd4], [0xffb02e, 0xff5d8f]];
    var sphereG = new T3.SphereGeometry(1.05, 40, 28), ringG = new T3.TorusGeometry(1.55, 0.09, 8, 48);
    var planets = [], target, tries = 0, busy = false;
    ctx.peek = function () { return { it: target }; };  // 自动化测试用
    function makePlanet(it, ci, x, y) {
      var g = new T3.Group(), col = PCOL[ci % PCOL.length];
      var ball = M(sphereG, toon(col[0]), 0.05); g.add(ball);
      for (var c = 0; c < 4; c++) { var cr = new T3.Mesh(new T3.CircleGeometry(0.12 + Math.random() * 0.12, 16), new T3.MeshBasicMaterial({ color: C(col[0]).multiplyScalar(0.75) })); var a = Math.random() * 6.28, b = Math.random() * 1.2 - 0.6; cr.position.set(Math.cos(a) * Math.cos(b) * 1.051, Math.sin(b) * 1.051, Math.sin(a) * Math.cos(b) * 1.051); cr.lookAt(cr.position.clone().multiplyScalar(2)); ball.add(cr); }
      var ring = new T3.Mesh(ringG, toon(col[1])); ring.rotation.x = 1.2; ring.rotation.y = 0.3; ring.scale.z = 0.3; g.add(ring);
      var spr = L.emojiSprite(it.e, 1.5); spr.position.z = 1.3; spr.material.depthTest = false; spr.renderOrder = 5; g.add(spr);
      var shield = new T3.Mesh(new T3.SphereGeometry(1.6, 24, 16), new T3.MeshBasicMaterial({ color: C(0x8fdcff), transparent: true, opacity: 0, depthWrite: false })); g.add(shield);
      g.userData = { pick: { g: null }, it: it, x: x, y: y, ph: Math.random() * 6, ball: ball, shield: shield };
      g.userData.pick.g = g;
      g.position.set(x * 2.5, y + 6, -45); g.scale.setScalar(0.4);
      st.scene.add(g); st.pickables.push(g);
      st.tween(1.1 + Math.random() * 0.3, function (k) { g.position.z = -45 + 45 * k; g.position.x = x * (2.5 - 1.5 * k); g.position.y = y + 6 * (1 - k); g.scale.setScalar(0.4 + 0.75 * k); }, EASE.out, function () { g.userData.ready = true; });
      return g;
    }
    st.updaters.push(function (dt, t) {
      planets.forEach(function (p) {
        var u = p.userData; u.ball.rotation.y += dt * 0.5;
        if (u.ready && !u.gone) { p.position.y = u.y + Math.sin(t * 1.3 + u.ph) * 0.18; p.position.x = u.x + Math.cos(t * 0.9 + u.ph) * 0.1; }
        if (u.hint) p.scale.setScalar(1.15 + Math.abs(Math.sin(t * 6)) * 0.12);
        u.shield.material.opacity *= 0.92;
      });
    });
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      tries = 0; busy = false; aimZ = 0;
      var n = ctx.round < 3 ? 3 : 4, opts = K.sample(ctx.items, n); target = opts[0]; opts = K.shuffle(opts);
      var gap = st.portrait ? 2.5 : 3.4, cols = K.shuffle([0, 1, 2, 3, 4]);
      var PP = n === 4 ? [[-1.75, 3], [1.75, 3], [-1.75, 0.2], [1.75, 0.2]] : [[-2, 2.8], [0, 0.6], [2, 2.8]];  // 竖屏：两行排布
      planets = opts.map(function (it, i) { return st.portrait ? makePlanet(it, cols[i], PP[i][0], PP[i][1]) : makePlanet(it, cols[i], (i - (n - 1) / 2) * gap, 1.2 + (i % 2 ? -0.9 : 0.9) * 0.5); });
      ctx.replay = function () { ctx.say(target.en); };
      setTimeout(function () { ctx.say(target.en); }, 900);
      ctx.dots();
    }
    function laser(from, to) {
      var d = to.clone().sub(from), len = d.length(), mid = from.clone().add(to).multiplyScalar(0.5);
      var grp = new T3.Group();
      var outer = new T3.Mesh(new T3.CylinderGeometry(0.16, 0.16, len, 10, 1, true), new T3.MeshBasicMaterial({ color: C(0x46e6ff), transparent: true, blending: T3.AdditiveBlending, depthWrite: false }));
      var inner = new T3.Mesh(new T3.CylinderGeometry(0.05, 0.05, len, 8), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
      grp.add(outer, inner); grp.position.copy(mid); grp.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize()); st.scene.add(grp);
      st.tween(0.35, function (k) { var w = 1 + Math.sin(k * Math.PI) * 0.8; grp.scale.set(w * (1 - k), 1, w * (1 - k)); outer.material.opacity = 1 - k; }, EASE.lin, function () { removeObj(st, grp); grp.children.forEach(function (c) { c.geometry.dispose(); }); });
    }
    st.onPick = function (p) {
      var g = p.g; if (busy || !g.userData.ready || g.userData.gone) return;
      var nose = new T3.Vector3(0, 1.4, 0); body.localToWorld(nose);
      var dx = g.position.x - rocket.position.x, dy = g.position.y - rocket.position.y; aimZ = -Math.atan2(dx, dy);
      Sound.fx("laser");
      setTimeout(function () { nose.set(0, 1.4, 0); body.localToWorld(nose); laser(nose, g.position.clone()); }, 70);
      if (g.userData.it === target) {
        busy = true; g.userData.gone = true;
        setTimeout(function () {
          Sound.fx("boom"); ctx.flash(); ctx.shake(true); speed = 42; ctx.speed(900);
          st.burst(g.position.clone(), [g.userData.ball.material.color.getHex(), 0xffffff, 0xffd23f, 0x46e6ff], 60);
          shockwave(st, g.position.clone(), 0xffffff, 5); shockwave(st, g.position.clone(), 0x46e6ff, 3);
          st.tween(0.18, function (k) { g.scale.setScalar(1 + k * 0.6); }, EASE.lin, function () { g.visible = false; });
          ctx.good(tries ? 5 : 10); ctx.say(target.en);
          showWord(ctx, '<div class="gword">' + E(target.e, "mid") + '<b class="en">' + esc(target.en) + "</b>" + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + "</div>");
          setTimeout(function () {
            ctx.prompt.classList.remove("show");
            planets.forEach(function (q) { if (q.visible) { var y0 = q.position.y; st.tween(0.6, function (k) { q.position.z = -k * 40; q.position.y = y0 + k * 6; }, EASE.inOut); } });
            setTimeout(function () { planets.forEach(function (q) { removeObj(st, q); }); planets = []; ctx.round++; round(); }, 650);
          }, 1500);
        }, 160);
      } else {
        ctx.bad(); tries++; ctx.shake();
        setTimeout(function () { g.userData.shield.material.opacity = 0.55; var x0 = g.userData.x; st.tween(0.45, function (k) { g.userData.x = x0 + Math.sin(k * Math.PI * 6) * 0.2 * (1 - k); }, EASE.lin); }, 160);
        setTimeout(function () { ctx.say(target.en, { slow: tries > 1 }); }, 600);
        if (tries >= 2) planets.forEach(function (q) { if (q.userData.it === target) q.userData.hint = true; });
      }
    };
    round();
  };

  /* =========================================================
   * 🏃 单词跑酷
   * ========================================================= */
  GAMES.runner = function (ctx) {
    var st = ctx.stage = new Stage(ctx.host, { camZ: 11, camY: 5.4, lookY: 1.7, width: 8.6, widthP: 7.6, fov: 52 });
    st.scene.fog = new T3.Fog(C(0xcfeaff), 45, 125);
    var LW = 2.3, PZ = 3.2, v = ctx.grade <= 3 ? 8.5 : ctx.grade <= 6 ? 10 : 11.5;
    // 跑道：彩色跑道贴图，滚动 UV 表现前进
    var roadTex = L.canvasTex(512, 512, function (x, W, H) {
      x.fillStyle = "#ffb27a"; x.fillRect(0, 0, W, H);
      ["#ff9d5c", "#ffc08f", "#ff9d5c"].forEach(function (c, i) { x.fillStyle = c; x.fillRect(i * W / 3 + 6, 0, W / 3 - 12, H); });
      x.fillStyle = "rgba(255,255,255,.9)"; for (var y = 0; y < H; y += 128) { x.fillRect(W / 3 - 5, y, 10, 70); x.fillRect(2 * W / 3 - 5, y, 10, 70); }
      x.fillStyle = "#fff"; x.fillRect(0, 0, 10, H); x.fillRect(W - 10, 0, 10, H);
    }, [1, 12]);
    var road = new T3.Mesh(new T3.PlaneGeometry(LW * 3 + 0.4, 140), new T3.MeshToonMaterial({ map: roadTex, gradientMap: grad() }));
    road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -55); road.receiveShadow = true; st.scene.add(road);
    var gt = L.grassTex().clone(); gt.needsUpdate = true; gt.repeat.set(4, 30);
    var grass = new T3.Mesh(new T3.PlaneGeometry(60, 140), new T3.MeshToonMaterial({ map: gt, gradientMap: grad() }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -0.02, -55); grass.receiveShadow = true; st.scene.add(grass);
    L.backdrop(st, { y: -1.5, z: -36, trees: [] }).scale.set(2.4, 2.4, 2.4);
    [[-14, 10, -70], [9, 13, -75], [24, 9, -68]].forEach(function (p) { var c = L.puffCloud(2.2); c.position.set(p[0], p[1], p[2]); st.scene.add(c); });
    // 路边道具：棒棒糖树 / 小花丛，循环滚动
    var side = [], trunk = toon(0xa0683f);
    for (var s = 0; s < 16; s++) {
      var t = new T3.Group(), left = s % 2 === 0;
      if (s % 4 < 2) {
        var tr = M(new T3.CylinderGeometry(0.14, 0.18, 1.4, 10), trunk, 0.08); tr.position.y = 0.7; t.add(tr);
        var lf = M(new T3.SphereGeometry(0.9, 22, 16), toon([0x5fd16a, 0x8be08b, 0xffa9c6, 0x46c07a][s % 4]), 0.05); lf.position.y = 1.9; t.add(lf);
      } else {
        for (var b = 0; b < 3; b++) { var bu = M(new T3.SphereGeometry(0.45, 16, 12), toon(0x6fd16a), 0.06); bu.position.set(b * 0.5 - 0.5, 0.35, 0); t.add(bu); var fl = new T3.Mesh(new T3.SphereGeometry(0.11, 10, 8), toon(L.PALETTE[(s + b) % 8])); fl.position.set(b * 0.5 - 0.5, 0.75, 0.25); t.add(fl); }
      }
      t.position.set((left ? -1 : 1) * (LW * 1.5 + 1.6 + Math.random() * 2), 0, -s * 8); st.scene.add(t); side.push(t);
    }
    var kid = makeKid({ shirt: 0xff5d8f, pants: 0x34407a, hair: 0x3a2a4a, tail: true, num: "7" });
    kid.rotation.y = Math.PI; kid.position.set(0, 0, PZ); kid.scale.setScalar(0.72); st.scene.add(kid);
    var lane = 0, kx = 0, jumpT = -1, stumbleT = -1, moving = true;
    st.updaters.push(function (dt, t) {
      var sp = moving ? v : 0;
      roadTex.offset.y += dt * sp / (140 / 12); gt.offset.y += dt * sp / (140 / 30);
      side.forEach(function (o) { o.position.z += dt * sp; if (o.position.z > 14) o.position.z -= 128; });
      kx += (lane * LW - kx) * Math.min(1, dt * 12);
      kid.position.x = kx; kid.rotation.z = (kx - lane * LW) * 0.12;
      var by = moving ? runCycle(kid, t, 1) : (idle(kid, t), 0);
      if (jumpT >= 0) { jumpT += dt; var k = jumpT / 0.6; if (k >= 1) { jumpT = -1; kid.rotation.x = 0; } else { by += Math.sin(k * Math.PI) * 1.6; kid.rotation.x = -k * Math.PI * 2; } }
      if (stumbleT >= 0) { stumbleT += dt; var q = stumbleT / 0.7; if (q >= 1) { stumbleT = -1; kid.position.z = PZ; } else { kid.position.z = PZ + Math.sin(q * Math.PI) * 1.5; by += Math.sin(q * Math.PI) * 0.5; } }
      kid.position.y = by;
    });
    // 门：三根柱子 + 纸糊的图片门板（冲过去会“破纸”）
    var rows = [], coins = [], target = null, tries = 0, fresh = true;
    ctx.peek = function () { var r = rows.find(function (x) { return !x.userData.judged; }); return { it: target, lane: r && r.userData.panels.find(function (p) { return p.it === target; }).lane, z: r && r.position.z }; };
    var paperG = new T3.PlaneGeometry(LW - 0.35, 2.2), postG = new T3.CylinderGeometry(0.14, 0.14, 3, 12), beamG = L.roundedBox(LW * 3 + 0.5, 0.42, 0.42, 0.12, 3);
    function spawnRow() {
      var opts = K.sample(ctx.items.filter(function (i) { return i !== target; }), 2).concat([target]); opts = K.shuffle(opts);
      var row = new T3.Group(), col = K.pick(L.PALETTE);
      for (var p = 0; p < 4; p++) { var post = M(postG, toon(0xffffff), 0.08); post.position.set((p - 1.5) * LW, 1.5, 0); row.add(post); }
      var beam = M(beamG, toon(col), 0.04); beam.position.y = 3.1; row.add(beam);
      var panels = opts.map(function (it, i) {
        var pm = new T3.MeshBasicMaterial({ map: L.textTex("", { base: "#fff8ee", bg: ["#ffffff", "#fff1d6"], r: 40, border: "#" + new T3.Color(col).getHexString(), borderW: 16, w: 256, h: 320 }), transparent: true, opacity: 0.96, side: T3.DoubleSide });
        var pn = new T3.Mesh(paperG, pm); pn.position.set((i - 1) * LW, 1.5, 0); row.add(pn);
        var em = L.emojiSprite(it.e, 1.45); em.position.set((i - 1) * LW, 1.6, 0.05); row.add(em);
        return { it: it, pn: pn, em: em, lane: i - 1 };
      });
      row.position.z = -50; row.userData = { panels: panels, judged: false };
      st.scene.add(row); rows.push(row);
      // 门前的一串金币
      var cl = K.pick([-1, 0, 1]);
      for (var c = 0; c < 5; c++) {
        var coin = M(new T3.CylinderGeometry(0.32, 0.32, 0.08, 24), toon(0xffd23f, { emissive: 0xffa800, ei: 0.25 }), 0.08);
        coin.rotation.x = Math.PI / 2; coin.position.set(cl * LW, 0.8, -50 - 12 - c * 2.2); coin.userData.lane = cl; st.scene.add(coin); coins.push(coin);
      }
    }
    function judge(row) {
      var pnl = row.userData.panels.find(function (p) { return p.lane === lane; }), ok = pnl && pnl.it === target;
      pnl.pn.visible = false; pnl.em.visible = false;
      var wp = new T3.Vector3(pnl.lane * LW, 1.6, PZ - 0.4);
      if (ok) {
        Sound.fx("pop"); st.burst(wp, [0xffffff, 0xfff1d6, 0xffd23f, 0xff5d8f], 46); shockwave(st, wp, 0xffffff, 4);
        jumpT = 0; Sound.fx("jump"); ctx.speed(800); ctx.flash();
        ctx.good(tries ? 5 : 10); ctx.say(target.en);
        showWord(ctx, '<div class="gword">' + E(target.e, "mid") + '<b class="en">' + esc(target.en) + "</b>" + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + "</div>");
        ctx.round++; fresh = true; setTimeout(next, 1300);
      } else {
        ctx.bad(); tries++; ctx.shake(true); Sound.fx("boom");
        st.burst(wp, [0xcfcfdf, 0xffffff], 24); stumbleT = 0;
        showWord(ctx, '<div class="gword"><b class="en">' + esc(target.en) + "</b> = " + E(target.e, "mid") + "</div>");
        ctx.say(target.en, { slow: true }); fresh = false;
        setTimeout(next, 1500);
      }
    }
    function next() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) { moving = false; return ctx.finish(); }
      // 答对或连错 3 次换新词；否则同一个词再跑一次（带提示）
      if (fresh || tries >= 3) { tries = 0; target = K.pick(ctx.items.filter(function (i) { return i !== target; })); }
      ctx.prompt.classList.remove("show");
      spawnRow();
      showWord(ctx, '<div class="gword big"><b class="en">' + esc(target.en) + "</b></div>");
      if (ctx.grade <= 3 || tries) setTimeout(function () { ctx.say(target.en, { slow: tries > 1 }); }, 400);
      ctx.dots();
    }
    ctx.replay = function () { if (target) ctx.say(target.en); };
    st.updaters.push(function (dt, t) {
      if (!moving) return;
      for (var i = rows.length - 1; i >= 0; i--) {
        var r = rows[i]; r.position.z += dt * v;
        if (tries >= 2) r.userData.panels.forEach(function (p) { if (p.it === target && p.pn.visible) p.em.scale.setScalar(1.45 + Math.abs(Math.sin(t * 7)) * 0.3); });
        if (!r.userData.judged && r.position.z >= PZ - 0.4) { r.userData.judged = true; judge(r); }
        if (r.position.z > 16) { removeObj(st, r); rows.splice(i, 1); }
      }
      for (var j = coins.length - 1; j >= 0; j--) {
        var c = coins[j]; c.position.z += dt * v; c.rotation.z += dt * 4;
        if (!c.userData.got && Math.abs(c.position.z - PZ) < 0.6 && c.userData.lane === lane) { c.userData.got = true; Sound.fx("coin"); ctx.score += 1; ctx.dots(); var y0 = c.position.y; st.tween(0.3, function (k) { this.position.y = y0 + k * 2; this.scale.setScalar(1 - k); }.bind(c), EASE.out); }
        if (c.position.z > 14) { removeObj(st, c); c.geometry.dispose(); coins.splice(j, 1); }
      }
    });
    // 操作：点哪条跑道去哪条 / 左右滑动 / 方向键
    var ground = new T3.Mesh(new T3.PlaneGeometry(40, 120), new T3.MeshBasicMaterial({ visible: false })); ground.rotation.x = -Math.PI / 2; ground.position.z = -40; ground.userData.pick = { ground: true }; st.scene.add(ground); st.pickables.push(ground);
    function go(l) { l = Math.max(-1, Math.min(1, l)); if (l !== lane) { lane = l; Sound.fx("whoosh"); } }
    var cv = st.renderer.domElement, sx = 0, sy = 0;
    cv.addEventListener("pointerdown", function (e) { sx = e.clientX; sy = e.clientY; });
    cv.addEventListener("pointerup", function (e) {
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(e.clientY - sy)) return go(lane + (dx > 0 ? 1 : -1));
      var h = st.pickAt(e.clientX, e.clientY); if (h) go(Math.round(h.point.x / LW));
    });
    function key(e) { if (!ctx.alive) return document.removeEventListener("keydown", key); if (/Left|^a$/i.test(e.key)) go(lane - 1); if (/Right|^d$/i.test(e.key)) go(lane + 1); }
    document.addEventListener("keydown", key);
    var _disp = st.dispose; st.dispose = function () { document.removeEventListener("keydown", key); _disp.call(st); };
    next();
  };

  /* =========================================================
   * ⚽ 点球大师
   * ========================================================= */
  GAMES.penalty = function (ctx) {
    var st = ctx.stage = new Stage(ctx.host, { camZ: 11, camY: 3.4, lookY: 1.7, width: 11.6, widthP: 10.8, fov: 44 });
    st.ground(0, 0.2);
    var GZ = -2.5, GW = 10, GH = 3.9;
    var pitch = new T3.Mesh(new T3.PlaneGeometry(60, 50), new T3.MeshToonMaterial({ gradientMap: grad(), map: L.canvasTex(1024, 1024, function (x, W, H) {
      for (var i = 0; i < 10; i++) { x.fillStyle = i % 2 ? "#5cc85a" : "#6fd66a"; x.fillRect(0, i * H / 10, W, H / 10); }
      x.strokeStyle = "rgba(255,255,255,.95)"; x.lineWidth = 8;
      x.strokeRect(W * 0.36, H * 0.49, W * 0.28, H * 0.05); x.strokeRect(W * 0.24, H * 0.49, W * 0.52, H * 0.18);
      x.beginPath(); x.moveTo(0, H * 0.49); x.lineTo(W, H * 0.49); x.stroke();
    }) }));
    pitch.rotation.x = -Math.PI / 2; pitch.position.set(0, 0, -2); pitch.receiveShadow = true; st.scene.add(pitch);
    // 球门
    var white = toon(0xffffff), goal = new T3.Group(); goal.position.z = GZ; st.scene.add(goal);
    [-1, 1].forEach(function (s) { var p = M(new T3.CylinderGeometry(0.12, 0.12, GH, 14), white, 0.1); p.position.set(s * GW / 2, GH / 2, 0); goal.add(p); });
    var bar = M(new T3.CylinderGeometry(0.12, 0.12, GW + 0.24, 14), white, 0.1); bar.rotation.z = Math.PI / 2; bar.position.y = GH; goal.add(bar);
    var netTex = L.canvasTex(512, 256, function (x, W, H) { x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 2; for (var i = 0; i <= W; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); } for (var j = 0; j <= H; j += 16) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); } });
    var netM = new T3.MeshBasicMaterial({ map: netTex, transparent: true, side: T3.DoubleSide, depthWrite: false });
    var netBack = new T3.Mesh(new T3.PlaneGeometry(GW, GH, 16, 8), netM); netBack.position.set(0, GH / 2, -1.6); goal.add(netBack);
    var netTop = new T3.Mesh(new T3.PlaneGeometry(GW, 1.6), netM); netTop.rotation.x = Math.PI / 2; netTop.position.set(0, GH, -0.8); goal.add(netTop);
    [-1, 1].forEach(function (s) { var n = new T3.Mesh(new T3.PlaneGeometry(1.6, GH), netM); n.rotation.y = Math.PI / 2; n.position.set(s * GW / 2, GH / 2, -0.8); goal.add(n); });
    var netBase = netBack.geometry.attributes.position.array.slice();
    // 看台 + 观众（实例化小球，进球时一起跳）
    var stand = new T3.Group(); stand.position.z = -11; st.scene.add(stand);
    for (var t = 0; t < 4; t++) { var step = new T3.Mesh(new T3.BoxGeometry(44, 1, 1.6), toon([0x5a6bd8, 0x6f7fe6, 0x5a6bd8, 0x6f7fe6][t])); step.position.set(0, 0.5 + t, -t * 1.6); stand.add(step); }
    var NF = 220, fans = new T3.InstancedMesh(new T3.SphereGeometry(0.3, 10, 8), toon(0xffffff), NF), dummy = new T3.Object3D(), fanPos = [];
    for (var f = 0; f < NF; f++) { var row = f % 4; fanPos.push([(Math.random() - 0.5) * 42, 1.35 + row, -row * 1.6 + (Math.random() - 0.5) * 0.4, Math.random() * 6]); fans.setColorAt(f, C(L.PALETTE[f % 8])); }
    stand.add(fans);
    var cheer = 0;
    var ad = new T3.Mesh(new T3.BoxGeometry(30, 0.8, 0.2), new T3.MeshBasicMaterial({ map: L.canvasTex(1024, 64, function (x, W, H) { var g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#ff5d8f"); g.addColorStop(0.5, "#ffb02e"); g.addColorStop(1, "#3fc1ff"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.font = "700 40px Fredoka, Arial"; x.fillStyle = "#fff"; x.textAlign = "center"; x.textBaseline = "middle"; for (var i = 0; i < 3; i++) x.fillText(["ENGLISH IS FUN", "★ GOAL ★", "LET'S PLAY"][i], W * (i + 0.5) / 3, H / 2 + 2); }) }));
    ad.position.set(0, 0.4, -6.8); st.scene.add(ad);
    // 守门员
    var keeper = makeKid({ shirt: 0xffb02e, pants: 0x2a2a3a, hair: 0x2b2140, glove: 0x3fc1ff });
    keeper.position.set(0, 0, GZ + 0.5); keeper.scale.setScalar(0.85); st.scene.add(keeper);
    var dive = null;
    // 球
    var ballTex = L.canvasTex(256, 128, function (x, W, H) { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.fillStyle = "#2a1f3d"; for (var i = 0; i < 6; i++) for (var j = 0; j < 3; j++) { x.beginPath(); x.arc((i + (j % 2) * 0.5) * W / 6 + 10, (j + 0.5) * H / 3, 11, 0, 7); x.fill(); } });
    var ball = M(new T3.SphereGeometry(0.32, 28, 20), new T3.MeshToonMaterial({ map: ballTex, gradientMap: grad() }), 0.06);
    var B0 = new T3.Vector3(0, 0.32, 4); ball.position.copy(B0); st.scene.add(ball);
    var spot = new T3.Mesh(new T3.CircleGeometry(0.16, 20), new T3.MeshBasicMaterial({ color: 0xffffff })); spot.rotation.x = -Math.PI / 2; spot.position.set(0, 0.02, 4); st.scene.add(spot);
    st.updaters.push(function (dt, t) {
      for (var f = 0; f < NF; f++) { var p = fanPos[f], jump = cheer > 0 ? Math.abs(Math.sin(t * 9 + p[3])) * 0.6 * Math.min(1, cheer) : Math.abs(Math.sin(t * 1.5 + p[3])) * 0.05; dummy.position.set(p[0], p[1] + jump, p[2]); dummy.updateMatrix(); fans.setMatrixAt(f, dummy.matrix); }
      fans.instanceMatrix.needsUpdate = true; cheer = Math.max(0, cheer - dt * 0.5);
      if (!dive) { keeper.position.x = Math.sin(t * 1.6) * 0.5; idle(keeper, t); var u = keeper.userData.kid; u.armL.rotation.z = -0.9; u.armR.rotation.z = 0.9; keeper.rotation.z *= 0.9; keeper.position.y *= 0.9; }
      var a = netBack.geometry.attributes.position.array;
      for (var i = 0; i < a.length; i += 3) a[i + 2] += (netBase[i + 2] - a[i + 2]) * Math.min(1, dt * 4);
      netBack.geometry.attributes.position.needsUpdate = true;
    });
    // 词牌：2×2 浮在球门里
    var plates = [], target, tries = 0, busy = false;
    ctx.peek = function () { return { it: target }; };
    var SLOT = [[-1, 1], [1, 1], [-1, 0], [1, 0]];  // 四个角，中间留给守门员
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      tries = 0; busy = false; dive = null; keeper.rotation.z = 0; keeper.position.y = 0;
      ball.position.copy(B0); ball.visible = true; ball.scale.setScalar(1);
      plates.forEach(function (p) { removeObj(st, p); }); plates = [];
      var n = ctx.round < 3 ? 3 : 4, opts = K.sample(ctx.items, n); target = opts[0]; opts = K.shuffle(opts);
      var slots = n === 3 ? K.sample(SLOT, 3) : SLOT;
      opts.forEach(function (it, i) {
        var col = "#" + new T3.Color(L.PALETTE[(i * 3 + ctx.round) % 8]).getHexString();
        var g = new T3.Group();
        var pm = new T3.MeshBasicMaterial({ map: L.textTex(it.en, { base: "rgba(0,0,0,0)", bg: ["#ffffff", "#f1f4ff"], color: "#2a1f3d", size: 150, r: 70, border: col, borderW: 22, w: 640, h: 256 }), transparent: true });
        var plate = new T3.Mesh(new T3.PlaneGeometry(2.9, 1.16), pm); g.add(plate);
        var rim = new T3.Mesh(new T3.PlaneGeometry(3.08, 1.34), new T3.MeshBasicMaterial({ map: L.textTex("", { base: "rgba(0,0,0,0)", bg: ["#2a1f3d", "#2a1f3d"], r: 76, w: 640, h: 278 }), transparent: true })); rim.position.z = -0.02; g.add(rim);
        g.position.set(slots[i][0] * 3.1, 1.0 + slots[i][1] * 1.75, GZ + 0.9); g.scale.setScalar(0.01);
        g.userData = { pick: { g: null }, it: it }; g.userData.pick.g = g;
        st.scene.add(g); st.pickables.push(g); plates.push(g);
        (function (gg, d) { setTimeout(function () { st.tween(0.45, function (k) { gg.scale.setScalar(Math.max(0.01, k)); }, EASE.back); Sound.fx("flip"); }, d); })(g, 200 + i * 120);
      });
      showWord(ctx, '<div class="gword">' + E(target.e, "big") + (K.zhOn() ? "<b class=\"zhw\">" + esc(target.zh) + "</b>" : "") + "</div>");
      ctx.replay = function () { ctx.say(target.en); };
      ctx.dots();
    }
    st.onPick = function (p) {
      if (busy) return; busy = true;
      var g = p.g, ok = g.userData.it === target, to = g.position.clone(); to.z -= 0.15;
      Sound.fx("kick"); ctx.speed(500);
      var from = ball.position.clone(), ctrl = from.clone().lerp(to, 0.5); ctrl.x += (to.x >= 0 ? -1 : 1) * 2.2; ctrl.y += 1.6;
      // 守门员：答对扑反方向，答错扑向球
      var dir = ok ? (to.x > 0.2 ? -1 : to.x < -0.2 ? 1 : K.pick([-1, 1])) : Math.sign(to.x) || 0;
      dive = { dir: dir, y: ok ? 0.6 : to.y - 1.2 };
      var kx0 = keeper.position.x;
      st.tween(0.42, function (k) { keeper.position.x = kx0 + (dir * 2.9 - kx0) * k; keeper.rotation.z = -dir * 1.1 * k; keeper.position.y = Math.max(0, dive.y) * Math.sin(k * Math.PI * 0.8); var u = keeper.userData.kid; u.armL.rotation.z = -2.6 * k - 0.4; u.armR.rotation.z = 2.6 * k + 0.4; }, EASE.out);
      var stop = ok ? 1 : 0.86;
      st.tween(0.55 * stop, function (k) {
        var q = k * stop, a = 1 - q;
        ball.position.set(a * a * from.x + 2 * a * q * ctrl.x + q * q * to.x, a * a * from.y + 2 * a * q * ctrl.y + q * q * to.y, a * a * from.z + 2 * a * q * ctrl.z + q * q * to.z);
        ball.rotation.x -= 0.4; ball.rotation.y += 0.2;
      }, EASE.lin, function () {
        if (ok) {
          Sound.fx("boom"); ctx.flash(); ctx.shake(true); cheer = 2.5;
          st.burst(to, [0xffd23f, 0xffffff, 0xff5d8f, 0x3fc1ff], 60); shockwave(st, to, 0xffffff, 5);
          g.visible = false;
          var a = netBack.geometry.attributes.position.array;
          for (var i = 0; i < a.length; i += 3) { var dx = a[i] - to.x, dy = a[i + 1] - (to.y - GH / 2); a[i + 2] = netBase[i + 2] - Math.max(0, 1.2 - Math.sqrt(dx * dx + dy * dy) * 0.5); }
          st.tween(0.4, function (k) { ball.position.z = to.z - k * 1.3; ball.position.y = Math.max(0.32, to.y - k * k * 2); }, EASE.out);
          ctx.good(tries ? 5 : 10, true); ctx.pop(ctx.combo >= 3 ? "GOAL! ×" + ctx.combo : "GOAL!", "combo"); ctx.say(target.en); K.confetti(40);
          showWord(ctx, '<div class="gword">' + E(target.e, "mid") + '<b class="en">' + esc(target.en) + "</b>" + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + "</div>");
          setTimeout(function () { ctx.round++; round(); }, 1700);
        } else {
          Sound.fx("tap"); ctx.bad(); tries++; ctx.pop("SAVED!", "miss"); ctx.shake();
          var b0 = ball.position.clone();
          st.tween(0.6, function (k) { ball.position.set(b0.x * (1 - k), Math.max(0.32, b0.y + Math.sin(k * Math.PI) * 1 - k * b0.y), b0.z + k * 6); }, EASE.out, function () {
            ball.position.copy(B0); dive = null; busy = false;
            ctx.say(target.en, { slow: tries > 1 });
            if (tries >= 2) plates.forEach(function (q) { if (q.userData.it === target) { var s0 = 1; st.tween(1.2, function (k) { q.scale.setScalar(s0 + Math.sin(k * Math.PI * 4) * 0.12); }, EASE.lin); } });
          });
        }
      });
    };
    round();
  };

  /* =========================================================
   * 🍉 字母切切乐
   * ========================================================= */
  GAMES.slice = function (ctx) {
    ctx.rounds = 6;
    var words = ctx.items.filter(function (it) { return /^[a-z]{3,8}$/i.test(it.en); });
    if (words.length < 3) words = ctx.items.filter(function (it) { return /^[a-z]{2,10}$/i.test(it.en); });
    var st = ctx.stage = new Stage(ctx.host, { camZ: 15, width: 12.5, widthP: 8.2, fov: 40 });
    st.onPick = null;
    // 黄昏天空 + 大月亮 + 竹林 + 飘落的花瓣
    var moon = L.glowSprite("rgba(255,240,200,1)", 12, 0.45); moon.position.set(4.5, 4.5, -20); st.scene.add(moon);
    var moonB = new T3.Mesh(new T3.CircleGeometry(2.6, 48), new T3.MeshBasicMaterial({ color: C(0xfff3d6) })); moonB.position.set(4.5, 4.5, -19.9); st.scene.add(moonB);
    var bambooM = toon(0x4fae6a), nodeM = toon(0x3a8f55);
    [[-9.5, -6, 0.32], [-8.2, -9, 0.26], [8.8, -7, 0.3], [10, -10, 0.24], [-11, -12, 0.3], [12, -13, 0.28]].forEach(function (b, i) {
      var g = new T3.Group();
      var stalk = M(new T3.CylinderGeometry(b[2], b[2], 20, 14), bambooM, 0.06); g.add(stalk);
      for (var y = -9; y < 10; y += 2.3) { var n = new T3.Mesh(new T3.TorusGeometry(b[2] * 1.02, 0.05, 6, 18), nodeM); n.rotation.x = Math.PI / 2; n.position.y = y; g.add(n); }
      for (var l = 0; l < 3; l++) { var leaf = new T3.Mesh(new T3.ConeGeometry(0.18, 1.4, 4), toon(0x6cc97c)); leaf.scale.z = 0.25; leaf.position.set((i % 2 ? -1 : 1) * 0.7, 2 + l * 2.6, 0); leaf.rotation.z = (i % 2 ? 1 : -1) * 1.1; g.add(leaf); }
      g.position.set(b[0], 0, b[1]); g.userData.ph = i; st.scene.add(g);
    });
    var petals = [], petalG = new T3.CircleGeometry(0.12, 6), petalM = new T3.MeshBasicMaterial({ color: C(0xffb7d0), side: T3.DoubleSide, transparent: true, opacity: 0.9 });
    for (var p = 0; p < 36; p++) { var pt = new T3.Mesh(petalG, petalM); pt.scale.y = 0.6; pt.position.set((Math.random() - 0.5) * 24, Math.random() * 14 - 7, -2 - Math.random() * 8); pt.userData.s = 0.4 + Math.random() * 0.6; st.scene.add(pt); petals.push(pt); }
    st.updaters.push(function (dt, t) { petals.forEach(function (pt, i) { pt.position.y -= dt * pt.userData.s; pt.position.x += Math.sin(t + i) * dt * 0.4; pt.rotation.x += dt * 2; pt.rotation.y += dt; if (pt.position.y < -8) pt.position.y = 8; }); });
    // 刀光轨迹：叠加 2D 画布
    var trail = document.createElement("canvas"); trail.className = "gtrail"; ctx.host.appendChild(trail);
    var tx = trail.getContext("2d"), pts = [], down = false;
    function fitTrail() { var r = window.devicePixelRatio || 1; trail.width = ctx.host.clientWidth * r; trail.height = ctx.host.clientHeight * r; tx.setTransform(r, 0, 0, r, 0, 0); }
    fitTrail();
    st.updaters.push(function () {
      if (trail.width !== Math.round(ctx.host.clientWidth * (window.devicePixelRatio || 1))) fitTrail();
      tx.clearRect(0, 0, trail.width, trail.height);
      var now = performance.now(); pts = pts.filter(function (q) { return now - q.t < 220; });
      if (pts.length < 2) return;
      for (var pass = 0; pass < 2; pass++) {
        tx.beginPath(); tx.lineCap = tx.lineJoin = "round";
        pts.forEach(function (q, i) { if (i) tx.lineTo(q.x, q.y); else tx.moveTo(q.x, q.y); });
        tx.strokeStyle = pass ? "rgba(255,255,255,.95)" : "rgba(120,220,255,.55)"; tx.lineWidth = pass ? 4 : 14;
        tx.shadowColor = "rgba(90,200,255,.9)"; tx.shadowBlur = pass ? 0 : 18; tx.stroke();
      }
    });
    // 字母球
    var orbG = new T3.SphereGeometry(0.78, 32, 22), halfG = new T3.SphereGeometry(0.78, 24, 16, 0, Math.PI), orbs = [], word, target, pos = 0, tries = 0, busy = false, waveT = 0;
    ctx.peek = function () { return { ch: word && word[pos] }; };
    var FRUIT = [[0xff5d8f, "#9b1f4a"], [0xffb02e, "#9a5a00"], [0x7ed957, "#2f7a1f"], [0x3fc1ff, "#11608f"], [0xb07cff, "#4b2a8f"], [0xff7a45, "#99360f"]];
    function toss(ch) {
      var f = K.pick(FRUIT), g = new T3.Group();
      var ball = M(orbG, toon(f[0]), 0.05); g.add(ball);
      var shine = new T3.Mesh(new T3.SphereGeometry(0.16, 12, 10), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })); shine.scale.set(1, 0.6, 0.4); shine.position.set(-0.32, 0.36, 0.62); g.add(shine);
      var lt = new T3.Sprite(new T3.SpriteMaterial({ map: letterTex(ch, f[1]), depthTest: false })); lt.scale.set(1.15, 1.15, 1); lt.renderOrder = 4; lt.position.z = 0.8; g.add(lt);
      var W = st.portrait ? 3 : 5, x0 = (Math.random() * 2 - 1) * W, gy = 7.5, h = 7.5 + Math.random() * 2.5;
      g.userData = { pick: { g: null }, ch: ch, vx: (-x0 * 0.12) + (Math.random() - 0.5) * 0.8, vy: Math.sqrt(2 * gy * h), gy: gy, spin: (Math.random() - 0.5) * 3, color: f[0], ball: ball };
      g.userData.pick.g = g; g.position.set(x0, -8.5, 0);
      st.scene.add(g); st.pickables.push(g); orbs.push(g); Sound.fx("whoosh");
    }
    function wave() {
      if (busy || !ctx.alive) return;
      var need = word[pos], live = orbs.filter(function (o) { return !o.userData.cut && o.userData.ch === need; }).length;
      var n = ctx.round < 2 ? 2 : 3, letters = [];
      if (!live) letters.push(need);
      var pool = "abcdefghijklmnopqrstuvwxyz".split("").filter(function (c) { return c !== need; });
      while (letters.length < n) letters.push(Math.random() < 0.35 ? word[Math.min(word.length - 1, pos + 1 + Math.floor(Math.random() * 2))] : K.pick(pool));
      K.shuffle(letters).forEach(function (c, i) { setTimeout(function () { if (!busy && ctx.alive) toss(c); }, i * 260); });
    }
    st.updaters.push(function (dt, t) {
      for (var i = orbs.length - 1; i >= 0; i--) {
        var o = orbs[i], u = o.userData;
        if (u.cut) continue;
        u.vy -= u.gy * dt; o.position.x += u.vx * dt; o.position.y += u.vy * dt; u.ball.rotation.y += u.spin * dt; u.ball.rotation.x += u.spin * 0.5 * dt;
        if (u.hint || (tries >= 2 && u.ch === word[pos])) o.scale.setScalar(1 + Math.abs(Math.sin(t * 8)) * 0.15);
        if (o.position.y < -9.5 && u.vy < 0) { removeObj(st, o); orbs.splice(i, 1); }
      }
      if (!busy) { waveT -= dt; if (waveT <= 0 && orbs.filter(function (o) { return !o.userData.cut; }).length < 2) { waveT = 1.3; wave(); } }
    });
    function updateWord() { var b = ctx.prompt.querySelector(".spell"); if (b) b.innerHTML = word.split("").map(function (c, i) { return i < pos ? "<u>" + c + "</u>" : "_"; }).join(" "); }
    function cut(o) {
      var u = o.userData; if (u.cut || busy) return;
      if (u.ch === word[pos]) {
        u.cut = true; pos++; Sound.fx("slash"); updateWord();
        var wp = o.position.clone(); st.burst(wp, [u.color, 0xffffff, u.color], 30); shockwave(st, wp, 0xffffff, 2.5);
        // 一分为二
        [-1, 1].forEach(function (s) {
          var h = new T3.Mesh(halfG, toon(u.color)); outline(h, 0.04); h.position.copy(wp); h.rotation.set(0.3, s * Math.PI / 2, 0);
          var c = new T3.Mesh(new T3.CircleGeometry(0.76, 24), toon(0xfff4e0)); c.rotation.y = Math.PI; h.add(c); st.scene.add(h);
          st.tween(0.9, function (k) { h.position.set(wp.x + s * 2.8 * k, wp.y + 1.6 * k - 5 * k * k, wp.z); h.rotation.z = s * k * 2.5; h.scale.setScalar(1 - k * 0.35); }, EASE.lin, function () { removeObj(st, h); });
        });
        removeObj(st, o); orbs.splice(orbs.indexOf(o), 1);
        if (pos >= word.length) {
          busy = true;
          setTimeout(function () {
            ctx.flash(); ctx.speed(700); ctx.good(tries ? 6 : 10); ctx.say(target.en);
            orbs.forEach(function (q) { st.burst(q.position.clone(), [0xffffff, q.userData.color], 12); removeObj(st, q); }); orbs = [];
            setTimeout(function () { ctx.round++; round(); }, 1600);
          }, 250);
        } else ctx.pop(K.pick(["SLASH!", "NICE!", "YES!"]), "small");
      } else if (!u.bad) {
        u.bad = true; ctx.bad(); tries++; ctx.shake(); Sound.fx("tap");
        u.vx = -u.vx * 1.5 + (Math.random() - 0.5) * 3; u.vy = Math.max(u.vy, 2);
        var m = u.ball.material, c0 = m.color.clone(); m.color.set(0x9a9aaa); setTimeout(function () { m.color.copy(c0); }, 500);
        if (tries % 2 === 0) ctx.say(target.en, { slow: true });
      }
    }
    var cv = st.renderer.domElement, last = null;
    function hitLine(x0, y0, x1, y1) {
      var d = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(d / 18));
      for (var i = 0; i <= n; i++) { var h = st.pickAt(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n); if (h) cut(h.pick.g); }
    }
    function addPt(e) { var b = cv.getBoundingClientRect(); pts.push({ x: e.clientX - b.left, y: e.clientY - b.top, t: performance.now() }); }
    cv.addEventListener("pointerdown", function (e) { down = true; last = [e.clientX, e.clientY]; addPt(e); hitLine(e.clientX, e.clientY, e.clientX, e.clientY); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", function (e) { if (!down) return; addPt(e); hitLine(last[0], last[1], e.clientX, e.clientY); last = [e.clientX, e.clientY]; });
    cv.addEventListener("pointerup", function () { down = false; });
    cv.addEventListener("pointercancel", function () { down = false; });
    cv.style.touchAction = "none";
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      tries = 0; pos = 0; busy = false; waveT = 0.8;
      target = K.pick(words); word = target.en.toLowerCase();
      showWord(ctx, '<div class="gword">' + E(target.e, "big") + (K.zhOn() ? "<small>" + esc(target.zh) + "</small>" : "") + '<b class="en spell"></b></div>');
      updateWord();
      ctx.replay = function () { ctx.say(target.en, { slow: true }); };
      setTimeout(function () { ctx.say(target.en); }, 300);
      ctx.dots();
    }
    round();
  };

  /* =========================================================
   * 🚂 句子火车
   * ========================================================= */
  GAMES.train = function (ctx) {
    ctx.rounds = 5;
    var maxW = ctx.grade <= 2 ? 5 : ctx.grade <= 6 ? 7 : 8, seen = {};
    var sents = (ctx.sents || []).filter(function (s) {
      if (!s.en || /_{2,}|\/|…|\.\.\.|\(/.test(s.en) || seen[s.en]) return false; seen[s.en] = 1;
      var n = s.en.trim().split(/\s+/).length; return n >= 3 && n <= maxW;
    });
    if (sents.length < 2) { K.toast(Z("先多学几个单元的句子再来玩吧", "Learn more sentences first")); return setTimeout(function () { ctx.finish(); }, 50); }
    var st = ctx.stage = new Stage(ctx.host, { camZ: 13, camY: 6, lookY: 0.4, lookYP: 3, width: 14, widthP: 9.6, fov: 42 });
    st.ground(0, 0.2);
    var gnd = new T3.Mesh(new T3.PlaneGeometry(80, 40), new T3.MeshToonMaterial({ map: (function () { var t = L.grassTex().clone(); t.needsUpdate = true; t.repeat.set(10, 5); return t; })(), gradientMap: grad() }));
    gnd.rotation.x = -Math.PI / 2; gnd.receiveShadow = true; st.scene.add(gnd);
    L.backdrop(st, { y: -3, z: -16, treeY: 3.4 });
    [[-10, 7, -18], [8, 8.5, -20]].forEach(function (p) { var c = L.puffCloud(1.4); c.position.set(p[0], p[1], p[2]); st.scene.add(c); });
    // 铁轨
    var TZ = -1.2;
    [-0.55, 0.55].forEach(function (z) { var r = new T3.Mesh(new T3.BoxGeometry(80, 0.12, 0.12), toon(0x9aa3b8)); r.position.set(0, 0.2, TZ + z); r.castShadow = true; st.scene.add(r); });
    var sl = new T3.InstancedMesh(new T3.BoxGeometry(0.3, 0.1, 1.6), toon(0xa0683f), 80), dm = new T3.Object3D();
    for (var i = 0; i < 80; i++) { dm.position.set(-40 + i, 0.08, TZ); dm.updateMatrix(); sl.setMatrixAt(i, dm.matrix); } st.scene.add(sl);
    // 站台（单词块摆在这里）
    var platTex = L.canvasTex(512, 256, function (x, W, H) {  // 站台地砖
      x.fillStyle = "#e9c99c"; x.fillRect(0, 0, W, H); x.strokeStyle = "rgba(150,100,50,.35)"; x.lineWidth = 3;
      for (var i = 0; i <= W; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke(); }
      for (var j = 0; j <= H; j += 64) { x.beginPath(); x.moveTo(0, j); x.lineTo(W, j); x.stroke(); }
    }, [4, 2]);
    var plat = M(L.roundedBox(16, 0.5, 4.2, 0.15, 3), new T3.MeshToonMaterial({ map: platTex, color: C(0xd9d0c0), gradientMap: grad() }), 0.01); plat.position.set(0, 0.25, 3.4); plat.receiveShadow = true; st.scene.add(plat);
    var edge = new T3.Mesh(new T3.BoxGeometry(16, 0.06, 0.3), toon(0xffd23f)); edge.position.set(0, 0.52, 1.45); st.scene.add(edge);
    // 火车
    var train = new T3.Group(), wheels = [], wagons = [], chimney, words, blocks = [], pos = 0, tries = 0, busy = false, sent, scale = 1;
    function wheel(x, z, r) { var w = M(new T3.CylinderGeometry(r, r, 0.18, 20), toon(0x2a2a3a), 0.08); w.rotation.x = Math.PI / 2; w.position.set(x, r, z); var hub = new T3.Mesh(new T3.CylinderGeometry(r * 0.4, r * 0.4, 0.2, 12), toon(0xffd23f)); w.add(hub); wheels.push(w); return w; }
    function engine() {
      var g = new T3.Group();
      var base = M(L.roundedBox(3, 0.35, 1.5, 0.08, 2), toon(0x2a2a3a), 0.02); base.position.y = 0.65; g.add(base);
      var boiler = M(new T3.CylinderGeometry(0.62, 0.62, 1.8, 24), toon(0xff4f6d), 0.04); boiler.rotation.z = Math.PI / 2; boiler.position.set(0.5, 1.4, 0); g.add(boiler);
      var front = M(new T3.CylinderGeometry(0.64, 0.64, 0.12, 24), toon(0x3a3a4a), 0.04); front.rotation.z = Math.PI / 2; front.position.set(1.42, 1.4, 0); g.add(front);
      var lamp = new T3.Mesh(new T3.SphereGeometry(0.18, 16, 12), new T3.MeshBasicMaterial({ color: C(0xfff2a0) })); lamp.position.set(1.5, 1.75, 0); g.add(lamp);
      var lg = L.glowSprite("rgba(255,240,150,1)", 1.4, 0.5); lg.position.set(1.6, 1.75, 0); g.add(lg);
      var cab = M(L.roundedBox(1.2, 1.5, 1.4, 0.12, 3), toon(0x3fa9ff), 0.03); cab.position.set(-0.9, 1.6, 0); g.add(cab);
      var roof = M(L.roundedBox(1.5, 0.18, 1.6, 0.06, 2), toon(0xffd23f), 0.04); roof.position.set(-0.9, 2.42, 0); g.add(roof);
      var wnd = new T3.Mesh(new T3.PlaneGeometry(0.6, 0.5), new T3.MeshBasicMaterial({ color: C(0xd8f3ff) })); wnd.position.set(-0.9, 1.85, 0.71); g.add(wnd);
      chimney = M(new T3.CylinderGeometry(0.22, 0.16, 0.7, 16), toon(0x3a3a4a), 0.06); chimney.position.set(1, 2.2, 0); g.add(chimney);
      var dome = M(new T3.SphereGeometry(0.25, 16, 12), toon(0xffd23f), 0.06); dome.position.set(0.2, 2.0, 0); g.add(dome);
      var catcher = M(new T3.ConeGeometry(0.5, 0.5, 4), toon(0xffd23f), 0.05); catcher.rotation.z = -Math.PI / 2; catcher.rotation.x = Math.PI / 4; catcher.position.set(1.65, 0.55, 0); catcher.scale.set(1, 0.6, 1.5); g.add(catcher);
      [[-0.9, 0.42], [0.1, 0.36], [0.95, 0.36]].forEach(function (w) { g.add(wheel(w[0], 0.72, w[1])); g.add(wheel(w[0], -0.72, w[1])); });
      g.userData.len = 3.3; return g;
    }
    function wagon(w, col) {
      var g = new T3.Group();
      var bed = M(L.roundedBox(w, 0.5, 1.5, 0.1, 3), toon(col), 0.03); bed.position.y = 0.85; g.add(bed);
      var lip = new T3.Mesh(new T3.BoxGeometry(w - 0.2, 0.06, 1.3), toon(0xffffff)); lip.position.y = 1.12; g.add(lip);
      [-w / 2 + 0.4, w / 2 - 0.4].forEach(function (x) { g.add(wheel(x, 0.72, 0.3)); g.add(wheel(x, -0.72, 0.3)); });
      var link = new T3.Mesh(new T3.BoxGeometry(0.4, 0.1, 0.1), toon(0x3a3a4a)); link.position.set(-w / 2 - 0.15, 0.7, 0); g.add(link);
      g.userData.len = w; return g;
    }
    function blockW(t) { return Math.max(1.3, 0.55 + t.length * 0.3); }
    function makeBlock(t, col) {
      var w = blockW(t);
      var tex = L.textTex(t, { base: col, bg: ["#ffffff", "#f4f6ff"], color: "#2a1f3d", size: 150, r: 46, border: col, borderW: 18, w: Math.round(256 * w), h: 256 });
      var side = toon(new T3.Color(col).getHex());
      var b = new T3.Mesh(L.roundedBox(w, 0.9, 0.7, 0.12, 3), [side, side, side, side, new T3.MeshBasicMaterial({ map: tex }), side]); b.castShadow = true;
      outline(b, 0.03); return b;
    }
    var smoke = [];
    ctx.peek = function () { return { w: words && words[pos] }; };
    st.updaters.push(function (dt, t) {
      for (var i = smoke.length - 1; i >= 0; i--) { var s = smoke[i]; s.userData.t += dt; s.position.y += dt * 1.2; s.position.x += dt * (train.userData.v || 0) * 0.3 + dt * 0.3; s.scale.setScalar(0.4 + s.userData.t * 1.2); s.material.opacity = Math.max(0, 0.9 - s.userData.t * 0.6); if (s.userData.t > 1.5) { st.scene.remove(s); s.material.dispose(); smoke.splice(i, 1); } }
      var v = train.userData.v || 0;
      wheels.forEach(function (w) { w.rotation.y -= v * dt * 2.4; });
      if (v && chimney && Math.random() < dt * 9) puff();
      if (v === 0) blocks.forEach(function (b, i) { if (!b.userData.placed && !b.userData.moving) b.position.y = b.userData.y0 + (b.userData.hint ? Math.abs(Math.sin(t * 6)) * 0.35 : Math.sin(t * 2 + i) * 0.03); });
    });
    function puff() { var wp = new T3.Vector3(0, 0.45, 0); chimney.localToWorld(wp); var s = new T3.Mesh(new T3.SphereGeometry(0.3, 12, 10), new T3.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false })); s.position.copy(wp); s.userData.t = 0; st.scene.add(s); smoke.push(s); }
    function build() {
      st.scene.remove(train); train.traverse(function (c) { if (c.material) [].concat(c.material).forEach(function (m) { m.dispose(); }); });
      train = new T3.Group(); wheels = []; wagons = [];
      var eng = engine(), x = 0, cols = [0xffb02e, 0x7ed957, 0xb07cff, 0x2ed3b7, 0xff7a45, 0xff5d8f, 0x3fc1ff, 0xffd23f];
      // 火车头朝左开，车厢依次排在右边，单词从左往右读
      eng.rotation.y = Math.PI; train.add(eng); x = eng.userData.len / 2 + 0.35;
      words.forEach(function (w, i) { var bw = blockW(w) + 0.25, wg = wagon(bw, cols[i % cols.length]); wg.position.x = x + bw / 2; x += bw + 0.35; train.add(wg); wagons.push(wg); });
      var total = x + eng.userData.len / 2, avail = st.portrait ? 9.4 : 13.6;
      scale = Math.min(1, avail / total);
      train.scale.setScalar(scale); train.userData.off = -(total / 2 - eng.userData.len / 2) * scale;
      train.position.set(30, 0, TZ); train.userData.v = 0; st.scene.add(train);
    }
    function sentence() { return words.map(function (w, i) { return i < pos ? "<u>" + esc(w) + "</u>" : "<i>" + "_".repeat(Math.min(6, w.length)) + "</i>"; }).join(" "); }
    function round() {
      if (!ctx.alive) return;
      if (ctx.round >= ctx.rounds) return ctx.finish();
      blocks.forEach(function (b) { removeObj(st, b); }); blocks = [];
      tries = 0; pos = 0; busy = true;
      sent = K.pick(sents); sents = sents.filter(function (s) { return s !== sent; }).concat(sents.length > 3 ? [] : [sent]);
      words = sent.en.replace(/[“”"]/g, "").trim().split(/\s+/);
      build();
      var cx = train.userData.off;
      Sound.fx("toot");
      var x0 = train.position.x; train.userData.v = 6;
      st.tween(1.8, function (k) { train.position.x = x0 + (cx - x0) * k; train.userData.v = 6 * (1 - k) + 0.01; }, EASE.out, function () { train.userData.v = 0; busy = false; });
      // 站台上打乱的单词块
      var order = K.shuffle(words.map(function (w, i) { return i; })), rowsN = (st.portrait && words.length > 3) || words.length > 5 ? 2 : 1, per = Math.ceil(words.length / rowsN);
      var bcols = ["#ff5d8f", "#ffb02e", "#3fc1ff", "#7ed957", "#b07cff", "#ff7a45", "#2ed3b7", "#ffd23f"];
      order.forEach(function (wi, k) {
        var r = Math.floor(k / per), c = k - r * per, n = Math.min(per, words.length - r * per);
        var b = makeBlock(words[wi], bcols[k % bcols.length]), rowW = 0;
        for (var q = r * per; q < r * per + n; q++) rowW += blockW(words[order[q]]) + 0.3;
        var xx = -rowW / 2; for (var q2 = r * per; q2 < r * per + c; q2++) xx += blockW(words[order[q2]]) + 0.3;
        var s = Math.min(1, (st.portrait ? 9 : 14.5) / rowW);
        b.scale.setScalar(s); b.position.set((xx + blockW(words[wi]) / 2 + 0.15) * s, 0.95, 2.4 + r * (st.portrait ? 2.1 : 1.35));
        b.userData = { pick: { b: null }, w: words[wi], y0: 0.95, s: s }; b.userData.pick.b = b;
        st.scene.add(b); st.pickables.push(b); blocks.push(b);
        var y = b.position.y; b.position.y = 6; (function (bb, d) { setTimeout(function () { st.tween(0.5, function (kk) { bb.position.y = 6 + (bb.userData.y0 - 6) * kk; }, EASE.back); }, d); })(b, 300 + k * 90);
      });
      showWord(ctx, '<div class="gword tsent">' + (K.zhOn() ? "<small>" + esc(sent.zh) + "</small>" : "") + '<b class="en">' + sentence() + "</b></div>");
      ctx.replay = function () { ctx.say(sent.en, { slow: true }); };
      setTimeout(function () { ctx.say(sent.en); }, 700);
      ctx.dots();
    }
    function same(a, b) { return a.replace(/[^\w']/g, "").toLowerCase() === b.replace(/[^\w']/g, "").toLowerCase() && a.slice(-1).replace(/\w/, "") === b.slice(-1).replace(/\w/, ""); }
    st.onPick = function (p) {
      var b = p.b; if (busy || b.userData.placed || b.userData.moving) return;
      if (same(b.userData.w, words[pos])) {
        var wg = wagons[pos]; pos++; Sound.fx("tap");
        b.userData.placed = true; b.userData.moving = true; blocks.forEach(function (x) { x.userData.hint = false; });
        var to = new T3.Vector3(0, 1.62, 0); wg.localToWorld(to); var from = b.position.clone(), s0 = b.scale.x;
        st.tween(0.5, function (k) { b.position.lerpVectors(from, to, k); b.position.y += Math.sin(k * Math.PI) * 2; b.rotation.x = -k * Math.PI * 2; b.scale.setScalar(s0 + (scale - s0) * k); }, EASE.inOut, function () {
          b.rotation.x = 0; b.userData.moving = false; Sound.fx("pop"); wg.attach(b);
          var y0 = wg.position.y; st.tween(0.25, function (k) { wg.position.y = y0 - Math.sin(k * Math.PI) * 0.12; }, EASE.lin);
        });
        var el = ctx.prompt.querySelector(".tsent .en"); if (el) el.innerHTML = sentence();
        if (pos >= words.length) {
          busy = true;
          setTimeout(function () {
            ctx.good(tries ? 6 : 10); ctx.say(sent.en); Sound.fx("toot"); ctx.speed(1500);
            st.burst(new T3.Vector3(train.position.x, 3, TZ), [0xffd23f, 0xff5d8f, 0x7ed957, 0x3fc1ff], 50);
            var x0 = train.position.x;
            setTimeout(function () { st.tween(2.4, function (k) { train.position.x = x0 - k * k * 40; train.userData.v = 2 + k * 10; }, EASE.lin, function () { train.userData.v = 0; ctx.round++; round(); }); }, 900);
          }, 550);
        }
      } else {
        ctx.bad(); tries++; Sound.fx("tap");
        var x1 = b.position.x; st.tween(0.45, function (k) { b.position.x = x1 + Math.sin(k * Math.PI * 6) * 0.15 * (1 - k); }, EASE.lin);
        if (tries % 2 === 0) { blocks.forEach(function (x) { x.userData.hint = !x.userData.placed && same(x.userData.w, words[pos]); }); ctx.say(sent.en, { slow: true }); }
      }
    };
    round();
  };
})();
