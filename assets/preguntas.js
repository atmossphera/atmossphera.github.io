/* Preguntas frecuentes: buscador y tema activo. Sin JavaScript la lista se lee entera. */
(function () {
  var $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); }, q = document.getElementById('pf-q'), n = document.getElementById('pf-n'), G = $$('.pf-g'), I = $$('.pf-i a');
  var llano = function (t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }, D = $$('.pf-g details').map(function (e) { return { e: e, t: llano(e.textContent) }; });
  q.addEventListener('input', function () {
    var p = llano(q.value).split(/\s+/).filter(Boolean), c = 0;
    D.forEach(function (d) { var v = p.every(function (w) { return d.t.indexOf(w) > -1; }); d.e.hidden = !v; if (v) c++; if (!p.length) d.e.open = false; });
    G.forEach(function (g, i) { var h = !g.querySelector('details:not([hidden])'); g.hidden = h; I[i].hidden = h; });
    n.textContent = !p.length ? '' : c ? c + (c === 1 ? ' pregunta' : ' preguntas') : 'No la tenemos. Escríbenos y te contestamos.';
  });
  var io = new IntersectionObserver(function (v) { v.forEach(function (x) { if (x.isIntersecting) I.forEach(function (a) { a.classList.toggle('on', a.hash === '#' + x.target.id); }); }); }, { rootMargin: '-20% 0px -70%' });
  G.forEach(function (g) { io.observe(g); });
})();
