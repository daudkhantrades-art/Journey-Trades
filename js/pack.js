/* The ending: the visitor's choices become a shipping label that sends the brief */
(function () {
  var box = document.querySelector('.box');
  if (!box) return;
  var f = box.querySelector('form'), btn = f.querySelector('button'), out = f.querySelector('[data-out]');
  var note = f.querySelector('[role=status]'), local = location.protocol === 'file:', busy = false;
  var spec = window.jtSpec || { product: 'Bath towel', gsm: 500, colour: 'Natural' };
  function paint() { out.textContent = spec.product + ' · ' + spec.gsm + ' GSM · ' + spec.colour; }
  function reset() { box.classList.remove('sealed'); btn.disabled = busy = false; }
  paint();
  document.addEventListener('jt:spec', function (e) { spec = e.detail; paint(); });
  if (!local) f.elements._next.value = location.origin + '/thank-you';
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    busy = btn.disabled = true;
    f.elements['Sourcing Brief'].value = 'Product: ' + spec.product + '\nWeight: ' + spec.gsm + ' GSM\nColour: ' + spec.colour;
    box.classList.add('sealed');
    setTimeout(function () {
      if (!local) return HTMLFormElement.prototype.submit.call(f);
      note.textContent = 'Sealed. Sending only works on the live website.';
      reset();
    }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 1900);
  });
  addEventListener('pageshow', reset);
})();
