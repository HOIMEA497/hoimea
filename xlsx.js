'use strict';
/* ============================================================
   xlsx.js - بناء ملف Excel (xlsx) للتقرير مع الصور
   ============================================================ */

var XLSXBuilder = (function () {

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function colName(n) { // 1 -> A
    var s = '';
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  /* شيت واحد: صفوف نصية + صور مثبتة في عمود */
  function build(rows, images) {
    // rows: [{cells:[..], style:0|1|2, height:null|number, imageIndex:null|n}]
    var sheetRows = [];
    rows.forEach(function (r, i) {
      var rn = i + 1;
      var attrs = ' r="' + rn + '"';
      if (r.height) attrs += ' ht="' + r.height + '" customHeight="1"';
      var cells = '';
      (r.cells || []).forEach(function (v, ci) {
        if (v === null || v === undefined || v === '') return;
        var ref = colName(ci + 1) + rn;
        var st = r.style ? ' s="' + r.style + '"' : '';
        cells += '<c r="' + ref + '" t="inlineStr"' + st + '><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
      });
      sheetRows.push('<row' + attrs + '>' + cells + '</row>');
    });

    var drawing = '';
    var drawingRels = '';
    var media = [];
    if (images && images.length) {
      var anchors = '';
      images.forEach(function (im, i) {
        var id = i + 1;
        anchors += '<xdr:oneCellAnchor>' +
          '<xdr:from><xdr:col>' + im.col + '</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + im.row + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from>' +
          '<xdr:ext cx="' + im.cx + '" cy="' + im.cy + '"/>' +
          '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (id + 1) + '" name="img' + id + '"/>' +
          '<xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
          '<xdr:blipFill><a:blip r:embed="rId' + id + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
          '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + im.cx + '" cy="' + im.cy + '"/></a:xfrm>' +
          '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>' +
          '<xdr:clientData/></xdr:oneCellAnchor>';
        drawingRels += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image' + id + '.jpeg"/>';
        media.push({ name: 'xl/media/image' + id + '.jpeg', blob: im.blob });
      });
      drawing = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        anchors + '</xdr:wsDr>';
      drawingRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + drawingRels + '</Relationships>';
    }

    var parts = [];

    parts.push({ name: '[Content_Types].xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      (drawing ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '') +
      '</Types>' });

    parts.push({ name: '_rels/.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '</Relationships>' });

    parts.push({ name: 'xl/workbook.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheets><sheet name="التقرير" sheetId="1" r:id="rId1"/></sheets></workbook>' });

    parts.push({ name: 'xl/_rels/workbook.xml.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>' });

    parts.push({ name: 'xl/styles.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<fonts count="3">' +
      '<font><sz val="11"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="14"/><name val="Calibri"/></font>' +
      '<font><b/><sz val="11"/><name val="Calibri"/></font>' +
      '</fonts>' +
      '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFE8F1EC"/><bgColor indexed="64"/></patternFill></fill></fills>' +
      '<borders count="2"><border/><border><left style="thin"><color rgb="FFC9D5CE"/></left><right style="thin"><color rgb="FFC9D5CE"/></right><top style="thin"><color rgb="FFC9D5CE"/></top><bottom style="thin"><color rgb="FFC9D5CE"/></bottom></border></borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="3">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
      '</cellXfs></styleSheet>' });

    parts.push({ name: 'xl/worksheets/sheet1.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetViews><sheetView rightToLeft="1" tabSelected="1" workbookViewId="0"/></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="18"/>' +
      '<cols><col min="1" max="1" width="30" customWidth="1"/><col min="2" max="2" width="34" customWidth="1"/>' +
      '<col min="3" max="3" width="12" customWidth="1"/><col min="4" max="4" width="16" customWidth="1"/>' +
      '<col min="5" max="5" width="22" customWidth="1"/></cols>' +
      '<sheetData>' + sheetRows.join('') + '</sheetData>' +
      (drawing ? '<drawing r:id="rId1"/>' : '') +
      '</worksheet>' });

    if (drawing) {
      parts.push({ name: 'xl/worksheets/_rels/sheet1.xml.rels', text:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>' +
        '</Relationships>' });
      parts.push({ name: 'xl/drawings/drawing1.xml', text: drawing });
      parts.push({ name: 'xl/drawings/_rels/drawing1.xml.rels', text: drawingRels });
      media.forEach(function (m) { parts.push({ name: m.name, blob: m.blob }); });
    }

    var entries = parts.map(function (p) {
      var blob = p.blob || new Blob([p.text], { type: 'application/xml' });
      return { path: p.name, blob: blob, date: new Date() };
    });
    return buildZip(entries);
  }

  /* صورة مصغرة من blob */
  async function thumb(blob, maxW) {
    var bmp = await createImageBitmap(blob);
    var scale = Math.min(1, maxW / bmp.width);
    var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    var out = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.7); });
    if (bmp.close) bmp.close();
    return out;
  }

  return { build: build, thumb: thumb };
})();

/* ============================================================
   تقرير Excel للتطبيق
   ============================================================ */
async function buildReportXlsx() {
  var rows = [];
  var images = [];

  function add(cells, style, height) { rows.push({ cells: cells, style: style || 0, height: height || null }); }

  add(['تقرير باكدج السلامة'], 1);
  add([pkgFolderName()]);
  add([]);
  add(['بيانات الموقع'], 2);
  reportData().forEach(function (r) { add([r[0], r[1]]); });
  add([]);

  add(['حالة الخطوات'], 2);
  add(['الفولدر', 'الخطوة', 'المطلوب', 'المتصور', 'الحالة'], 2);
  STEPS.forEach(function (st) {
    var n = countFor(st.id);
    var sk = skipFor(st.id);
    var status = sk.length ? ('لا يوجد عمل: ' + sk.map(function (k) { return k.label; }).join(' + '))
      : (n < st.min ? 'ناقص' : 'تمام');
    add([st.folder, st.title, String(st.min), String(n), status]);
  });
  add([]);

  var checks = [];
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      var v = ck[c.id];
      checks.push([st.folder + ' - ' + st.title, c.q, v === true ? 'تمام' : (v === false ? 'مشكلة' : 'متأكدش')]);
    });
  });
  if (checks.length) {
    add(['التأكيدات'], 2);
    add(['الخطوة', 'السؤال', 'النتيجة'], 2);
    checks.forEach(function (c) { add(c); });
    add([]);
  }

  var notes = [];
  STEPS.forEach(function (st) {
    if (state.notes[st.id] && state.notes[st.id].trim()) notes.push([st.folder + ' - ' + st.title, state.notes[st.id].trim()]);
  });
  if (state.globalNote && state.globalNote.trim()) notes.push(['ملاحظة عامة', state.globalNote.trim()]);
  add(['الملاحظات'], 2);
  if (!notes.length) add(['لا يوجد']);
  else notes.forEach(function (n) { add(n); });
  add([]);

  add(['الصور'], 2);
  add(['الفولدر', 'الملف', 'وقت التصوير', '', 'الخطوة'], 2);

  var ordered = [];
  FOLDERS.forEach(function (f) {
    state.shots.filter(function (s) { return s.folder === f; })
      .sort(function (a, b) { return a.ts - b.ts; })
      .forEach(function (s) { ordered.push(s); });
  });

  for (var i = 0; i < ordered.length; i++) {
    var s = ordered[i];
    var st = stepById(s.stepId);
    rows.push({ cells: [s.folder, s.name, Helpers.stampText(s.ts), '', st ? st.title : ''], style: 0, height: 105 });
    var rowIndex = rows.length - 1;
    try {
      var t = await XLSXBuilder.thumb(s.stamp || s.blob, 320);
      images.push({ row: rowIndex, col: 3, cx: 1000000, cy: 750000, blob: t });
    } catch (e) {}
  }

  add([]);
  add(['الصور الأصلية محفوظة زي ما الكاميرا طلعتها في فولدر _Original، وبصمة sha256 لكل صورة في INDEX.txt.'], 0, 34);

  return await XLSXBuilder.build(rows, images);
}

async function doExcelShare() {
  try {
    toast('بنجهّز تقرير Excel...');
    var blob = await buildReportXlsx();
    var f = new File([blob], 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.xlsx',
      { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: 'تقرير باكدج السلامة' });
      return;
    }
    var url = URL.createObjectURL(f);
    var a = document.createElement('a');
    a.href = url; a.download = f.name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
  } catch (e) {
    if (e && e.name === 'AbortError') return;
    toast('حصلت مشكلة في تجهيز ملف Excel');
  }
}
