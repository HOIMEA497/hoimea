/* HOI Awareness — قسم فيديوهات التوعية
   ------------------------------------------------------------------
   المحتوى بيتقرأ من awareness.json (شكله):
   {
     "videos": [
       { "title": "…", "kind": "file",    "url": "https://…/awareness/x.mp4", "poster": "https://…/x.jpg", "desc": "…" },
       { "title": "…", "kind": "youtube", "url": "https://youtu.be/XXXXXXXXXXX", "desc": "…" }
     ]
   }
   kind اختياري: لو مش مكتوب بيتحدد من اللينك (يوتيوب أو ملف).
   الملفات بتشتغل streaming من غير ما تتحمل كاملة: preload="metadata".
   ------------------------------------------------------------------ */
window.AWARENESS = (function () {
  var DATA = null, CUR = -1, BOUND = false, WAIT = false;

  function s(v) { return String(v == null ? '' : v); }
  function esc2(v) { return (typeof esc === 'function') ? esc(v) : s(v).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function ytId(v) {
    if (v.youtubeId) return s(v.youtubeId).trim();
    var u = s(v.url || v.src);
    var m = u.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([A-Za-z0-9_-]{6,})/);
    return m ? m[1] : '';
  }
  function kindOf(v) {
    var k = s(v.kind || v.type).toLowerCase();
    if (k === 'youtube' || k === 'yt') return 'youtube';
    if (k === 'file' || k === 'mp4' || k === 'video') return 'file';
    return ytId(v) ? 'youtube' : 'file';
  }

  function load() {
    if (DATA !== null || WAIT) return;
    WAIT = true;
    fetch('awareness.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : { videos: [] }; })
      .then(function (j) { DATA = (j && j.videos) || []; })
      .catch(function () { DATA = DATA || []; })
      .then(function () {
        WAIT = false;
        if (window.state && state.screen === 'awareness') render();
      });
  }

  function thumb(v) {
    var id = ytId(v), p = s(v.poster || v.thumb);
    if (!p && id) p = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
    var st = p ? ' style="background-image:url(&quot;' + esc2(p) + '&quot;)"' : '';
    return '<span class="aw-thumb"' + st + '><span class="aw-play">▶</span></span>';
  }

  function player(v) {
    var k = kindOf(v), id = ytId(v), inner = '';
    if (k === 'youtube' && id) {
      inner = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc2(id) + '?rel=0&playsinline=1" title="' + esc2(v.title) + '"' +
        ' allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"' +
        ' allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    } else {
      var src = s(v.url || v.src), post = s(v.poster || v.thumb);
      inner = '<video controls playsinline preload="metadata"' + (post ? ' poster="' + esc2(post) + '"' : '') +
        ' src="' + esc2(src) + '"></video>';
    }
    var yt = (k === 'youtube' && id)
      ? '<div class="btn-row" style="margin-top:10px"><a class="btn ghost" style="min-height:40px;text-decoration:none;display:flex;align-items:center;justify-content:center" href="https://www.youtube.com/watch?v=' + esc2(id) + '" target="_blank" rel="noopener">افتح على يوتيوب</a></div>'
      : '';
    return '<div class="aw-player">' + inner + '<button type="button" class="aw-close" data-aw="close" aria-label="قفل">✕</button></div>' +
      '<div class="card"><b>' + esc2(v.title || 'فيديو') + '</b>' +
      (v.desc ? '<p class="sub" style="margin:6px 0 0">' + esc2(v.desc) + '</p>' : '') + yt + '</div>';
  }

  function html() {
    load();
    var h = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>' +
      '<h1>HOI Awareness</h1>';
    if (DATA === null) return h + '<div class="card"><p class="sub" style="margin:0">بنجهّز الفيديوهات...</p></div>';
    if (CUR >= 0 && DATA[CUR]) h += player(DATA[CUR]);
    if (!DATA.length) return h + '<div class="card"><p class="sub" style="margin:0">مفيش فيديوهات لسه.</p></div>';
    h += '<div class="aw-list">';
    for (var i = 0; i < DATA.length; i++) {
      var v = DATA[i] || {};
      h += '<button type="button" class="aw-row' + (i === CUR ? ' on' : '') + '" data-aw="' + i + '">' + thumb(v) +
        '<span class="aw-meta"><b>' + esc2(v.title || ('فيديو ' + (i + 1))) + '</b>' +
        (v.desc ? '<span class="sub">' + esc2(v.desc) + '</span>' : '') +
        '<span class="aw-badge">' + (kindOf(v) === 'youtube' ? 'يوتيوب' : 'فيديو') + '</span>' +
        '</span></button>';
    }
    h += '</div>';
    return h;
  }

  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-aw]') : null;
    if (!t) return;
    var v = t.getAttribute('data-aw');
    if (v === 'close') { CUR = -1; render(); return; }
    var i = parseInt(v, 10);
    if (!isNaN(i) && DATA && DATA[i]) { CUR = i; render(); }
  }
  function mount() {
    if (!BOUND) { document.addEventListener('click', onClick, true); BOUND = true; }
  }
  function leave() {
    if (BOUND) { document.removeEventListener('click', onClick, true); BOUND = false; }
    CUR = -1;
  }
  return { html: html, mount: mount, leave: leave, count: function () { return DATA ? DATA.length : -1; } };
})();
