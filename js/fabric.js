window.jtDye = function (hex) {
  var r = document.documentElement, st = r.style;
  r.classList.toggle('dyed', !!hex);
  ['--dye', '--color-accent-green', '--color-accent-brass-ink', '--color-surface-mid'].forEach(function (v) {
    if (hex) st.setProperty(v, hex); else st.removeProperty(v);
  });
  if (hex) st.setProperty('--color-surface-dark', 'color-mix(in srgb, ' + hex + ' 60%, #000)');
  else st.removeProperty('--color-surface-dark');
  try { sessionStorage.setItem('jt-dye', hex || ''); } catch (e) {}
};
try { jtDye(sessionStorage.getItem('jt-dye')); } catch (e) {}
/* Fabric dividers and rolling scroll bar */
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var colours = ['natural', 'indigo', 'red'], n = 0;
  document.querySelectorAll('main > section:not(.legal-section)').forEach(function (el, i) {
    if (!i || !(i % 2 || el.matches('.cta-block, .hp-cta'))) return;
    var d = document.createElement('div');
    d.className = 'weave weave--' + colours[n++ % 3] + (el.matches('.hp-challenge') ? ' weave--big' : '');
    d.setAttribute('aria-hidden', 'true');
    el.before(d);
  });
  var bar = document.createElement('div');
  bar.className = 'weave-progress';
  document.body.append(bar);
  var weaves = document.querySelectorAll('.weave, .weave-progress'), waiting = false;
  function roll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
    if (!still) weaves.forEach(function (w, i) {
      w.style.backgroundPositionX = (i % 2 ? 1 : -1) * scrollY * 0.4 + 'px';
    });
    waiting = false;
  }
  addEventListener('scroll', function () {
    if (!waiting) { waiting = true; requestAnimationFrame(roll); }
  }, { passive: true });
  addEventListener('resize', roll);
  roll();
})();

/* Lets page links work when index.html is opened straight from a folder */
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href^="/"]').forEach(function (a) {
    var m = a.getAttribute('href').match(/^\/([^?#]*)(.*)$/);
    a.setAttribute('href', (m[1] || 'index') + '.html' + m[2]);
  });
}
