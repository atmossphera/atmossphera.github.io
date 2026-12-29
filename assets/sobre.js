/* Sobre nosotros y preguntas: cabecera, paneles del territorio y entrada suave de las fotos. */
(function () {
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, cab = document.getElementById('topbar'), oscuras = $$('#taller, #contacto'), antes = 0;
  function cabecera() {
    var y = scrollY; cab.classList.toggle('light', !oscuras.some(function (e) { var r = e.getBoundingClientRect(); return r.top <= 38 && r.bottom >= 38; }));
    if (Math.abs(y - antes) > 6) { cab.classList.toggle('away', y > antes && y > 90); antes = y; }
  }
  addEventListener('scroll', cabecera, { passive: true }); cabecera();
  var P = $$('.panel');
  P.forEach(function (p) {
    p.addEventListener('click', function () { var era = p.classList.contains('on'); P.forEach(function (q) { q.classList.remove('on'); }); if (!era) p.classList.add('on'); });
    p.addEventListener('focus', function () { if (p.matches(':focus-visible')) P.forEach(function (q) { q.classList.toggle('on', q === p); }); });
  });
})();
