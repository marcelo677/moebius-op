(function(){try{var k=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'],q=new URLSearchParams(location.search),o={};
 if(k.some(function(x){return q.get(x)})){k.forEach(function(x){if(q.get(x))o[x]=q.get(x)});localStorage.setItem('mop_utm',JSON.stringify(o))}}catch(e){}})();
/* moebius OP · etiquetado GA4 (G-J6SEQEQ1ZD)
   Eventos: view_section, scroll_depth, time_on_page, cta_click, generate_lead,
   click_social, gallery_open/close, video_start/complete, details_open, view_image.
   Los eventos de e-commerce de /gorra (view_item, select_item, add_to_cart,
   begin_checkout) viven en gorra/index.html. */
(function () {
  if (!window.gtag) return;
  var page = location.pathname.indexOf('/gorra') === 0 ? 'producto' : 'home';
  function ev(name, p) { p = p || {}; p.page_type = page; gtag('event', name, p); }
  function sectionOf(el) {
    var s = el && el.closest && el.closest('section,header,footer,.bar,#lb');
    if (!s) return 'otro';
    return s.id || s.getAttribute('aria-label') || (s.className || s.tagName).toString().split(' ')[0].toLowerCase();
  }
  function txt(el) { return (el.textContent || el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim().slice(0, 60); }

  /* 1 · Secciones vistas (una vez cada una) */
  if ('IntersectionObserver' in window) {
    var seen = {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var n = sectionOf(e.target);
        if (seen[n]) return; seen[n] = 1; io.unobserve(e.target);
        ev('view_section', { section: n });
      });
    }, { threshold: 0.4 });
    document.querySelectorAll('main section, body > section, footer').forEach(function (s) { io.observe(s); });
  }

  /* 2 · Profundidad de scroll 25/50/75/100 */
  var marks = [25, 50, 75, 100], hit = {};
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return;
    var pct = Math.round((h.scrollTop || document.body.scrollTop) / max * 100);
    marks.forEach(function (m) { if (pct >= m && !hit[m]) { hit[m] = 1; ev('scroll_depth', { percent: m }); } });
  }
  addEventListener('scroll', onScroll, { passive: true });

  /* 3 · Tiempo en página (30 s, 60 s, 120 s, solo con la pestaña visible) */
  var t = 0, sent = {};
  setInterval(function () {
    if (document.hidden) return; t += 5;
    [30, 60, 120].forEach(function (s) { if (t >= s && !sent[s]) { sent[s] = 1; ev('time_on_page', { seconds: s }); } });
  }, 5000);

  /* 4 · Clics */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a,button,summary');
    if (!a) return;
    if (a.closest('#cta,#bar')) return; // /gorra ya mide compra y WhatsApp
    var href = a.getAttribute('href') || '', sec = sectionOf(a);
    if (href.indexOf('/gorra') === 0) {
      var v = (href.split('v=')[1] || 'sin_variante');
      ev('cta_click', { cta_text: txt(a), section: sec, item_id: v, link_url: href });
    } else if (href.indexOf('wa.me') > -1) {
      var m = decodeURIComponent((href.split('text=')[1] || '')).toLowerCase();
      var type = m.indexOf('gorra') > -1 ? 'compra' : m.indexOf('estudio') > -1 ? 'visita_estudio' : m.indexOf('drop') > -1 ? 'drop' : m.indexOf('pop-up') > -1 ? 'pop_up' : 'contacto';
      ev('generate_lead', { method: 'whatsapp', lead_type: type, section: sec });
    } else if (href.indexOf('instagram.com') > -1) {
      ev('click_social', { network: 'instagram', section: sec });
    } else if (a.tagName === 'SUMMARY') {
      var d = a.parentElement; if (d && !d.open) ev('details_open', { name: txt(a) });
    } else if (a.dataset && a.dataset.i) {
      ev('view_image', { index: +a.dataset.i + 1 });
    } else if (a.id === 'secret' || a.closest('#secret')) {
      ev('easter_egg', { name: 'secret' });
    }
  }, true);

  /* 5 · Galería (home) */
  var lb = document.getElementById('lb');
  if (lb && 'MutationObserver' in window) {
    var opened = 0, photos = 0;
    new MutationObserver(function () {
      if (!lb.hidden && !opened) { opened = Date.now(); photos = 1; ev('gallery_open', { label: (document.getElementById('lbCount') || {}).textContent || '' }); }
      else if (lb.hidden && opened) { ev('gallery_close', { photos_seen: photos, seconds: Math.round((Date.now() - opened) / 1000) }); opened = 0; }
    }).observe(lb, { attributes: true, attributeFilter: ['hidden'] });
    var cnt = document.getElementById('lbCount');
    if (cnt) new MutationObserver(function () { if (opened) photos++; }).observe(cnt, { childList: true, characterData: true, subtree: true });
  }

  /* 6 · Videos */
  var vstart = new WeakSet ? new WeakSet() : null, vdone = new WeakSet ? new WeakSet() : null;
  document.addEventListener('play', function (e) {
    var v = e.target; if (v.tagName !== 'VIDEO' || (vstart && vstart.has(v))) return;
    vstart && vstart.add(v);
    ev('video_start', { video: (v.currentSrc || v.src || '').split('/').pop(), section: sectionOf(v) });
  }, true);
  document.addEventListener('timeupdate', function (e) {
    var v = e.target; if (v.tagName !== 'VIDEO' || !v.duration || (vdone && vdone.has(v))) return;
    if (v.currentTime / v.duration > 0.9) { vdone && vdone.add(v); ev('video_complete', { video: (v.currentSrc || v.src || '').split('/').pop() }); }
  }, true);
})();
