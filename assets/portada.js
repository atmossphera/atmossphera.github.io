/* Portada de Atmossphera Studio. Sin JavaScript la página se lee entera; esto añade movimiento, buscador y la casa en 3D. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var raiz = document.documentElement, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, movil = innerWidth <= 860;

  /* ---------- buscador de fechas ---------- */
  (function () {
    var ini = $('llegada'), fin = $('salida'), per = $('personas'), caja = $('results'), hoy = new Date();
    hoy = new Date(hoy.getTime() - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10); ini.min = fin.min = hoy;
    var BASE = 'https://www.avaibook.com/reservas/nueva_reserva.php?cod_alojamiento=';
    var CASAS = [{ n: 'Villa Dorotea, Casa Baja', slug: 'villa-dorotea-casa-baja', cap: 8, code: '402372' }, { n: 'Villa Dorotea, Casa Alta', slug: 'villa-dorotea-casa-alta', cap: 12, code: '402372' }, { n: 'Villa Dorotea, Casa completa', slug: 'villa-dorotea-casa-completa', cap: 20, code: '402371' }];
    var MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    var fmt = function (d) { var p = d.split('-'); return +p[2] + ' ' + MES[p[1] - 1] + ' ' + p[0]; };
    ini.addEventListener('change', function () { if (!ini.value) return; var d = new Date(ini.value + 'T12:00:00'); d.setDate(d.getDate() + 1); fin.min = d.toISOString().slice(0, 10); if (fin.value && fin.value <= ini.value) fin.value = ''; });
    var X = '<button type="button" class="res-x" aria-label="Cerrar resultados">✕</button>';
    function muestra(h) { caja.hidden = false; caja.firstElementChild.innerHTML = '<div class="res-box">' + h + '</div>'; caja.querySelector('.res-x').onclick = function () { caja.hidden = true; }; }
    caja.addEventListener('click', function (e) { var a = e.target.closest('a.res-row'); if (!a) return; (window.dataLayer = window.dataLayer || []).push({ event: 'reserva_avaibook', alojamiento: a.dataset.slug, personas: a.dataset.n, llegada: a.dataset.a, salida: a.dataset.b }); });
    $('searchForm').addEventListener('submit', function (e) {
      e.preventDefault(); var a = ini.value, b = fin.value, n = +per.value;
      if (!a || !b || b <= a) { muestra('<div class="res-top"><div class="res-t">Elige tus fechas</div>' + X + '</div><p class="res-msg">Indica una fecha de llegada y otra de salida posterior.</p>'); return; }
      var noches = Math.round((new Date(b) - new Date(a)) / 864e5);
      var filas = CASAS.filter(function (c) { return c.cap >= n; }).map(function (c) {
        var href = BASE + c.code + '&f_ini=' + a + '&f_fin=' + b + '&capacidad=' + n + '&utm_source=atmosspherastudio.com&utm_medium=referral&utm_campaign=buscador_web&utm_content=' + c.slug;
        return '<a class="res-row" href="' + href + '" data-slug="' + c.slug + '" data-n="' + n + '" data-a="' + a + '" data-b="' + b + '"><div><div class="n">' + c.n + '</div><div class="d">Hasta ' + c.cap + ' personas</div></div><span class="res-go">Ver y reservar <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg></span></a>';
      }).join('');
      muestra('<div class="res-top"><div><div class="res-t">' + n + (n === 1 ? ' persona, ' : ' personas, ') + noches + (noches === 1 ? ' noche' : ' noches') + '</div><div class="res-s">Del ' + fmt(a) + ' al ' + fmt(b) + '</div></div>' + X + '</div>' + filas + '<p class="res-foot">Verás el precio exacto en el motor de reservas.</p>');
    });
  })();

  /* ---------- mapa, contacto, instagram ---------- */
  $$('[data-z]').forEach(function (e) {
    var par = $$('[data-z="' + e.dataset.z + '"]'), marca = function (v) { return function () { par.forEach(function (q) { q.classList.toggle('on', v); }); }; };
    e.addEventListener('pointerenter', marca(true)); e.addEventListener('pointerleave', marca(false)); e.addEventListener('focus', marca(true)); e.addEventListener('blur', marca(false));
    if (e.classList.contains('pin')) e.addEventListener('click', function () { location.href = '/gestion-alquiler-vacacional-' + e.dataset.z + '.html'; });
  });
  $('wa').addEventListener('submit', function (e) {
    e.preventDefault(); var p = $('wa-p').value, t = 'Hola, escribo desde la web. Tengo: ' + $('wa-t').value + '. Está en ' + $('wa-m').value.trim() + (p ? ', para ' + p + (p === '1' ? ' persona' : ' personas') : '') + '. Me gustaría saber qué haríais.';
    window.open('https://wa.me/34674671643?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
  (function () {
    var g = $('igGrid'), esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };
    var io = new IntersectionObserver(function (v) { if (!v[v.length - 1].isIntersecting) return; io.disconnect();
      fetch('/assets/instagram/posts.json').then(function (r) { return r.json(); }).then(function (d) { g.innerHTML = (d.posts || []).slice(0, 6).map(function (p) { var c = esc((p.caption || 'Publicación en Instagram').slice(0, 80)); return '<a href="' + esc(p.permalink) + '" target="_blank" rel="noopener"><img loading="lazy" decoding="async" width="320" height="320" src="' + esc(p.image) + '" alt="' + c + '">' + (p.isVideo ? '<span class="play" aria-hidden="true">\u25B6</span>' : '') + '</a>'; }).join(''); }).catch(function () { $('novedades').hidden = true; });
    }, { rootMargin: '800px' }); io.observe(g);
  })();

  /* ---------- cabecera ---------- */
  var cab = $('topbar'), hero = $('hero'), oscuras = [hero, $('opiniones'), $('contacto')], noche = false, yAntes = 0, enCasa = document.querySelector('.dia-esc');
  function cabecera() {
    var osc = oscuras.some(function (e) { var r = e.getBoundingClientRect(); return r.top <= 38 && r.bottom >= 38; }), y = scrollY, enHero = hero.getBoundingClientRect().bottom > innerHeight * 0.85;
    var rc = enCasa.getBoundingClientRect(), sobre = raiz.classList.contains('lista') && rc.top <= 38 && rc.bottom >= 38;
    cab.classList.toggle('light', !(osc || (noche && sobre))); cab.classList.toggle('solid', !enHero && !sobre); cab.style.background = '';
    if (Math.abs(y - yAntes) > 6) { cab.classList.toggle('away', y > yAntes && y > 90); yAntes = y; }
  }
  addEventListener('scroll', cabecera, { passive: true }); cabecera();

  if (reduce || !window.gsap || !window.ScrollTrigger) { raiz.classList.add('rm'); return; }

  /* ---------- movimiento ---------- */
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  // un giro fuerte de rueda no se salta los bloques: cada zona tiene su velocidad máxima, bajando y subiendo
  var LENTAS = [['hero', 0.3], ['tu-alojamiento', 0.09], ['dia', 0.27]].map(function (z) { return [$(z[0]), z[1]]; });
  function frena(d) {
    var tope = 0.45, falta = lenis.targetScroll - lenis.animatedScroll;
    LENTAS.forEach(function (z) { var r = z[0].getBoundingClientRect(); if (r.top < innerHeight * 0.3 && r.bottom > innerHeight * 0.7) tope = z[1]; });
    tope = Math.max(80, tope * innerHeight); d.deltaY = d.deltaY > 0 ? Math.min(d.deltaY, Math.max(0, tope - falta)) : Math.max(d.deltaY, Math.min(0, -tope - falta));
  }
  var lenis = window.Lenis && !movil ? new Lenis({ lerp: 0.11, virtualScroll: frena }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
  $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var d = document.querySelector(a.getAttribute('href')); if (!d) return; e.preventDefault(); var arriba = a.hasAttribute('data-top'); if (lenis) lenis.scrollTo(arriba ? 0 : d, { duration: 1.3, onComplete: foco }); else { (arriba ? document.body : d).scrollIntoView({ behavior: 'smooth' }); foco(); } function foco() { if (!arriba) { d.tabIndex = -1; d.focus({ preventScroll: true }); } } }); });

  gsap.from('.s1 .line > span', { yPercent: 112, duration: 1.15, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.set('.s2', { autoAlpha: 0, y: 40 });
  // el valle sube desde abajo como niebla que se abre
  var tl = movil ? gsap.timeline({ delay: 3.2 }) : gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=1700', scrub: true, pin: true } });
  tl.to('.coast img', { scale: 1.22, ease: 'none', duration: 7 }, 0).to('.s1', { autoAlpha: 0, y: -46, duration: 1, ease: 'power2.in' }, movil ? 0 : 1.4)
    .fromTo('.valley', { '--v': -45 }, { '--v': 100, ease: 'power1.inOut', duration: movil ? 2.2 : 3.2 }, movil ? 0.3 : 1.8).fromTo('#l2 img', { scale: 1.22 }, { scale: 1.02, ease: 'none', duration: 5.2 }, movil ? 0.3 : 1.8)
    .to('.s2', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power2.out' }, movil ? 1.5 : 3.7);

  // el pueblo: las casas crecen al llegar y el bloque se para un momento, si cabe entero en la pantalla
  var pue = $('tu-alojamiento'), pw = pue.querySelector('.wrap'), ancho = innerWidth;
  function para() { pue.classList.remove('quieto'); pue.classList.toggle('quieto', pw.offsetHeight + 84 <= innerHeight); }
  para(); addEventListener('resize', function () { if (movil && innerWidth === ancho) return; ancho = innerWidth; para(); ScrollTrigger.refresh(); });
  // mientras está parado, cada tipo se resalta por turno
  var tipos = $$('.pueblo article');
  ScrollTrigger.create({ trigger: pue, start: 'top top', end: 'bottom bottom', onUpdate: function (t) { var k = pue.classList.contains('quieto') && t.progress > 0.06 && t.progress < 0.96 ? Math.min(4, Math.floor((t.progress - 0.06) / 0.18)) : -1; tipos.forEach(function (e, i) { e.classList.toggle('on', i === k); }); } });
  if (innerWidth > 760) gsap.timeline({ scrollTrigger: { trigger: pue, start: 'top 62%', end: 'top top', scrub: true } }).from('.monte', { scaleY: 0, transformOrigin: '50% 100%', duration: 1, ease: 'power2.out' }, 0).from('.pueblo article>svg', { scaleY: 0, duration: 0.7, ease: 'back.out(1.5)', stagger: 0.2 }, 0.1);

  var mp = $('mapPath'), L = mp.getTotalLength(); gsap.set(mp, { strokeDasharray: L, strokeDashoffset: L, fillOpacity: 0 }); gsap.set('.pin .pt,.pin .ha', { opacity: 0 });
  ScrollTrigger.create({ trigger: '.mapa', start: 'top 78%', once: true, onEnter: function () { gsap.to(mp, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }); gsap.to(mp, { fillOpacity: 1, duration: 0.8, delay: 1.2 }); gsap.to('.pin .pt', { opacity: 1, duration: 0.3, stagger: 0.08, delay: 1.3 }); gsap.to('.pin .ha', { opacity: 0.16, duration: 0.3, stagger: 0.08, delay: 1.3 }); } });

  /* ---------- la casa en 3D ---------- */
  var dia = document.querySelector('.dia-esc'), lienzo = $('casa3d');
  var puede = (function () { try { var c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch (e) { return false; } })();
  if (!dia || !puede || (navigator.connection && navigator.connection.saveData)) return;
  // ritmo: cada mensaje ocupa tanto recorrido como se tarda en leerlo
  var FIN = 7.8, RITMO = [[0, 0]], TOTAL = 0;
  (function () {
    var m = $$('.hilo [data-p]').map(function (e) { return [+e.dataset.p, e.textContent.trim().length]; }), de = 0, letras = 0;
    m.concat([[FIN, 0]]).forEach(function (x) { TOTAL += Math.max(x[0] - de, letras ? 0.2 + letras / 400 : 0); RITMO.push([x[0], TOTAL]); de = x[0]; letras = x[1]; });
  })();
  function pasa(v, a, b) { var i = 1; while (i < RITMO.length - 1 && v > RITMO[i][a]) i++; var x = RITMO[i - 1], z = RITMO[i]; return x[b] + (z[b] - x[b]) * Math.max(0, Math.min(1, (v - x[a]) / (z[a] - x[a]))); }
  raiz.style.setProperty('--n', TOTAL.toFixed(3)); raiz.classList.add('tresd'); ScrollTrigger.refresh();

  var FONDO = [[0, '#EAE0C6'], [1.92, '#EAE0C6'], [2.2, '#E9BE9A'], [2.85, '#DDA184'], [3.2, '#14211C'], [3.92, '#14211C'], [4.25, '#EFE3C8'], [5.1, '#EAE0C6'], [8, '#EAE0C6']].map(function (f) { return [f[0], gsap.utils.splitColor(f[1])]; });
  var PRECIOS = [[1, 'Martes de febrero', 74], [1.24, 'Viernes de Semana Santa', 145], [1.41, 'Sábado de agosto', 210], [1.56, 'Puente de octubre', 130], [1.72, 'Puente de octubre', 155]];
  // quién habla o trabaja en cada momento, señalado en la propia casa
  var QUIEN = [['Rubén', 2.7, 3.0, function () { return [1.35, 2.5, 5.75]; }], ['Huéspedes', 3.34, 3.95, function () { return [3.4, 5.6, 0]; }], ['Carmen', 4.46, 5.75, function () { var c = casa.carmen; return [c.x, c.y + 2.1, c.z]; }]];
  var casa = null, p = 0, meta = 0, visible = false, visto = { v: 74 }, tarifa = 0, y = null, nombre = '';
  var visor = document.querySelector('.visor'), etiqueta = document.querySelector('.precio'), quien = document.querySelector('.quien'), hilo = document.querySelector('.hilo'), cierre = document.querySelector('.cierre');
  var piezas = $$('.hilo [data-p]').map(function (e) { return { e: e, p: +e.dataset.p, ve: false }; }), nota = document.querySelector('.ej');
  var entre = function (a, b) { return p > a && p < b; }, pon = function (e, x, z) { e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(z) + 'px) translate(-50%,-100%)'; };
  function mide() { piezas.forEach(function (q) { q.fin = q.e.offsetTop + q.e.offsetHeight; }); }
  function progreso() { var r = dia.getBoundingClientRect(); meta = pasa(-r.top / (r.height - innerHeight) * TOTAL, 1, 0); return r; }
  function pinta(dt) {
    var r = progreso(); p += (meta - p) * Math.min(1, dt * 9); if (Math.abs(meta - p) < 0.0005) p = meta;
    var i = 0; while (i < FONDO.length - 2 && p > FONDO[i + 1][0]) i++; var a = FONDO[i], b = FONDO[i + 1], t = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0]))), c = a[1].map(function (v, k) { return Math.round(v + (b[1][k] - v) * t); });
    dia.style.background = 'rgb(' + c + ')'; dia.style.setProperty('--cielo', 'rgb(' + c + ')'); dia.classList.toggle('de-noche', c[0] < 120); var dentro = r.top <= 38 && r.bottom >= 38; var n = dentro && c[0] < 120; if (n !== noche) { noche = n; cabecera(); }
    casa.ver(p, dt);
    // la conversación sube sola para que el último mensaje quede siempre a la misma altura
    var ult = null; piezas.forEach(function (q) { var ve = p >= q.p; if (ve !== q.ve) { q.ve = ve; q.e.classList.toggle('ve', ve); if (nota && q.p === 6.5) nota.classList.toggle('ve', ve); } if (ve) ult = q; });
    var caja = hilo.parentNode.clientHeight, destino = (movil ? caja - 26 : caja * 0.72) - (ult ? ult.fin : 0) - (p >= 6.5 ? 30 : 0); y = y === null ? destino : y + (destino - y) * Math.min(1, dt * 7); hilo.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    var sale = Math.max(0, Math.min(1, (p - 6.84) / 0.14)); hilo.style.opacity = 1 - sale; hilo.style.visibility = sale === 1 ? 'hidden' : ''; cierre.classList.toggle('ve', p > 7.24); cierre.parentNode.classList.toggle('fin', p > 6.9);
    visor.style.opacity = entre(0.5, 0.95) ? 1 : 0; var f = Math.abs(p - 0.8); visor.style.setProperty('--flash', f < 0.03 ? 0.75 * (1 - f / 0.03) : 0);
    etiqueta.style.opacity = entre(1.06, 1.97) ? 1 : 0; if (entre(1, 2.1)) { var q = casa.proyectar(0, 8.6, 0); pon(etiqueta, q[0], Math.max(q[1] - 30, etiqueta.offsetHeight + (movil ? 20 : 88))); var k = 0; PRECIOS.forEach(function (z, j) { if (p >= z[0]) k = j; }); if (k !== tarifa) { tarifa = k; $('pr-d').textContent = PRECIOS[k][1]; gsap.to(visto, { v: PRECIOS[k][2], duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: function () { $('pr-n').textContent = Math.round(visto.v) + ' €'; } }); } }
    var qn = QUIEN.filter(function (z) { return entre(z[1], z[2]); })[0]; quien.style.opacity = qn ? 1 : 0; if (qn) { if (nombre !== qn[0]) quien.textContent = nombre = qn[0]; var w = casa.proyectar.apply(null, qn[3]()); pon(quien, w[0], w[1] - 14); }
  }
  // al llegar con el teclado a un enlace de la conversación, la casa va a ese momento
  hilo.addEventListener('focusin', function (e) { var m = e.target.closest('[data-p]'); if (!m || !e.target.matches(':focus-visible')) return; var r = dia.getBoundingClientRect(); scrollTo(0, r.top + scrollY + (r.height - innerHeight) * (pasa(+m.dataset.p, 0, 1) + 0.15) / TOTAL); });
  new IntersectionObserver(function (v) { visible = v[v.length - 1].isIntersecting; }, { rootMargin: '10%' }).observe(dia);
  var carga = new IntersectionObserver(function (v) {
    if (!v[v.length - 1].isIntersecting) return; carga.disconnect();
    import('/assets/casa/casa.js?v=2').then(function (m) {
      casa = m.montar(lienzo, { movil: movil }); return casa.lista(); }).then(function () { return document.fonts.ready; }).then(function () { mide(); progreso(); p = meta; pinta(0.016); raiz.classList.add('lista'); cabecera();
      var antes = 0; gsap.ticker.add(function (t) { var dt = Math.min(0.05, t - antes); antes = t; if (visible && !document.hidden) pinta(dt); });
      addEventListener('resize', function () { casa.medir(); mide(); });
    }).catch(function () { raiz.classList.remove('tresd'); ScrollTrigger.refresh(); });
  }, { rootMargin: '1400px' }); carga.observe(dia);
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
