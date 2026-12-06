'use strict';
/* ============================================================
   pdf.js - تقرير PDF جوه التطبيق، نفس شكل تقرير الإكسل بالظبط.
   كل صفحة بتترسم على canvas (عربي RTL مضبوط من المتصفح) وبعدين
   بتتحول لصورة JPEG بتتحط في ملف PDF بسيط. النتيجة ملف واحد بيفتح
   على أي تليفون من غير أي برنامج.
   ============================================================ */

var ReportPdf = (function () {

  var W = 842, H = 595;          /* A4 أفقي بالنقط */
  var M = 24;                    /* الهوامش */
  var K = 2;                     /* دقة الرسم (2x) */
  var CW = W - M * 2;            /* عرض المحتوى */

  var NAVY = '#0B3A66', BLUE = '#0B5FA5', LIGHT = '#E8F0F8', LABELBG = '#F2F4F7';
  var BORDER = '#B7C2CC', TEXT = '#1F2933', GRAY = '#5B6B7B', YELLOW = '#FFF2A8';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';

  var S = null;                   /* state التطبيق */

  function newPage() {
    var c = document.createElement('canvas');
    c.width = W * K; c.height = H * K;
    var g = c.getContext('2d');
    g.scale(K, K);
    g.direction = 'rtl';
    g.textBaseline = 'middle';
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, W, H);
    return { canvas: c, g: g, y: M };
  }

  function font(g, size, bold) { g.font = (bold ? 'bold ' : '') + size + 'px ' + FONT; }

  function text(g, s, x, y, size, color, align, bold) {
    font(g, size, bold);
    g.fillStyle = color || TEXT;
    g.textAlign = align || 'right';
    g.fillText(String(s == null ? '' : s), x, y);
  }

  function wrap(g, s, maxW, size, bold) {
    font(g, size, bold);
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }

  function box(g, x, y, w, h, fill, stroke) {
    if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = 0.6; g.strokeRect(x + 0.3, y + 0.3, w - 0.6, h - 0.6); }
  }

  function bar(g, y, h, label, sub) {
    box(g, M, y, CW, h, NAVY);
    text(g, label, M + CW - 10, y + h / 2 + 0.5, h > 28 ? 15 : 11, '#FFFFFF', 'right', true);
    if (sub) text(g, sub, M + 10, y + h / 2 + 0.5, 8.5, '#D8E4F0', 'left');
  }

  function ensure(st, need) {
    return st.y + need > H - M - 40;
  }

  function footer(state, pageNo, total) {
    text(state.g, 'HOIMEA  ·  صفحة ' + pageNo, W - M, H - 14, 7.5, GRAY, 'right');
    text(state.g, 'الصور الأصلية زي ما الكاميرا طلعتها · sha256 في INDEX.txt', M, H - 14, 7.5, GRAY, 'left');
  }

  /* ---------- بلوك بيانات الموقع ---------- */
  function headerBlock(state) {
    var g = state.g, m = S.meta;
    bar(g, state.y, 34, 'HOI Report');
    state.y += 34;
    text(g, pkgFolderName(), W / 2, state.y + 8, 9, GRAY, 'center');
    state.y += 18;

    var labW = 128, valW = (CW - labW * 2) / 2;
    function pair(l1, v1, l2, v2) {
      var y = state.y, h = 24;
      /* من اليمين: ليبل 1، قيمة 1، ليبل 2، قيمة 2 */
      var x = M + CW;
      box(g, x - labW, y, labW, h, LABELBG, BORDER); text(g, l1, x - 6, y + h / 2, 9.5, TEXT, 'right', true);
      x -= labW;
      box(g, x - valW, y, valW, h, '#FFFFFF', BORDER); text(g, v1 || '-', x - 6, y + h / 2, 9.5, TEXT, 'right');
      x -= valW;
      box(g, x - labW, y, labW, h, LABELBG, BORDER); text(g, l2, x - 6, y + h / 2, 9.5, TEXT, 'right', true);
      x -= labW;
      box(g, x - valW, y, valW, h, '#FFFFFF', BORDER); text(g, v2 || '-', x - 6, y + h / 2, 9.5, TEXT, 'right');
      state.y += h;
    }
    function full(l1, v1) {
      var y = state.y, h = 24;
      var x = M + CW;
      box(g, x - labW, y, labW, h, LABELBG, BORDER); text(g, l1, x - 6, y + h / 2, 9.5, TEXT, 'right', true);
      x -= labW;
      box(g, x - (CW - labW), y, CW - labW, h, '#FFFFFF', BORDER);
      var lines = wrap(g, v1 || '-', CW - labW - 12, 9.5);
      text(g, lines[0], x - 6, y + h / 2, 9.5, TEXT, 'right');
      state.y += h;
    }
    pair('مسؤول السلامة', m.officer, 'تاريخ الزيارة', fmtDate(m.date || todayISO()));
    pair('رقم الموقع', m.siteName, 'القسم', m.section);
    pair('المحافظة', m.gov, 'النشاط', m.activity);
    full('المقاول', m.contractor);
    pair('نوع الموقع', m.type, 'اسم المهندس', m.engineer);
    full('الفريق الموجود بالموقع', m.team);
    pair('السواق', m.driver, 'رقم اللوحة', m.plate);
    full('ملاحظة عامة', (S.globalNote || '').trim());
    state.y += 8;
  }

  /* ---------- ملخص الملاحظات ---------- */
  function summaryBlock() {
    var g = state.g;
    bar(g, state.y, 22, 'ملخص الملاحظات');
    state.y += 22;
    var lines = [];
    STEPS.forEach(function (st) {
      var n = countFor(st.id), sk = skipFor(st.id);
      if (sk.length) {
        sk.forEach(function (k) {
          lines.push({ t: 'لا يوجد عمل · ' + st.title + ' (' + st.folder + '): ' + k.label + '  —  ' + (S.meta.officer || '-') + '  ' + Helpers.stampText(k.ts), warn: true });
        });
      } else if (n < st.min) {
        lines.push({ t: 'ناقص · ' + st.title + ' (' + st.folder + '): ' + n + ' من ' + st.min + ' صورة', warn: false });
      }
    });
    STEPS.forEach(function (st) {
      var ck = S.checks[st.id] || {};
      (st.checks || []).forEach(function (c) {
        if (ck[c.id] === false) lines.push({ t: 'مشكلة · ' + st.title + ': ' + c.q, warn: true });
      });
    });
    STEPS.forEach(function (st) {
      if (S.notes[st.id] && S.notes[st.id].trim()) lines.push({ t: 'ملاحظة · ' + st.title + ': ' + S.notes[st.id].trim(), warn: true });
    });
    if (!lines.length) lines.push({ t: 'كل الخطوات المطلوبة كاملة وكل التأكيدات تمام.', warn: false });

    lines.forEach(function (ln) {
      var wrapped = wrap(g, ln.t, CW - 12, 9);
      var h = Math.max(18, wrapped.length * 12 + 6);
      if (state.y > M + 2 && ensure(state, h)) { nextPage(); summaryBar(); g = state.g; }
      box(g, M, state.y, CW, h, ln.warn ? YELLOW : '#FFFFFF', BORDER);
      for (var i = 0; i < wrapped.length; i++) {
        text(g, wrapped[i], M + CW - 6, state.y + 9 + i * 12, 9, TEXT, 'right');
      }
      state.y += h;
    });
    state.y += 8;
  }

  function summaryBar() {
    bar(state.g, state.y, 22, 'ملخص الملاحظات (تكملة)');
    state.y += 22;
  }

  /* ---------- صور ---------- */
  async function photoRow(group, slotCount) {
    var slotW = CW / slotCount;
    var maxH = 150, maxW = slotW - 8;
    var imgs = [];
    for (var i = 0; i < group.length; i++) {
      var sh = group[i];
      var bmp = null;
      try { bmp = await createImageBitmap(sh.prev || sh.stamp || sh.blob); } catch (e) { bmp = null; }
      imgs.push({ sh: sh, bmp: bmp });
    }
    var drawH = 0;
    var sizes = imgs.map(function (it) {
      if (!it.bmp) return { w: 0, h: 0 };
      var r = it.bmp.height / it.bmp.width;
      var w = maxW, h = w * r;
      if (h > maxH) { h = maxH; w = h / r; }
      drawH = Math.max(drawH, h);
      return { w: w, h: h };
    });
    drawH = Math.max(60, drawH);

    /* ارتفاع الصف: صورة + كابشن */
    if (state.y > M + 2 && ensure(state, drawH + 30)) nextPage();

    var g = state.g;
    var y = state.y;
    for (var s = 0; s < slotCount; s++) {
      var x = M + CW - s * slotW;             /* من اليمين للشمال */
      box(g, x - slotW, y, slotW, drawH, '#FFFFFF', BORDER);
      if (s < imgs.length && imgs[s].bmp) {
        var sz = sizes[s];
        var ix = x - slotW + (slotW - sz.w) / 2;
        var iy = y + (drawH - sz.h) / 2;
        g.drawImage(imgs[s].bmp, ix, iy, sz.w, sz.h);
      }
    }
    state.y += drawH;

    /* كابشن */
    var ch = 26;
    for (var c = 0; c < slotCount; c++) {
      var cx = M + CW - c * slotW;
      box(g, cx - slotW, state.y, slotW, ch, '#FFFFFF', BORDER);
      if (c < group.length) {
        var nm = group[c].name;
        text(g, nm.length > 30 ? nm.slice(0, 28) + '…' : nm, cx - slotW / 2, state.y + 8, 7.5, GRAY, 'center');
        text(g, Helpers.stampText(group[c].ts), cx - slotW / 2, state.y + 18, 7.5, GRAY, 'center');
      }
    }
    state.y += ch;
    imgs.forEach(function (it) { if (it.bmp && it.bmp.close) it.bmp.close(); });
  }

  async function stepBlock(st) {
    var g = state.g;
    var n = countFor(st.id), sk = skipFor(st.id);
    var status = sk.length
      ? ('لا يوجد عمل: ' + sk.map(function (k) { return k.label; }).join(' + '))
      : ('المطلوب ' + st.min + ' · المتصور ' + n + (n < st.min ? ' · ناقص' : ' · تمام'));
    var titleLines = wrap(g, st.title + '   ·   ' + status, CW - 14, 10, true);
    var th = Math.max(20, titleLines.length * 13 + 8);
    var shots = shotsFor(st.id).slice().sort(function (a, b) { return a.ts - b.ts; });
    var note = (S.notes[st.id] || '').trim();
    var noteLines = note ? wrap(g, 'ملاحظة: ' + note, CW - 12, 9) : [];
    var noteH = note ? Math.max(18, noteLines.length * 12 + 6) : 0;

    /* التقدير: عنوان + أول صف صور + كابشن + ملاحظة */
    var need = th + (shots.length ? 150 + 26 : 20) + noteH;
    if (state.y > M + 2 && ensure(state, need)) nextPage();
    g = state.g;

    box(g, M, state.y, CW, th, LIGHT, BORDER);
    for (var i = 0; i < titleLines.length; i++) text(g, titleLines[i], M + CW - 7, state.y + 10 + i * 13, 10, '#0B3A66', 'right', true);
    state.y += th;

    if (!shots.length) {
      box(g, M, state.y, CW, 20, '#FFFFFF', BORDER);
      text(g, sk.length ? 'لا يوجد صور · الحالة متسجلة كإقرار في التقرير' : 'لا يوجد صور', M + CW - 7, state.y + 10, 9, GRAY, 'right');
      state.y += 20;
    } else {
      for (var p = 0; p < shots.length; p += 3) {
        var group = shots.slice(p, p + 3);
        var singleGroup = shots.length <= 3;
        var slotCount = group.length === 1 ? (singleGroup ? 1 : 3)
          : (group.length === 2 ? (singleGroup ? 2 : 3) : 3);
        await photoRow(group, slotCount);
      }
    }

    if (note) {
      if (state.y > M + 2 && ensure(state, noteH)) nextPage();
      g = state.g;
      box(g, M, state.y, CW, noteH, YELLOW, BORDER);
      for (var j = 0; j < noteLines.length; j++) text(g, noteLines[j], M + CW - 6, state.y + 9 + j * 12, 9, TEXT, 'right');
      state.y += noteH;
    }
  }

  /* ---------- إدارة الصفحات ---------- */
  var pages = [], state = null;

  var encs = [], onEnc = null;
  /* الصفحة لما تخلص: الفوتر بيتحط (مش بيعتمد على عدد الصفحات) وترميز الـJPEG يبدأ فوراً
     في الخلفية، فبيتوازى مع رسم الصفحات اللي بعدها */
  function flush(s) {
    if (s && s.canvas) {
      pages.push(s.canvas);
      footer(s, pages.length);
      encs.push(new Promise(function (res) {
        s.canvas.toBlob(function (b) { if (onEnc) onEnc(); res(b); }, 'image/jpeg', 0.82);
      }));
    }
  }

  function startPage() {
    state = newPage();
    return state;
  }

  function nextPage() {
    flush(state);
    startPage();
  }

  /* ---------- PDF ---------- */
  function str(s) { return new TextEncoder().encode(s); }

  async function makePdf(canvases, wPt, hPt, onProg) {
    var chunks = [], len = 0;
    function push(u8) { chunks.push(u8); len += u8.length; }
    function pushStr(s) { push(str(s)); }

    var n = canvases.length;
    /* ترميز كل الصفحات JPEG مع بعض (المتصفح بيوزعها على أكتر من نواة)، بدل صفحة ورا صفحة */
    var blobs = await Promise.all(encs);
    if (onProg) onProg(1);
    var objCount = 2 + n * 3;
    var offsets = new Array(objCount + 1).fill(0);

    pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

    function startObj(num, dict) {
      offsets[num] = len;
      pushStr(num + ' 0 obj\n' + dict + (/\n$/.test(dict) ? '' : '\n'));
    }
    function endObj() { pushStr('endobj\n'); }

    /* 1: catalog, 2: pages */
    startObj(1, '<< /Type /Catalog /Pages 2 0 R >>'); endObj();
    var kids = [];
    for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    startObj(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>'); endObj();

    for (var k = 0; k < n; k++) {
      var pageNum = 3 + k * 3, contentNum = pageNum + 1, imgNum = pageNum + 2;
      var blob = blobs[k];
      var bytes = new Uint8Array(await blob.arrayBuffer());
      var cw = canvases[k].width, ch = canvases[k].height;

      startObj(pageNum, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + wPt + ' ' + hPt + ']' +
        ' /Resources << /XObject << /Im0 ' + imgNum + ' 0 R >> >> /Contents ' + contentNum + ' 0 R >>'); endObj();

      var stream = 'q ' + wPt + ' 0 0 ' + hPt + ' 0 0 cm /Im0 Do Q';
      startObj(contentNum, '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'); endObj();

      startObj(imgNum, '<< /Type /XObject /Subtype /Image /Width ' + cw + ' /Height ' + ch +
        ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
      push(bytes);
      pushStr('\nendstream\n'); endObj();
    }

    var xrefStart = len;
    var xref = 'xref\n0 ' + (objCount + 1) + '\n0000000000 65535 f \n';
    for (var o = 1; o <= objCount; o++) {
      xref += ('0000000000' + offsets[o]).slice(-10) + ' 00000 n \n';
    }
    pushStr(xref);
    pushStr('trailer\n<< /Size ' + (objCount + 1) + ' /Root 1 0 R >>\nstartxref\n' + xrefStart + '\n%%EOF\n');

    var total = 0;
    chunks.forEach(function (c) { total += c.length; });
    var out = new Uint8Array(total), off = 0;
    chunks.forEach(function (c) { out.set(c, off); off += c.length; });
    return new Blob([out], { type: 'application/pdf' });
  }

  /* ---------- تقييم المخاطر وخطة الطوارئ ---------- */
  async function riskBlock() {
    function need(h) { if (ensure(state, h)) nextPage(); }
    need(60);
    bar(state.g, state.y, 22, 'تقييم المخاطر (HOI-QHS-F99)');
    state.y += 22;
    var sumLine = riskTextLines()[0];
    var sl = wrap(state.g, sumLine, CW - 12, 8.5);
    need(sl.length * 11 + 6);
    box(state.g, M, state.y, CW, sl.length * 11 + 6, LABELBG, BORDER);
    sl.forEach(function (l, k) { text(state.g, l, M + CW - 6, state.y + 8 + k * 11, 8.5, TEXT, 'right', true); });
    state.y += sl.length * 11 + 6;

    /* جدول بنفس أعمدة فورمة HOI-QHS-F99 */
    var RFR = [0.19, 0.15, 0.29, 0.07, 0.09, 0.09, 0.12];
    function rrow(cells, isHead) {
      var ws = RFR.map(function (f) { return CW * f; });
      var wraps = cells.map(function (t, i) {
        var out = [];
        String(t == null ? '' : t).split('\n').forEach(function (ln) { wrap(state.g, ln, ws[i] - 6, 7).forEach(function (l) { out.push(l); }); });
        return out.length ? out : [''];
      });
      var maxL = 1; wraps.forEach(function (w) { if (w.length > maxL) maxL = w.length; });
      var hh = Math.max(maxL * 9 + 6, 18);
      if (state.y + hh > H - M) { nextPage(); }
      var x = M + CW;
      for (var i2 = 0; i2 < cells.length; i2++) {
        box(state.g, x - ws[i2], state.y, ws[i2], hh, isHead ? LABELBG : '#FFFFFF', BORDER);
        wraps[i2].forEach(function (l, k) { text(state.g, l, x - 4, state.y + 6 + k * 9, 7, TEXT, 'right', isHead); });
        x -= ws[i2];
      }
      state.y += hh;
    }
    rrow(riskFormHead(), true);
    riskFormRows().forEach(function (r) { rrow(r, false); });
    riskExtraLines().concat(riskTailLines()).forEach(function (l) {
      var ls = wrap(state.g, l, CW - 12, 8.5);
      need(ls.length * 11 + 6);
      var h = ls.length * 11 + 6;
      box(state.g, M, state.y, CW, h, '#FFFFFF', BORDER);
      ls.forEach(function (l2, k) { text(state.g, l2, M + CW - 6, state.y + 8 + k * 11, 8.5, TEXT, 'right'); });
      state.y += h;
    });
    nextPage();
    bar(state.g, state.y, 22, 'خطة طوارئ الموقع (F99)');
    state.y += 22;
    f99Lines().forEach(function (r) {
      var ls = wrap(state.g, r[1] || '-', CW - 200, 8.5);
      var h = Math.max(20, ls.length * 11 + 6);
      need(h);
      box(state.g, M + CW - 180, state.y, 180, h, LABELBG, BORDER);
      text(state.g, r[0], M + CW - 6, state.y + h / 2, 8.5, TEXT, 'right', true);
      box(state.g, M, state.y, CW - 180, h, '#FFFFFF', BORDER);
      ls.forEach(function (l, k) { text(state.g, l, M + CW - 186, state.y + 8 + k * 11, 8.5, TEXT, 'right'); });
      state.y += h;
    });
    state.y += 8;
    var sk = riskEnsure().f99.sketch;
    if (sk) {
      try {
        var img = await new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = sk; });
        var avail = H - M - 24 - state.y - 20;
        if (avail < 200) { nextPage(); avail = H - M - 24 - state.y - 20; }
        bar(state.g, state.y, 22, 'كروكى خطة الطوارئ والانقاذ'); state.y += 22;
        var ih = Math.min(avail, 380), iw = ih * img.width / img.height;
        box(state.g, M + CW - iw - 4, state.y, iw + 4, ih + 4, '#FFFFFF', BORDER);
        state.g.drawImage(img, M + CW - iw - 2, state.y + 2, iw, ih);
        state.y += ih + 8;
      } catch (e) {}
    }
  }

  async function build(onProg) {
    S = window.__app.state;
    var stepsDone = 0;
    pages = []; encs = []; onEnc = null;
    startPage();
    headerBlock(state);
    summaryBlock(state);
    await riskBlock();

    for (var fi = 0; fi < FOLDERS.length; fi++) {
      var folder = FOLDERS[fi];
      var fsteps = STEPS.filter(function (s) { return s.folder === folder; });
      if (!fsteps.length) continue;
      var folderShots = S.shots.filter(function (s) { return s.folder === folder; }).length;
      var barPending = true;
      for (var si = 0; si < fsteps.length; si++) {
        /* لو مش فاضل مكان لبار الفولدر + بلوك، نبدأ صفحة */
        if (barPending && state.y > M + 2 && ensure(state, 22 + 200)) nextPage();
        if (barPending) {
          bar(state.g, state.y, 22, folder + '  ·  ' + folderShots + ' صورة');
          state.y += 22;
          barPending = false;
        }
        await stepBlock(fsteps[si]);
        stepsDone++; if (onProg) onProg(0.6 * stepsDone / STEPS.length);
      }
    }

    if (state.y + 40 > H - M) nextPage();
    text(state.g, 'الصور الأصلية محفوظة زي ما الكاميرا طلعتها من غير أي تعديل ولا قص ولا ضغط في فولدر _Original، ' +
      'وكل صورة في الفولدرات عليها ختم التاريخ والساعة بس. بصمة sha256 لكل صورة في INDEX.txt.', W - M, state.y + 10, 7.5, GRAY, 'right');
    flush(state);

    var saved = pages;
    return await makePdf(saved, W, H, onProg);
  }

  return { build: build };
})();
