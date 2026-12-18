/* BISTRA KOREA front-end: menu, video, reveal, CMS content, inquiry form */
(function () {
  'use strict';
  var B = window.BISTRA || {};
  var LANG = B.lang || document.documentElement.lang.slice(0, 2);
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function api(path, opt) {
    opt = opt || {};
    var h = { apikey: B.key, 'Content-Type': 'application/json' };
    for (var k in (opt.headers || {})) h[k] = opt.headers[k];
    return fetch(B.sb + path, { method: opt.method || 'GET', headers: h, body: opt.body });
  }


  /* ---------- anonymous visit statistics ---------- */
  (function () {
    if (!B.sb || /bot|crawl|spider|slurp|headless|lighthouse/i.test(navigator.userAgent)) return;
    var sid;
    try { sid = sessionStorage.getItem('bistra_sid'); if (!sid) { sid = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem('bistra_sid', sid); } } catch (e) { sid = 'na'; }
    var qs = new URLSearchParams(location.search), ref = '';
    try { if (document.referrer) { var u = new URL(document.referrer); if (u.host !== location.host) ref = u.host; } } catch (e) {}
    var w = window.innerWidth, dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'mobile' : (w < 1024 ? 'tablet' : 'desktop');
    var send = function (path, kind) {
      var row = { sid: sid.slice(0, 40), path: String(path || '/').slice(0, 300), lang: LANG.slice(0, 8), ref_host: ref.slice(0, 120),
        utm_source: (qs.get('utm_source') || '').slice(0, 80), utm_medium: (qs.get('utm_medium') || '').slice(0, 80), utm_campaign: (qs.get('utm_campaign') || '').slice(0, 120),
        device: dev, kind: kind || 'page' };
      try { fetch(B.sb + '/rest/v1/bistra_pageviews', { method: 'POST', keepalive: true, headers: { apikey: B.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(row) }).catch(function () {}); } catch (e) {}
    };
    window.BISTRA_TRACK = send;
    var base = document.body.dataset.path || '';
    send((LANG + '/' + base).replace(/\/$/, ''), document.body.dataset.kind || 'page');
  })();

  /* ---------- site settings from admin: analytics tags + floating KakaoTalk / call buttons ---------- */
  (function () {
    if (!B.sb) return;
    var KEY = 'bistra_site_cfg', cfg = null;
    try { var c = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (c && Date.now() - c.t < 5 * 60e3) cfg = c.v; } catch (e) {}
    function run(v) {
      v = v || {};
      var a = v.analytics || {}, bot = /bot|crawl|spider|slurp|headless|lighthouse/i.test(navigator.userAgent);
      var add = function (src, onload) { var sc = document.createElement('script'); sc.async = true; sc.src = src; if (onload) sc.onload = onload; document.head.appendChild(sc); };
      if (!bot && /^G-[A-Z0-9]{4,15}$/.test(a.ga4 || '')) {
        window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('js', new Date()); window.gtag('config', a.ga4); add('https://www.googletagmanager.com/gtag/js?id=' + a.ga4);
      }
      if (!bot && /^[A-Za-z0-9_]{5,30}$/.test(a.naver || '')) {
        add('https://wcs.pstatic.net/wcslog.js', function () { try { window.wcs_add = window.wcs_add || {}; window.wcs_add.wa = a.naver; if (window.wcs) window.wcs_do(); } catch (e) {} });
      }
      if (!bot && /^[A-Z0-9]{10,30}$/.test(a.tiktok || '')) {
        (function (w, d, t) { w.TiktokAnalyticsObject = t; var ttq = w[t] = w[t] || []; ttq.methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'];
          ttq.setAndDefer = function (o, m) { o[m] = function () { o.push([m].concat(Array.prototype.slice.call(arguments, 0))); }; }; for (var i = 0; i < ttq.methods.length; i++) ttq.setAndDefer(ttq, ttq.methods[i]);
          ttq.load = function (e) { var u = 'https://analytics.tiktok.com/i18n/pixel/events.js'; ttq._i = ttq._i || {}; ttq._i[e] = []; ttq._i[e]._u = u; ttq._t = ttq._t || {}; ttq._t[e] = +new Date(); ttq._o = ttq._o || {}; ttq._o[e] = {}; add(u + '?sdkid=' + e + '&lib=' + t); };
          ttq.load(a.tiktok); ttq.page(); })(window, document, 'ttq');
      }
      if (!bot && /^\d{8,20}$/.test(a.meta || '')) {
        var f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
        add('https://connect.facebook.net/en_US/fbevents.js'); window.fbq('init', a.meta); window.fbq('track', 'PageView');
      }
      // floating buttons
      var fl = v.float || {}, isMall = document.body.dataset.kind === 'mall', where = fl.where || 'all';
      if ((where === 'site' && isMall) || (where === 'mall' && !isMall)) return;
      if (fl.mobile_only && window.innerWidth > 900) return;
      var L = { ko: ['카카오톡 상담', '전화 상담'], en: ['KakaoTalk chat', 'Call us'], ja: ['カカオトーク相談', '電話で相談'], zh: ['KakaoTalk 咨询', '电话咨询'] }[LANG] || ['KakaoTalk', 'Call'];
      var k = fl.kakao || {}, cl = fl.call || {}, html = '';
      if (k.on && /^https:\/\/(pf|open)\.kakao\.com\/[A-Za-z0-9_\-\/]+$/.test(k.url || '')) html += '<a class="fab fab-kakao" href="' + esc(k.url) + '" target="_blank" rel="noopener" aria-label="' + esc(L[0]) + '" data-fab="kakao"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.9 5.3 4.7 6.7l-1 3.6c-.1.3.3.6.6.4l4.2-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z" fill="currentColor"/></svg><span>' + esc(L[0]) + '</span></a>';
      var tel = String(cl.tel || '').replace(/[^0-9+]/g, '');
      if (cl.on && tel.length >= 7 && tel.length <= 16) html += '<a class="fab fab-call" href="tel:' + esc(tel) + '" aria-label="' + esc(L[1]) + ' ' + esc(cl.tel) + '" data-fab="call"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z" fill="currentColor"/></svg><span>' + esc(L[1]) + '</span></a>';
      if (!html) return;
      var box = document.createElement('div'); box.className = 'fabs ' + (fl.side === 'left' ? 'left' : 'right') + (isMall ? ' in-mall' : ''); box.innerHTML = html;
      document.body.appendChild(box);
      box.addEventListener('click', function (e) { var t = e.target.closest('[data-fab]'); if (t && window.BISTRA_TRACK) window.BISTRA_TRACK('fab/' + t.dataset.fab, 'event'); });
    }
    if (cfg) { run(cfg); return; }
    fetch(B.sb + '/rest/v1/bistra_settings?select=value&key=eq.site', { headers: { apikey: B.key } }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      var v = (rows && rows[0] && rows[0].value) || {};
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v: v })); } catch (e) {}
      run(v);
    }).catch(function () {});
  })();

  /* ---------- mobile menu ---------- */
  var burger = $('.burger'), mnav = $('#mnav');
  function setMenu(open) {
    if (!mnav) return;
    mnav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('menu-open', open);
    burger.innerHTML = open
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!mnav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mnav.classList.contains('open')) { setMenu(false); burger.focus(); } });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    window.addEventListener('resize', function () { if (innerWidth > 1180) setMenu(false); });
  }

  /* ---------- language memory (explicit choice only) ---------- */
  $$('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () { try { localStorage.setItem('bistra_lang', a.getAttribute('hreflang').slice(0, 2)); } catch (e) {} });
  });

  /* ---------- videos ---------- */
  var ICON_PAUSE = '<svg viewBox="0 0 16 16"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>';
  $$('.vctl').forEach(function (btn) {
    if (btn.parentNode.querySelector('.hero-reel')) return;
    var v = btn.parentNode.querySelector('video');
    if (!v) { btn.hidden = true; return; }
    function sync() {
      var paused = v.paused;
      btn.setAttribute('aria-label', paused ? btn.dataset.play : btn.dataset.pause);
      btn.innerHTML = paused
        ? '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z" fill="currentColor"/></svg>'
        : '<svg viewBox="0 0 16 16"><path d="M5 3v10M11 3v10" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    btn.addEventListener('click', function () { v.dataset.user = 1; if (v.paused) v.play(); else v.pause(); });
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    if (reduce) { v.removeAttribute('autoplay'); v.pause(); }
    sync();
  });
  if (!reduce) $$('video[autoplay]').forEach(function (v) {
    var go = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    go(); v.addEventListener('canplay', go, { once: true });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && v.paused && !v.dataset.user) go(); });
  });
  if (reduce) $$('video[autoplay]').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
  $$('video').forEach(function (v) {
    v.addEventListener('error', function () {
      if (v.dataset.dead) return; v.dataset.dead = 1;
      var img = document.createElement('img'); img.src = v.getAttribute('poster'); img.alt = ''; v.parentNode.replaceChild(img, v);
      var c = img.parentNode.parentNode.querySelector('.vctl'); if (c) c.hidden = true;
    }, true);
  });

  /* ---------- reveal ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });



  /* ---------- hero reel: city film + live-commerce samples, crossfade ---------- */
  var reelBox = $('.hero-reel');
  if (reelBox && !reduce) {
    var vids = $$('video', reelBox), idx = 0, reelPaused = false, timer = null;
    $$('video[data-reel]', reelBox).forEach(function (v) { v.src = v.dataset.reel; v.preload = 'auto'; });
    var show = function (n) {
      var prev = vids[idx]; idx = n; var cur = vids[idx];
      cur.currentTime = 0; var p = cur.play(); if (p && p.catch) p.catch(function () {});
      reelBox.classList.add('started');
      vids.forEach(function (v) { v.classList.toggle('cur', v === cur); });
      setTimeout(function () { if (prev !== cur) prev.pause(); }, 1500);
    };
    var next = function () { if (!reelPaused && !document.hidden) show((idx + 1) % vids.length); };
    timer = setInterval(next, 5200);
    var rc = reelBox.parentNode.querySelector('.vctl');
    if (rc) rc.addEventListener('click', function () {
      reelPaused = !reelPaused; var v = vids[idx];
      if (reelPaused) v.pause(); else { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      rc.innerHTML = reelPaused ? ICON_PLAY : ICON_PAUSE;
      rc.setAttribute('aria-label', reelPaused ? rc.dataset.play : rc.dataset.pause);
    });
  }

  /* ---------- company film (YouTube, KR/JP) ---------- */
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/); return m ? m[1] : (/^[\w-]{11}$/.test(u) ? u : ''); }
  function setupVideos(map) {
    $$('[data-yt]').forEach(function (sec) {
      var ids = {};
      ['ko', 'ja'].forEach(function (k) { var id = ytId(map[k]); if (id) ids[k] = id; });
      var keys = Object.keys(ids);
      if (!keys.length) return;
      var frame = sec.querySelector('iframe');
      var pick = function (k) {
        frame.src = 'https://www.youtube-nocookie.com/embed/' + ids[k] + '?rel=0&modestbranding=1&playsinline=1';
        $$('[data-v]', sec).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === k ? 'true' : 'false'); });
      };
      $$('[data-v]', sec).forEach(function (b) {
        if (!ids[b.dataset.v]) b.hidden = true;
        b.addEventListener('click', function () { pick(b.dataset.v); });
      });
      if (keys.length < 2) sec.querySelector('.vid-tabs').hidden = true;
      pick(ids[sec.dataset.pref] ? sec.dataset.pref : keys[0]);
      sec.hidden = false;
    });
  }
  var ytSec = $('[data-yt]');
  if (ytSec) {
    var built = {}; try { built = JSON.parse(ytSec.dataset.yt || '{}'); } catch (e) {}
    if (built.ko || built.ja) setupVideos(built);
    else api('/rest/v1/bistra_entities?select=data&kind=eq.partner&key=eq.youtube&status=eq.published&limit=1')
      .then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) { if (rows[0] && rows[0].data) setupVideos(rows[0].data); }).catch(function () {});
  }

  /* ---------- CMS: facility / partner status ---------- */
  if ($('[data-facility]') || $('[data-status]')) {
    api('/rest/v1/bistra_entities?select=key,data&kind=eq.facility&status=eq.published').then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      var path = document.body.dataset.path || '';
      rows.forEach(function (row) {
        var st = row.data && row.data.status && (row.data.status[LANG] || row.data.status.en);
        if (!st) return;
        $$('[data-facility="' + row.key + '"]').forEach(function (el) { el.textContent = st; });
        if (path === 'offline/' + row.key) $$('[data-status]').forEach(function (el) { el.textContent = st; });
      });
    }).catch(function () {});
  }

  /* ---------- CMS: posts ---------- */
  var root = B.root || '../';
  function U(path, q) { return root + LANG + '/' + (B.flat ? path.replace(/\//g, '-') + '.html' : path + '/') + (q || ''); }
  function postCard(p) {
    var cover = p.cover ? '<div class="ph"><img src="' + esc(p.cover) + '" alt="" loading="lazy"></div>' : '';
    return '<a class="guide in" href="' + U('insights/post', '?slug=' + encodeURIComponent(p.slug)) + '">' + cover +
      '<div class="b"><small>' + esc(p.category) + '</small><h3>' + esc(p.title) + '</h3><p>' + esc(p.summary) + '</p></div></a>';
  }
  var postList = $('[data-posts]');
  if (postList) {
    api('/rest/v1/bistra_posts?select=slug,category,title,summary,cover,published_at&status=eq.published&lang=eq.' + LANG + '&order=published_at.desc.nullslast&limit=30')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) { if (rows.length) postList.insertAdjacentHTML('afterbegin', rows.map(postCard).join('')); }).catch(function () {});
  }
  var post = $('[data-post]');
  if (post) {
    var slug = new URLSearchParams(location.search).get('slug') || '';
    api('/rest/v1/bistra_posts?select=*&status=eq.published&lang=eq.' + LANG + '&slug=eq.' + encodeURIComponent(slug) + '&limit=1')
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var p = rows[0];
        if (!p) { location.replace(U('insights')); return; }
        document.title = p.title + ' | TikTok Shop';
        $('[data-post-title]').textContent = p.title;
        var cr = $('.crumbs [aria-current]'); if (cr) cr.textContent = p.title;
        $('[data-post-meta]').textContent = (p.category || '') + (p.published_at ? ' · ' + p.published_at.slice(0, 10) : '');
        if (p.cover) { var c = $('[data-post-cover]'); c.hidden = false; c.innerHTML = '<img src="' + esc(p.cover) + '" alt="">'; }
        $('[data-post-body]').innerHTML = String(p.body || '').split(/\n{2,}/).map(function (para) { return '<p>' + esc(para).replace(/\n/g, '<br>') + '</p>'; }).join('');
      }).catch(function () {});
  }

  /* ---------- complete page ---------- */
  var refEl = $('[data-ref]');
  if (refEl) {
    var ref = new URLSearchParams(location.search).get('ref') || '';
    try { ref = ref || sessionStorage.getItem('bistra_ref') || ''; } catch (e) {}
    if (/^BK-[A-Z0-9-]{6,36}$/.test(ref)) refEl.textContent = ref;
    else { $('[data-ref-box]').hidden = true; $('[data-ref-none]').hidden = false; }
  }

  /* ---------- inquiry form ---------- */
  var form = $('#inq');
  if (!form) return;
  var MSG = JSON.parse(form.dataset.msg || '{}');
  var tabs = $$('.kind-tabs button');
  var started = Date.now();
  var busy = false;
  var KINDS = ['brand', 'ads', 'center', 'creator', 'partner', 'invest', 'logistics', 'general'];

  function setKind(k) {
    if (KINDS.indexOf(k) < 0) k = 'brand';
    form.elements.kind.value = k;
    tabs.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.kind === k ? 'true' : 'false'); });
    $$('.kind-group', form).forEach(function (g) { var on = g.dataset.group === k; g.hidden = !on; g.disabled = !on; });
    $$('.fld.err', form).forEach(function (f) { f.classList.remove('err'); });
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { setKind(b.dataset.kind); }); });
  var qs = new URLSearchParams(location.search);
  setKind(qs.get('type') || 'brand');
  var pkg = qs.get('pkg');
  if (pkg && /^(START|GROWTH|COMMERCE)$/.test(pkg) && !form.elements.message.value) form.elements.message.value = 'Package: ' + pkg + '\n';
  var tgt = qs.get('target');
  if (tgt === 'kr2jp' || tgt === 'jp2kr') {
    var want = tgt === 'kr2jp' ? 'Japan' : 'Korea';
    $$('input[name="target"]', form).forEach(function (c) { if (c.value === want) c.checked = true; });
  }
  // today as min date for visit requests
  $$('input[type=date]', form).forEach(function (d) { d.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10); });

  function fail(fld, msg) {
    if (!fld) return;
    fld.classList.add('err');
    var m = fld.querySelector('.msg'); if (m) m.textContent = msg;
  }
  function clear(fld) { fld.classList.remove('err'); var m = fld.querySelector('.msg'); if (m) m.textContent = ''; }
  form.addEventListener('input', function (e) { var f = e.target.closest('.fld'); if (f) clear(f); });
  form.addEventListener('change', function (e) { var f = e.target.closest('.fld'); if (f) clear(f); });

  function activeGroup() { return $('.kind-group[data-group="' + form.elements.kind.value + '"]', form); }

  function validate() {
    var ok = true;
    $$('.fld', form).forEach(clear);
    var name = form.elements.name.value.trim();
    if (!name) { fail($('[data-f=name]', form), MSG.required); ok = false; }
    var email = form.elements.email.value.trim(), phone = form.elements.phone.value.trim();
    if (!email && !phone) { fail($('[data-f=email]', form), MSG.contact_hint); fail($('[data-f=phone]', form), MSG.contact_hint); ok = false; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { fail($('[data-f=email]', form), MSG.bad_email); ok = false; }
    if (phone && !/^[+0-9()\-\s]{7,20}$/.test(phone)) { fail($('[data-f=phone]', form), MSG.required); ok = false; }
    var g = activeGroup();
    $$('[required]', g).forEach(function (inp) { if (!String(inp.value).trim()) { fail(inp.closest('.fld'), MSG.required); ok = false; } });
    $$('[data-req="1"]', g).forEach(function (f) { if (!f.querySelector('input:checked')) { fail(f, MSG.required); ok = false; } });
    if (!form.elements.message.value.trim()) { fail($('[data-f=message]', form), MSG.required); ok = false; }
    var files = form.elements.file.files || [];
    for (var i = 0; i < files.length; i++) {
      var fl = files[i];
      if (files.length > 5 || fl.size > 10 * 1024 * 1024 || !/\.(pdf|jpe?g|png)$/i.test(fl.name) || (fl.type && !/^(application\/pdf|image\/(jpeg|png))$/.test(fl.type))) { fail($('[data-f=file]', form), MSG.bad_file); ok = false; break; }
    }
    if (!form.elements.consent.checked) { fail($('[data-f=consent]', form), MSG.required); ok = false; }
    if (!ok) { var first = $('.fld.err input, .fld.err select, .fld.err textarea', form); if (first) first.focus(); }
    return ok;
  }

  function makeRef() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    var a = new Uint8Array(4); (window.crypto || window.msCrypto).getRandomValues(a);
    var r = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase();
    return 'BK-' + String(d.getFullYear()).slice(2) + p(d.getMonth() + 1) + p(d.getDate()) + '-' + r;
  }

  function collectFields() {
    var out = {};
    $$('input, select, textarea', activeGroup()).forEach(function (inp) {
      if (!inp.name || inp.name === 'company') return;
      if (inp.type === 'checkbox') { (out[inp.name] = out[inp.name] || []); if (inp.checked) out[inp.name].push(inp.value); }
      else if (inp.type === 'radio') { if (inp.checked) out[inp.name] = inp.value; }
      else if (String(inp.value).trim()) out[inp.name] = String(inp.value).trim();
    });
    if (tgt) out.direction = tgt;
    if (pkg) out.package = pkg;
    return out;
  }

  function safeName(n) { return n.normalize('NFKD').replace(/[^\w.\-]+/g, '_').slice(-80); }

  function upload(ref, files) {
    var list = Array.prototype.slice.call(files || []);
    return list.reduce(function (pr, f, i) {
      return pr.then(function (acc) {
        var path = 'inquiry/' + ref + '/' + (i + 1) + '-' + safeName(f.name);
        return fetch(B.sb + '/storage/v1/object/bistra-uploads/' + path, {
          method: 'POST', headers: { apikey: B.key, 'Content-Type': f.type || 'application/octet-stream', 'x-upsert': 'false' }, body: f
        }).then(function (r) {
          if (!r.ok) throw new Error('upload');
          acc.push({ path: path, name: f.name, size: f.size, type: f.type }); return acc;
        });
      });
    }, Promise.resolve([]));
  }

  var status = $('.form-status', form), btn = $('button[type=submit]', form), btnHTML = btn.innerHTML;
  function setBusy(on) {
    busy = on; btn.disabled = on; btn.setAttribute('aria-busy', on ? 'true' : 'false');
    btn.innerHTML = on ? esc(MSG.sending) : btnHTML;
  }
  function showErr(m) { status.className = 'form-status err'; status.textContent = m; status.focus && status.setAttribute('tabindex', '-1'); status.focus(); }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    status.className = 'form-status'; status.textContent = '';
    if (!validate()) return;
    var ref = makeRef();
    var done = function () {
      try { sessionStorage.setItem('bistra_ref', ref); } catch (x) {}
      location.href = U('contact/complete', '?ref=' + encodeURIComponent(ref));
    };
    // bots: honeypot or instant submit → silently "succeed" without saving
    if (form.elements.website.value || Date.now() - started < 2500) { setBusy(true); setTimeout(done, 600); return; }
    setBusy(true);
    var g = activeGroup();
    var company = (g.querySelector('[name=company]') || {}).value || '';
    var country = (g.querySelector('[name=country]') || {}).value || '';
    upload(ref, form.elements.file.files).then(function (files) {
      var row = {
        ref: ref, kind: form.elements.kind.value, lang: LANG, country: country.trim().slice(0, 80),
        name: form.elements.name.value.trim().slice(0, 80), email: form.elements.email.value.trim().slice(0, 160), phone: form.elements.phone.value.trim().slice(0, 40),
        company: company.trim().slice(0, 120), message: form.elements.message.value.trim().slice(0, 4000),
        fields: collectFields(), files: files, consent: true, source: (document.referrer || '').slice(0, 300) + ' → ' + location.pathname
      };
      return api('/rest/v1/bistra_inquiries', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(row) });
    }).then(function (r) {
      if (r.ok) { done(); return; }
      return r.text().then(function (t) {
        setBusy(false);
        showErr(/too many/i.test(t) ? MSG.too_many : MSG.fail);
      });
    }).catch(function () { setBusy(false); showErr(MSG.fail); });
  });
})();
