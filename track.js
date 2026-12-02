/* HOI Track: بيدوّر على عربية واحدة بس ويورّي موقعها على الخريطة.
   الكود بيتطلب كل مرة وبيفضل في الميموري بس: مفيش localStorage ولا IndexedDB ولا كوكيز.
   طبقة البيانات كلها في الدالتين trackVerify و trackFetch تحت. تبديل المصدر = سطر TRACK_SOURCE. */
(function () {
  'use strict';

  var TRACK_SOURCE = 'server';        // 'server' (دالة track-get) أو 'mock' (بيانات تجريبية)
  var TRACK_URL = 'https://ztujaicsydiewmfsmzyf.supabase.co/functions/v1/track-get';
  var REFRESH_MS = 60000;             // مرة كل 60 ثانية، لعربية واحدة بس
  var PENDING_POLL_MS = 3000;         // لسه مفيش بيانات: بنسأل تاني كل 3 ثواني
  var PENDING_MAX_MS = 30000;         // وبعد 30 ثانية بنوقف ونقول للمستخدم جرّب تاني
  /* الأكونتات اللي دالة track-get بتدوّر فيها بالترتيب: HOI ثم Cycle (Contractor 3) ثم DAM
     ثم أكونت اللوحة الواحدة 9353. أول أكونت يلاقي اللوحة هو اللي بيرجع، والاختيار ده جوّه الدالة. */

  /* ---------------- طبقة البيانات (المكان الوحيد اللي بيتبدّل) ---------------- */
  /* بترجع { ok:true } لو الكود صح، { ok:false, reason:'badcode'|'error' } غير كده */
  function trackVerify(code) {
    if (TRACK_SOURCE === 'mock') {
      return new Promise(function (res) { setTimeout(function () { res(code ? { ok: true } : { ok: false, reason: 'badcode' }); }, 250); });
    }
    return trackPost({ ping: true }, code).then(function (r) { return r.ok ? { ok: true } : r; });
  }
  /* بترجع { ok:true, found:true, lat, lon, time:ISO, speed:km/h, status:'moving'|'stopped'|'offline', account }
     أو { ok:true, found:false } لو العربية مش على أي أكونت
     أو { ok:true, pending:true } لو البوابة لسه ما جابتش بياناتها
     أو { ok:false, reason:'badcode'|'error' } */
  function trackFetch(plate, code) {
    if (TRACK_SOURCE === 'mock') return mockFetch(plate);
    return trackPost({ plate: plate }, code).then(function (r) {
      if (!r.ok) return r;
      var d = r.data || {};
      if (d.found === false) return d.pending ? { ok: true, pending: true } : { ok: true, found: false };
      var lat = Number(d.lat), lon = Number(d.lon);
      if (!isFinite(lat) || !isFinite(lon)) return { ok: false, reason: 'error' };
      return { ok: true, found: true, lat: lat, lon: lon, time: d.updated_at || '',
               speed: Number(d.speed) || 0, status: d.status || '', account: d.source_account || '' };
    });
  }
  function trackPost(body, code) {
    var ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    return fetch(TRACK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-officer-code': code },
      body: JSON.stringify(body),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      clearTimeout(tm);
      if (r.status === 401 || r.status === 403) return { ok: false, reason: 'badcode' };
      if (!r.ok) return { ok: false, reason: 'error' };
      return r.json().then(function (j) { return { ok: true, data: j }; }, function () { return { ok: false, reason: 'error' }; });
    }).catch(function () { clearTimeout(tm); return { ok: false, reason: 'error' }; });
  }

  /* بيانات تجريبية: كل أكونت فيه شريحة من اللوحات حسب آخر رقم، واللي آخر رقمه 9 مش في أي أكونت.
     نفس ترتيب الأكونتات اللي فوق: HOI الأول، وبعده Cycle و DAM و 9353. */
  function mockOwner(plate) {
    var digits = String(plate || '').replace(/\D/g, '');
    if (!digits) return '';
    var d = digits.charAt(digits.length - 1);
    if (d === '0' || d === '2' || d === '8') return 'HOI';
    if (d === '6' || d === '4') return 'Cycle';
    if (d === '7' || d === '5') return 'DAM';
    if (d === '3' || d === '1') return '9353';
    return '';
  }
  function mockFetch(plate) {
    return new Promise(function (res) {
      setTimeout(function () {
        var owner = mockOwner(plate);
        if (!owner) { res({ ok: true, found: false }); return; }
        var h = 0; for (var i = 0; i < plate.length; i++) h = (h * 31 + plate.charCodeAt(i)) % 100000;
        var t = Date.now() / 60000;
        var lat = 30.0444 + ((h % 200) - 100) / 4000 + Math.sin(t / 5) * 0.003;
        var lon = 31.2357 + ((h % 300) - 150) / 4000 + Math.cos(t / 5) * 0.003;
        var speed = (h % 4 === 0) ? 0 : 20 + (h % 70);
        var ageMin = (h % 5 === 1) ? 95 : (h % 7);
        res({ ok: true, found: true, account: owner, lat: lat, lon: lon,
              time: new Date(Date.now() - ageMin * 60000).toISOString(),
              speed: speed, status: ageMin > 30 ? 'offline' : (speed > 3 ? 'moving' : 'stopped') });
      }, 400);
    });
  }

  /* ---------------- الشاشة ---------------- */
  var T = fresh();
  function fresh() {
    return { code: '', unlocked: false, codeErr: '', busy: false, plate: '', res: null, err: '', timer: null,
             map: null, marker: null, shown: '', seq: 0, checking: false,
             polling: false, pollStart: 0, pollTimer: null, pendingTimeout: false };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var BACK = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>';
  var STATUS = { moving: ['ماشية', 'ok'], stopped: ['واقفة', 'warn'], offline: ['مش متصلة', 'bad'] };

  var SUG = null;                     // اقتراحات اللوحات = كل عربيات الماتريكس - في الميموري بس، مش بتتحفظ
  function carsPlates(recs) {
    var out = [];
    (recs || []).forEach(function (r) { if (r.group === 'Cars' && r.plate && out.indexOf(r.plate) < 0) out.push(r.plate); });
    return out;
  }
  /* لو الماتريكس متحمّل في الجلسة ناخده منه، وإلا بنجيبه بكود المسؤول نفسه (مش بنخزنه) */
  function loadSuggestions(code) {
    var local = [];
    try { local = carsPlates((window.__app && window.__app.matrixRecords) ? window.__app.matrixRecords() : []); } catch (e) {}
    if (local.length) { SUG = local; return; }
    var app = window.__app || {};
    if (!app.matrixUrl || !code) return;
    fetch(app.matrixUrl + '?data=matrix', { cache: 'no-store', headers: { 'x-officer-code': code, 'x-app-ver': app.appVer || '' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        var got = carsPlates(j && j.records);
        if (!got.length) return;
        SUG = got;
        liveSearch();
      })
      .catch(function () {});
  }
  function plateSuggestions() {
    if (SUG && SUG.length) return SUG.slice().sort();
    try { return carsPlates((window.__app && window.__app.matrixRecords) ? window.__app.matrixRecords() : []).sort(); } catch (e) { return []; }
  }
  /* توحيد الكتابة: أ/إ/آ/ا، ى/ي، ة/ه، ؤ/و، ئ/ي، أرقام عربي وهندي، والمسافات بتتجاهل */
  function normAr(v) {
    var s = String(v == null ? '' : v);
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); });
    s = s.replace(/[\u06F0-\u06F9]/g, function (c) { return String(c.charCodeAt(0) - 0x06F0); });
    s = s.replace(/[\u0623\u0625\u0622\u0671\u0621]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A');
    s = s.replace(/\u0629/g, '\u0647');
    s = s.replace(/\u0624/g, '\u0648');
    s = s.replace(/\u0626/g, '\u064A');
    s = s.replace(/[\u064B-\u0652\u0640]/g, '');
    s = s.replace(/\s+/g, '');
    return s;
  }
  /* لو اللي اتكتب مطابق لرقم في الماتريكس بعد التوحيد، بنبعت الرقم بكتابته الأصلية */
  function canonicalPlate(q) {
    var nq = normAr(q);
    if (!nq) return '';
    var all = plateSuggestions();
    for (var i = 0; i < all.length; i++) { if (normAr(all[i]) === nq) return all[i]; }
    return '';
  }
  /* بحث فوري: أي حرف أو رقم موجود في اللوحة، واللي بيبدأ بالكلام المكتوب بيطلع الأول */
  function plateMatches(q) {
    var nq = normAr(q);
    if (!nq) return [];
    var hits = [];
    plateSuggestions().forEach(function (p) {
      var np = normAr(p), at = np.indexOf(nq);
      if (at < 0) return;
      hits.push({ p: p, at: at, len: np.length });
    });
    hits.sort(function (a, b) { return (a.at - b.at) || (a.len - b.len) || a.p.localeCompare(b.p); });
    return hits.map(function (h) { return h.p; });
  }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    var age = Math.max(0, Math.round((Date.now() - d.getTime()) / 60000));
    var hh = d.getHours(), mm = ('0' + d.getMinutes()).slice(-2);
    var clock = ((hh % 12) || 12) + ':' + mm + (hh >= 12 ? ' م' : ' ص');
    var date = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    var rel = age < 1 ? 'دلوقتي' : (age < 60 ? 'من ' + age + ' دقيقة' : (age < 1440 ? 'من ' + Math.floor(age / 60) + ' ساعة' : 'من ' + Math.floor(age / 1440) + ' يوم'));
    return date + ' ' + clock + ' (' + rel + ')';
  }

  function gmapsUrl(r) {
    if (!r || !isFinite(r.lat) || !isFinite(r.lon)) return '';
    return 'https://www.google.com/maps?q=' + r.lat + ',' + r.lon;
  }
  function gmapsBtn(r) {
    var u = gmapsUrl(r);
    if (!u) return '';
    return '<a class="btn tk-gmaps" id="tk_gmaps" href="' + esc(u) + '" target="_blank" rel="noopener">افتح في جوجل ماب</a>';
  }

  function loadingHtml() {
    return '<div class="card tk-loading" id="tk_loading" style="margin-top:12px">' +
      '<span class="tk-spin" aria-hidden="true"></span>' +
      '<b>بجيبها…</b>' +
      '<span class="sub">بنسأل البوابة كل 3 ثواني لحد ما موقع العربية ييجي.</span>' +
      '</div>';
  }
  function timeoutHtml() {
    return '<div class="issue" style="margin-top:12px"><b>لسه مفيش بيانات للعربية دي</b>البوابة ما رجّعتش موقعها في 30 ثانية. جرّب تاني بعد شوية.</div>' +
      '<button type="button" class="btn" data-tk="retry" style="margin-top:10px">جرّب تاني</button>';
  }

  function resultHtml() {
    var r = T.res;
    if (T.busy && !r) return loadingHtml();
    if (T.err) return '<div class="issue bad" style="margin-top:12px"><b>' + esc(T.err) + '</b></div>';
    if (!r) return '';
    if (r.pending) return T.pendingTimeout ? timeoutHtml() : loadingHtml();
    if (!r.found) return '<div class="issue bad" style="margin-top:12px"><b>العربية دي مش موجودة على أكونتات الشركة</b></div>';
    var st = STATUS[r.status] || [r.status || '-', 'warn'];
    return '<div class="card tk-card" id="tk_card">' +
      '<div class="tk-row"><span class="tk-k">العربية</span><b id="tk_plate_out">' + esc(T.shown) + '</b></div>' +
      '<div class="tk-row"><span class="tk-k">الحالة</span><b class="tk-st ' + st[1] + '" id="tk_status">' + esc(st[0]) + '</b></div>' +
      '<div class="tk-row"><span class="tk-k">السرعة</span><b id="tk_speed">' + esc(Math.round(r.speed || 0)) + ' كم/س</b></div>' +
      '<div class="tk-row"><span class="tk-k">آخر تحديث</span><b id="tk_time">' + esc(fmtTime(r.time)) + '</b></div>' +
      '</div>' +
      '<div id="tk_map" class="tk-map"></div>' +
      gmapsBtn(r);
  }

  function html() {
    if (!T.unlocked) {
      return BACK + '<h1>HOI Track</h1>' + (TRACK_SOURCE === 'mock' ? '<div class="issue" style="margin:8px 0"><b>نسخة تجريبية</b>البيانات دي وهمية لحد ما نوصّل المصدر الحقيقي.</div>' : '') +
        '<div class="card">' +
        '<p>تتبّع عربية واحدة على الخريطة.</p>' +
        '<div class="field"><label for="tk_code">كود مسؤول السلامة</label>' +
        '<input id="tk_code" type="password" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="الكود"></div>' +
        (T.codeErr ? '<div class="issue bad"><b>' + esc(T.codeErr) + '</b></div>' : '') +
        '<button type="button" class="btn" data-tk="unlock"' + (T.busy ? ' disabled' : '') + '>' + (T.busy ? 'بنتأكد...' : 'فتح') + '</button>' +
        '</div>';
    }
    var sug = plateSuggestions();
    return BACK + '<h1>HOI Track</h1>' + (TRACK_SOURCE === 'mock' ? '<div class="issue" style="margin:8px 0"><b>نسخة تجريبية</b>البيانات دي وهمية لحد ما نوصّل المصدر الحقيقي.</div>' : '') +
      '<div class="field" style="margin-top:0"><label for="tk_plate">رقم العربية</label>' +
      '<input id="tk_plate" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="ف س ن 2358" value="' + esc(T.plate) + '">' +
      '<div id="tk_list" class="tk-list" style="display:none"></div></div>' +
      '<button type="button" class="btn" data-tk="go"' + (T.busy ? ' disabled' : '') + '>اعرض الموقع</button>' +
      '<div id="tk_out">' + resultHtml() + '</div>';
  }

  /* ---------------- الخريطة والتحديث ---------------- */
  function drawMap() {
    var el = document.getElementById('tk_map');
    if (!el || !T.res || !T.res.found) return;
    if (typeof L === 'undefined') { el.innerHTML = '<div class="issue" style="margin:0"><b>الخريطة مش متاحة دلوقتي</b>الإحداثيات: ' + esc(T.res.lat.toFixed(5)) + ', ' + esc(T.res.lon.toFixed(5)) + '</div>'; return; }
    killMap();
    T.map = L.map(el, { zoomControl: true, attributionControl: true }).setView([T.res.lat, T.res.lon], 15);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; OpenStreetMap' }).addTo(T.map);
    T.marker = L.marker([T.res.lat, T.res.lon], {
      icon: L.divIcon({ className: 'tk-pin', html: '<span></span>', iconSize: [26, 26], iconAnchor: [13, 13] })
    }).addTo(T.map);
    setTimeout(function () { if (T.map) T.map.invalidateSize(); }, 80);
  }
  function killMap() { if (T.map) { try { T.map.remove(); } catch (e) {} } T.map = null; T.marker = null; }
  function stopPoll() { if (T.pollTimer) { clearTimeout(T.pollTimer); T.pollTimer = null; } T.polling = false; }
  function stopTimer() { stopPoll(); if (T.timer) { clearTimeout(T.timer); T.timer = null; } T.seq++; }
  /* البوابة لسه ما جابتش البيانات: بنسأل كل 3 ثواني لحد 30 ثانية، والنتيجة بتظهر لوحدها */
  function startPoll() {
    stopPoll();
    T.polling = true; T.pollStart = Date.now(); T.pendingTimeout = false;
    T.pollTimer = setTimeout(pollPending, PENDING_POLL_MS);
  }
  function pollPending() {
    if (!T.polling) return;
    var my = T.seq;
    trackFetch(T.plate, T.code).then(function (r) {
      if (my !== T.seq || !T.polling) return;
      if (r && r.ok && r.found) { stopPoll(); T.res = r; T.shown = T.plate; paintOut(); drawMap(); schedule(); return; }
      if (r && r.ok && !r.pending) { stopPoll(); T.res = r; paintOut(); return; }
      if (Date.now() - T.pollStart >= PENDING_MAX_MS) { stopPoll(); T.pendingTimeout = true; paintOut(); return; }
      T.pollTimer = setTimeout(pollPending, PENDING_POLL_MS);
    });
  }
  function schedule() {
    stopTimer();
    var my = T.seq;
    T.timer = setTimeout(function () { if (my === T.seq) refresh(my); }, REFRESH_MS);
  }
  function refresh(my) {
    if (!T.shown) return;
    trackFetch(T.shown, T.code).then(function (r) {
      if (my !== T.seq) return;               // خرج من الشاشة أو بدّل العربية
      if (!r || !r.ok) { schedule(); return; }   // خطأ مؤقت: بنسيب المحاولة الجاية
      var wasFound = !!(T.res && T.res.found);
      if (!r.found) {
        killMap(); T.res = r; paintOut();
        if (r.pending) { startPoll(); return; }
        schedule(); return;
      }
      if (!wasFound) { T.res = r; paintOut(); drawMap(); schedule(); return; }
      T.res = r;
      var st = STATUS[r.status] || [r.status || '-', 'warn'];
      var set = function (id, v) { var e = document.getElementById(id); if (e) e.textContent = v; };
      set('tk_status', st[0]); set('tk_speed', Math.round(r.speed || 0) + ' كم/س'); set('tk_time', fmtTime(r.time));
      var gb = document.getElementById('tk_gmaps');
      if (gb && gmapsUrl(r)) gb.setAttribute('href', gmapsUrl(r));
      var se = document.getElementById('tk_status'); if (se) se.className = 'tk-st ' + st[1];
      if (T.map && T.marker) { T.marker.setLatLng([r.lat, r.lon]); T.map.panTo([r.lat, r.lon]); }
      schedule();
    });
  }

  function hideList() {
    var box = document.getElementById('tk_list');
    if (box) { box.innerHTML = ''; box.style.display = 'none'; }
    var go = document.querySelector('[data-tk="go"]');
    if (go) go.style.display = '';
  }
  /* القايمة تحت الخانة: بتتحدّث مع كل حرف */
  function liveSearch() {
    var inp = document.getElementById('tk_plate');
    var box = document.getElementById('tk_list');
    if (!inp || !box) return;
    var hits = plateMatches(inp.value);
    if (!hits.length) { hideList(); return; }
    var show = hits.slice(0, 10), one = hits.length === 1;
    box.innerHTML = show.map(function (p) {
      return '<button type="button" class="tk-item' + (one ? ' tk-one' : '') + '" data-tk="pick" data-plate="' + esc(p) + '">' +
        (one ? 'اعرض موقع ' : '') + '<bdi>' + esc(p) + '</bdi></button>';
    }).join('') + (hits.length > show.length ? '<div class="tk-more">في ' + (hits.length - show.length) + ' كمان، كمّل كتابة</div>' : '');
    box.style.display = 'block';
    /* لو النتيجة واحدة بس، زرار النتيجة بيعمل نفس الشغل فبنخفي الزرار العام */
    var go = document.querySelector('[data-tk="go"]');
    if (go) go.style.display = one ? 'none' : '';
  }

  function lookup() {
    var inp = document.getElementById('tk_plate');
    var plate = (inp ? inp.value : T.plate).trim();
    if (!plate) return;
    var canon = canonicalPlate(plate);
    if (canon) { plate = canon; if (inp) inp.value = canon; }
    T.plate = plate;
    hideList();
    stopTimer(); killMap();
    T.busy = true; T.res = null; T.err = ''; T.shown = '';
    var my = ++T.seq;
    paintOut();
    trackFetch(plate, T.code).then(function (r) {
      if (my !== T.seq) return;
      T.busy = false;
      if (!r || !r.ok) {
        if (r && r.reason === 'badcode') { T.unlocked = false; T.code = ''; T.codeErr = 'الكود غلط'; rerender(); return; }
        T.err = 'مقدرناش نوصل للخدمة. جرّب تاني بعد شوية.'; T.res = null; paintOut(); return;
      }
      T.res = r; T.shown = plate; T.pendingTimeout = false; paintOut();
      if (r.found) { drawMap(); schedule(); } else if (r.pending) { startPoll(); }
    });
  }
  function paintOut() {
    var o = document.getElementById('tk_out'); if (o) o.innerHTML = resultHtml();
    var b = document.querySelector('[data-tk="go"]'); if (b) b.disabled = T.busy;
    if (T.res && T.res.found) drawMap();
  }
  function rerender() { if (window.__app && window.__app.render) window.__app.render(); }

  function unlock() {
    var inp = document.getElementById('tk_code');
    var code = inp ? inp.value.trim() : '';
    if (!code || T.busy) return;
    T.busy = true; T.codeErr = ''; rerender();
    trackVerify(code).then(function (r) {
      T.busy = false;
      if (r && r.ok) { T.code = code; T.unlocked = true; T.codeErr = ''; loadSuggestions(code); }
      else { T.code = ''; T.codeErr = (r && r.reason === 'error') ? 'مقدرناش نوصل للخدمة. جرّب تاني.' : 'الكود غلط'; }
      rerender();
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-tk]'); if (!t) return;
    var a = t.getAttribute('data-tk');
    if (a === 'unlock') unlock();
    else if (a === 'pick') {
      var p = t.getAttribute('data-plate') || '';
      var pi = document.getElementById('tk_plate');
      if (pi) pi.value = p;
      T.plate = p; hideList(); lookup();
    } else if (a === 'go' || a === 'retry') lookup();
  });
  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'tk_plate') liveSearch();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    if (e.target && e.target.id === 'tk_code') { e.preventDefault(); unlock(); }
    else if (e.target && e.target.id === 'tk_plate') { e.preventDefault(); lookup(); }
  });

  window.TRACK = {
    html: html,
    /* بعد ما الشاشة تترسم */
    mount: function () {
      var c = document.getElementById('tk_code'); if (c && !T.codeErr) { try { c.focus(); } catch (e) {} }
      if (T.res && T.res.found) drawMap();
    },
    /* لما يخرج من القسم: وقّف التحديث وامسح الكود والنتيجة كلها */
    leave: function () {
      if (!T.code && !T.timer && !T.map && !T.res && !T.plate) return;
      stopTimer(); killMap(); T = fresh();
    }
  };
})();
