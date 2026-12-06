/* HOI Awareness — قسم فيديوهات التوعية
   ------------------------------------------------------------------
   المحتوى بيتقرأ من awareness.json (شكله):
   {
     "videos": [
       { "title": "…", "youtubeId": "XXXXXXXXXXX", "desc": "…" },
       { "title": "…", "url": "https://youtu.be/XXXXXXXXXXX", "desc": "…" },
       { "title": "…", "kind": "file", "url": "https://…/x.mp4", "poster": "https://…/x.jpg" }
     ]
   }
   kind اختياري: لو مش مكتوب بيتحدد من اللينك (يوتيوب أو ملف).
   الملفات بتشتغل streaming من غير ما تتحمل كاملة: preload="metadata".
   ------------------------------------------------------------------ */
window.AWARENESS = (function () {
  var DATA = null, ERR = '', CUR = -1, BOUND = false, WAIT = false, TMO = null, CHECK = null;

  function s(v) { return String(v == null ? '' : v); }
  function esc2(v) { return (typeof esc === 'function') ? esc(v) : s(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function ytId(v) {
    if (!v || typeof v !== 'object') return '';
    if (v.youtubeId) return s(v.youtubeId).trim();
    var u = s(v.url || v.src);
    var m = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function kindOf(v) {
    var k = s(v && (v.kind || v.type)).toLowerCase();
    if (k === 'youtube' || k === 'yt') return 'youtube';
    if (k === 'file' || k === 'mp4' || k === 'video') return 'file';
    return ytId(v) ? 'youtube' : 'file';
  }
  function watchUrl(id) { return 'https://www.youtube.com/watch?v=' + encodeURIComponent(id); }

  /* سبب إن اللينك مش صالح — فاضي يعني اللينك سليم */
  function badReason(v) {
    var k = kindOf(v), id = ytId(v), src = s(v && (v.url || v.src));
    if (k === 'youtube') return id ? '' : 'لينك الفيديو مش مظبوط.';
    if (/youtu\.?be/i.test(src)) return 'لينك الفيديو مش مظبوط.';
    if (!/^https?:\/\/\S+$/i.test(src)) return 'لينك الفيديو مش مظبوط.';
    return '';
  }

  /* ---------- تحميل القائمة ---------- */
  function load() {
    if (DATA !== null || WAIT || ERR) return;
    WAIT = true;
    fetch('awareness.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !Array.isArray(j.videos)) throw new Error('bad json');
        DATA = j.videos.filter(function (v) { return v && typeof v === 'object'; });
      })
      .catch(function () { DATA = null; ERR = 'تعذر تحميل قائمة الفيديوهات'; })
      .then(function () {
        WAIT = false;
        if (window.state && state.screen === 'awareness') render();
      });
  }
  function retry() { ERR = ''; DATA = null; WAIT = false; CUR = -1; CHECK = null; load(); render(); }

  /* ---------- الحالات ---------- */
  function loadingCard() {
    return '<div class="card"><p class="sub" style="margin:0">بنجهّز الفيديوهات...</p></div>';
  }
  function errCard() {
    return '<div class="card"><b>مش قادرين نحمّل الفيديوهات</b>' +
      '<p class="sub" style="margin:6px 0 12px">اتأكد إن النت شغال وجرّب تاني. لو المشكلة فضلت، كلّم مسؤول السلامة.</p>' +
      '<button type="button" class="btn" data-aw="retry">إعادة المحاولة</button></div>';
  }
  function emptyCard() {
    return '<div class="card"><p class="sub" style="margin:0">مفيش فيديوهات لسه.</p></div>';
  }

  /* ---------- المشغّل ---------- */
  function errBox(msg, url) {
    return '<div class="aw-errbox">' +
      '<div class="aw-errmsg">' + esc2(msg) + '</div>' +
      (url ? '<a class="btn" href="' + esc2(url) + '" target="_blank" rel="noopener">افتح على يوتيوب</a>' : '') +
      '</div>';
  }
  function player(v) {
    var k = kindOf(v), id = ytId(v), src = s(v && (v.url || v.src));
    var open = (k === 'youtube' && id) ? watchUrl(id) : '';
    var inner = '', bad = '';

    bad = badReason(v);
    if (!bad && k === 'youtube' && CHECK && CHECK.id === id && CHECK.state === 'bad') {
      bad = 'الفيديو مش متاح — ممكن يكون اتشال أو اللينك غلط.';
    }

    if (bad) {
      inner = errBox(bad, open);
    } else if (k === 'youtube') {
      inner = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc2(id) + '?rel=0&playsinline=1" title="' + esc2(v.title) + '"' +
        ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"' +
        ' allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' + errBox('مش قادرين نفتح الفيديو جوه التطبيق.', open);
    } else {
      var post = s(v.poster || v.thumb);
      inner = '<video controls playsinline preload="metadata"' + (post ? ' poster="' + esc2(post) + '"' : '') +
        ' src="' + esc2(src) + '"></video>' + errBox('مش قادرين نفتح الفيديو جوه التطبيق.', '');
    }

    return '<div class="aw-player">' + inner +
      '<button type="button" class="aw-close" data-aw="close" aria-label="قفل">✕</button></div>' +
      '<div class="card"><b>' + esc2((v && v.title) || 'فيديو') + '</b>' +
      (v && v.desc ? '<p class="sub" style="margin:6px 0 0">' + esc2(v.desc) + '</p>' : '') +
      (open ? '<div class="btn-row" style="margin-top:10px"><a class="btn ghost" style="min-height:40px;text-decoration:none;display:flex;align-items:center;justify-content:center" href="' + esc2(open) + '" target="_blank" rel="noopener">افتح على يوتيوب</a></div>' : '') +
      '</div>';
  }

  /* ---------- القائمة ---------- */
  function thumb(v) {
    var id = ytId(v), p = s(v && (v.poster || v.thumb));
    if (!p && id) p = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
    var st = p ? ' style="background-image:url(&quot;' + esc2(p) + '&quot;)"' : '';
    return '<span class="aw-thumb"' + st + '><span class="aw-play">▶</span></span>';
  }
  function row(v, i) {
    try {
      var k = kindOf(v), broken = !!badReason(v);
      return '<button type="button" class="aw-row' + (i === CUR ? ' on' : '') + '" data-aw="' + i + '">' + thumb(v) +
        '<span class="aw-meta"><b>' + esc2((v && v.title) || ('فيديو ' + (i + 1))) + '</b>' +
        (v && v.desc ? '<span class="sub">' + esc2(v.desc) + '</span>' : '') +
        '<span class="aw-badge' + (broken ? ' bad' : '') + '">' + (broken ? 'لينك غلط' : (k === 'youtube' ? 'يوتيوب' : 'فيديو')) + '</span>' +
        '</span></button>';
    } catch (e) {
      return '<div class="aw-row"><span class="aw-meta"><b>فيديو مش مظبوط في القائمة</b></span></div>';
    }
  }

  function html() {
    load();
    var h = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>' +
      '<h1>HOI Awareness</h1>';
    if (ERR) return h + errCard();
    if (DATA === null) return h + loadingCard();
    if (CUR >= 0 && DATA[CUR]) h += player(DATA[CUR]);
    if (!DATA.length) return h + emptyCard();
    h += '<div class="aw-list">';
    for (var i = 0; i < DATA.length; i++) h += row(DATA[i], i);
    h += '</div>';
    return h;
  }

  /* ---------- تشغيل الفيديو + فحص اللينك ---------- */
  function openVideo(i) {
    var v = DATA && DATA[i];
    if (!v) return;
    CUR = i; CHECK = null; render();
    var k = kindOf(v), id = ytId(v);
    if (k !== 'youtube' || !id) return;
    CHECK = { id: id, state: 'pending' };
    // فحص سريع: يوتيوب بيرد 404 لو الفيديو مش موجود و401 لو خاص
    fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent(watchUrl(id)) + '&format=json', { cache: 'no-store' })
      .then(function (r) { CHECK = { id: id, state: r.ok ? 'ok' : 'bad' }; })
      .catch(function () { CHECK = { id: id, state: 'ok' }; }) /* الفحص نفسه مش راضي: جرّب الـembed عادي */
      .then(function () {
        if (CHECK && CHECK.state === 'bad' && window.state && state.screen === 'awareness' && CUR === i) render();
      });
  }

  /* ---------- حماية من مشغّل فاضي ---------- */
  function showFail() {
    var p = document.querySelector('.aw-player');
    if (!p) return;
    var box = p.querySelector('.aw-errbox');
    var f = p.querySelector('iframe,video');
    if (box) box.hidden = false;
    if (f) f.style.display = 'none';
  }
  function armGuard() {
    if (TMO) { clearTimeout(TMO); TMO = null; }
    var p = document.querySelector('.aw-player');
    if (!p) return;
    var f = p.querySelector('iframe,video');
    if (!f) return;
    var box = p.querySelector('.aw-errbox');
    if (box) box.hidden = true;
    var ok = false;
    f.addEventListener('load', function () { ok = true; });
    f.addEventListener('loadedmetadata', function () { ok = true; });
    f.addEventListener('error', showFail);
    TMO = setTimeout(function () { if (!ok) showFail(); }, 9000);
  }

  /* ---------- الأحداث ---------- */
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-aw]') : null;
    if (!t) return;
    var v = t.getAttribute('data-aw');
    if (v === 'close') { CUR = -1; CHECK = null; render(); return; }
    if (v === 'retry') { retry(); return; }
    var i = parseInt(v, 10);
    if (!isNaN(i)) openVideo(i);
  }
  function mount() {
    if (!BOUND) { document.addEventListener('click', onClick, true); BOUND = true; }
    armGuard();
  }
  function leave() {
    if (BOUND) { document.removeEventListener('click', onClick, true); BOUND = false; }
    if (TMO) { clearTimeout(TMO); TMO = null; }
    CUR = -1; CHECK = null;
  }
  return { html: html, mount: mount, leave: leave, count: function () { return DATA ? DATA.length : -1; } };
})();
