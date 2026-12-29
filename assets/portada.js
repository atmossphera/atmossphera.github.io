/* Portada de Atmossphera Studio. Sin JavaScript la página se lee entera; esto añade movimiento, buscador y la casa en 3D. */
(function () {
  var $ = function (id) { return document.getElementById(id); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  var raiz = document.documentElement, movil = innerWidth <= 860;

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

  /* ---------- instagram ---------- */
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

  /* ---------- flecha para seguir bajando ---------- */
  // en la portada y el pueblo sale cuando la persona se para; dentro de la casa está siempre, con su nombre; al pulsarla se pasa a lo siguiente
  var flecha = document.createElement('button'), avisa = 0, bloque = $('tu-alojamiento'), pasos = [], rumbo = null, hasta = 0;
  flecha.type = 'button'; flecha.className = 'baja'; flecha.tabIndex = -1; flecha.setAttribute('aria-hidden', 'true');
  flecha.innerHTML = '<span>Siguiente</span><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 2.5v13M3.5 10 9 15.5 14.5 10"/></svg>';
  document.body.appendChild(flecha);
  // dentro de la casa, en el lateral derecho, una bolita baja de parada en parada: se ve cuánto queda y se puede pulsar cualquier punto
  var via = document.createElement('div'); via.className = 'via'; via.setAttribute('aria-hidden', 'true'); document.body.appendChild(via);
  function marcas() { via.innerHTML = '<i></i>' + pasos.map(function (f, i) { return '<b style="top:' + (i + 1) / pasos.length * 100 + '%"></b>'; }).join('') + '<em></em>'; }
  function largo() { return enCasa.offsetHeight - innerHeight; }
  function avance() {
    var f = -enCasa.getBoundingClientRect().top / largo(), i = 0; while (i < pasos.length - 1 && f > pasos[i]) i++;
    var de = i ? pasos[i - 1] : 0, v = (i + Math.max(0, Math.min(1, (f - de) / (pasos[i] - de)))) / pasos.length;
    via.style.setProperty('--av', v.toFixed(4)); via.querySelectorAll('b').forEach(function (b, k) { b.className = (k + 1) / pasos.length <= v + 0.004 ? 'ya' : ''; });
  }
  function lleva(a, dura) {
    hasta = performance.now() + (lenis ? dura * 1000 : 700);
    if (lenis) lenis.scrollTo(a, { duration: dura, easing: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2; } }); else scrollTo({ top: a, behavior: 'smooth' });
  }
  function aParada(i) {
    var a = enCasa.getBoundingClientRect().top + scrollY + (i ? pasos[i - 1] : 0) * largo(), lejos = Math.abs(a - scrollY) / innerHeight;
    if (lejos > 2.4) { rumbo = null; salta(Math.round(a)); } else { rumbo = a; lleva(a, Math.max(0.9, Math.min(2, lejos * 0.95))); }
  }
  via.addEventListener('click', function (e) { var r = via.getBoundingClientRect(); aParada(Math.max(0, Math.min(pasos.length, Math.round((e.clientY - r.top) / r.height * pasos.length)))); });
  function donde() {
    var H = innerHeight, h = hero.getBoundingClientRect(), u = bloque.getBoundingClientRect(), d = enCasa.getBoundingClientRect();
    if (h.height <= H + 1 && h.bottom > H * 0.98) return 'hero';
    if (bloque.classList.contains('quieto') && u.top <= H * 0.12 && u.bottom >= H * 0.88) return bloque.querySelector('.ta-calc').getBoundingClientRect().bottom < H - 62 ? 'pueblo' : '';
    if (raiz.classList.contains('lista') && d.top <= 2 && d.bottom >= H * 1.4) return 'casa';
    return '';
  }
  function asoma() { var z = donde(); flecha.classList.toggle('clara', z === 'hero' || (z === 'casa' && noche)); flecha.classList.toggle('ve', !!z); flecha.classList.toggle('larga', z === 'casa'); via.classList.toggle('ve', z === 'casa'); via.classList.toggle('noche', z === 'casa' && noche); if (z === 'casa') avance(); }
  addEventListener('scroll', function () { clearTimeout(avisa); if (donde() === 'casa') asoma(); else { flecha.classList.remove('ve', 'larga'); via.classList.remove('ve'); avisa = setTimeout(asoma, 1100); } }, { passive: true });
  ['wheel', 'touchstart', 'keydown'].forEach(function (e) { addEventListener(e, function (v) { if (!flecha.contains(v.target) && !via.contains(v.target)) rumbo = null; }, { passive: true }); });
  avisa = setTimeout(asoma, 1900);
  flecha.addEventListener('click', function () {
    var z = donde(), y = scrollY, arriba = function (e) { return e.getBoundingClientRect().top + y; }, a, dura;
    if (z === 'hero') a = tl && tl.scrollTrigger && tl.scrollTrigger.progress < 0.5 ? y + (0.82 - tl.scrollTrigger.progress) * (tl.scrollTrigger.end - tl.scrollTrigger.start) : arriba(bloque);
    else if (z === 'pueblo') a = arriba(enCasa);
    else if (z === 'casa') a = pasos.map(function (f) { return arriba(enCasa) + f * (enCasa.offsetHeight - innerHeight); }).filter(function (v) { return v > Math.max(y, performance.now() < hasta && rumbo || 0) + 60; })[0];
    if (!a) return;
    // si se pulsa varias veces seguidas, cada una suma un paso
    rumbo = z === 'casa' ? a : null;
    dura = z === 'pueblo' ? 1.1 : z === 'casa' ? Math.max(0.9, Math.min(2, Math.abs(a - y) / innerHeight * 0.95)) : Math.max(1.3, Math.min(5, Math.abs(a - y) / innerHeight * 2));
    lleva(a, dura);
  });

  // decisión de Víctor (29 dic 2026): la portada se mueve y la casa va en 3D para todos, también con «reducir movimiento» o ahorro de datos
  raiz.classList.add('mov');
  if (!window.gsap || !window.ScrollTrigger) { raiz.classList.add('rm'); raiz.classList.remove('llega'); return; }

  /* ---------- movimiento ---------- */
  gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
  // un giro fuerte de rueda no se salta los bloques: cada zona tiene su velocidad máxima, bajando y subiendo
  var LENTAS = [['hero', 0.3], ['tu-alojamiento', 0.36], ['dia', 0.27]].map(function (z) { return [$(z[0]), z[1]]; });
  function frena(d) {
    var tope = 0.45, falta = lenis.targetScroll - lenis.animatedScroll;
    LENTAS.forEach(function (z) { var r = z[0].getBoundingClientRect(); if (r.top < innerHeight * 0.3 && r.bottom > innerHeight * 0.7) tope = z[1]; });
    // al subir por la casa ya se ha leído todo: se pasa mucho más deprisa, pero sin saltarse el pueblo que hay encima
    var c = $('dia').getBoundingClientRect();
    if (d.deltaY < 0 && raiz.classList.contains('tresd') && c.top < 0 && c.bottom > innerHeight * 0.7) { d.deltaY = Math.min(0, Math.max(d.deltaY * 2.6, -1.1 * innerHeight - falta, Math.min(-80, c.top + scrollY - lenis.targetScroll))); return; }
    // mientras las casas se levantan se baja con calma; en cuanto están en pie, la rueda rinde más
    var u = bloque.getBoundingClientRect(); if (d.deltaY > 0 && u.top <= innerHeight * 0.4 && u.bottom > innerHeight * 0.7 && crece && crece.isActive()) { d.deltaY = Math.min(d.deltaY, Math.max(0, (u.top > 2 ? innerHeight * 0.1 : 14) - falta)); return; } if (d.deltaY > 0 && u.top <= 2 && u.bottom > innerHeight * 0.3) d.deltaY *= 1.5;
    tope = Math.max(80, tope * innerHeight); d.deltaY = d.deltaY > 0 ? Math.min(d.deltaY, Math.max(0, tope - falta)) : Math.max(d.deltaY, Math.min(0, -tope - falta));
  }
  var lenis = window.Lenis && !movil ? new Lenis({ lerp: 0.11, virtualScroll: frena }) : null;
  if (lenis) { lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
  // ir a otro bloque: si está cerca se baja hasta él; si está lejos se tapa un momento la pantalla, para no ver pasar lo de en medio
  var velo = document.createElement('div'), asienta = null, saltando = false; velo.className = 'velo'; velo.setAttribute('aria-hidden', 'true'); document.body.appendChild(velo);
  function foco(d) { d.tabIndex = -1; d.focus({ preventScroll: true }); }
  function coloca(d) { var n = typeof d === 'number'; if (lenis) { lenis.resize(); lenis.scrollTo(d || 0, { immediate: true, force: true }); } else scrollTo({ top: n ? d : d ? d.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' }); ScrollTrigger.update(); cabecera(); cab.classList.remove('away'); }
  // la casa en 3D tiene que estar ya dibujada en su sitio antes de destapar
  function espera(d, hecho) {
    var t0 = performance.now(), casa3d = d && d.closest && d.closest('#dia') && raiz.classList.contains('tresd');
    (function mira() { if (casa3d && !raiz.classList.contains('lista') && performance.now() - t0 < 2500) return setTimeout(mira, 60); coloca(d); if (asienta) asienta(); setTimeout(hecho, 120); })();
  }
  function salta(d) {
    if (saltando) return; saltando = true; velo.classList.add('ve');
    setTimeout(function () { raiz.classList.add('salto'); coloca(d); espera(d, function () { raiz.classList.remove('salto'); velo.classList.remove('ve'); saltando = false; if (d && d.closest) foco(d); }); }, 230);
  }
  $$('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) {
    var arriba = a.hasAttribute('data-top'), d = arriba ? null : document.querySelector(a.getAttribute('href')); if (!d && !arriba) return; e.preventDefault();
    if (Math.abs(arriba ? scrollY : d.getBoundingClientRect().top) > innerHeight * 1.2) salta(d);
    else if (lenis) lenis.scrollTo(d || 0, { duration: 1.1, onComplete: function () { if (d) foco(d); } });
    else { (d || document.body).scrollIntoView({ behavior: 'smooth' }); if (d) foco(d); }
  }); });
  // al venir de otra página a un bloque, la portada se destapa ya colocada
  if (raiz.classList.contains('llega')) addEventListener('load', function () {
    var d = null, nav = (performance.getEntriesByType('navigation')[0] || {}).type; try { d = document.querySelector(location.hash); } catch (e) { }
    if (!d || nav !== 'navigate') { raiz.classList.remove('llega'); return; }
    raiz.classList.add('salto');
    setTimeout(function () { coloca(d); espera(d, function () { raiz.classList.remove('salto'); velo.classList.add('ya', 've'); raiz.classList.remove('llega'); setTimeout(function () { velo.classList.remove('ya', 've'); }, 40); }); }, 60);
  });

  gsap.from('.s1 .line > span', { yPercent: 112, duration: 1.15, ease: 'power4.out', stagger: 0.12, delay: 0.1 });
  gsap.set('.s2', { autoAlpha: 0, y: 40 });
  // el valle sube desde abajo como niebla que se abre
  var tl = movil ? gsap.timeline({ delay: 3.2 }) : gsap.timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=1700', scrub: true, pin: true } });
  tl.to('.coast img', { scale: 1.22, ease: 'none', duration: 7 }, 0).to('.s1', { autoAlpha: 0, y: -46, duration: 1, ease: 'power2.in' }, movil ? 0 : 1.4)
    .fromTo('.valley', { '--v': -45 }, { '--v': 100, ease: 'power1.inOut', duration: movil ? 2.2 : 3.2 }, movil ? 0.3 : 1.8).fromTo('#l2 img', { scale: 1.22 }, { scale: 1.02, ease: 'none', duration: 5.2 }, movil ? 0.3 : 1.8)
    .to('.s2', { autoAlpha: 1, y: 0, duration: 1.1, ease: 'power2.out' }, movil ? 1.5 : 3.7);

  // el pueblo: las casas crecen al llegar y el bloque se para un momento, si cabe entero en la pantalla
  var pue = $('tu-alojamiento'), pw = pue.querySelector('.wrap'), ancho = innerWidth;
  function para() { pue.classList.remove('quieto'); pue.classList.toggle('quieto', pw.offsetHeight + (innerWidth > 760 ? 120 : 84) <= innerHeight); }
  para(); addEventListener('resize', function () { if (movil && innerWidth === ancho) return; ancho = innerWidth; para(); ScrollTrigger.refresh(); });
  // mientras está parado, cada tipo se resalta por turno
  var tipos = $$('.pueblo article');
  ScrollTrigger.create({ trigger: pue, start: 'top 45%', end: 'bottom 55%', onUpdate: function (t) { var k = pue.classList.contains('quieto') && !(crece && crece.progress() < 0.9) && t.progress > 0.06 && t.progress < 0.96 ? Math.min(4, Math.floor((t.progress - 0.06) / 0.18)) : -1; tipos.forEach(function (e, i) { e.classList.toggle('on', i === k); }); } });
  // se levantan a su ritmo, no al de la rueda, para que dé tiempo a verlas; al volver hacia arriba se bajan
  var crece = null;
  if (innerWidth > 760) {
    crece = gsap.timeline({ paused: true }).from('.monte', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'power2.out' }, 0).from('.pueblo article>svg', { scaleY: 0, duration: 0.95, ease: 'back.out(1.5)', stagger: 0.22 }, 0.05);
    ScrollTrigger.create({ trigger: pue, start: 'top 40%', onEnter: function () { crece.timeScale(1).play(); } });
    ScrollTrigger.create({ trigger: pue, start: 'top 22%', onLeaveBack: function () { crece.timeScale(1.3).reverse(); }, onEnter: function () { crece.timeScale(1).play(); } });
  } else {
    // en el móvil van en lista: cada casa se levanta cuando su fila entra en pantalla, y se baja si se vuelve hacia arriba
    var filas = $$('.pueblo article'), dibujo = function (e) { return e.querySelector('svg'); };
    gsap.set(filas.map(dibujo), { scaleY: 0 });
    ScrollTrigger.batch(filas, { start: 'top 85%', interval: 0.08,
      onEnter: function (e) { gsap.to(e.map(dibujo), { scaleY: 1, duration: 1.2, ease: 'back.out(1.5)', stagger: 0.28, overwrite: true }); },
      onLeaveBack: function (e) { gsap.to(e.map(dibujo).reverse(), { scaleY: 0, duration: 0.55, ease: 'power2.in', stagger: 0.12, overwrite: true }); } });
  }

  // las reseñas entran una a una, como en una conversación
  gsap.set('#opiniones figure', { autoAlpha: 0, y: 26 });
  ScrollTrigger.batch('#opiniones figure', { start: 'top 88%', once: true, onEnter: function (e) { gsap.to(e, { autoAlpha: 1, y: 0, duration: 0.65, ease: 'power3.out', stagger: 0.14, overwrite: true }); } });

  /* ---------- la casa en 3D ---------- */
  var dia = document.querySelector('.dia-esc'), lienzo = $('casa3d');
  var puede = 'WebGL2RenderingContext' in window;
  if (!dia || !puede) return;
  // ritmo: cada mensaje ocupa tanto recorrido como se tarda en leerlo
  var FIN = 7.8, RITMO = [[0, 0]], TOTAL = 0;
  (function () {
    var m = $$('.hilo [data-p]').map(function (e) { return [+e.dataset.p, e.textContent.trim().length]; }), de = 0, letras = 0;
    m.concat([[FIN, 0]]).forEach(function (x) { TOTAL += Math.max(x[0] - de, letras ? 0.2 + letras / 400 : 0); RITMO.push([x[0], TOTAL]); de = x[0]; letras = x[1]; });
  })();
  function pasa(v, a, b) { var i = 1; while (i < RITMO.length - 1 && v > RITMO[i][a]) i++; var x = RITMO[i - 1], z = RITMO[i]; return x[b] + (z[b] - x[b]) * Math.max(0, Math.min(1, (v - x[a]) / (z[a] - x[a]))); }
  // paradas de la flecha: el final de cada momento, con todos sus mensajes a la vista
  pasos = $$('.hilo .mom-t').slice(1).map(function (e) { return (pasa(+e.dataset.p, 0, 1) - 0.06) / TOTAL; }).concat(1); marcas();
  raiz.style.setProperty('--n', TOTAL.toFixed(3)); raiz.classList.add('tresd'); ScrollTrigger.refresh();

  var FONDO = [[0, '#EAE0C6'], [1.92, '#EAE0C6'], [2.2, '#E9BE9A'], [2.85, '#DDA184'], [3.2, '#14211C'], [3.92, '#14211C'], [4.25, '#EFE3C8'], [5.1, '#EAE0C6'], [8, '#EAE0C6']].map(function (f) { return [f[0], gsap.utils.splitColor(f[1])]; });
  var PRECIOS = [[1, 'Martes de febrero', 74], [1.24, 'Viernes de Semana Santa', 145], [1.41, 'Sábado de agosto', 210], [1.56, 'Puente de octubre', 130], [1.72, 'Puente de octubre', 155]];
  // quién habla o trabaja en cada momento, señalado en la propia casa
  var QUIEN = [['Rubén', 2.7, 3.0, function () { return [1.35, 2.5, 5.75]; }], ['Huéspedes', 3.34, 3.95, function () { return [3.4, 5.6, 0]; }], ['Carmen', 4.46, 5.75, function () { var c = casa.carmen; return [c.x, c.y + 2.1, c.z]; }]];
  var casa = null, p = 0, meta = 0, visible = false, visto = { v: 74 }, tarifa = 0, y = null, nombre = '';
  var visor = document.querySelector('.visor'), etiqueta = document.querySelector('.precio'), quien = document.querySelector('.quien'), hilo = document.querySelector('.hilo'), cierre = document.querySelector('.cierre');
  var piezas = $$('.hilo [data-p]').map(function (e) { return { e: e, p: +e.dataset.p, ve: false }; }), nota = document.querySelector('.ej');
  var entre = function (a, b) { return p > a && p < b; }, pon = function (e, x, z) { e.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(z) + 'px) translate(-50%,-100%)'; };
  var altoCaja = 0, altoPrecio = 0, cieloAntes = '', bruma = document.createElement('i'); bruma.className = 'bruma'; bruma.setAttribute('aria-hidden', 'true'); cierre.parentNode.prepend(bruma);
  function mide() { piezas.forEach(function (q) { q.fin = q.e.offsetTop + q.e.offsetHeight; }); altoCaja = hilo.parentNode.clientHeight; altoPrecio = etiqueta.offsetHeight; }
  function progreso() { var r = dia.getBoundingClientRect(); meta = pasa(-r.top / (r.height - innerHeight) * TOTAL, 1, 0); return r; }
  function pinta(dt) {
    var r = progreso(); p += (meta - p) * Math.min(1, dt * 9); if (Math.abs(meta - p) < 0.0005) p = meta;
    var i = 0; while (i < FONDO.length - 2 && p > FONDO[i + 1][0]) i++; var a = FONDO[i], b = FONDO[i + 1], t = Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0]))), c = a[1].map(function (v, k) { return Math.round(v + (b[1][k] - v) * t); });
    if (c.join() !== cieloAntes) { cieloAntes = c.join(); dia.style.backgroundColor = 'rgb(' + c + ')'; bruma.style.setProperty('--cielo', 'rgb(' + c + ')'); } dia.classList.toggle('de-noche', c[0] < 120); var dentro = r.top <= 38 && r.bottom >= 38; var n = dentro && c[0] < 120; if (n !== noche) { noche = n; cabecera(); if (donde() === 'casa') asoma(); }
    casa.ver(p, dt);
    // la conversación sube sola para que el último mensaje quede siempre a la misma altura
    var ult = null; piezas.forEach(function (q) { var ve = p >= q.p; if (ve !== q.ve) { q.ve = ve; q.e.classList.toggle('ve', ve); if (nota && q.p === 6.5) nota.classList.toggle('ve', ve); } if (ve) ult = q; });
    var caja = altoCaja, destino = (movil ? caja - 68 : caja * 0.72) - (ult ? ult.fin : 0) - (p >= 6.5 ? 30 : 0); y = y === null ? destino : y + (destino - y) * Math.min(1, dt * 7); hilo.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
    var sale = Math.max(0, Math.min(1, (p - 6.84) / 0.14)); hilo.style.opacity = 1 - sale; hilo.style.visibility = sale === 1 ? 'hidden' : ''; cierre.classList.toggle('ve', p > 7.24); cierre.parentNode.classList.toggle('fin', p > 6.9);
    visor.style.opacity = entre(0.5, 0.95) ? 1 : 0; var f = Math.abs(p - 0.8); visor.style.setProperty('--flash', f < 0.03 ? 0.75 * (1 - f / 0.03) : 0);
    etiqueta.style.opacity = entre(1.06, 1.97) ? 1 : 0; if (entre(1, 2.1)) { var q = casa.proyectar(0, 8.6, 0); pon(etiqueta, q[0], Math.max(q[1] - 30, altoPrecio + (movil ? 20 : 88))); var k = 0; PRECIOS.forEach(function (z, j) { if (p >= z[0]) k = j; }); if (k !== tarifa) { tarifa = k; $('pr-d').textContent = PRECIOS[k][1]; gsap.to(visto, { v: PRECIOS[k][2], duration: 0.5, ease: 'power2.out', overwrite: true, onUpdate: function () { $('pr-n').textContent = Math.round(visto.v) + ' €'; } }); } }
    var qn = QUIEN.filter(function (z) { return entre(z[1], z[2]); })[0]; quien.style.opacity = qn ? 1 : 0; if (qn) { if (nombre !== qn[0]) quien.textContent = nombre = qn[0]; var w = casa.proyectar.apply(null, qn[3]()); pon(quien, w[0], w[1] - 14); }
  }
  // al llegar con el teclado a un enlace de la conversación, la casa va a ese momento
  hilo.addEventListener('focusin', function (e) { var m = e.target.closest('[data-p]'); if (!m || !e.target.matches(':focus-visible')) return; var r = dia.getBoundingClientRect(); scrollTo(0, r.top + scrollY + (r.height - innerHeight) * (pasa(+m.dataset.p, 0, 1) + 0.15) / TOTAL); });
  new IntersectionObserver(function (v) { visible = v[v.length - 1].isIntersecting; }, { rootMargin: '10%' }).observe(dia);
  var pedida = false;
  function carga() {
    if (pedida) return; pedida = true; removeEventListener('scroll', carga);
    import('/assets/casa/casa.js?v=5').then(function (m) { return m.montar(lienzo, { movil: movil }); }).then(function (c) { casa = c; return casa.lista(); }).then(function () { return document.fonts.ready; }).then(function () { mide(); progreso(); p = meta; pinta(0.016); raiz.classList.add('lista'); cabecera(); asoma();
      asienta = function () { progreso(); p = meta; y = null; pinta(0.016); };
      var antes = 0; gsap.ticker.add(function (t) { var dt = Math.min(0.05, t - antes); antes = t; if (visible && !document.hidden) pinta(dt); });
      addEventListener('resize', function () { casa.medir(); mide(); });
    }).catch(function () { raiz.classList.remove('tresd'); ScrollTrigger.refresh(); });
  }
  // en ordenador, en cuanto la página está lista; en móvil, al primer movimiento, para no gastar datos si no se baja
  addEventListener('scroll', carga, { passive: true });
  if (!movil) { var luego = function () { setTimeout(carga, 900); }; if (document.readyState === 'complete') luego(); else addEventListener('load', luego); }
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
