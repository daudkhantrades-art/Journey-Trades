/* Touchable cloth, stitching thread, thread-counter loupe */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cv = document.getElementById('cloth');
  if (cv) {
    var g = cv.getContext('2d'), C = 34, R = 30, P, L, W, H, r, t = 0, seen = true;
    var m = { x: -999, y: -999, dx: 0, dy: 0, down: false };
    var build = function () {
      W = cv.clientWidth; H = cv.clientHeight;
      var d = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      r = Math.min(W * .94 / ((C - 1) * .9), (H - 70) / (R + 1));
      P = []; L = [];
      for (var j = 0; j < R; j++) for (var i = 0; i < C; i++) {
        var x = (W - r * (C - 1) * .9) / 2 + i * r * .9, y = 24 + j * r, z = Math.sin(i / (C - 1) * Math.PI * 9) * r * .7;
        P.push({ x: x, y: y, z: z, px: x, py: y, pz: z, pin: !j && i % 3 === 0 });
        if (i) L.push([j * C + i - 1, j * C + i]);
        if (j) L.push([(j - 1) * C + i, j * C + i]);
      }
    };
    var step = function () {
      t += .016;
      P.forEach(function (p) {
        if (p.pin) return;
        var vx = (p.x - p.px) * .97, vy = (p.y - p.py) * .97, vz = (p.z - p.pz) * .97;
        p.px = p.x; p.py = p.y; p.pz = p.z;
        p.x += vx; p.y += vy + .15; p.z += vz + (still ? 0 : Math.sin(t * 1.4 + p.x * .02 + p.y * .01) * .025);
        var rad = m.down ? 60 : 45, q = Math.hypot(p.x - m.x, p.y - m.y);
        if (q < rad) {
          var f = (1 - q / rad) * (m.down ? 1 : .35);
          p.x += m.dx * f; p.y += m.dy * f; p.z += f * 2;
        }
      });
      m.dx *= .6; m.dy *= .6;
      for (var n = 0; n < 6; n++) L.forEach(function (l) {
        var a = P[l[0]], b = P[l[1]], x = b.x - a.x, y = b.y - a.y, z = b.z - a.z;
        var d = Math.hypot(x, y, z) || 1, f = (d - r) / d * .5;
        if (!a.pin) { a.x += x * f; a.y += y * f; a.z += z * f; }
        if (!b.pin) { b.x -= x * f; b.y -= y * f; b.z -= z * f; }
      });
    };
    var draw = function () {
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#14181F'; g.fillRect(W * .01, 17, W * .98, 7);
      for (var j = 0; j < R - 1; j++) for (var i = 0; i < C - 1; i++) {
        var k = j * C + i, a = P[k], b = P[k + 1], c = P[k + C + 1], d = P[k + C];
        var light = 1 + Math.max(-1, Math.min(1, (b.z - a.z) / r)) * .55;
        var col = i === 2 ? [179, 54, 43] : (i + j) % 4 ? [38, 56, 118] : [150, 166, 208];
        g.fillStyle = 'rgb(' + col.map(function (v) { return Math.min(255, v * light) | 0; }) + ')';
        g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + .7, b.y); g.lineTo(c.x + .7, c.y + .7); g.lineTo(d.x, d.y + .7); g.fill();
      }
      g.strokeStyle = '#8C97B8'; g.lineWidth = 1;
      g.beginPath();
      P.slice((R - 1) * C).forEach(function (p, i) { g.moveTo(p.x, p.y); g.lineTo(p.x + Math.sin(i * 7) * 2, p.y + 12); });
      g.stroke();
    };
    var at = function (e) {
      var box = cv.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      if (m.x > -999) { m.dx = x - m.x; m.dy = y - m.y; }
      m.x = x; m.y = y;
    };
    var away = function () { m.x = m.y = -999; m.down = false; };
    cv.addEventListener('pointermove', at);
    cv.addEventListener('pointerdown', function (e) { at(e); m.down = true; });
    cv.addEventListener('pointerup', function () { m.down = false; });
    cv.addEventListener('pointerleave', away);
    cv.addEventListener('pointercancel', away);
    build();
    for (var s = 0; s < 90; s++) step();
    draw();
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; }).observe(cv);
    if (!still) (function loop() { if (seen) { step(); draw(); } requestAnimationFrame(loop); })();
    var width = innerWidth;
    addEventListener('resize', function () { if (innerWidth !== width) { width = innerWidth; build(); draw(); } });
  }

  /* one red thread sews down the page as you scroll */
  var th = document.createElement('div');
  th.className = 'thread'; th.setAttribute('aria-hidden', 'true');
  document.body.append(th);
  var X = function (y) { return 14 + 7 * Math.sin(y / 130); }, full = 0;
  var sew = function () {
    var h = document.body.offsetHeight;
    if (h !== full) {
      full = h;
      var d = 'M' + X(0) + ' 0';
      for (var y = 20; y <= h; y += 20) d += 'L' + X(y).toFixed(1) + ' ' + y;
      th.innerHTML = '<svg width="30" height="' + h + '"><path d="' + d + '"/></svg><i></i>';
    }
    var len = Math.min(h, scrollY + innerHeight * .7);
    th.style.height = len + 'px';
    th.lastChild.style.left = X(len) + 'px';
  };
  addEventListener('scroll', sew, { passive: true });
  addEventListener('resize', sew);
  addEventListener('load', sew);
  sew();

  /* thread-counter glass over the fabric bands */
  var glass = document.createElement('div');
  glass.className = 'loupe'; glass.setAttribute('aria-hidden', 'true');
  document.body.append(glass);
  document.querySelectorAll('.weave').forEach(function (w) {
    w.addEventListener('pointermove', function (e) {
      var box = w.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      glass.style.display = 'block';
      glass.style.left = e.pageX - 85 + 'px';
      glass.style.top = e.pageY - 85 + 'px';
      glass.style.backgroundImage = getComputedStyle(w).backgroundImage;
      glass.style.backgroundPosition = (85 - x * 3) + 'px ' + (85 - y * 3) + 'px';
    });
    w.addEventListener('pointerleave', function () { glass.style.display = 'none'; });
  });
})();
