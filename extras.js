'use strict';
/* ============================================================
   extras.js - ختم التاريخ والساعة، فحص وضوح الصورة، والتقرير
   ============================================================ */

/* تحميل الملفات التقيلة عند الحاجة بس (خرايط، إكسل، PDF، شاشة المواقع، شاشة التتبع).
   الملفات دي precached في الـservice worker، فبعد أول فتح بتيجي من الكاش فورًا. */
function hoiLoad(list) {
  window.__hoi = window.__hoi || {};
  return Promise.all((list || []).map(function (u) {
    if (window.__hoi[u]) return window.__hoi[u];
    window.__hoi[u] = new Promise(function (res) {
      var css = /\.css(\?|$)/.test(u);
      var el = document.createElement(css ? 'link' : 'script');
      if (css) { el.rel = 'stylesheet'; el.href = u; } else { el.src = u; }
      el.onload = function () { res(1); };
      el.onerror = function () { res(0); };
      document.head.appendChild(el);
    });
    return window.__hoi[u];
  }));
}

var Helpers = (function () {

  function pad(n) { return String(n).padStart(2, '0'); }
  function stampText(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) +
      ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
  }

  /* ختم التاريخ والساعة فقط، من ساعة الجهاز وقت التصوير */
  async function stampFile(file, ts) {
    var bmp = await createImageBitmap(file);
    var c = document.createElement('canvas');
    c.width = bmp.width; c.height = bmp.height;
    var ctx = c.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    var fs = Math.max(20, Math.round(bmp.width * 0.032));
    ctx.font = '600 ' + fs + 'px system-ui, Roboto, Arial, sans-serif';
    var text = stampText(ts);
    var padx = Math.round(fs * 0.45);
    var tw = ctx.measureText(text).width;
    var bh = fs + padx * 2;
    var bw = tw + padx * 2;
    var m = Math.round(bmp.width * 0.018);
    var x = bmp.width - bw - m;
    var y = bmp.height - bh - m;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x, y, bw, bh);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + padx, y + bh / 2);
    var blob = await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.92); });
    if (bmp.close) bmp.close();
    c.width = c.height = 0;
    return blob;
  }

  /* فحص وضوح الصورة: تباين الحواف (لابلاسيان) + الإضاءة
     بيرجّع كمان صورة مصغّرة (thumb) عشان الصورة تظهر على طول من غير ما
     الموبايل يفكّ الصورة الأصلية الكبيرة تاني للعرض */
  async function analyze(file) {
    var bmp = await createImageBitmap(file);
    var fw = bmp.width, fh = bmp.height;
    var w = 320;
    var h = Math.max(1, Math.round(bmp.height * w / bmp.width));
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bmp, 0, 0, w, h);
    var d = ctx.getImageData(0, 0, w, h).data;
    var gray = new Float32Array(w * h);
    var sum = 0;
    for (var i = 0; i < w * h; i++) {
      var v = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
      gray[i] = v; sum += v;
    }
    var mean = sum / (w * h);
    var ls = 0, ls2 = 0, n = 0;
    for (var y = 1; y < h - 1; y++) {
      for (var x = 1; x < w - 1; x++) {
        var k = y * w + x;
        var lap = 4 * gray[k] - gray[k - 1] - gray[k + 1] - gray[k - w] - gray[k + w];
        ls += lap; ls2 += lap * lap; n++;
      }
    }
    var ml = ls / n;
    var variance = ls2 / n - ml * ml;
    var warn = null;
    if (variance < 45) warn = 'blur';
    else if (mean < 45) warn = 'dark';
    else if (mean > 248) warn = 'bright';
    var thumb = '';
    try { thumb = c.toDataURL('image/jpeg', 0.7); } catch (e) { thumb = ''; }
    if (bmp.close) bmp.close();
    c.width = c.height = 0;
    return { variance: Math.round(variance), brightness: Math.round(mean), warn: warn, w: fw, h: fh, thumb: thumb };
  }

  async function sha256(file) {
    try {
      if (!(window.crypto && crypto.subtle)) return '';
      var buf = await file.arrayBuffer();
      var h = await crypto.subtle.digest('SHA-256', buf);
      return Array.prototype.map.call(new Uint8Array(h), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    } catch (e) { return ''; }
  }

  /* نسخة معاينة مصغرة (عرض 1280) للتقرير بس: الإكسل والـPDF مش محتاجين صورة الكاميرا كاملة */
  async function preview(file) {
    var bmp = await createImageBitmap(file);
    /* نسخة التقرير: 2048 بكسل بدل 1280 عشان الصور تبان واضحة في الإكسل والـPDF */
    var scale = Math.min(1, 2048 / bmp.width);
    var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    if (bmp.close) bmp.close();
    return await new Promise(function (res) { c.toBlob(res, 'image/jpeg', 0.92); });
  }
  return { stampText: stampText, stampFile: stampFile, analyze: analyze, sha256: sha256, preview: preview };
})();

/* ============================================================
   التقرير
   ============================================================ */

function reportData() {
  var m = state.meta;
  var rows = [
    ['اسم الموقع', m.siteName || '-'],
    ['رقم الموقع', m.siteName || '-'],
    ['المحافظة', m.gov || '-'],
    ['النشاط', m.activity || '-'],
    ['المقاول', m.contractor || '-'],
    ['القسم', m.section || '-'],
    ['نوع الموقع', m.type || '-'],
    ['تاريخ الموقع', fmtDate(m.date || todayISO())],
    ['اسم المهندس', m.engineer || '-'],
    ['الفريق الموجود بالموقع', m.team || '-'],
    ['مسؤول السلامة', m.officer || '-'],
    ['السواق', m.driver || '-'],
    ['رقم اللوحة', m.plate || '-'],
    ['تاريخ تجهيز التقرير', fmtDate(todayISO()) + ' ' + fmtTime(Date.now())]
  ];
  return rows;
}

function reportBodyHtml() {
  var h = '';
  h += '<h1>تقرير باكدج السلامة</h1>';
  h += '<p class="rsub">' + esc(pkgFolderName()) + '</p>';

  h += '<h2>بيانات الموقع</h2><table class="rtable">';
  reportData().forEach(function (r) {
    h += '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
  });
  h += '</table>';

  h += '<h2>حالة كل خطوة</h2><table class="rtable rsteps">';
  h += '<tr><th>الفولدر</th><th>الخطوة</th><th>المطلوب</th><th>المتصور</th><th>الحالة</th></tr>';
  STEPS.forEach(function (st) {
    var n = countFor(st.id);
    var bad = state.shots.filter(function (s) { return s.stepId === st.id && s.warn; }).length;
    var sk = skipFor(st.id);
    var status = sk.length ? ('لا يوجد عمل: ' + sk.map(function (k) { return k.label; }).join(' + '))
      : (n < st.min ? 'ناقص' : (bad ? 'فيه صور مش واضحة' : 'تمام'));
    h += '<tr class="' + ((n < st.min && !sk.length) ? 'rbad' : '') + '"><td>' + esc(st.folder) + '</td><td>' + esc(st.title) +
      '</td><td class="c">' + st.min + '</td><td class="c">' + n + '</td><td>' + status + '</td></tr>';
  });
  h += '</table>';

  var checks = [];
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      checks.push({ step: st, q: c.q, v: ck[c.id] });
    });
  });
  if (checks.length) {
    h += '<h2>التأكيدات</h2><table class="rtable">';
    checks.forEach(function (c) {
      var label = c.v === true ? 'تمام' : (c.v === false ? 'مشكلة' : 'متأكدش');
      var cls = c.v === true ? 'rok' : (c.v === false ? 'rbad' : 'rwarn');
      h += '<tr class="' + cls + '"><td>' + esc(c.step.folder) + ' - ' + esc(c.step.title) + '</td><td>' +
        esc(c.q) + '</td><td>' + label + '</td></tr>';
    });
    h += '</table>';
  }

  var skips = [];
  STEPS.forEach(function (st) {
    skipFor(st.id).forEach(function (k) { skips.push({ step: st, label: k.label, ts: k.ts }); });
  });
  if (skips.length) {
    h += '<h2>بنود لا يوجد عمل</h2><table class="rtable">';
    h += '<tr><th>الفولدر</th><th>الخطوة</th><th>البند</th><th>مسؤول السلامة</th><th>وقت الإعلان</th></tr>';
    skips.forEach(function (s) {
      var stp = Helpers.stampText(s.ts).split(' ');
      h += '<tr><td>' + esc(s.step.folder) + '</td><td>' + esc(s.step.title) + '</td><td>' + esc(s.label) +
        '</td><td>' + esc(state.meta.officer || '-') + '</td><td class="c">' + esc(stp[0]) + '<br>' + esc(stp[1] || '') + '</td></tr>';
    });
    h += '</table>';
  }

  var notes = [];
  STEPS.forEach(function (st) {
    if (state.notes[st.id] && state.notes[st.id].trim()) notes.push([st.folder + ' - ' + st.title, state.notes[st.id].trim()]);
  });
  if (state.globalNote && state.globalNote.trim()) notes.push(['ملاحظة عامة', state.globalNote.trim()]);
  h += '<h2>الملاحظات</h2>';
  if (!notes.length) h += '<p class="rsub">لا يوجد</p>';
  else {
    h += '<table class="rtable">';
    notes.forEach(function (n) { h += '<tr><th>' + esc(n[0]) + '</th><td>' + esc(n[1]).replace(/\n/g, '<br>') + '</td></tr>'; });
    h += '</table>';
  }

  h += '<h2>قائمة الصور</h2>';
  FOLDERS.forEach(function (f) {
    var rows = state.shots.filter(function (s) { return s.folder === f; });
    if (!rows.length) return;
    h += '<h3>' + f + ' (' + rows.length + ')</h3><table class="rtable rphotos">';
    h += '<tr><th>الملف</th><th>الخطوة</th><th>وقت التصوير</th><th>ملاحظة</th></tr>';
    rows.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (s) {
      var st = stepById(s.stepId);
      h += '<tr><td class="fname">' + esc(s.name) + '</td><td>' + esc(st ? st.title : '') + '</td><td class="c">' +
        Helpers.stampText(s.ts) + '</td><td>' + (s.warn === 'blur' ? 'مش واضحة (احتمال اهتزاز)' : s.warn === 'dark' ? 'ضلمة' : '') + '</td></tr>';
    });
    h += '</table>';
  });

  h += '<p class="rfoot">الصور الأصلية محفوظة بالبايت زي ما الكاميرا طلعتهم من غير أي تعديل في فولدر _Original، ' +
    'وكل صورة في الفولدرات فيها ختم التاريخ والساعة بس. التقرير اتعمل من تطبيق باكدج السلامة.</p>';
  return h;
}

function reportCss() {
  return 'body{font-family:system-ui,Roboto,Arial,sans-serif;direction:rtl;margin:0;color:#12211a;background:#fff}' +
    '.page{max-width:820px;margin:0 auto;padding:24px}' +
    'h1{font-size:24px;margin:0 0 4px}h2{font-size:18px;margin:22px 0 8px;border-bottom:2px solid #0b5d3b;padding-bottom:4px}' +
    'h3{font-size:16px;margin:14px 0 6px}.rsub{color:#5c6b63;font-size:14px;margin:0 0 8px}' +
    'table.rtable{width:100%;border-collapse:collapse;font-size:13px;margin:6px 0}' +
    'table.rtable th,table.rtable td{border:1px solid #dbe3de;padding:6px 8px;text-align:right;vertical-align:top}' +
    'table.rtable th{background:#f2f5f3;font-weight:700}' +
    'table.rtable td.c{text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap}' +
    'tr.rbad td{background:#fdeceb}tr.rwarn td{background:#fff6e0}tr.rok td{background:#eef7f2}' +
    '.fname{font-family:ui-monospace,monospace;direction:ltr;text-align:left;font-size:12px}' +
    '.rfoot{margin-top:22px;font-size:12px;color:#5c6b63;border-top:1px solid #dbe3de;padding-top:8px}';
}

function buildReportHtml() {
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>تقرير باكدج السلامة - ' + esc(pkgFolderName()) + '</title>' +
    '<style>' + reportCss() + '</style></head><body><div class="page">' + reportBodyHtml() + '</div></body></html>';
}

function buildReportText() {
  var L = [];
  L.push('تقرير باكدج السلامة');
  L.push('===================');
  reportData().forEach(function (r) { L.push(r[0] + ': ' + r[1]); });
  L.push('');
  L.push('ملخص');
  L.push('----');
  L.push('عدد الصور: ' + state.shots.length);
  L.push('خطوات مكتملة: ' + doneSteps() + ' من ' + listSteps().length);
  L.push('خطوات ناقصة: ' + missingSteps().length);
  L.push('');
  L.push('حالة كل خطوة');
  L.push('-------------');
  STEPS.forEach(function (st) {
    var n = countFor(st.id);
    var sk = skipFor(st.id);
    if (sk.length) L.push('[لا يوجد عمل] ' + st.folder + ' - ' + st.title + ': ' + sk.map(function (k) { return k.label; }).join(' + '));
    else L.push((n < st.min ? '[ناقص] ' : '[تمام] ') + st.folder + ' - ' + st.title + ' (' + n + '/' + st.min + ')');
  });
  L.push('');
  L.push('قائمة الصور');
  L.push('-----------');
  FOLDERS.forEach(function (f) {
    var rows = state.shots.filter(function (s) { return s.folder === f; });
    if (!rows.length) return;
    L.push('');
    L.push('[' + f + ']');
    rows.slice().sort(function (a, b) { return a.ts - b.ts; }).forEach(function (s) {
      var st = stepById(s.stepId);
      L.push('  ' + s.name + '  |  ' + (st ? st.title : '') + '  |  ' + Helpers.stampText(s.ts) + (s.warn ? '  |  مش واضحة' : ''));
    });
  });
  L.push('');
  return L.join('\r\n');
}

function viewReport() {
  var h = '';
  h += '<h1>التقرير</h1>';
  h += '<p class="sub">ده التقرير اللي هيتبعت مع الباكدج. تقدر تحفظه PDF من زرار الطباعة.</p>';
  h += '<div class="btn-row"><button type="button" class="btn" data-act="pdf">نزّل التقرير PDF</button></div>';
  h += '<div class="btn-row"><button type="button" class="btn secondary" data-act="excel">نزّل التقرير Excel</button></div>';
  h += '<div class="btn-row"><button type="button" class="btn secondary" data-act="print">طباعة / حفظ PDF من المتصفح</button></div>';
  h += '<div class="card report" id="reportRoot">' + reportBodyHtml() + '</div>';
  return h;
}


/* ---- مشاركة الملفات (متصفح أو تطبيق أندرويد) ---- */
function blobToBase64(blob) {
  return new Promise(function (res, rej) {
    var r = new FileReader();
    r.onload = function () { var s = String(r.result || ''); res(s.slice(s.indexOf(',') + 1)); };
    r.onerror = function () { rej(new Error('read')); };
    r.readAsDataURL(blob);
  });
}
/* الملفات الكبيرة بتتبعت للتطبيق على أجزاء (~256 كيلو في المرة) بدل ما تتبعت مرة واحدة */
async function stageBlob(blob, name, onProgress) {
  var CH = 262144;
  var token = window.Hoimea.stageBegin(name);
  if (!token) return '';
  try {
    for (var off = 0; off < blob.size; off += CH) {
      var end = Math.min(off + CH, blob.size);
      var b64 = await blobToBase64(blob.slice(off, end));
      if (!window.Hoimea.stageChunk(token, b64)) {
        try { window.Hoimea.stageAbort(token); } catch (e1) {}
        return '';
      }
      if (onProgress) onProgress(end, blob.size);
    }
  } catch (e2) {
    try { window.Hoimea.stageAbort(token); } catch (e3) {}
    return '';
  }
  if (!window.Hoimea.stageEnd(token)) {
    try { window.Hoimea.stageAbort(token); } catch (e4) {}
    return '';
  }
  return token;
}
async function nativeShare(blob, name, mime) {
  try {
    var f = new File([blob], name, { type: mime });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: name });
      return true;
    }
  } catch (e) {
    if (e && e.name === 'AbortError') return true;
  }
  try {
    if (window.Hoimea && window.Hoimea.stageBegin) {
      var token = await stageBlob(blob, name);
      if (token) { window.Hoimea.stageShare(token, name, mime); return true; }
    }
  } catch (e3) {}
  try {
    if (window.Hoimea && window.Hoimea.shareBase64 && blob.size < 400000) {
      window.Hoimea.shareBase64(await blobToBase64(blob), name, mime);
      return true;
    }
  } catch (e2) {}
  return false;
}
async function doExcelShare() {
  try {
    toast('بنجهّز ملف Excel...');
    await hoiLoad(['xlsx.js']);
    var blob = await buildReportXlsx();
    var name = 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.xlsx';
    if (await nativeShare(blob, name, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
      toast('ملف Excel جاهز');
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
    toast('نزّلنا ملف Excel');
  } catch (e) {
    toast('حصلت مشكلة في ملف Excel');
  }
}

async function doPdfShare() {
  try {
    toast('بنجهز تقرير PDF...');
    var blob = await ReportPdf.build();
    var name = 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.pdf';
    if (await nativeShare(blob, name, 'application/pdf')) {
      toast('تقرير PDF جاهز');
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
    toast('نزّلنا تقرير PDF');
  } catch (e) {
    toast('حصلت مشكلة في تقرير PDF');
  }
}

function doPrint() {
  if (window.Hoimea && window.Hoimea.printPage) {
    try { window.Hoimea.printPage(); return; } catch (e) {}
  }
  window.print();
}

async function doPrintShare() {
  try {
    var html = buildReportHtml();
    var f = new File([html], 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.html', { type: 'text/html' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: 'تقرير باكدج السلامة' });
      return;
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  toast('المشاركة مش متاحة، بنفتح الطباعة');
  window.print();
}
