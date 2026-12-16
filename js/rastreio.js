/* Prime Carretas — rastreio de anúncios e origem dos contatos.
   PREENCHA AQUI quando as contas existirem (deixe '' para desligar):          */
window.PRIME_CFG = {
  WA: '5598988500273',          // número que recebe os contatos do site (Elisa)
  META_PIXEL: '2477055016169568',             // ex.: '123456789012345'  (Gerenciador de Eventos da Meta)
  GA4: 'G-9EGV593F39',                    // ex.: 'G-XXXXXXXXXX'     (Google Analytics 4)
  GADS: 'AW-18634862453',                   // ex.: 'AW-123456789'     (Google Ads)
  GADS_LEAD: 'YWQiCJHGwcwdEPXe5bVF',              // rótulo da conversão "Lead" do Google Ads, ex.: 'AbCdEfGh'
  GADS_WA: ''                   // rótulo da conversão "Clique no WhatsApp", ex.: 'IjKlMnOp'
};

(function () {
  var C = window.PRIME_CFG;
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* 1. Origem da visita (UTM, gclid, fbclid) — guarda a primeira e a última */
  var q = new URLSearchParams(location.search);
  var now = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(function (k) {
    if (q.get(k)) now[k] = q.get(k).slice(0, 80);
  });
  var mem = { first: store.get('prime_orig1'), last: store.get('prime_orig') };
  if (Object.keys(now).length) {
    now.page = location.pathname; now.t = Date.now();
    if (!mem.first) { store.set('prime_orig1', now); mem.first = now; }
    store.set('prime_orig', now); mem.last = now;
  }
  var o = mem.last || {};

  function canal() {
    var s = (o.utm_source || '').toLowerCase();
    if (o.gclid || /google|gads|adwords/.test(s)) return 'G';
    if (o.fbclid || /face|insta|meta|fb|ig/.test(s)) return 'M';
    if (s) return s.slice(0, 3).toUpperCase();
    return document.referrer && !/primecarretas/.test(document.referrer) ? 'R' : 'S';
  }
  /* Código curto que vai no fim da mensagem do WhatsApp: a Elisa e o CRM
     sabem de qual canal e campanha veio o cliente. Ex.: "G-BASCULANTES" */
  function codigo(extra) {
    var camp = (o.utm_campaign || extra || document.body.getAttribute('data-lp') || 'site')
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    return (canal() + '-' + camp).toUpperCase().slice(0, 32);
  }
  function waLink(texto, extra) {
    return 'https://wa.me/' + C.WA + '?text=' + encodeURIComponent(texto + '\n\n(cód. ' + codigo(extra) + ')');
  }

  /* 2. Consentimento (LGPD): os pixels só carregam depois do "Aceitar" */
  var loaded = false;
  function loadTags() {
    if (loaded) return; loaded = true;
    if (C.META_PIXEL) {
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
        t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', C.META_PIXEL); fbq('track', 'PageView');
    }
    var gid = C.GA4 || C.GADS;
    if (gid) {
      var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + gid; document.head.appendChild(s);
      window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      if (C.GA4) gtag('config', C.GA4);
      if (C.GADS) gtag('config', C.GADS);
    }
  }
  function banner() {
    if (!C.META_PIXEL && !C.GA4 && !C.GADS) return;          // nada para pedir ainda
    var ok = store.get('prime_consent');
    if (ok === 'sim') return loadTags();
    if (ok === 'nao') return;
    var d = document.createElement('div');
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:560px;margin:0 auto;background:#151517;color:#efefec;border:1px solid #2a2a2d;border-radius:10px;padding:14px 16px;font:14.5px/1.45 Barlow,system-ui,sans-serif;box-shadow:0 12px 30px -10px rgba(0,0,0,.6);display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center';
    d.innerHTML = '<span style="flex:1 1 260px">Usamos cookies para medir o resultado dos nossos anúncios. <a href="/privacidade/" style="color:#ff5a61">Saiba mais</a></span>' +
      '<span style="display:flex;gap:8px"><button type="button" data-v="nao" style="min-height:42px;padding:0 14px;border-radius:6px;border:1px solid #555;background:none;color:inherit;font:inherit;cursor:pointer">Recusar</button>' +
      '<button type="button" data-v="sim" style="min-height:42px;padding:0 16px;border-radius:6px;border:0;background:#d0121b;color:#fff;font:600 15px Barlow,sans-serif;cursor:pointer">Aceitar</button></span>';
    d.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      store.set('prime_consent', b.dataset.v); d.remove(); if (b.dataset.v === 'sim') loadTags();
    });
    document.body.appendChild(d);
  }

  /* 3. Eventos de conversão */
  function evento(tipo, produto) {
    var info = { content_name: produto || '', canal: canal(), campanha: o.utm_campaign || '' };
    if (window.fbq) fbq('track', tipo === 'lead' ? 'Lead' : 'Contact', info);
    if (window.gtag) {
      gtag('event', tipo === 'lead' ? 'generate_lead' : 'contato_whatsapp', { item_name: produto || '', origem: codigo() });
      var lab = tipo === 'lead' ? C.GADS_LEAD : C.GADS_WA;
      if (C.GADS && lab) gtag('event', 'conversion', { send_to: C.GADS + '/' + lab });
    }
  }
  /* Qualquer link wa.me clicado conta como contato; os marcados com
     data-lead="Produto" contam como Lead (pedido de cotação preenchido). */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]'); if (!a) return;
    evento(a.hasAttribute('data-lead') ? 'lead' : 'contato', a.getAttribute('data-lead') || a.getAttribute('data-prod') || '');
  }, true);

  window.PrimeTrack = { wa: waLink, codigo: codigo, evento: evento, origem: function () { return o; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();
})();
