/* Round 1: pull the thread, weave the cloth, feel the weight */
(function () {
  var q = new URLSearchParams(location.search), msg = document.getElementById('message');
  if (msg && q.get('gsm')) msg.value = 'Product: ' + q.get('product') + '\nWeight: ' + q.get('gsm') + ' GSM\nQuantity: \nColour: ' + (q.get('colour') || '') + '\n';
  var S = document.getElementById('stage');
  if (!S) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s) { return S.querySelector(s); };
  var cv = $('canvas'), bead = $('.bead'), slider = $('input'), out = $('output'), send = $('.send');
  var words = S.querySelectorAll('h1 span'), tabs = S.querySelectorAll('[data-kind]');
  var KINDS = {
    towel: { min: 300, max: 700, v: 500, area: .98, name: 'Bath towel', size: '70 × 140 cm', words: ['Light and quick-drying', 'Everyday weight', 'Thick and plush'] },
    linen: { min: 100, max: 200, v: 130, area: 6.24, name: 'Flat sheet', size: '240 × 260 cm', words: ['Light and airy', 'Everyday weight', 'Dense and substantial'] }
  };
  var kind = 'towel', heavy = .5, p = 0, open = false, iter = 6, last = 0, acc = 0, avg = 16, frames = 0;
  var N = 40, M = 36, R = .13, pts = [], links = [], m = { x: 9, y: 9, dx: 0, dy: 0 };
  var ren, scene, cam, geo, mat, cloth, tex = {};

  function weave(type) {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d'); g.fillStyle = '#ececec'; g.fillRect(0, 0, 256, 256);
    if (type === 'towel') {
      g.lineWidth = 2.4;
      for (var i = 0; i < 2600; i++) {
        g.strokeStyle = i % 2 ? '#ffffff' : '#d2d2d2'; g.beginPath();
        g.arc(Math.random() * 256, Math.random() * 256, 3.5, 0, 4.7); g.stroke();
      }
    } else {
      for (var y = 0; y < 256; y += 4) for (var x = 0; x < 256; x += 4) {
        g.fillStyle = (x + y) / 4 % 2 ? '#ffffff' : '#bcbcbc'; g.fillRect(x, y, 3, 3);
      }
    }
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 5);
    return t;
  }

  try {
    ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
    ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(35, 1, .1, 50);
    scene.add(new THREE.HemisphereLight(0xbfcaff, 0x1a1420, .55));
    var sun = new THREE.DirectionalLight(0xfff0d8, .85); sun.position.set(-5, 2, 2.5); scene.add(sun);
    tex.towel = weave('towel'); tex.linen = weave('linen');
    geo = new THREE.PlaneGeometry(R * (N - 1), R * (M - 1), N - 1, M - 1);
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(N * M * 3), 3));
    mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .95, map: tex.towel, bumpMap: tex.towel });
    cloth = new THREE.Group(); cloth.add(new THREE.Mesh(geo, mat));
    var rail = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, R * N, 20), new THREE.MeshStandardMaterial({ color: 0x9a7448, roughness: .6 }));
    rail.rotation.z = Math.PI / 2; rail.position.y = R * (M - 1) / 2 + .03; cloth.add(rail);
    scene.add(cloth);
    for (var j = 0; j < M; j++) for (var i = 0; i < N; i++) {
      var x = (i - (N - 1) / 2) * R * .8, y = R * (M - 1) / 2 - j * R, z = Math.sin(i / (N - 1) * Math.PI * 8) * R * .9;
      pts.push({ x: x, y: y, z: z, px: x, py: y, pz: z, pin: !j && i % 3 === 0 });
      if (i) links.push([j * N + i - 1, j * N + i]);
      if (j) links.push([(j - 1) * N + i, j * N + i]);
    }
  } catch (e) { ren = null; cv.style.display = 'none'; }

  var DYES = [['Natural', '', [.95, .91, .83]], ['Indigo', '#22346B', [.17, .27, .55]], ['Madder', '#93302A', [.66, .2, .16]], ['Olive', '#4C5A32', [.38, .45, .23]], ['Charcoal', '#33363E', [.23, .24, .28]]];
  var dye = DYES[0], from = dye[2], level = 1;
  try { var saved = sessionStorage.getItem('jt-dye'); DYES.forEach(function (d) { if (d[1] === saved) dye = d; }); from = dye[2]; } catch (e) {}
  function colour() {
    if (!geo) return;
    var a = geo.attributes.color.array;
    for (var k = 0; k < N * M; k++) {
      var row = k / N | 0, i = k % N, band = kind === 'towel' && row > M - 8 && row < M - 4;
      var wet = 1 - row / (M - 1) + Math.sin(i * .9) * .05 + Math.sin(i * 2.3) * .03 < level * 1.2 - .1;
      var c = wet ? dye[2] : from;
      if (band) c = dye[1] ? c.map(function (v) { return v * .6 + .35; }) : [.72, .2, .15];
      a.set(c, k * 3);
    }
    geo.attributes.color.needsUpdate = true;
    mat.map = mat.bumpMap = tex[kind];
    mat.roughness = kind === 'towel' ? 1 : .65;
  }
  var wickId;
  function dip(n) {
    cancelAnimationFrame(wickId);
    from = dye[2]; dye = DYES[n]; level = 0; jtDye(dye[1]); spec();
    var t0 = performance.now();
    wickId = requestAnimationFrame(function wick(now) {
      level = Math.max(0, Math.min(1, (now - t0) / 1600)); colour();
      if (level < 1) wickId = requestAnimationFrame(wick);
    });
  }
  S.querySelectorAll('[data-dye]').forEach(function (b) { b.addEventListener('click', function () { dip(+b.dataset.dye); }); });

  function spec() {
    var k = KINDS[kind]; k.v = +slider.value; heavy = (k.v - k.min) / (k.max - k.min);
    out.innerHTML = '<b>' + k.v + ' GSM</b>' + k.words[Math.min(2, heavy * 3 | 0)] +
      '<small>One ' + k.size + ' ' + k.name.toLowerCase() + ' weighs about ' + Math.round(k.v * k.area) + ' g</small>';
    send.href = 'contact.html?product=' + encodeURIComponent(k.name) + '&gsm=' + k.v + '&colour=' + dye[0] + '#brief';
    window.jtSpec = { product: k.name, gsm: k.v, colour: dye[0] };
    document.dispatchEvent(new CustomEvent('jt:spec', { detail: window.jtSpec }));
    if (mat) mat.bumpScale = kind === 'towel' ? .008 + heavy * .022 : .004;
  }

  function step(t) {
    var towel = kind === 'towel', grav = .0006 + heavy * .001 + (towel ? .0004 : 0);
    var damp = .975 - heavy * .05, wind = still ? 0 : (towel ? .0008 : .0022) * (1.2 - heavy);
    pts.forEach(function (a) {
      if (a.pin) return;
      var vx = (a.x - a.px) * damp, vy = (a.y - a.py) * damp, vz = (a.z - a.pz) * damp;
      a.px = a.x; a.py = a.y; a.pz = a.z;
      a.x += vx; a.y += vy - grav; a.z += vz + Math.sin(t * .0016 + a.x * 1.7 + a.y) * wind;
      var d = Math.hypot(a.x - m.x, a.y - m.y);
      if (d < .6) { var f = 1 - d / .6; a.x += m.dx * f * .5; a.y += m.dy * f * .5; a.z += f * .025; }
    });
    m.dx *= .5; m.dy *= .5;
    for (var n = 0; n < iter; n++) links.forEach(function (l) {
      var a = pts[l[0]], b = pts[l[1]], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z;
      var d = Math.hypot(x, y, z) || 1, f = (d - R) / d * .5;
      if (!a.pin) { a.x += x * f; a.y += y * f; a.z += z * f; }
      if (!b.pin) { b.x -= x * f; b.y -= y * f; b.z -= z * f; }
    });
  }
  function upload() {
    var v = geo.attributes.position.array;
    pts.forEach(function (a, k) { v[k * 3] = a.x; v[k * 3 + 1] = a.y; v[k * 3 + 2] = a.z; });
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }

  var halfW = 1, halfH = 1, base = 9.6;
  function size() {
    if (!ren) return;
    var w = cv.clientWidth, h = cv.clientHeight, wide = innerWidth > 900;
    ren.setSize(w, h, false); cam.aspect = w / h;
    base = wide ? 9.6 : Math.max(9.4, 2.45 / (.315 * cam.aspect));
    cam.position.z = base;
    cam.updateProjectionMatrix();
    halfH = cam.position.z * .315; halfW = halfH * cam.aspect;
    cloth.position.x = wide ? halfW * .44 : 0;
  }

  /* weaving: words stretch out on the loom while rows of cloth appear */
  function show(v) {
    p = v;
    words.forEach(function (w, i) {
      var a = Math.min(1, Math.max(0, v * 1.7 - i * .09));
      w.style.opacity = a; w.style.fontStretch = 62 + a * 56 + '%';
    });
    if (geo) geo.setDrawRange(0, Math.floor(v * (M - 1)) * (N - 1) * 6);
  }
  function finish() {
    if (open) return;
    open = true; S.classList.add('open'); S.classList.remove('pulling');
    var from = p, t0 = performance.now(), dur = still ? 1 : 1400;
    requestAnimationFrame(function grow(now) {
      var k = Math.max(0, Math.min(1, (now - t0) / dur));
      show(from + (1 - from) * k);
      if (k < 1) requestAnimationFrame(grow);
    });
  }

  var y0 = null;
  bead.addEventListener('pointerdown', function (e) { y0 = e.clientY; bead.setPointerCapture(e.pointerId); S.classList.add('pulling'); });
  bead.addEventListener('pointermove', function (e) {
    if (y0 === null || open) return;
    var d = Math.max(0, Math.min(170, e.clientY - y0));
    S.style.setProperty('--pull', d + 'px'); show(d / 170 * .6);
    if (d === 170) finish();
  });
  bead.addEventListener('pointerup', finish);
  bead.addEventListener('click', finish);
  cv.addEventListener('pointermove', function (e) {
    var b = cv.getBoundingClientRect();
    var x = ((e.clientX - b.left) / b.width * 2 - 1) * halfW - (cloth ? cloth.position.x : 0);
    var y = (1 - (e.clientY - b.top) / b.height * 2) * halfH;
    if (m.x < 8) { m.dx = x - m.x; m.dy = y - m.y; }
    m.x = x; m.y = y;
  });
  cv.addEventListener('pointerleave', function () { m.x = m.y = 9; });
  slider.addEventListener('input', spec);
  tabs.forEach(function (b) {
    b.addEventListener('click', function () {
      kind = b.dataset.kind;
      var k = KINDS[kind];
      slider.min = k.min; slider.max = k.max; slider.value = k.v;
      tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      colour(); spec();
    });
  });

  S.classList.add('ready');
  colour(); spec(); size(); show(0);
  addEventListener('resize', size);
  var seen = true;
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(S);
  if (ren) requestAnimationFrame(function loop(t) {
    ride();
    var dt = Math.min(100, t - (last || t)); last = t;
    if (seen || riding) {
      acc += dt || 17;
      for (var n = 0; acc >= 16.6 && n < 3; n++) { step(t); acc -= 16.6; }
      if (n === 3) acc = 0;
      if (n) upload();
      ren.render(scene, cam);
      avg += (dt - avg) * .05;
      if (++frames > 90 && avg > 30 && iter === 6) { iter = 3; ren.setPixelRatio(1); size(); }
    }
    requestAnimationFrame(loop);
  });
  if (still) finish(); else setTimeout(finish, 9000);

  var R2 = document.getElementById('ride'), riding = false, cur = { z: 0, s: 1, r: 0 };
  var view = R2.querySelector('.ride__view'), chs = R2.querySelectorAll('.ch'), tag = R2.querySelector('.tag');
  function ride() {
    var box = R2.getBoundingClientRect(), on = box.top < innerHeight * .45 && box.bottom > 0;
    if (on !== riding) {
      riding = on; (on ? view : $('.view')).appendChild(cv);
      if (on) finish();
      size();
    }
    var c = Math.max(0, Math.min(3.999, (innerHeight * .5 - chs[0].getBoundingClientRect().top) / chs[0].offsetHeight));
    var i = on ? c | 0 : -1, f = c % 1, want = { z: i === 2 ? 1 : 0, s: i === 1 ? .55 : 1, r: i === 1 ? .55 : 0 };
    for (var key in want) cur[key] += (want[key] - cur[key]) * .08;
    cam.position.z = base + (2.8 - base) * cur.z;
    cam.position.x = cloth.position.x * cur.z;
    cloth.scale.setScalar(cur.s); cloth.rotation.y = cur.r;
    if (p >= 1) geo.setDrawRange(0, Math.floor((i === 0 ? Math.min(1, .12 + f * 1.4) : 1) * (M - 1)) * (N - 1) * 6);
    view.dataset.ch = i;
    tag.textContent = 'Sample: ' + KINDS[kind].name + ', ' + KINDS[kind].v + ' GSM, ' + dye[0];
  }
})();
