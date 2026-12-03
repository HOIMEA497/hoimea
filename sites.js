/* Sites Location: بحث برقم الموقع، ويطلّع مكانه على الخريطة، وإضافة لوكيشن جديد من الفريق.
   ملف المواقع (sites.json) بيتحمّل أول مرة يفتح التاب بس، والإضافات بتيجي من دالة site-loc.
   مفيش أي بيانات جوّه التطبيق نفسه. */
(function () {
  'use strict';

  var DATA_URL = 'sites.json?v=57';
  var LOC_URL = 'https://ztujaicsydiewmfsmzyf.supabase.co/functions/v1/site-loc';
  var MAX_RESULTS = 12;

  var S = { rows: null, loading: false, err: '', q: '', sel: null, map: null, marker: null, hideList: false,
            mode: 'search', form: { n: '', code: '', r: '', s: '', lat: null, lon: null }, formMap: null, formMarker: null,
            saving: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function normNo(v) {
    var s = String(v == null ? '' : v).trim().toUpperCase().replace(/\s+/g, '');
    if (!s) return '';
    if (/^\d+$/.test(s)) s = ('0000' + s).slice(-Math.max(4, s.length));
    return s.length > 20 ? '' : s;
  }

  var BACK = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>';

  /* ---------------- البيانات ---------------- */
  function mergeAdded(items) {
    if (!S.rows || !items || !items.length) return;
    var byNo = {};
    for (var i = 0; i < S.rows.length; i++) byNo[S.rows[i].n] = S.rows[i];
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      if (!it || !it.site_no) continue;
      var row = byNo[it.site_no];
      var add = { n: it.site_no, lat: Number(it.lat), lon: Number(it.lon),
                  r: it.region || '', s: it.subregion || '', team: true };
      if (row) { row.lat = add.lat; row.lon = add.lon; row.r = add.r || row.r; row.s = add.s || row.s; row.team = true; }
      else { S.rows.push(add); byNo[add.n] = add; }
    }
  }

  function locPost(body, code) {
    var h = { 'Content-Type': 'application/json' };
    if (code) h['x-officer-code'] = code;
    return fetch(LOC_URL, { method: 'POST', headers: h, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (j) { j = j || {}; j.status = r.status; return j; }); });
  }

  function load() {
    if (S.rows || S.loading) return;
    S.loading = true; S.err = '';
    paint();
    var fileP = fetch(DATA_URL, { credentials: 'same-origin' })
      .then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        var ct = r.headers && r.headers.get ? (r.headers.get('content-type') || '') : '';
        if (ct && ct.indexOf('json') < 0) throw new Error('not json');
        return r.json();
      })
      .then(function (j) {
        var raw = (j && j.sites) || [], regs = (j && j.regions) || [], lays = (j && j.layers) || [];
        var rows = new Array(raw.length);
        for (var i = 0; i < raw.length; i++) {
          var a = raw[i];
          rows[i] = { n: String(a[0]), lat: Number(a[1]), lon: Number(a[2]), r: regs[a[3]] || '', s: a[4] || '', l: lays[a[5]] || '' };
        }
        S.rows = rows;
      });
    var addP = locPost({ op: 'list' }).then(function (j) { return (j && j.ok && j.items) || []; }).catch(function () { return []; });
    Promise.all([fileP, addP]).then(function (res) {
      S.loading = false;
      mergeAdded(res[1]);
      paint();
    }).catch(function () {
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
  function findRow(n) {
    if (!S.rows) return null;
    var want = clean(n);
    for (var i = 0; i < S.rows.length; i++) if (clean(S.rows[i].n) === want) return S.rows[i];
    return null;
  }

  /* ---------------- الخريطة ---------------- */
  function killMap() { if (S.map) { try { S.map.remove(); } catch (e) {} } S.map = null; S.marker = null; }
  function pin() {
    return L.divIcon({ className: 'tk-pin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 13] });
  }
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
    S.marker = L.marker([S.sel.lat, S.sel.lon], { icon: pin() }).addTo(S.map);
    setTimeout(function () { if (S.map) S.map.invalidateSize(); }, 80);
  }

  /* خريطة الإضافة: دوسة تحدد النقطة، والعلامة بتتسحب */
  function drawFormMap() {
    var el = document.getElementById('st_fmap');
    if (!el) return;
    if (typeof L === 'undefined') { el.innerHTML = '<div class="issue" style="margin:0"><b>الخريطة مش متاحة دلوقتي</b></div>'; return; }
    if (S.formMap) { try { S.formMap.remove(); } catch (e) {} S.formMap = null; S.formMarker = null; }
    var lat = S.form.lat, lon = S.form.lon;
    S.formMap = L.map(el, { zoomControl: true, attributionControl: true })
      .setView([lat == null ? 30.0444 : lat, lon == null ? 31.2357 : lon], lat == null ? 11 : 16);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(S.formMap);
    if (lat != null && lon != null) placeFormMarker(lat, lon);
    S.formMap.on('click', function (e) { placeFormMarker(e.latlng.lat, e.latlng.lng); });
    setTimeout(function () { if (S.formMap) S.formMap.invalidateSize(); }, 80);
  }
  function placeFormMarker(lat, lon) {
    S.form.lat = lat; S.form.lon = lon;
    if (!S.formMap) return;
    if (S.formMarker) { S.formMarker.setLatLng([lat, lon]); }
    else {
      S.formMarker = L.marker([lat, lon], { icon: pin(), draggable: true }).addTo(S.formMap);
      S.formMarker.on('dragend', function () {
        var p = S.formMarker.getLatLng();
        S.form.lat = p.lat; S.form.lon = p.lng;
        showPoint();
      });
    }
    showPoint();
  }
  function showPoint() {
    var e = document.getElementById('st_point');
    if (!e) return;
    e.innerHTML = (S.form.lat == null)
      ? 'دوس على الخريطة تحدد مكان الموقع'
      : 'النقطة: <span dir="ltr" style="display:inline-block">' + S.form.lat.toFixed(5) + ', ' + S.form.lon.toFixed(5) + '</span>';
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
      (r.team ? '<div class="st-team" id="st_team">مضاف من الفريق</div>' : '') +
      '<div id="st_map" class="tk-map"></div>' +
      (u ? '<a class="btn tk-gmaps" id="st_gmaps" href="' + esc(u) + '" target="_blank" rel="noopener">اعرض على خرايط جوجل</a>' : '') +
      '</div>';
  }

  function listHtml() {
    if (!S.q || S.hideList || S.loading || S.err) return '';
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

  function addFormHtml() {
    var f = S.form;
    return BACK +
      '<h1>Sites Location</h1>' +
      '<p class="sub" style="margin-top:0">أضف لوكيشن لرقم موقع جديد أو صحّح مكان موقع موجود.</p>' +
      '<div class="field" style="margin-top:0"><label for="st_fn">رقم الموقع</label>' +
      '<input id="st_fn" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="مثال: 0001 أو 1" value="' + esc(f.n) + '"></div>' +
      '<div class="field"><label for="st_fcode">كود مسؤول السلامة</label>' +
      '<input id="st_fcode" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="الكود"></div>' +
      '<div class="field"><label>مكان الموقع على الخريطة</label>' +
      '<div id="st_fmap" class="tk-map" style="margin-top:0"></div>' +
      '<button type="button" class="btn ghost" data-st="myloc" style="margin-top:8px">اختر موقعي</button>' +
      '<div class="sub" id="st_point" style="margin-top:6px">' + (f.lat == null ? 'دوس على الخريطة تحدد مكان الموقع' : 'النقطة: <span dir="ltr" style="display:inline-block">' + f.lat.toFixed(5) + ', ' + f.lon.toFixed(5) + '</span>') + '</div></div>' +
      '<div class="field"><label for="st_fr">المنطقة</label>' +
      '<input id="st_fr" autocomplete="off" placeholder="مثال: Cairo" value="' + esc(f.r) + '"></div>' +
      '<div class="field"><label for="st_fs">المنطقة الفرعية</label>' +
      '<input id="st_fs" autocomplete="off" placeholder="مثال: Maadi" value="' + esc(f.s) + '"></div>' +
      '<div id="st_saveerr"></div>' +
      '<button type="button" class="btn" data-st="save"' + (S.saving ? ' disabled' : '') + '>' + (S.saving ? 'بنحفظ...' : 'احفظ اللوكيشن') + '</button>' +
      '<button type="button" class="btn ghost" data-st="back" style="margin-top:10px">→ رجوع للبحث</button>';
  }

  function html() {
    if (S.mode === 'add') return addFormHtml();
    return BACK + '<h1>Sites Location</h1>' +
      '<div class="field" style="margin-top:0"><label for="st_q">رقم الموقع</label>' +
      '<input id="st_q" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="مثال: 0001 أو 1" value="' + esc(S.q) + '"></div>' +
      '<div id="st_listwrap"></div>' +
      '<div id="st_out">' + resultHtml() + '</div>' +
      '<button type="button" class="btn ghost" data-st="add" style="margin-top:14px">＋ أضف لوكيشن الموقع</button>';
  }

  function paint() {
    var lw = document.getElementById('st_listwrap');
    if (lw) lw.innerHTML = listHtml();
    var o = document.getElementById('st_out');
    if (o) o.innerHTML = resultHtml();
    if (S.sel) drawMap();
  }

  function pick(n) {
    var hit = findRow(n);
    S.sel = hit;
    S.q = hit ? hit.n : S.q;
    S.hideList = true;
    var inp = document.getElementById('st_q');
    if (inp && hit) inp.value = hit.n;
    killMap();
    paint();
  }

  function rerender() { if (window.__app && window.__app.render) window.__app.render(); }

  /* ---------------- الحفظ ---------------- */
  /* زرار «اختر موقعي»: بياخد موقع الجهاز ويحطه على الخريطة */
  function myLocation() {
    var btn = document.querySelector('[data-st="myloc"]');
    var box = document.getElementById('st_saveerr');
    if (box) box.innerHTML = '';
    if (!navigator.geolocation) {
      showSaveErr('مقدرتش أجيب موقعك، اسمح للتطبيق بالموقع أو حدد على الخريطة.');
      return;
    }
    var label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'بجيب موقعك...'; }
    navigator.geolocation.getCurrentPosition(function (p) {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      var lat = p.coords.latitude, lon = p.coords.longitude;
      placeFormMarker(lat, lon);
      if (S.formMap) { try { S.formMap.setView([lat, lon], 17); } catch (e) {} }
    }, function () {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      showSaveErr('مقدرتش أجيب موقعك، اسمح للتطبيق بالموقع أو حدد على الخريطة.');
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }

  function save() {
    if (S.saving) return;
    var n = normNo(S.form.n);
    if (!n) { showSaveErr('اكتب رقم الموقع الأول.'); return; }
    if (!S.form.code) { showSaveErr('اكتب كود مسؤول السلامة.'); return; }
    if (S.form.lat == null || S.form.lon == null) { showSaveErr('دوس على الخريطة تحدد مكان الموقع.'); return; }
    if (findRow(n)) { showSaveErr('الرقم ده موجود بالفعل.'); return; }

    S.saving = true;
    var btn = document.querySelector('[data-st="save"]');
    if (btn) { btn.disabled = true; btn.textContent = 'بنحفظ...'; }
    locPost({ op: 'save', site_no: n, lat: S.form.lat, lon: S.form.lon, region: S.form.r, subregion: S.form.s }, S.form.code)
      .then(function (j) {
        S.saving = false;
        if (j && j.ok) {
          mergeAdded([j.item || { site_no: n, lat: S.form.lat, lon: S.form.lon, region: S.form.r, subregion: S.form.s }]);
          var row = findRow(n);
          S.mode = 'search'; S.q = row ? row.n : n; S.sel = row; S.hideList = true;
          S.form = { n: '', code: '', r: '', s: '', lat: null, lon: null };
          rerender();
          return;
        }
        if (j && j.error === 'badcode') { showSaveErr('الكود غلط، جرّب تاني.'); return; }
        if (j && j.error === 'exists') { showSaveErr('الرقم ده موجود بالفعل.'); return; }
        showSaveErr('مقدرناش نحفظ. جرّب تاني.');
      })
      .catch(function () { S.saving = false; showSaveErr('مقدرناش نوصل للسيرفر. جرّب تاني.'); });
  }

  function showSaveErr(msg) {
    var e = document.getElementById('st_saveerr');
    if (e) e.innerHTML = '<div class="issue bad" style="margin-top:10px"><b>' + esc(msg) + '</b></div>';
    var btn = document.querySelector('[data-st="save"]');
    if (btn) { btn.disabled = false; btn.textContent = 'احفظ اللوكيشن'; }
  }

  /* ---------------- الأحداث ---------------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-st]') : null;
    if (!t) return;
    var a = t.getAttribute('data-st');
    if (a === 'pick') pick(t.getAttribute('data-n') || '');
    else if (a === 'retry') { S.err = ''; load(); }
    else if (a === 'add') { S.mode = 'add'; S.form = { n: S.q || '', code: '', r: '', s: '', lat: null, lon: null }; S.saving = false; rerender(); }
    else if (a === 'back') { S.mode = 'search'; rerender(); }
    else if (a === 'myloc') myLocation();
    else if (a === 'save') save();
  });

  document.addEventListener('input', function (e) {
    if (!e.target) return;
    if (e.target.id === 'st_q') {
      S.q = e.target.value; S.sel = null; S.hideList = false; killMap(); paint();
    } else if (e.target.id === 'st_fn') { S.form.n = e.target.value; }
    else if (e.target.id === 'st_fcode') { S.form.code = e.target.value; }
    else if (e.target.id === 'st_fr') { S.form.r = e.target.value; }
    else if (e.target.id === 'st_fs') { S.form.s = e.target.value; }
  });

  window.SITES = {
    html: html,
    mount: function () {
      if (S.mode === 'add') { drawFormMap(); showPoint(); return; }
      load();
      var i = document.getElementById('st_q');
      if (i && !S.q) { try { i.focus(); } catch (e) {} }
      if (S.sel) drawMap();
    },
    leave: function () {
      killMap();
      if (S.formMap) { try { S.formMap.remove(); } catch (e) {} S.formMap = null; S.formMarker = null; }
      S.sel = null; S.q = ''; S.mode = 'search';
    }
  };
})();
