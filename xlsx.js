'use strict';
/* ============================================================
   xlsx.js - بناء ملف Excel (xlsx) للتقرير مع الصور
   التقرير على شكل فورم: هيدر أزرق، جدول بيانات، ملخص الملاحظات،
   وبعدها صور كل خطوة بالترتيب مع وقت التصوير.
   ============================================================ */

var XLSXBuilder = (function () {

  var EMU = 360000;            /* 1 سم = 360000 */

  /* ثيم أوفيس القياسي: إكسل على الموبايل بيحتاجه، وملفات من غيره بتترفض */
  var THEME_XML = "<?xml version=\"1.0\"?>\n<a:theme xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" name=\"Office Theme\">\n  <a:themeElements>\n    <a:clrScheme name=\"Office\">\n      <a:dk1>\n        <a:sysClr val=\"windowText\" lastClr=\"000000\"/>\n      </a:dk1>\n      <a:lt1>\n        <a:sysClr val=\"window\" lastClr=\"FFFFFF\"/>\n      </a:lt1>\n      <a:dk2>\n        <a:srgbClr val=\"1F497D\"/>\n      </a:dk2>\n      <a:lt2>\n        <a:srgbClr val=\"EEECE1\"/>\n      </a:lt2>\n      <a:accent1>\n        <a:srgbClr val=\"4F81BD\"/>\n      </a:accent1>\n      <a:accent2>\n        <a:srgbClr val=\"C0504D\"/>\n      </a:accent2>\n      <a:accent3>\n        <a:srgbClr val=\"9BBB59\"/>\n      </a:accent3>\n      <a:accent4>\n        <a:srgbClr val=\"8064A2\"/>\n      </a:accent4>\n      <a:accent5>\n        <a:srgbClr val=\"4BACC6\"/>\n      </a:accent5>\n      <a:accent6>\n        <a:srgbClr val=\"F79646\"/>\n      </a:accent6>\n      <a:hlink>\n        <a:srgbClr val=\"0000FF\"/>\n      </a:hlink>\n      <a:folHlink>\n        <a:srgbClr val=\"800080\"/>\n      </a:folHlink>\n    </a:clrScheme>\n    <a:fontScheme name=\"Office\">\n      <a:majorFont>\n        <a:latin typeface=\"Cambria\"/>\n        <a:ea typeface=\"\"/>\n        <a:cs typeface=\"\"/>\n        <a:font script=\"Jpan\" typeface=\"&#xFF2D;&#xFF33; &#xFF30;&#x30B4;&#x30B7;&#x30C3;&#x30AF;\"/>\n        <a:font script=\"Hang\" typeface=\"&#xB9D1;&#xC740; &#xACE0;&#xB515;\"/>\n        <a:font script=\"Hans\" typeface=\"&#x5B8B;&#x4F53;\"/>\n        <a:font script=\"Hant\" typeface=\"&#x65B0;&#x7D30;&#x660E;&#x9AD4;\"/>\n        <a:font script=\"Arab\" typeface=\"Times New Roman\"/>\n        <a:font script=\"Hebr\" typeface=\"Times New Roman\"/>\n        <a:font script=\"Thai\" typeface=\"Tahoma\"/>\n        <a:font script=\"Ethi\" typeface=\"Nyala\"/>\n        <a:font script=\"Beng\" typeface=\"Vrinda\"/>\n        <a:font script=\"Gujr\" typeface=\"Shruti\"/>\n        <a:font script=\"Khmr\" typeface=\"MoolBoran\"/>\n        <a:font script=\"Knda\" typeface=\"Tunga\"/>\n        <a:font script=\"Guru\" typeface=\"Raavi\"/>\n        <a:font script=\"Cans\" typeface=\"Euphemia\"/>\n        <a:font script=\"Cher\" typeface=\"Plantagenet Cherokee\"/>\n        <a:font script=\"Yiii\" typeface=\"Microsoft Yi Baiti\"/>\n        <a:font script=\"Tibt\" typeface=\"Microsoft Himalaya\"/>\n        <a:font script=\"Thaa\" typeface=\"MV Boli\"/>\n        <a:font script=\"Deva\" typeface=\"Mangal\"/>\n        <a:font script=\"Telu\" typeface=\"Gautami\"/>\n        <a:font script=\"Taml\" typeface=\"Latha\"/>\n        <a:font script=\"Syrc\" typeface=\"Estrangelo Edessa\"/>\n        <a:font script=\"Orya\" typeface=\"Kalinga\"/>\n        <a:font script=\"Mlym\" typeface=\"Kartika\"/>\n        <a:font script=\"Laoo\" typeface=\"DokChampa\"/>\n        <a:font script=\"Sinh\" typeface=\"Iskoola Pota\"/>\n        <a:font script=\"Mong\" typeface=\"Mongolian Baiti\"/>\n        <a:font script=\"Viet\" typeface=\"Times New Roman\"/>\n        <a:font script=\"Uigh\" typeface=\"Microsoft Uighur\"/>\n      </a:majorFont>\n      <a:minorFont>\n        <a:latin typeface=\"Calibri\"/>\n        <a:ea typeface=\"\"/>\n        <a:cs typeface=\"\"/>\n        <a:font script=\"Jpan\" typeface=\"&#xFF2D;&#xFF33; &#xFF30;&#x30B4;&#x30B7;&#x30C3;&#x30AF;\"/>\n        <a:font script=\"Hang\" typeface=\"&#xB9D1;&#xC740; &#xACE0;&#xB515;\"/>\n        <a:font script=\"Hans\" typeface=\"&#x5B8B;&#x4F53;\"/>\n        <a:font script=\"Hant\" typeface=\"&#x65B0;&#x7D30;&#x660E;&#x9AD4;\"/>\n        <a:font script=\"Arab\" typeface=\"Arial\"/>\n        <a:font script=\"Hebr\" typeface=\"Arial\"/>\n        <a:font script=\"Thai\" typeface=\"Tahoma\"/>\n        <a:font script=\"Ethi\" typeface=\"Nyala\"/>\n        <a:font script=\"Beng\" typeface=\"Vrinda\"/>\n        <a:font script=\"Gujr\" typeface=\"Shruti\"/>\n        <a:font script=\"Khmr\" typeface=\"DaunPenh\"/>\n        <a:font script=\"Knda\" typeface=\"Tunga\"/>\n        <a:font script=\"Guru\" typeface=\"Raavi\"/>\n        <a:font script=\"Cans\" typeface=\"Euphemia\"/>\n        <a:font script=\"Cher\" typeface=\"Plantagenet Cherokee\"/>\n        <a:font script=\"Yiii\" typeface=\"Microsoft Yi Baiti\"/>\n        <a:font script=\"Tibt\" typeface=\"Microsoft Himalaya\"/>\n        <a:font script=\"Thaa\" typeface=\"MV Boli\"/>\n        <a:font script=\"Deva\" typeface=\"Mangal\"/>\n        <a:font script=\"Telu\" typeface=\"Gautami\"/>\n        <a:font script=\"Taml\" typeface=\"Latha\"/>\n        <a:font script=\"Syrc\" typeface=\"Estrangelo Edessa\"/>\n        <a:font script=\"Orya\" typeface=\"Kalinga\"/>\n        <a:font script=\"Mlym\" typeface=\"Kartika\"/>\n        <a:font script=\"Laoo\" typeface=\"DokChampa\"/>\n        <a:font script=\"Sinh\" typeface=\"Iskoola Pota\"/>\n        <a:font script=\"Mong\" typeface=\"Mongolian Baiti\"/>\n        <a:font script=\"Viet\" typeface=\"Arial\"/>\n        <a:font script=\"Uigh\" typeface=\"Microsoft Uighur\"/>\n      </a:minorFont>\n    </a:fontScheme>\n    <a:fmtScheme name=\"Office\">\n      <a:fillStyleLst>\n        <a:solidFill>\n          <a:schemeClr val=\"phClr\"/>\n        </a:solidFill>\n        <a:gradFill rotWithShape=\"1\">\n          <a:gsLst>\n            <a:gs pos=\"0\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"50000\"/>\n                <a:satMod val=\"300000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"35000\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"37000\"/>\n                <a:satMod val=\"300000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"100000\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"15000\"/>\n                <a:satMod val=\"350000\"/>\n              </a:schemeClr>\n            </a:gs>\n          </a:gsLst>\n          <a:lin ang=\"16200000\" scaled=\"1\"/>\n        </a:gradFill>\n        <a:gradFill rotWithShape=\"1\">\n          <a:gsLst>\n            <a:gs pos=\"0\">\n              <a:schemeClr val=\"phClr\">\n                <a:shade val=\"51000\"/>\n                <a:satMod val=\"130000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"80000\">\n              <a:schemeClr val=\"phClr\">\n                <a:shade val=\"93000\"/>\n                <a:satMod val=\"130000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"100000\">\n              <a:schemeClr val=\"phClr\">\n                <a:shade val=\"94000\"/>\n                <a:satMod val=\"135000\"/>\n              </a:schemeClr>\n            </a:gs>\n          </a:gsLst>\n          <a:lin ang=\"16200000\" scaled=\"0\"/>\n        </a:gradFill>\n      </a:fillStyleLst>\n      <a:lnStyleLst>\n        <a:ln w=\"9525\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\">\n          <a:solidFill>\n            <a:schemeClr val=\"phClr\">\n              <a:shade val=\"95000\"/>\n              <a:satMod val=\"105000\"/>\n            </a:schemeClr>\n          </a:solidFill>\n          <a:prstDash val=\"solid\"/>\n        </a:ln>\n        <a:ln w=\"25400\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\">\n          <a:solidFill>\n            <a:schemeClr val=\"phClr\"/>\n          </a:solidFill>\n          <a:prstDash val=\"solid\"/>\n        </a:ln>\n        <a:ln w=\"38100\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\">\n          <a:solidFill>\n            <a:schemeClr val=\"phClr\"/>\n          </a:solidFill>\n          <a:prstDash val=\"solid\"/>\n        </a:ln>\n      </a:lnStyleLst>\n      <a:effectStyleLst>\n        <a:effectStyle>\n          <a:effectLst>\n            <a:outerShdw blurRad=\"40000\" dist=\"20000\" dir=\"5400000\" rotWithShape=\"0\">\n              <a:srgbClr val=\"000000\">\n                <a:alpha val=\"38000\"/>\n              </a:srgbClr>\n            </a:outerShdw>\n          </a:effectLst>\n        </a:effectStyle>\n        <a:effectStyle>\n          <a:effectLst>\n            <a:outerShdw blurRad=\"40000\" dist=\"23000\" dir=\"5400000\" rotWithShape=\"0\">\n              <a:srgbClr val=\"000000\">\n                <a:alpha val=\"35000\"/>\n              </a:srgbClr>\n            </a:outerShdw>\n          </a:effectLst>\n        </a:effectStyle>\n        <a:effectStyle>\n          <a:effectLst>\n            <a:outerShdw blurRad=\"40000\" dist=\"23000\" dir=\"5400000\" rotWithShape=\"0\">\n              <a:srgbClr val=\"000000\">\n                <a:alpha val=\"35000\"/>\n              </a:srgbClr>\n            </a:outerShdw>\n          </a:effectLst>\n          <a:scene3d>\n            <a:camera prst=\"orthographicFront\">\n              <a:rot lat=\"0\" lon=\"0\" rev=\"0\"/>\n            </a:camera>\n            <a:lightRig rig=\"threePt\" dir=\"t\">\n              <a:rot lat=\"0\" lon=\"0\" rev=\"1200000\"/>\n            </a:lightRig>\n          </a:scene3d>\n          <a:sp3d>\n            <a:bevelT w=\"63500\" h=\"25400\"/>\n          </a:sp3d>\n        </a:effectStyle>\n      </a:effectStyleLst>\n      <a:bgFillStyleLst>\n        <a:solidFill>\n          <a:schemeClr val=\"phClr\"/>\n        </a:solidFill>\n        <a:gradFill rotWithShape=\"1\">\n          <a:gsLst>\n            <a:gs pos=\"0\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"40000\"/>\n                <a:satMod val=\"350000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"40000\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"45000\"/>\n                <a:shade val=\"99000\"/>\n                <a:satMod val=\"350000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"100000\">\n              <a:schemeClr val=\"phClr\">\n                <a:shade val=\"20000\"/>\n                <a:satMod val=\"255000\"/>\n              </a:schemeClr>\n            </a:gs>\n          </a:gsLst>\n          <a:path path=\"circle\">\n            <a:fillToRect l=\"50000\" t=\"-80000\" r=\"50000\" b=\"180000\"/>\n          </a:path>\n        </a:gradFill>\n        <a:gradFill rotWithShape=\"1\">\n          <a:gsLst>\n            <a:gs pos=\"0\">\n              <a:schemeClr val=\"phClr\">\n                <a:tint val=\"80000\"/>\n                <a:satMod val=\"300000\"/>\n              </a:schemeClr>\n            </a:gs>\n            <a:gs pos=\"100000\">\n              <a:schemeClr val=\"phClr\">\n                <a:shade val=\"30000\"/>\n                <a:satMod val=\"200000\"/>\n              </a:schemeClr>\n            </a:gs>\n          </a:gsLst>\n          <a:path path=\"circle\">\n            <a:fillToRect l=\"50000\" t=\"50000\" r=\"50000\" b=\"50000\"/>\n          </a:path>\n        </a:gradFill>\n      </a:bgFillStyleLst>\n    </a:fmtScheme>\n  </a:themeElements>\n  <a:objectDefaults/>\n  <a:extraClrSchemeLst/>\n</a:theme>\n";

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function colName(n) {
    var s = '';
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  var FONTS = [
    '<font><sz val="10"/><color rgb="FF1F2933"/><name val="Calibri"/></font>',
    '<font><b/><i/><sz val="18"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',
    '<font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',
    '<font><b/><sz val="10"/><color rgb="FF1F2933"/><name val="Calibri"/></font>',
    '<font><sz val="10"/><color rgb="FF1F2933"/><name val="Calibri"/></font>',
    '<font><b/><sz val="11"/><color rgb="FF0B3A66"/><name val="Calibri"/></font>',
    '<font><sz val="9"/><color rgb="FF5B6B7B"/><name val="Calibri"/></font>',
    '<font><sz val="10"/><color rgb="FF1F2933"/><name val="Calibri"/></font>',
    '<font><i/><sz val="8"/><color rgb="FF5B6B7B"/><name val="Calibri"/></font>',
    '<font><sz val="10"/><color rgb="FF5B6B7B"/><name val="Calibri"/></font>'
  ];
  var FILLS = [
    '<fill><patternFill patternType="none"/></fill>',
    '<fill><patternFill patternType="gray125"/></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FF0B3A66"/><bgColor indexed="64"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF2F4F7"/><bgColor indexed="64"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFE8F0F8"/><bgColor indexed="64"/></patternFill></fill>',
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF2A8"/><bgColor indexed="64"/></patternFill></fill>'
  ];
  var BORDERS = [
    '<border/>',
    '<border><left style="thin"><color rgb="FFB7C2CC"/></left><right style="thin"><color rgb="FFB7C2CC"/></right>' +
    '<top style="thin"><color rgb="FFB7C2CC"/></top><bottom style="thin"><color rgb="FFB7C2CC"/></bottom></border>'
  ];
  /* [font, fill, border, align] */
  var XFS = [
    [0, 0, 0, 'left'],     /* 0 عادي */
    [1, 2, 0, 'center'],   /* 1 بار العنوان */
    [2, 2, 0, 'center'],   /* 2 بار القسم */
    [3, 3, 1, 'right'],    /* 3 ليبل */
    [4, 0, 1, 'right'],    /* 4 قيمة */
    [5, 4, 1, 'right'],    /* 5 عنوان خطوة */
    [6, 0, 1, 'center'],   /* 6 كابشن صورة */
    [7, 5, 1, 'right'],    /* 7 ملاحظة (أصفر) */
    [8, 0, 0, 'right'],    /* 8 فوتير */
    [9, 0, 0, 'center']    /* 9 سطر تحت العنوان */
  ];

  function stylesXml() {
    var fonts = '<fonts count="' + FONTS.length + '">' + FONTS.join('') + '</fonts>';
    var fills = '<fills count="' + FILLS.length + '">' + FILLS.join('') + '</fills>';
    var borders = '<borders count="' + BORDERS.length + '">' + BORDERS.join('') + '</borders>';
    var xfs = XFS.map(function (x) {
      return '<xf numFmtId="0" fontId="' + x[0] + '" fillId="' + x[1] + '" borderId="' + x[2] + '" xfId="0"' +
        ' applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' +
        '<alignment horizontal="' + x[3] + '" vertical="center" wrapText="1" readingOrder="2"/></xf>';
    }).join('');
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      fonts + fills + borders +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="' + XFS.length + '">' + xfs + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>';
  }

  /* opts: { cols:[widths], rows:[{h, cells:[{v,s,span}]}], images:[{col,row,cx,cy,blob}], tab } */
  function build(opts) {
    var rows = opts.rows || [];
    var images = opts.images || [];
    var MUL = opts.mul || 1;
    var LW = opts.cols || [];
    var XW = [];
    for (var mi = 0; mi < LW.length; mi++) for (var mj = 0; mj < MUL; mj++) XW.push(LW[mi]);
    var ncol = XW.length || 6;
    var merges = [];
    var sheetRows = [];
    /* جدول النصوص المشترك (sharedStrings) زي ملفات إكسل العادية، عشان كل القارئات تفتحه */
    var sstList = [], sstMap = Object.create(null), sstRefs = 0;
    function sid(text) {
      var key = String(text);
      if (!(key in sstMap)) { sstMap[key] = sstList.length; sstList.push(key); }
      sstRefs++;
      return sstMap[key];
    }

    rows.forEach(function (r, i) {
      var rn = i + 1;
      var attrs = ' r="' + rn + '"';
      if (r.h) attrs += ' ht="' + r.h + '" customHeight="1"';
      var cells = '';
      var ci = 0;
      (r.cells || []).forEach(function (cell) {
        if (cell === null || cell === undefined) { ci++; return; }
        var obj = (typeof cell === 'object') ? cell : { v: cell };
        var span = obj.raw ? (obj.span || 1) : ((obj.span && obj.span > 1 ? obj.span : 1) * MUL);
        var st = obj.s ? ' s="' + obj.s + '"' : '';
        var val = obj.v;
        if (val !== null && val !== undefined && val !== '') {
          cells += '<c r="' + colName(ci + 1) + rn + '" t="s"' + st + '><v>' + sid(val) + '</v></c>';
        } else if (st) {
          cells += '<c r="' + colName(ci + 1) + rn + '"' + st + '/>';
        }
        if (span > 1) {
          for (var k = 1; k < span; k++) {
            if (ci + k < ncol) {
              cells += '<c r="' + colName(ci + k + 1) + rn + '"' + (st || '') + '/>';
            }
          }
          merges.push(colName(ci + 1) + rn + ':' + colName(Math.min(ci + span, ncol)) + rn);
        }
        ci += span;
      });
      sheetRows.push('<row' + attrs + '>' + cells + '</row>');
    });

    var drawing = '', drawingRels = '', media = [];
    if (images.length) {
      var anchors = '';
      images.forEach(function (im, i) {
        var id = i + 1;
        /* twoCellAnchor زي ما إكسل بيكتب الصور بنفسه */
        var cw = function (c) { return Math.round(((XW[c] || 8.43) * 7 + 5) * 9525); };
        var rh = function (r) { var pt = (rows[r] && rows[r].h) || 18; return Math.round(pt * 96 / 72 * 9525); };
        var fromCol = im.col * MUL;
        var toCol = fromCol, toColOff = (im.colOff || 0) + im.cx, guard = 0;
        while (toCol < ncol && toColOff > cw(toCol) && guard++ < 200) { toColOff -= cw(toCol); toCol++; }
        if (toCol >= ncol) { toCol = ncol - 1; toColOff = Math.max(0, cw(ncol - 1) - 1); }
        var toRow = im.row, toRowOff = (im.rowOff || 0) + im.cy, guard2 = 0;
        while (toRow < rows.length && toRowOff > rh(toRow) && guard2++ < 5000) { toRowOff -= rh(toRow); toRow++; }
        if (toRow >= rows.length) { toRow = Math.max(0, rows.length - 1); toRowOff = Math.max(0, rh(toRow) - 1); }
        anchors += '<xdr:twoCellAnchor editAs="oneCell">' +
          '<xdr:from><xdr:col>' + fromCol + '</xdr:col><xdr:colOff>' + (im.colOff || 0) + '</xdr:colOff>' +
          '<xdr:row>' + im.row + '</xdr:row><xdr:rowOff>' + (im.rowOff || 0) + '</xdr:rowOff></xdr:from>' +
          '<xdr:to><xdr:col>' + toCol + '</xdr:col><xdr:colOff>' + Math.round(toColOff) + '</xdr:colOff>' +
          '<xdr:row>' + toRow + '</xdr:row><xdr:rowOff>' + Math.round(toRowOff) + '</xdr:rowOff></xdr:to>' +
          '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (id + 1) + '" name="img' + id + '"/>' +
          '<xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
          '<xdr:blipFill><a:blip r:embed="rId' + id + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
          '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + im.cx + '" cy="' + im.cy + '"/></a:xfrm>' +
          '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>' +
          '<xdr:clientData/></xdr:twoCellAnchor>';
        drawingRels += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image' + id + '.jpeg"/>';
        media.push({ name: 'xl/media/image' + id + '.jpeg', blob: im.blob });
      });
      drawing = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        anchors + '</xdr:wsDr>';
      drawingRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + drawingRels + '</Relationships>';
    }

    var colsXml = XW.map(function (w, i) {
      return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>';
    }).join('');

    var breaks = opts.breaks || [];
    var breaksXml = breaks.length
      ? '<rowBreaks count="' + breaks.length + '" manualBreakCount="' + breaks.length + '">' +
        breaks.map(function (b) { return '<brk id="' + b + '" max="16383" man="1"/>'; }).join('') + '</rowBreaks>'
      : '';

    var mergeXml = merges.length
      ? '<mergeCells count="' + merges.length + '">' + merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>'
      : '';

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
      '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
      '<Override PartName="/xl/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
      (drawing ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '') +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      '</Types>' });

    parts.push({ name: '_rels/.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      '</Relationships>' });

    var nowIso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    parts.push({ name: 'docProps/core.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"' +
      ' xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"' +
      ' xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + esc(opts.tab || 'HOI Report') + '</dc:title>' +
      '<dc:creator>HOIMEA</dc:creator>' +
      '<cp:lastModifiedBy>HOIMEA</cp:lastModifiedBy>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:created>' +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:modified>' +
      '</cp:coreProperties>' });

    parts.push({ name: 'docProps/app.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"' +
      ' xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      '<Application>HOIMEA</Application>' +
      '</Properties>' });

    parts.push({ name: 'xl/workbook.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<fileVersion appName="xl" lastEdited="7" lowestEdited="7" rupBuild="0"/>' +
      '<workbookPr/>' +
      '<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="16384" windowHeight="8192"/></bookViews>' +
      '<sheets><sheet name="' + esc(opts.tab || 'التقرير') + '" sheetId="1" r:id="rId1"/></sheets>' +
      '<calcPr calcId="191029"/>' +
      '</workbook>' });

    parts.push({ name: 'xl/_rels/workbook.xml.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>' +
      '<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>' +
      '</Relationships>' });

    parts.push({ name: 'xl/styles.xml', text: stylesXml() });

    var sstXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="' + sstRefs +
      '" uniqueCount="' + sstList.length + '">' +
      sstList.map(function (t) { return '<si><t xml:space="preserve">' + esc(t) + '</t></si>'; }).join('') +
      '</sst>';
    parts.push({ name: 'xl/sharedStrings.xml', text: sstXml });
    parts.push({ name: 'xl/theme/theme1.xml', text: THEME_XML });

    parts.push({ name: 'xl/worksheets/sheet1.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + colName(ncol) + Math.max(1, rows.length) + '"/>' +
      '<sheetViews><sheetView rightToLeft="1" tabSelected="1" workbookViewId="0"/></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="18"/>' +
      '<cols>' + colsXml + '</cols>' +
      '<sheetData>' + sheetRows.join('') + '</sheetData>' +
      mergeXml +
      '<printOptions horizontalCentered="1"/>' +
      '<pageMargins left="0.3" right="0.3" top="0.35" bottom="0.35" header="0.2" footer="0.2"/>' +
      '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' +
      breaksXml +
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

  /* صورة مصغرة من blob: بترجع الحجم الأصلي كمان عشان نحسب مقاس العرض في الشيت */
  async function thumb(blob, maxW) {
    var bmp = await createImageBitmap(blob);
    var scale = Math.min(1, maxW / bmp.width);
    var w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    c.getContext('2d').drawImage(bmp, 0, 0, w, h);
    var out = await new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.85); });
    var size = { w: bmp.width, h: bmp.height };
    if (bmp.close) bmp.close();
    out.w = size.w; out.h = size.h;
    return out;
  }

  /* بناء ملف فيه أكتر من تاب (شيت) — نفس الستايل والنصوص المشتركة */
  function buildMulti(opts) {
    var sheets = (opts && opts.sheets) || [];
    var sstList = [], sstMap = Object.create(null), sstRefs = 0;
    function sid(text) {
      var key = String(text);
      if (!(key in sstMap)) { sstMap[key] = sstList.length; sstList.push(key); }
      sstRefs++;
      return sstMap[key];
    }
    var mediaSeq = 0;
    var built = [];

    sheets.forEach(function (sh) {
      var MUL = sh.mul || 1;
      var LW = sh.cols || [];
      var XW = [];
      for (var mi = 0; mi < LW.length; mi++) for (var mj = 0; mj < MUL; mj++) XW.push(LW[mi]);
      var ncol = XW.length || 6;
      var rows = sh.rows || [], images = sh.images || [], breaks = sh.breaks || [];
      var merges = [], sheetRows = [];

      rows.forEach(function (r, i) {
        var rn = i + 1;
        var attrs = ' r="' + rn + '"';
        if (r.h) attrs += ' ht="' + r.h + '" customHeight="1"';
        var cells = '', ci = 0;
        (r.cells || []).forEach(function (cell) {
          if (cell === null || cell === undefined) { ci++; return; }
          var obj = (typeof cell === 'object') ? cell : { v: cell };
          var span = obj.raw ? (obj.span || 1) : ((obj.span && obj.span > 1 ? obj.span : 1) * MUL);
          var st = obj.s ? ' s="' + obj.s + '"' : '';
          var val = obj.v;
          if (val !== null && val !== undefined && val !== '') {
            cells += '<c r="' + colName(ci + 1) + rn + '" t="s"' + st + '><v>' + sid(val) + '</v></c>';
          } else if (st) {
            cells += '<c r="' + colName(ci + 1) + rn + '"' + st + '/>';
          }
          if (span > 1) {
            for (var k = 1; k < span; k++) {
              if (ci + k < ncol) cells += '<c r="' + colName(ci + k + 1) + rn + '"' + (st || '') + '/>';
            }
            merges.push(colName(ci + 1) + rn + ':' + colName(Math.min(ci + span, ncol)) + rn);
          }
          ci += span;
        });
        sheetRows.push('<row' + attrs + '>' + cells + '</row>');
      });

      var drawing = '', drawingRels = '', media = [];
      if (images.length) {
        var anchors = '';
        images.forEach(function (im, i) {
          var id = i + 1;
          var mediaName = 'image' + (++mediaSeq) + '.jpeg';
          var cw = function (c) { return Math.round(((XW[c] || 8.43) * 7 + 5) * 9525); };
          var rh = function (r) { var pt = (rows[r] && rows[r].h) || 18; return Math.round(pt * 96 / 72 * 9525); };
          var fromCol = im.col * MUL;
          var toCol = fromCol, toColOff = (im.colOff || 0) + im.cx, guard = 0;
          while (toCol < ncol && toColOff > cw(toCol) && guard++ < 200) { toColOff -= cw(toCol); toCol++; }
          if (toCol >= ncol) { toCol = ncol - 1; toColOff = Math.max(0, cw(ncol - 1) - 1); }
          var toRow = im.row, toRowOff = (im.rowOff || 0) + im.cy, guard2 = 0;
          while (toRow < rows.length && toRowOff > rh(toRow) && guard2++ < 5000) { toRowOff -= rh(toRow); toRow++; }
          if (toRow >= rows.length) { toRow = Math.max(0, rows.length - 1); toRowOff = Math.max(0, rh(toRow) - 1); }
          anchors += '<xdr:twoCellAnchor editAs="oneCell">' +
            '<xdr:from><xdr:col>' + fromCol + '</xdr:col><xdr:colOff>' + (im.colOff || 0) + '</xdr:colOff>' +
            '<xdr:row>' + im.row + '</xdr:row><xdr:rowOff>' + (im.rowOff || 0) + '</xdr:rowOff></xdr:from>' +
            '<xdr:to><xdr:col>' + toCol + '</xdr:col><xdr:colOff>' + Math.round(toColOff) + '</xdr:colOff>' +
            '<xdr:row>' + toRow + '</xdr:row><xdr:rowOff>' + Math.round(toRowOff) + '</xdr:rowOff></xdr:to>' +
            '<xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (id + 1) + '" name="img' + id + '"/>' +
            '<xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
            '<xdr:blipFill><a:blip r:embed="rId' + id + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
            '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + im.cx + '" cy="' + im.cy + '"/></a:xfrm>' +
            '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic>' +
            '<xdr:clientData/></xdr:twoCellAnchor>';
          drawingRels += '<Relationship Id="rId' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/' + mediaName + '"/>';
          media.push({ name: 'xl/media/' + mediaName, blob: im.blob });
        });
        drawing = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' + anchors + '</xdr:wsDr>';
        drawingRels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + drawingRels + '</Relationships>';
      }

      built.push({
        name: String(sh.name || ('تاب ' + (built.length + 1))).replace(/[\[\]:*?\/\\]/g, ' ').slice(0, 31),
        sheetRows: sheetRows, merges: merges, cols: XW, ncol: ncol, breaks: breaks,
        drawing: drawing, drawingRels: drawingRels, media: media
      });
    });

    var parts = [];
    var nS = built.length;
    var overrides = '';
    built.forEach(function (b, i) {
      overrides += '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      if (b.drawing) overrides += '<Override PartName="/xl/drawings/drawing' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
    });

    parts.push({ name: '[Content_Types].xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      overrides +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>' +
      '<Override PartName="/xl/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      '</Types>' });

    parts.push({ name: '_rels/.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      '</Relationships>' });

    var nowIso = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    parts.push({ name: 'docProps/core.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"' +
      ' xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"' +
      ' xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + esc((opts && opts.title) || 'HOI Report') + '</dc:title>' +
      '<dc:creator>HOIMEA</dc:creator><cp:lastModifiedBy>HOIMEA</cp:lastModifiedBy>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:created>' +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + nowIso + '</dcterms:modified>' +
      '</cp:coreProperties>' });

    parts.push({ name: 'docProps/app.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"' +
      ' xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      '<Application>HOIMEA</Application></Properties>' });

    parts.push({ name: 'xl/workbook.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<fileVersion appName="xl" lastEdited="7" lowestEdited="7" rupBuild="0"/><workbookPr/>' +
      '<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="16384" windowHeight="8192"/></bookViews>' +
      '<sheets>' + built.map(function (b, i) { return '<sheet name="' + esc(b.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets>' +
      '<calcPr calcId="191029"/></workbook>' });

    var wbRels = built.map(function (b, i) {
      return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
    }).join('');
    wbRels += '<Relationship Id="rId' + (nS + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>';
    wbRels += '<Relationship Id="rId' + (nS + 2) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>';
    wbRels += '<Relationship Id="rId' + (nS + 3) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme" Target="theme/theme1.xml"/>';
    parts.push({ name: 'xl/_rels/workbook.xml.rels', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + wbRels + '</Relationships>' });

    parts.push({ name: 'xl/styles.xml', text: stylesXml() });
    parts.push({ name: 'xl/sharedStrings.xml', text:
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="' + sstRefs + '" uniqueCount="' + sstList.length + '">' +
      sstList.map(function (t) { return '<si><t xml:space="preserve">' + esc(t) + '</t></si>'; }).join('') +
      '</sst>' });
    parts.push({ name: 'xl/theme/theme1.xml', text: THEME_XML });

    built.forEach(function (b, i) {
      var colsXml = b.cols.map(function (w, ci2) { return '<col min="' + (ci2 + 1) + '" max="' + (ci2 + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('');
      var breaksXml = b.breaks.length
        ? '<rowBreaks count="' + b.breaks.length + '" manualBreakCount="' + b.breaks.length + '">' + b.breaks.map(function (x) { return '<brk id="' + x + '" max="16383" man="1"/>'; }).join('') + '</rowBreaks>'
        : '';
      var mergeXml = b.merges.length
        ? '<mergeCells count="' + b.merges.length + '">' + b.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>'
        : '';
      parts.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', text:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
        '<dimension ref="A1:' + colName(b.ncol) + Math.max(1, b.sheetRows.length) + '"/>' +
        '<sheetViews><sheetView rightToLeft="1"' + (i === 0 ? ' tabSelected="1"' : '') + ' workbookViewId="0"/></sheetViews>' +
        '<sheetFormatPr defaultRowHeight="18"/><cols>' + colsXml + '</cols>' +
        '<sheetData>' + b.sheetRows.join('') + '</sheetData>' + mergeXml +
        '<printOptions horizontalCentered="1"/>' +
        '<pageMargins left="0.3" right="0.3" top="0.35" bottom="0.35" header="0.2" footer="0.2"/>' +
        '<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>' + breaksXml +
        (b.drawing ? '<drawing r:id="rId1"/>' : '') +
        '</worksheet>' });
      if (b.drawing) {
        parts.push({ name: 'xl/worksheets/_rels/sheet' + (i + 1) + '.xml.rels', text:
          '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
          '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
          '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing' + (i + 1) + '.xml"/>' +
          '</Relationships>' });
        parts.push({ name: 'xl/drawings/drawing' + (i + 1) + '.xml', text: b.drawing });
        parts.push({ name: 'xl/drawings/_rels/drawing' + (i + 1) + '.xml.rels', text: b.drawingRels });
        b.media.forEach(function (m) { parts.push({ name: m.name, blob: m.blob }); });
      }
    });

    var entries = parts.map(function (p) {
      var blob = p.blob || new Blob([p.text], { type: 'application/xml' });
      return { path: p.name, blob: blob, date: new Date() };
    });
    return buildZip(entries);
  }

  return { build: build, buildMulti: buildMulti, thumb: thumb, EMU: EMU };
})();

/* ============================================================
   تقرير Excel للتطبيق
   ============================================================ */
async function buildReportXlsx(opts) {
  opts = opts || {};
  var approvalOnly = !!opts.approvalOnly;   /* ريموت: باكدج الاعتماد بدون بنود الشغل */
  var NCOL = 6;
  var COLS = [19, 19, 19, 19, 19, 19];
  var PAGE_PT = 545;                 /* ارتفاع الصفحة المتاح تقريباً (A4 أفقي) */
  var MAXW_CM = 6.2, MAXH_CM = 6.0;
  var PER_ROW = 3;
  var SPAN = NCOL / PER_ROW;

  /* تلات تابات في نفس الملف: التقرير / تقييم المخاطر / خطة الطوارئ */
  var SHEETS = [
    { name: 'التقرير', rows: [], images: [], breaks: [], usedPt: 0 },
    { name: 'تقييم المخاطر', rows: [], images: [], breaks: [], usedPt: 0 },
    { name: 'خطة الطوارئ', rows: [], images: [], breaks: [], usedPt: 0 },
    { name: 'فحص السيارة', rows: [], images: [], breaks: [], usedPt: 0 },
    { name: 'تقييم السواق', rows: [], images: [], breaks: [], usedPt: 0 }
  ];
  var cur = 0;
  var rows = SHEETS[0].rows;         /* {h, cells} */
  var images = SHEETS[0].images;     /* {col, row, colOff, cx, cy, blob} */
  var breaks = SHEETS[0].breaks;
  var usedPt = 0;

  function useSheet(i) {
    SHEETS[cur].usedPt = usedPt;
    cur = i;
    rows = SHEETS[i].rows; images = SHEETS[i].images; breaks = SHEETS[i].breaks;
    usedPt = SHEETS[i].usedPt || 0;
  }
  function headOf(title) {
    pushRow(34, [{ v: title, s: 1, span: NCOL }]);
    pushRow(20, [{ v: pkgFolderName(), s: 9, span: NCOL }]);
    pushRow(6, []);
  }

  function pushRow(h, cells) {
    var hh = h || 18;
    if (usedPt + hh > PAGE_PT && usedPt > 0) {   /* فاصل صفحة بدل ما الصف يتقطع */
      breaks.push(rows.length);
      usedPt = 0;
    }
    rows.push({ h: h || null, cells: cells });
    usedPt += hh;
    return rows.length - 1;
  }
  function bar(text) { return pushRow(24, [{ v: text, s: 2, span: NCOL }]); }
  function line(text, style) { return pushRow(22, [{ v: text, s: style || 4, span: NCOL }]); }

  /* ---- العنوان وبيانات الموقع (صفحة أولى) ---- */
  pushRow(38, [{ v: 'HOI Report', s: 1, span: NCOL }]);
  pushRow(20, [{ v: pkgFolderName(), s: 9, span: NCOL }]);
  pushRow(6, []);

  var m = state.meta;
  function pair(l1, v1, l2, v2) {
    return pushRow(26, [
      { v: l1, s: 3 }, { v: v1 || '-', s: 4, span: 2 },
      { v: l2, s: 3 }, { v: v2 || '-', s: 4, span: 2 }
    ]);
  }
  pair('مسؤول السلامة', m.officer, 'تاريخ الزيارة', fmtDate(m.date || todayISO()));
  pair('رقم الموقع', m.siteName, 'القسم', m.section);
  pair('المحافظة', m.gov, 'النشاط', m.activity);
  pushRow(26, [{ v: 'المقاول', s: 3 }, { v: m.contractor || '-', s: 4, span: NCOL - 1 }]);
  pair('نوع الموقع', m.type, 'اسم المهندس', m.engineer);
  pushRow(26, [{ v: 'الفريق الموجود بالموقع', s: 3 }, { v: m.team || '-', s: 4, span: NCOL - 1 }]);
  pair('السواق', m.driver, 'رقم اللوحة', m.plate);
  pushRow(26, [{ v: 'ملاحظة عامة', s: 3 }, { v: (state.globalNote || '').trim() || '-', s: 4, span: NCOL - 1 }]);
  pushRow(6, []);

  /* ---- تقييم المخاطر HOI-QHS-F99 ---- */
  useSheet(1); headOf('تقييم المخاطر');
  bar('تقييم المخاطر (HOI-QHS-F99)');
  riskTextLines().slice(0, 1).forEach(function (l) { line(l, 3); });
  /* الجدول بنفس أعمدة الفورمة: الخطر | من المعرض للخطر | التحكم فى المخاطر | الشدة | الاحتمالية | التقييم | مطابق/غير مطابق */
  var RSPAN = [3, 2, 3, 1, 1, 1, 1];
  function riskRowH(cells) {
    var lines = 1;
    cells.forEach(function (t, i) {
      var w = Math.max(4, RSPAN[i] * 9.5 - 1), n = 0;
      String(t == null ? '' : t).split('\n').forEach(function (ln) { n += Math.max(1, Math.ceil(ln.length / w)); });
      if (n > lines) lines = n;
    });
    return Math.max(20, lines * 13 + 6);
  }
  pushRow(26, riskFormHead().map(function (t, i) { return { v: t, s: 3, span: RSPAN[i], raw: true }; }));
  riskFormRows().forEach(function (r) {
    pushRow(riskRowH(r), r.map(function (t, i) { return { v: t, s: 4, span: RSPAN[i], raw: true }; }));
  });
  riskExtraLines().forEach(function (l) { line(l, 7); });
  riskTailLines().forEach(function (l) { line(l, 4); });
  pushRow(6, []);
  useSheet(2); headOf('خطة الطوارئ');
  bar('خطة طوارئ الموقع (F99)');
  f99Lines().forEach(function (l) {
    pushRow(24, [{ v: l[0], s: 3, span: 2 }, { v: l[1] || '-', s: 4, span: NCOL - 2 }]);
  });
  pushRow(6, []);

  /* ---- فحص السيارة + تقييم السواق (تابّين) ---- */
  var YN = { yes: 'مطابق', no: 'غير مطابق' };
  useSheet(3); headOf('فحص السيارة');
  (function () {
    var v = vehEnsure();
    [['اسم السائق', v.name], ['التاريخ', v.date], ['رقم الموقع', v.site], ['نوع السيارة', v.ctype], ['رقم السيارة', v.carno], ['مدير الموقع', v.mgr]]
      .forEach(function (kv) { pushRow(24, [{ v: kv[0], s: 3, span: 2 }, { v: kv[1] || '-', s: 4, span: NCOL - 2 }]); });
    pushRow(6, []);
    VEH_ITEMS.forEach(function (q, i) {
      pushRow(22, [{ v: String(i + 1) + '. ' + q[1], s: 4, span: 2 }, { v: YN[v.a[i]] || '-', s: 4 }, { v: (v.notes && v.notes[i]) || '-', s: 4, span: NCOL - 3 }]);
    });
  })();
  useSheet(4); headOf('تقييم السواق');
  (function () {
    var d = drvEnsure();
    [['اسم السائق', d.name], ['التاريخ', d.date], ['رقم اللوحة', d.plate], ['اسم الموظف', d.emp], ['الرقم الوظيفي', d.empid], ['رقم الهاتف', d.mobile]]
      .forEach(function (kv) { pushRow(24, [{ v: kv[0], s: 3, span: 2 }, { v: kv[1] || '-', s: 4, span: NCOL - 2 }]); });
    pushRow(6, []);
    DRV_Q.forEach(function (q, i) {
      pushRow(22, [{ v: String(i + 1) + '. ' + q[1], s: 4, span: 2 }, { v: YN[d.q[i]] || '-', s: 4 }, { v: (d.c && d.c[i]) || '-', s: 4, span: NCOL - 3 }]);
    });
  })();
  useSheet(0);

  /* ---- ملخص الملاحظات ---- */
  useSheet(0);
  bar('ملخص الملاحظات');
  var anySummary = false;
  STEPS.forEach(function (st) {
    var n = countFor(st.id);
    var sk = skipFor(st.id);
    if (sk.length) {
      anySummary = true;
      sk.forEach(function (k) {
        line('لا يوجد عمل · ' + st.title + ' (' + st.folder + '): ' + k.label +
          '  —  ' + (state.meta.officer || '-') + '  ' + Helpers.stampText(k.ts), 7);
      });
    } else if (n < st.min) {
      anySummary = true;
      line('ناقص · ' + st.title + ' (' + st.folder + '): ' + n + ' من ' + st.min + ' صورة', 4);
    }
  });
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      if (ck[c.id] === false) {
        anySummary = true;
        line('مشكلة · ' + st.title + ': ' + c.q, 7);
      }
    });
  });
  STEPS.forEach(function (st) {
    if (state.notes[st.id] && state.notes[st.id].trim()) {
      anySummary = true;
      line('ملاحظة · ' + st.title + ': ' + state.notes[st.id].trim(), 7);
    }
  });
  if (!anySummary) line('كل الخطوات المطلوبة كاملة وكل التأكيدات تمام.', 4);
  pushRow(6, []);

  /* ---- بلوك لكل خطوة: عنوان + صور + كابشن + ملاحظة، وبيفضل مع بعضه في صفحة واحدة ---- */
  for (var fi = 0; fi < FOLDERS.length; fi++) {
    var folder = FOLDERS[fi];
    var fsteps = STEPS.filter(function (s) { return s.folder === folder; });
    if (approvalOnly && folder === 'Work') fsteps = [];
    if (approvalOnly && folder === 'RiskPhotos') fsteps = [];
    if (!fsteps.length) continue;
    var folderShots = state.shots.filter(function (s) { return s.folder === folder; });
    var barPending = true;           /* بار الفولدر بينزل مع أول بلوك خطوة، ما ينزلش لوحده في آخر صفحة */

    for (var si = 0; si < fsteps.length; si++) {
      var st = fsteps[si];
      var n = countFor(st.id);
      var sk = skipFor(st.id);
      var status = sk.length
        ? ('لا يوجد عمل: ' + sk.map(function (k) { return k.label; }).join(' + '))
        : ('المطلوب ' + st.min + ' · المتصور ' + n + (n < st.min ? ' · ناقص' : ' · تمام'));
      var shots = shotsFor(st.id).slice().sort(function (a, b) { return a.ts - b.ts; });
      var note = (state.notes[st.id] || '').trim();

      /* نجمع بلوك الخطوة الأول عشان نعرف ارتفاعه */
      var block = [];                /* {h, cells} */
      var blockImgs = [];            /* {col, relRow, colOff, cx, cy, blob} */
      block.push({ h: 24, cells: [{ v: st.title + '   ·   ' + status, s: 5, span: NCOL }] });

      if (!shots.length) {
        block.push({ h: 22, cells: [{ v: sk.length ? 'لا يوجد صور · الحالة متسجلة كإقرار في التقرير' : 'لا يوجد صور', s: 6, span: NCOL }] });
      }

      for (var p = 0; p < shots.length; p += PER_ROW) {
        var group = shots.slice(p, p + PER_ROW);
        /* عرض خانة كل صورة بيتوزع على عرض الصفحة: صورة واحدة في النص، اتنين نصين، تلاتة تلتات.
           لو الخطوة فيها اكتر من صف صور، بنسيب خانة تابتة (تلت الصفحة) عشان الصفوف تبقى متراصة. */
        var singleGroup = shots.length <= PER_ROW;
        var SLOT = group.length === 1 ? (singleGroup ? NCOL : 2)
          : (group.length === 2 ? (singleGroup ? 3 : 2) : 2);
        var maxH = 0, anchors = [];
        for (var g = 0; g < group.length; g++) {
          var sh = group[g];
          var t = null;
          try { t = await XLSXBuilder.thumb(sh.prev || sh.stamp || sh.blob, 1280); } catch (e) { t = null; }
          if (!t) continue;
          var ratio = t.h / t.w;
          var spanCm = 0;
          for (var c2 = 0; c2 < SLOT; c2++) spanCm += COLS[g * SLOT + c2] * 0.18;
          var wcm = Math.min(MAXW_CM, spanCm - 0.3), hcm = wcm * ratio;
          if (hcm > MAXH_CM) { hcm = MAXH_CM; wcm = hcm / ratio; }
          if (hcm > maxH) maxH = hcm;
          anchors.push({
            col: g * SLOT,
            colOff: Math.round(((spanCm - wcm) / 2) * XLSXBuilder.EMU),
            cx: Math.round(wcm * XLSXBuilder.EMU),
            cy: Math.round(hcm * XLSXBuilder.EMU),
            blob: t
          });
        }
        var ph = Math.max(70, Math.round(maxH * 28.35) + 12);
        var relRow = block.length;
        var phCells = [];
        var slotCount = Math.floor(NCOL / SLOT);
        for (var g3 = 0; g3 < slotCount; g3++) phCells.push({ s: (g3 < group.length ? 4 : 0), span: SLOT });
        block.push({ h: ph, cells: phCells });
        anchors.forEach(function (a) { a.relRow = relRow; blockImgs.push(a); });
        var caps = [];
        for (var g2 = 0; g2 < group.length; g2++) {
          caps.push({ v: group[g2].name + '\n' + Helpers.stampText(group[g2].ts), s: 6, span: SLOT });
        }
        block.push({ h: 30, cells: caps });
      }

      if (note) block.push({ h: 22, cells: [{ v: 'ملاحظة: ' + note, s: 7, span: NCOL }] });

      var blockPt = block.reduce(function (a, r) { return a + (r.h || 18); }, 0);
      var needPt = blockPt + (barPending ? 24 : 0);
      if (usedPt + needPt > PAGE_PT && usedPt > 0) {
        breaks.push(rows.length);
        usedPt = 0;
      }
      if (barPending) {
        rows.push({ h: 24, cells: [{ v: folder + '  ·  ' + folderShots.length + ' صورة', s: 2, span: NCOL }] });
        usedPt += 24;
        barPending = false;
      }
      var base = rows.length;
      block.forEach(function (r) { rows.push(r); usedPt += (r.h || 18); });
      blockImgs.forEach(function (a) {
        images.push({ col: a.col, row: base + a.relRow, colOff: a.colOff, cx: a.cx, cy: a.cy, blob: a.blob });
      });
    }
  }

  pushRow(8, []);
  pushRow(34, [{ v: 'الصور الأصلية محفوظة زي ما الكاميرا طلعتها من غير أي تعديل ولا قص ولا ضغط في فولدر _Original، ' +
    'وكل صورة في الفولدرات عليها ختم التاريخ والساعة بس. بصمة sha256 لكل صورة في INDEX.txt.', s: 8, span: NCOL }]);

  var order = opts.mode === 'remote'
    ? ['تقييم المخاطر', 'خطة الطوارئ', 'فحص السيارة', 'تقييم السواق', 'التقرير']
    : ['خطة الطوارئ', 'تقييم المخاطر', 'التقرير', 'فحص السيارة', 'تقييم السواق'];
  var byName = {};
  SHEETS.forEach(function (s) { byName[s.name] = s; });
  var ordered = [];
  order.forEach(function (n) { if (byName[n]) { ordered.push(byName[n]); delete byName[n]; } });
  Object.keys(byName).forEach(function (n) { ordered.push(byName[n]); });
  return await XLSXBuilder.buildMulti({ title: 'HOI Report', sheets: ordered.map(function (s) {
    return { name: s.name, cols: COLS, mul: 2, rows: s.rows, images: s.images, breaks: s.breaks };
  }) });
}

async function doExcelShare() {
  try {
    toast('بنجهّز ملف Excel...');
    var blob = await buildReportXlsx();
    var name = 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.xlsx';
    if (await nativeShare(blob, name, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')) {
      toast('ملف Excel جاهز');
      return;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
    toast('نزّلنا ملف Excel');
  } catch (e) {
    toast('حصلت مشكلة في ملف Excel');
  }
}
