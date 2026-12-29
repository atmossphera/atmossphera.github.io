/* Contacto: monta el mensaje y abre WhatsApp. Nada se guarda ni se envía desde la web. */
(function () {
  var $ = function (i) { return document.getElementById(i); };
  $('wa').addEventListener('submit', function (e) {
    e.preventDefault(); var p = $('wa-p').value, t = 'Hola, escribo desde la web. Tengo: ' + $('wa-t').value + '. Está en ' + $('wa-m').value.trim() + (p ? ', para ' + p + (p === '1' ? ' persona' : ' personas') : '') + '. Me gustaría saber qué haríais.';
    window.open('https://wa.me/34674671643?text=' + encodeURIComponent(t), '_blank', 'noopener');
  });
})();
