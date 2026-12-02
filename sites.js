/* Sites Location: بحث برقم الموقع، ويطلّع مكانه على الخريطة.
   بيانات المواقع (sites.json) بتتحمّل أول مرة يفتح التاب بس، وبعدها بتتخزّن في كاش المتصفح.
   مفيش أي بيانات جوّه التطبيق نفسه. */
(function () {
  'use strict';

  var DATA_URL = 'sites.json?v=51';
  var MAX_RESULTS = 12;

  var S = { rows: null, loading: false, err: '', q: '', sel: null, map: null, marker: null, total: 0, hideList: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var BACK = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>';

  /* ---------------- البيانات ---------------- */
  function load() {
    if (S.rows || S.loading) return;
    S.loading = true; S.err = '';
    paint();
    fetch(DATA_URL, { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        var ct = r.headers && r.headers.get ? (r.headers.get('content-type') || '') : '';
        if (ct && ct.indexOf('json') < 0) throw new Error('not json');
        return r.json();
      })
      .then(function (j) {
        var raw = (j && j.sites) || [];
        var regs = (j && j.regions) || [];
        var lays = (j && j.layers) || [];
        var rows = new Array(raw.length);
        for (var i = 0; i < raw.length; i++) {
          var a = raw[i];
          rows[i] = { n: String(a[0]), lat: Number(a[1]), lon: Number(a[2]),
                      r: regs[a[3]] || '', s: a[4] || '', l: lays[a[5]] || '' };
        }
        S.rows = rows; S.loading = false;
        paint();
      })
      .catch(function () {
        S.loading = false;
        S.err = 'مش قادر أجيب بيانات المواقع. اتأكد من النت وجرّب تاني.';
        paint();
      });
  }

  /* ---------------- البحث ---------------- */
  function clean(q) { return String(q == null ? '' : q).toUpperCase().replace(/\s+/g, ''); }

  function search(q) {
    var Q = clean(q);
    if (!Q || !S.rows) return { rows: [], total: 0 };
    var exact = null, pre = [], sub = [];
    var isNum = /^\d+$/.test(Q), qNum = isNum ? Number(Q) : -1;
    for (var i = 0; i < S.rows.length; i++) {
      var row = S.rows[i], N = row.n.toUpperCase();
      if (N === Q) { if (!exact) exact = row; continue; }
      if (isNum && /^\d+$/.test(N) && Number(N) === qNum) { if (!exact) exact = row; continue; }
      if (N.indexOf(Q) === 0) { pre.push(row); continue; }
      if (Q.length >= 3 && N.indexOf(Q) > 0) sub.push(row);
    }
    var all = (exact ? [exact] : []).concat(pre, sub);
    return { rows: all.slice(0, MAX_RESULTS), total: all.length };
  }

  /* ---------------- الخريطة ---------------- */
  function killMap() { if (S.map) { try { S.map.remove(); } catch (e) {} } S.map = null; S.marker = null; }
  function drawMap() {
    var el = document.getElementById('st_map');
    if (!el || !S.sel) return;
    if (typeof L === 'undefined') {
      el.innerHTML = '<div class="issue" style="margin:0"><b>الخريطة مش متاحة دلوقتي</b>الإحداثيات: ' + esc(S.sel.lat.toFixed(5)) + ', ' + esc(S.sel.lon.toFixed(5)) + '</div>';
      return;
    }
    killMap();
    S.map = L.map(el, { zoomControl: true, attributionControl: true }).setView([S.sel.lat, S.sel.lon], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(S.map);
    S.marker = L.marker([S.sel.lat, S.sel.lon], {
      icon: L.divIcon({ className: 'tk-pin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 13] })
    }).addTo(S.map);
    setTimeout(function () { if (S.map) S.map.invalidateSize(); }, 80);
  }

  function gmapsUrl(r) {
    if (!r || !isFinite(r.lat) || !isFinite(r.lon)) return '';
    return 'https://www.google.com/maps?q=' + r.lat + ',' + r.lon;
  }

  /* ---------------- الشاشة ---------------- */
  function loadingHtml() {
    return '<div class="card tk-loading" id="st_loading" style="margin-top:12px">' +
      '<span class="tk-spin" aria-hidden="true"></span><b>بجيب بيانات المواقع…</b></div>';
  }

  function resultHtml() {
    if (S.loading) return loadingHtml();
    if (S.err) return '<div class="issue bad" style="margin-top:12px"><b>' + esc(S.err) + '</b></div>' +
      '<button type="button" class="btn" data-st="retry" style="margin-top:10px">جرّب تاني</button>';
    if (!S.sel) return '';
    var r = S.sel, u = gmapsUrl(r);
    return '<div class="card" id="st_card">' +
      '<div class="tk-row"><span class="tk-k">رقم الموقع</span><b id="st_num">' + esc(r.n) + '</b></div>' +
      (r.r ? '<div class="tk-row"><span class="tk-k">المنطقة</span><b>' + esc(r.r) + '</b></div>' : '') +
      (r.s ? '<div class="tk-row"><span class="tk-k">المنطقة الفرعية</span><b>' + esc(r.s) + '</b></div>' : '') +
      '<div id="st_map" class="tk-map"></div>' +
      (u ? '<a class="btn tk-gmaps" id="st_gmaps" href="' + esc(u) + '" target="_blank" rel="noopener">اعرض على خرايط جوجل</a>' : '') +
      '</div>';
  }

  function listHtml() {
    if (!S.q || S.hideList) return '';
    if (S.loading || S.err) return '';
    var res = search(S.q);
    if (!res.total) return '<div class="issue" style="margin-top:10px"><b>مفيش موقع بالرقم ده</b>اتأكد من رقم الموقع وجرّب تاني.</div>';
    var items = res.rows.map(function (r) {
      var one = res.total === 1;
      var meta = [r.r, r.s].filter(Boolean).join(' · ');
      return '<button type="button" class="tk-item' + (one ? ' tk-one' : '') + '" data-st="pick" data-n="' + esc(r.n) + '">' +
        (one ? 'اعرض موقع ' : '') + '<bdi>' + esc(r.n) + '</bdi>' +
        (meta ? '<span class="st-meta">' + esc(meta) + '</span>' : '') + '</button>';
    }).join('');
    var more = res.total > res.rows.length ? '<div class="tk-more">في ' + (res.total - res.rows.length) + ' كمان، كمّل كتابة</div>' : '';
    return '<div class="tk-list" id="st_list" style="display:block">' + items + more + '</div>';
  }

  function html() {
    return BACK + '<h1>Sites Location</h1>' +
      '<div class="field" style="margin-top:0"><label for="st_q">رقم الموقع</label>' +
      '<input id="st_q" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="مثال: 0001 أو 1" value="' + esc(S.q) + '"></div>' +
      '<div id="st_listwrap"></div>' +
      '<div id="st_out">' + resultHtml() + '</div>';
  }

  function paint() {
    var lw = document.getElementById('st_listwrap');
    if (lw) lw.innerHTML = listHtml();
    var o = document.getElementById('st_out');
    if (o) o.innerHTML = resultHtml();
    if (S.sel) drawMap();
  }

  function pick(n) {
    if (!S.rows) return;
    var want = String(n).toUpperCase(), hit = null;
    for (var i = 0; i < S.rows.length; i++) { if (S.rows[i].n.toUpperCase() === want) { hit = S.rows[i]; break; } }
    S.sel = hit;
    S.q = hit ? hit.n : S.q;
    S.hideList = true;
    var inp = document.getElementById('st_q');
    if (inp && hit) inp.value = hit.n;
    killMap();
    paint();
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-st]') : null;
    if (!t) return;
    var a = t.getAttribute('data-st');
    if (a === 'pick') pick(t.getAttribute('data-n') || '');
    else if (a === 'retry') { S.err = ''; load(); }
  });

  document.addEventListener('input', function (e) {
    if (!e.target || e.target.id !== 'st_q') return;
    S.q = e.target.value;
    S.sel = null; S.hideList = false; killMap();
    paint();
  });

  window.SITES = {
    html: html,
    mount: function () {
      load();
      var i = document.getElementById('st_q');
      if (i && !S.q) { try { i.focus(); } catch (e) {} }
      if (S.sel) drawMap();
    },
    leave: function () { killMap(); S.sel = null; S.q = ''; }
  };
})();
