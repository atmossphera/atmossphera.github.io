/* Aviso de cookies y carga de Google Analytics solo tras aceptar. */
(function () {
  var ID = 'G-395RX98QRT', KEY = 'atm_cookies';
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });

  function leer() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function cargarAnalytics() {
    if (window.__atmGA) return;
    window.__atmGA = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', ID);
  }

  function banner() {
    var css = document.createElement('style');
    // abajo a la derecha; en la portada con pantalla pequeña va arriba, porque abajo está el buscador
    css.textContent =
      '.atm-ck{position:fixed;right:16px;bottom:16px;z-index:9999;width:360px;max-width:calc(100vw - 32px);box-sizing:border-box;background:#F6F0E0;color:#1F3326;border:1px solid #1F3326;border-radius:8px;padding:18px 20px 20px;font:400 15px/1.5 "DM Sans",system-ui,sans-serif}' +
      '.atm-ck p{margin:0 0 14px;color:inherit;font-size:15px}.atm-ck a{color:#6E2A2A}.atm-ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px}' +
      '.atm-ck button{cursor:pointer;min-height:44px;border-radius:6px;padding:8px 12px;font:600 15px "DM Sans",system-ui,sans-serif;border:1px solid #1F3326;background:transparent;color:#1F3326}.atm-ck button:hover{background:#1F3326;color:#F6F0E0}.atm-ck button:focus-visible{outline:3px solid #C2A15A;outline-offset:2px}' +
      '@media(max-width:1279px){.atm-ck.alto{bottom:auto;top:76px}}@media(max-width:560px){.atm-ck{width:auto;left:16px;padding:14px 16px 16px}.atm-ck p{margin-bottom:10px;font-size:14.5px;line-height:1.4}.atm-ck.alto{top:68px}}@media(max-width:560px) and (max-height:740px){.atm-ck.alto{top:8px}}';
    document.head.appendChild(css);
    var d = document.createElement('div');
    d.className = 'atm-ck' + (document.getElementById('hero') ? ' alto' : '');
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>Usamos una cookie de Google Analytics para saber cómo se usa la web. Solo se activa si aceptas. <a href="/legal/politica-de-cookies.html">Más información</a></p><div><button class="no" type="button">Rechazar</button><button class="si" type="button">Aceptar</button></div>';
    d.querySelector('.si').onclick = function () { guardar('si'); d.remove(); cargarAnalytics(); };
    d.querySelector('.no').onclick = function () { guardar('no'); d.remove(); };
    document.body.appendChild(d);
  }

  var v = leer();
  if (v === 'si') cargarAnalytics();
  else if (v !== 'no') {
    if (document.body) banner(); else document.addEventListener('DOMContentLoaded', banner);
  }
})();
