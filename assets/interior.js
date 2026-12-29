// cabecera de las páginas con foto: transparente sobre la imagen y con fondo al pasarla
(function () {
  var h = document.querySelector('header.sobre'), f = document.querySelector('.hero.foto'); if (!h || !f || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (e) { h.classList.toggle('fijo', !e[0].isIntersecting); }, { rootMargin: '-90px 0px 0px' }).observe(f);
})();
