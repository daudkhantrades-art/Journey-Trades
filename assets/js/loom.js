/* ═══ JOURNEY TRADES — loom.js v2 ═══ */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  document.documentElement.classList.add('loom-js');
  var fill = document.querySelector('.selvedge__fill'), shuttle = document.querySelector('.shuttle');
  function progress() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? clamp(scrollY / max, 0, 1) : 0;
    if (fill) fill.style.width = (p * 100) + '%';
    if (shuttle) shuttle.style.left = (p * 100) + '%';
  }
  addEventListener('scroll', progress, { passive: true });
  addEventListener('resize', progress); progress();
  var cv = document.getElementById('warps');
  if (cv && cv.getContext && !RM) {
    var ctx = cv.getContext('2d'), W, H, DPR = Math.min(devicePixelRatio || 1, 2);
    var threads = [], px = -9999, py = -9999, live = true;
    var COL = function (i) {
      if (i % 13 === 0) return 'rgba(185,138,47,.40)';
      if (i % 11 === 0) return 'rgba(179,54,43,.34)';
      if (i % 7 === 0)  return 'rgba(34,52,107,.38)';
      return 'rgba(25,21,18,.15)';
    };
    function build() {
      W = cv.offsetWidth; H = cv.offsetHeight;
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      threads = [];
      for (var x = 8, i = 0; x < W; x += 15, i++) threads.push({ x: x, ph: i * 0.7, c: COL(i) });
    }
    build(); addEventListener('resize', build);
    cv.parentNode.addEventListener('pointermove', function (e) {
      var r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
    });
    cv.parentNode.addEventListener('pointerleave', function () { px = py = -9999; });
    new IntersectionObserver(function (en) { live = en[0].isIntersecting; }, { threshold: 0 }).observe(cv);
    (function draw(t) {
      requestAnimationFrame(draw);
      if (!live || document.hidden) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < threads.length; i++) {
        var th = threads[i];
        ctx.beginPath(); ctx.strokeStyle = th.c; ctx.lineWidth = 1.1;
        for (var y = 0; y <= H; y += 22) {
          var sway = Math.sin(t * 0.0006 + th.ph + y * 0.012) * 2.2;
          var dx = px - th.x, dy = py - y, d = Math.sqrt(dx * dx + dy * dy);
          var push = d < 150 ? (1 - d / 150) * -dx * 0.32 : 0;
          ctx.lineTo(th.x + sway + push, y);
        }
        ctx.stroke();
      }
    })(0);
  }
  var rv = document.querySelectorAll('.rv, .rv-lines');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('is-in'); });
  var ticket = document.getElementById('ticket');
  if (ticket) {
    var cells = [].slice.call(ticket.querySelectorAll('td[data-type]'));
    cells.forEach(function (td) { td.dataset.type = td.textContent.trim(); });
    var stampIt = function () { ticket.classList.add('stamped'); };
    if (RM) { stampIt(); }
    else {
      var run = function () {
        cells.forEach(function (td) { td.textContent = ''; });
        ticket.classList.add('typing');
        var ci = 0;
        (function nextCell() {
          if (ci >= cells.length) { ticket.classList.remove('typing'); setTimeout(stampIt, 350); return; }
          var td = cells[ci++], full = td.dataset.type, k = 0;
          td.setAttribute('data-active', '');
          (function type() {
            td.textContent = full.slice(0, ++k);
            if (k < full.length) setTimeout(type, 22 + Math.random() * 30);
            else { td.removeAttribute('data-active'); setTimeout(nextCell, 140); }
          })();
        })();
      };
      new IntersectionObserver(function (en, ob) {
        if (en[0].isIntersecting) { run(); ob.disconnect(); }
      }, { threshold: 0.5 }).observe(ticket);
    }
  }
  var threadSec = document.querySelector('.thread'), railFill = document.querySelector('.rail-line i');
  if (threadSec && railFill && !RM) {
    var drawThread = function () {
      var r = threadSec.getBoundingClientRect();
      railFill.style.height = (clamp((innerHeight * 0.75 - r.top) / r.height, 0, 1) * 100) + '%';
    };
    addEventListener('scroll', drawThread, { passive: true }); drawThread();
  }
  var steps = document.querySelectorAll('.step');
  if (steps.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) e.target.classList.add('is-lit'); });
    }, { threshold: 0.55 });
    steps.forEach(function (s) { so.observe(s); });
  } else steps.forEach(function (s) { s.classList.add('is-lit'); });
  var nums = document.querySelectorAll('.count');
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var runCount = function (el) {
    var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || 0, 10);
    var pre = el.dataset.pre || '', suf = el.dataset.suf || '', t0 = performance.now(), dur = 1700;
    var node = el.firstChild;
    (function tick(n) {
      var p = clamp((n - t0) / dur, 0, 1);
      node.nodeValue = pre + (to * ease(p)).toFixed(dec);
      if (p < 1) requestAnimationFrame(tick);
    })(t0);
  };
  if (nums.length && 'IntersectionObserver' in window && !RM) {
    var co = new IntersectionObserver(function (en, ob) {
      en.forEach(function (e) { if (e.isIntersecting) { runCount(e.target); ob.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { co.observe(n); });
  }
})();

/* rolling fabric bands, and page links that also work when opened from a folder */
(function () {
  var bands = document.querySelectorAll('.weave');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) addEventListener('scroll', function () {
    bands.forEach(function (w, i) { w.style.backgroundPositionX = (i % 2 ? 1 : -1) * scrollY * 0.4 + 'px'; });
  }, { passive: true });
  if (location.protocol === 'file:') document.querySelectorAll('a[href^="/"]').forEach(function (a) {
    var m = a.getAttribute('href').match(/^\/([^?#]*)(.*)$/);
    a.setAttribute('href', (m[1] || 'index') + '.html' + m[2]);
  });
})();
