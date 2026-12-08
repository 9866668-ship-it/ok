/* =========================================================
 * Momo 3D 吉祥物 —— 用 Three.js 基础几何体拼出的圆滚滚“星星兔”
 * API:
 *   Momo3D.mount(el)            把 3D 画布挂到某个容器
 *   Momo3D.play(name)           happy | sad | wave | talk | dance | jump
 *   Momo3D.setSkin(hex)         换身体颜色
 *   Momo3D.setAccessory(id)     none | crown | headphones | bow | glasses | gradcap | scarf
 *   Momo3D.onClick(fn)
 * 如果浏览器不支持 WebGL，会自动降级为 CSS 版 Momo。
 * ========================================================= */
(function () {
  var api = { ok: false, mount: fallbackMount, play: function () {}, setSkin: function () {}, setAccessory: function () {}, onClick: function (f) { clickCb = f; }, talk: function () {} };
  var clickCb = null;
  window.Momo3D = api;

  function fallbackMount(el) {
    if (!el) return;
    el.innerHTML = '<div class="momo-css" title="Momo"><i class="e l"></i><i class="e r"></i><i class="m"></i><b class="ear l"></b><b class="ear r"></b></div>';
    el.firstChild.onclick = function () { el.firstChild.classList.remove("hop"); void el.firstChild.offsetWidth; el.firstChild.classList.add("hop"); clickCb && clickCb(); };
  }

  if (!window.THREE) return;
  var T = window.THREE, renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return; }
  if (!renderer || !renderer.getContext()) return;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  var canvas = renderer.domElement;
  canvas.className = "momo-canvas";

  var scene = new T.Scene();
  var camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.55, 7.2);
  camera.lookAt(0, 0.25, 0);

  scene.add(new T.HemisphereLight(0xffffff, 0xb0c8f0, 0.8));
  var key = new T.DirectionalLight(0xffffff, 0.85); key.position.set(3, 5, 6); scene.add(key);
  var rim = new T.DirectionalLight(0xfff0c8, 0.55); rim.position.set(-4, 3, -4); scene.add(rim);

  function mat(c, o) { o = o || {}; return new T.MeshStandardMaterial({ color: c, roughness: o.r == null ? 0.55 : o.r, metalness: o.m || 0, emissive: o.e || 0x000000, emissiveIntensity: o.ei || 0 }); }
  function sph(r, m, ws, hs) { return new T.Mesh(new T.SphereGeometry(r, ws || 40, hs || 32), m); }

  var skinMat = mat(0x6fcfff), bellyMat = mat(0xffffff), innerMat = mat(0xffa8c8), darkMat = mat(0x1d2348, { r: 0.25 }), whiteMat = mat(0xffffff, { r: 0.2, e: 0xffffff, ei: 0.4 });
  var cheekMat = new T.MeshStandardMaterial({ color: 0xff7aa8, roughness: 0.8, transparent: true, opacity: 0.75 });
  var starMat = mat(0xffd23f, { r: 0.35, e: 0xffb300, ei: 0.45 });

  var root = new T.Group(); scene.add(root);
  var bodyG = new T.Group(); root.add(bodyG);

  var body = sph(1, skinMat, 56, 44); body.scale.set(1.05, 0.95, 0.98); bodyG.add(body);
  var belly = sph(0.56, bellyMat); belly.scale.set(1, 0.78, 0.5); belly.position.set(0, -0.5, 0.64); bodyG.add(belly);

  /* 眼睛 */
  var eyes = [];
  [-1, 1].forEach(function (s) {
    var g = new T.Group(); g.position.set(0.36 * s, 0.14, 0.86);
    var e = sph(0.2, darkMat); e.scale.set(0.9, 1.08, 0.55); g.add(e);
    var h1 = sph(0.07, whiteMat); h1.position.set(0.06, 0.08, 0.1); g.add(h1);
    var h2 = sph(0.035, whiteMat); h2.position.set(-0.06, -0.06, 0.1); g.add(h2);
    g.rotation.y = 0.32 * s;
    bodyG.add(g); eyes.push(g);
  });
  /* 腮红 */
  [-1, 1].forEach(function (s) { var c = sph(0.13, cheekMat); c.scale.set(1.2, 0.7, 0.4); c.position.set(0.6 * s, -0.1, 0.74); c.rotation.y = 0.6 * s; bodyG.add(c); });
  /* 嘴巴：微笑弧 + 张嘴 */
  var smile = new T.Mesh(new T.TorusGeometry(0.11, 0.028, 12, 28, Math.PI), darkMat); smile.rotation.z = Math.PI; smile.position.set(0, -0.04, 0.97); bodyG.add(smile);
  var mouth = sph(0.1, mat(0xd8325f, { r: 0.4 })); mouth.scale.set(1, 0.01, 0.4); mouth.position.set(0, -0.1, 0.95); bodyG.add(mouth);

  /* 耳朵 */
  var ears = [];
  [-1, 1].forEach(function (s) {
    var pivot = new T.Group(); pivot.position.set(0.42 * s, 0.78, 0);
    var geo = T.CapsuleGeometry ? new T.CapsuleGeometry(0.2, 0.62, 8, 20) : new T.CylinderGeometry(0.2, 0.2, 0.9, 20);
    var ear = new T.Mesh(geo, skinMat); ear.position.y = 0.48; pivot.add(ear);
    var inn = new T.Mesh(T.CapsuleGeometry ? new T.CapsuleGeometry(0.1, 0.44, 6, 16) : new T.CylinderGeometry(0.1, 0.1, 0.6, 16), innerMat); inn.position.set(0, 0.5, 0.12); inn.scale.z = 0.5; pivot.add(inn);
    pivot.rotation.z = -0.28 * s;
    bodyG.add(pivot); ears.push(pivot);
  });
  /* 天线星星 */
  var antenna = new T.Group(); antenna.position.set(0, 0.92, 0);
  var stick = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.42, 10), darkMat); stick.position.y = 0.2; antenna.add(stick);
  var star = new T.Mesh(starGeo(0.17, 0.08, 0.08), starMat); star.position.y = 0.48; antenna.add(star);
  bodyG.add(antenna);

  /* 手脚 */
  var arms = [];
  [-1, 1].forEach(function (s) {
    var p = new T.Group(); p.position.set(0.98 * s, -0.25, 0.1);
    var a = sph(0.22, skinMat); a.scale.set(0.8, 1.2, 0.8); a.position.y = -0.12; p.add(a);
    p.rotation.z = 0.35 * s; bodyG.add(p); arms.push(p);
  });
  [-1, 1].forEach(function (s) { var f = sph(0.26, skinMat); f.scale.set(1.15, 0.6, 1.3); f.position.set(0.42 * s, -0.92, 0.25); bodyG.add(f); });

  /* 地面阴影 */
  var sc = document.createElement("canvas"); sc.width = sc.height = 128;
  var sx = sc.getContext("2d"), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(20,30,80,.35)"); gr.addColorStop(1, "rgba(20,30,80,0)"); sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  var shadow = new T.Mesh(new T.PlaneGeometry(2.6, 2.6), new T.MeshBasicMaterial({ map: new T.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.13; root.add(shadow);

  /* 环绕的小星星 */
  var orbit = new T.Group(); root.add(orbit);
  for (var i = 0; i < 5; i++) {
    var st = new T.Mesh(starGeo(0.08, 0.035, 0.04), mat([0xffd23f, 0xff7eb6, 0x7ef0c8, 0xffffff, 0xb79bff][i], { e: 0xffffff, ei: 0.2 }));
    var ang = i / 5 * Math.PI * 2; st.userData = { a: ang, r: 1.55 + (i % 2) * 0.2, y: -0.2 + (i % 3) * 0.45 }; orbit.add(st);
  }

  /* 配饰 */
  var acc = {};
  acc.crown = (function () {
    var g = new T.Group(), gold = mat(0xffcc33, { r: 0.25, m: 0.5, e: 0xff9900, ei: 0.15 });
    var band = new T.Mesh(new T.CylinderGeometry(0.36, 0.4, 0.22, 24, 1, true), gold); band.material.side = T.DoubleSide; g.add(band);
    for (var k = 0; k < 5; k++) { var c = new T.Mesh(new T.ConeGeometry(0.08, 0.22, 10), gold); var a = k / 5 * Math.PI * 2; c.position.set(Math.sin(a) * 0.37, 0.2, Math.cos(a) * 0.37); g.add(c); var gem = sph(0.045, mat([0xff4d6d, 0x4dc3ff, 0x7bff8a, 0xff4d6d, 0xb06bff][k], { r: 0.1 })); gem.position.set(Math.sin(a) * 0.39, 0.0, Math.cos(a) * 0.39); g.add(gem); }
    g.position.set(0, 0.98, -0.02); g.rotation.z = 0.12; return g;
  })();
  acc.headphones = (function () {
    var g = new T.Group(), m = mat(0xff5a7a, { r: 0.35 });
    var arc = new T.Mesh(new T.TorusGeometry(1.0, 0.06, 12, 40, Math.PI), m); arc.position.y = 0.02; g.add(arc);
    [-1, 1].forEach(function (s) { var p = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.16, 28), m); p.rotation.z = Math.PI / 2; p.position.set(1.0 * s, 0, 0); g.add(p); var q = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.17, 28), mat(0xffffff)); q.rotation.z = Math.PI / 2; q.position.set(1.02 * s, 0, 0); g.add(q); });
    g.position.y = 0.1; return g;
  })();
  acc.bow = (function () {
    var g = new T.Group(), m = mat(0xff5fa2, { r: 0.4 });
    [-1, 1].forEach(function (s) { var c = new T.Mesh(new T.ConeGeometry(0.2, 0.36, 18), m); c.rotation.z = (Math.PI / 2) * s; c.position.x = 0.18 * s; g.add(c); });
    g.add(sph(0.09, m)); g.position.set(0.55, 0.78, 0.45); g.rotation.set(0.2, 0.4, 0.4); return g;
  })();
  acc.glasses = (function () {
    var g = new T.Group(), m = mat(0x222244, { r: 0.3 });
    [-1, 1].forEach(function (s) { var r = new T.Mesh(new T.TorusGeometry(0.22, 0.035, 10, 32), m); r.position.x = 0.36 * s; g.add(r); });
    var b = new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.3, 8), m); b.rotation.z = Math.PI / 2; g.add(b);
    g.position.set(0, 0.15, 1.0); return g;
  })();
  acc.gradcap = (function () {
    var g = new T.Group(), m = mat(0x26264a, { r: 0.5 });
    var top = new T.Mesh(new T.BoxGeometry(1.15, 0.06, 1.15), m); top.position.y = 0.2; top.rotation.y = Math.PI / 4; g.add(top);
    var base = new T.Mesh(new T.CylinderGeometry(0.42, 0.48, 0.26, 24), m); g.add(base);
    var tas = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.45, 6), starMat); tas.position.set(0.5, 0.0, 0.2); g.add(tas);
    var bt = sph(0.06, starMat); bt.position.set(0, 0.25, 0); g.add(bt);
    g.position.set(0, 0.98, 0); g.rotation.z = -0.1; return g;
  })();
  acc.scarf = (function () {
    var g = new T.Group(), m = mat(0xff6b4a, { r: 0.7 });
    var t = new T.Mesh(new T.TorusGeometry(0.78, 0.13, 14, 40), m); t.rotation.x = Math.PI / 2; g.add(t);
    var tail = new T.Mesh(new T.BoxGeometry(0.22, 0.5, 0.1), m); tail.position.set(0.35, -0.3, 0.72); tail.rotation.z = 0.2; g.add(tail);
    g.position.y = -0.5; return g;
  })();
  Object.keys(acc).forEach(function (k) { acc[k].visible = false; bodyG.add(acc[k]); });

  function starGeo(R, r, depth) {
    var s = new T.Shape();
    for (var i = 0; i < 10; i++) { var a = i / 10 * Math.PI * 2 + Math.PI / 2, rr = i % 2 ? r : R; var x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    s.closePath();
    var g = new T.ExtrudeGeometry(s, { depth: depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }); g.center(); return g;
  }

  /* -------- 动画状态 -------- */
  var state = { name: "idle", t0: 0, dur: 0 }, blinkAt = 1.5, blinkT = -1, talkUntil = 0;
  var pointer = { x: 0, y: 0 }, host = null, visible = true;
  window.addEventListener("pointermove", function (e) { pointer.x = e.clientX / window.innerWidth * 2 - 1; pointer.y = e.clientY / window.innerHeight * 2 - 1; }, { passive: true });

  var clock = new T.Clock();
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loop() {
    requestAnimationFrame(loop);
    if (!host || !visible || document.hidden) return;
    var t = clock.getElapsedTime(), k = t - state.t0, p = state.dur ? Math.min(1, k / state.dur) : 0;
    var amp = reduce ? 0.3 : 1;
    // idle
    var bob = Math.sin(t * 2.2) * 0.06 * amp, breathe = 1 + Math.sin(t * 2.2 + 1) * 0.015 * amp;
    root.position.y = bob; root.rotation.set(0, 0, 0);
    bodyG.scale.set(breathe, 2 - breathe, breathe);
    bodyG.rotation.y += ((pointer.x * 0.45) - bodyG.rotation.y) * 0.06;
    bodyG.rotation.x += ((pointer.y * 0.18) - bodyG.rotation.x) * 0.06;
    ears[0].rotation.z = 0.28 + Math.sin(t * 3) * 0.06 * amp; ears[1].rotation.z = -0.28 - Math.sin(t * 3 + 0.6) * 0.06 * amp;
    arms[0].rotation.z = -0.35 - Math.sin(t * 2.2) * 0.05; arms[1].rotation.z = 0.35 + Math.sin(t * 2.2) * 0.05;
    star.rotation.y = t * 1.6; antenna.rotation.z = Math.sin(t * 2.6) * 0.12;
    orbit.children.forEach(function (s, i) { var a = s.userData.a + t * 0.6; s.position.set(Math.cos(a) * s.userData.r, s.userData.y + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * s.userData.r * 0.6); s.rotation.y = t * 2; });
    // 眨眼
    if (t > blinkAt) { blinkT = t; blinkAt = t + 2 + Math.random() * 3; }
    var bs = 1; if (blinkT > 0 && t - blinkT < 0.16) bs = Math.max(0.08, Math.abs((t - blinkT) / 0.08 - 1));
    eyes.forEach(function (e) { e.scale.y = bs; });
    // 说话
    var talking = t < talkUntil;
    mouth.scale.y = talking ? 0.35 + Math.abs(Math.sin(t * 16)) * 0.65 : Math.max(0.01, mouth.scale.y * 0.8);
    smile.visible = mouth.scale.y < 0.2;

    switch (state.name) {
      case "happy": case "jump":
        root.position.y += Math.abs(Math.sin(p * Math.PI * 3)) * 0.55 * (1 - p * 0.3);
        root.rotation.y = state.name === "happy" ? p * Math.PI * 2 : 0;
        arms[0].rotation.z = -1.9 - Math.sin(k * 18) * 0.3; arms[1].rotation.z = 1.9 + Math.sin(k * 18) * 0.3;
        ears[0].rotation.z = 0.5; ears[1].rotation.z = -0.5;
        break;
      case "sad":
        root.rotation.z = Math.sin(k * 20) * 0.08 * (1 - p);
        ears[0].rotation.z = 1.1; ears[1].rotation.z = -1.1;
        bodyG.rotation.x = 0.25; root.position.y -= 0.08;
        break;
      case "wave":
        arms[1].rotation.z = 2.3 + Math.sin(k * 14) * 0.45;
        root.rotation.z = Math.sin(k * 7) * 0.05;
        break;
      case "dance":
        root.rotation.z = Math.sin(k * 8) * 0.22; root.position.x = Math.sin(k * 4) * 0.25;
        root.position.y += Math.abs(Math.sin(k * 8)) * 0.2;
        arms[0].rotation.z = -1.2 + Math.sin(k * 8) * 0.8; arms[1].rotation.z = 1.2 + Math.sin(k * 8) * 0.8;
        break;
    }
    if (state.name !== "dance") root.position.x = 0;
    if (state.name !== "idle" && p >= 1) state.name = "idle";
    shadow.scale.setScalar(1 - Math.max(0, root.position.y) * 0.5);
    shadow.position.y = -1.13 - root.position.y;
    renderer.render(scene, camera);
  }

  function resize() {
    if (!host) return;
    var w = host.clientWidth || 200, h = host.clientHeight || 200;
    renderer.setSize(w, h, false);
    canvas.style.width = w + "px"; canvas.style.height = h + "px";
    camera.aspect = w / h;
    camera.position.z = w / h < 0.9 ? 8.6 : 7.2;
    camera.updateProjectionMatrix();
  }
  var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
  var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { visible = en[0] ? en[0].isIntersecting : true; }) : null;

  canvas.addEventListener("click", function () { api.play("happy"); clickCb && clickCb(); });

  api.ok = true;
  api.mount = function (el) {
    if (!el) return;
    if (ro && host) ro.unobserve(host);
    if (io && host) io.unobserve(host);
    host = el; el.appendChild(canvas);
    if (ro) ro.observe(el); else resize();
    if (io) io.observe(el);
    resize();
  };
  api.play = function (name, dur) {
    var d = { happy: 1.3, jump: 0.9, sad: 1.2, wave: 1.6, dance: 2.6 }[name] || 1;
    if (name === "talk") { api.talk(dur || 1.6); return; }
    state = { name: name, t0: clock.getElapsedTime(), dur: dur || d };
  };
  api.talk = function (sec) { talkUntil = clock.getElapsedTime() + (sec || 1.5); };
  api.setSkin = function (hex) { skinMat.color.set(hex); };
  api.setAccessory = function (id) { Object.keys(acc).forEach(function (k) { acc[k].visible = k === id; }); };
  requestAnimationFrame(loop);
})();
