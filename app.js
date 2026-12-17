'use strict';
/* ============================================================
   باكدج السلامة - تطبيق مسؤول السلامة
   كل الصور بتتحفظ بالبايت الأصلي زي ما الكاميرا طلعتها.
   ============================================================ */

var FOLDERS = ['Car', 'ID', 'Kit', 'PPE', 'Risk', 'RiskPhotos', 'Site', 'Work'];

/* أنشطة الموقع لكل قسم: الدروب ليست بتتملى من هنا حسب القسم المختار.
   Civil: قائمة محمد النهائية (1 ديسمبر 2026). Telecom: مؤقتة لحد ما يبعت قائمته.
   "أخرى" بتتضاف على أي قسم من actOptions وتفتح خانة كتابة حرة. */
var ACTIVITIES = {
  Civil: ['Excavation', 'Concrete Work', 'Survey', 'PM Survey', 'Erection Site', 'Install Ring', 'Install Bracket', 'Install RF', 'Install Antenna', 'Install Fence', 'Shroud Box', 'Install Cage', 'Fix Door', 'Change Wire', 'Change Stairs', 'Dismental Site', 'Install Earth System', 'Acceptance', 'Painting Tower', 'Install outdoor', 'Cable tray', 'Clear Alarm', 'Clear Snag', 'Dismental RF'],
  Telecom: ['New Site', 'Install RRU', 'Install Link', 'Install Fiber', 'Alingment', 'Dismental Link', 'Dismental Site', 'Clearance', 'Clear Alarm', 'Cutover', 'Acceptance']
};
var ACT_OTHER = '__other__';
function actOptions(section, current) {
  var list = (ACTIVITIES[section] || ACTIVITIES.Civil).slice();
  var inList = current && list.indexOf(current) >= 0;
  var html = '<option value="">اختار النشاط</option>' + list.map(function (a) {
    return '<option value="' + esc(a) + '"' + (inList && current === a ? ' selected' : '') + '>' + esc(a) + '</option>';
  }).join('');
  return html + '<option value="' + ACT_OTHER + '"' + (current && !inList ? ' selected' : '') + '>أخرى (اكتب النشاط)</option>';
}
function actIsOther(section, current) {
  if (!current) return false;
  var list = ACTIVITIES[section] || ACTIVITIES.Civil;
  return list.indexOf(current) < 0;
}

/* المقاولين لكل قسم (قوائم محمد، 1 ديسمبر 2026) + In-House Team على الاتنين. مفيش "أخرى" هنا. */
var CONTRACTORS = {
  Civil: ['Cycle', 'Zamzam', 'Moon', 'In-House Team'],
  Telecom: ['DAM Telecom', 'Mobile Radio', 'Upper Telecom', 'Target', 'Smart Saluation', 'In-House Team']
};
function contrOptions(section, current) {
  var list = (CONTRACTORS[section] || CONTRACTORS.Civil).slice();
  if (current && list.indexOf(current) < 0) list.unshift(current);
  return '<option value="">اختار المقاول</option>' + list.map(function (a) {
    return '<option value="' + esc(a) + '"' + (current === a ? ' selected' : '') + '>' + esc(a) + '</option>';
  }).join('');
}

/* إعدادات السيرفر (فاضية = مفيش رفع، كل حاجة على التليفون بس) */
var CONFIG = {
  dataUrl: 'https://ztujaicsydiewmfsmzyf.supabase.co/functions/v1/rapid-task',        // مثال: https://xxxx.supabase.co/functions/v1/hoimea
  uploadUrl: 'https://ztujaicsydiewmfsmzyf.supabase.co/functions/v1/rapid-task',      // نفس العنوان (بيتبعت عليه الباكدج)
  appUrl: 'https://hoimea497.github.io/hoimea/',         // عنوان الاستضافة (بيتحط وقت البناء)
  seedCode: ''    // الكود المحلي وقت ما مفيش سيرفر
};
try {
  var _cfg = JSON.parse(localStorage.getItem('hoi.config') || 'null');
  if (_cfg) for (var _k in _cfg) CONFIG[_k] = _cfg[_k];
} catch (e) {}

// the APK falls back to its own bundled copy when the hosted app cannot load;
// that copy has a different storage area, so warn before anyone works in it
function showLocalCopyNotice() {
  if (!/[?&]local=1/.test(location.search)) return;
  var d = document.createElement('div');
  d.className = 'local-copy';
  d.textContent = 'نسخة محلية مؤقتة: النت مش شغال، والبيانات والباكدجات مش هتتحفظ هنا. وصّل النت واقفل التطبيق وافتحه تاني قبل ما تبدأ.';
  document.body.appendChild(d);
}


var STEPS = [
  /* ---------- Car ---------- */
  { id:'car_front', folder:'Car', title:'صور السيارة من الأمام', min:1, max:4,
    shoot:'صورة كاملة للسيارة من الأمام.' },
  { id:'car_rear', folder:'Car', title:'صور السيارة من الخلف', min:1, max:4,
    shoot:'صورة السيارة من الخلف مع إظهار اللوحة.',
    checks:[{id:'plate', q:'اللوحة الخلفية واضحة ومقروءة؟'}] },
  { id:'car_belts_front', folder:'Car', title:'أحزمة الأمان الأمامية', min:1, max:3,
    shoot:'صورة لحزامين الأمان وهما مربوطين.' },
  { id:'car_belts_rear', folder:'Car', title:'أحزمة الأمان الخلفية', min:1, max:3,
    shoot:'صورة لـ3 أحزمة الأمان الخلفية وهم مربوطين.' },
  { id:'car_airbag_driver', folder:'Car', title:'إيرباج الدركسيون', min:1, max:3,
    shoot:'صورة للطاره توضح الايرباج.' },
  { id:'car_airbag_passenger', folder:'Car', title:'إيرباج التابلوه', min:1, max:3,
    shoot:'صور للتابلوه وإظهار إيرباج الراكب.' },
  { id:'car_dash', folder:'Car', title:'لمبات التشيك - صورتين', min:2, max:4,
    shoot:'صورة للعداد قبل التشغيل وصورة بعد التشغيل.',
    checks:[{id:'dash_off', q:'اللمبات بتطفى بعد التشغيل؟'}] },
  { id:'car_licenses', folder:'Car', title:'رخصة العربية ورخصة السواق', min:2, max:4,
    shoot:'صورة واضحة لرخصة السيارة ورخصة السائق من الأمام والخلف.',
    checks:[
      {id:'car_lic_valid', q:'تاريخ انتهاء رخصة العربية مقروء ولسه ساري؟'},
      {id:'drv_lic_valid', q:'رخصة السواق سارية ومقروءة؟'}
    ] },
  { id:'car_kit', folder:'Car', title:'شنطة الاسعافات والمثلث وطفاية السياره', min:1, max:3,
    shoot:'صورة واحدة فيها: شنطة الإسعافات الصغيرة + المثلث (أو القمع) + الطفاية الصغيرة.',
    rule:'الصغيرة اللي مع الإسعافات والمثلث دي طفاية العربية، وأي ماركة عادي.' },
  { id:'car_ext', folder:'Car', title:'طفاية حريق السياره', min:1, max:3,
    shoot:'صورة لمؤشر الطفاية وصورة لتاريخ انتاج الطفاية.',
    checks:[{id:'car_ext_green', q:'مؤشر طفاية العربية في المنطقة الخضراء؟'}] },

  /* ---------- ID ---------- */
  { id:'id_badges', folder:'ID', title:'كارنيهات العاملين', min:2, max:2,
    shoot:'صورة للكارنيهات مجمعة من الوش وصورة للكارنيهات مجمعة من الظهر.',
    checks:[{id:'badges_clear', q:'كل الكارنيهات واضحة ومقروءة؟'}] },

  /* ---------- Kit ---------- */
  { id:'site_ext', folder:'Kit', title:'طفاية الموقع - 4 صور', min:4, max:4,
    shoot:'1- بدن الطفاية  2- مؤشر الطفاية  3- تيلة الامان  4- تاريخ الانتاج',
    rule:'طفاية الموقع لازم تكون BAVARIA. المؤشر لازم يكون في الأخضر. تاريخ الإنتاج مش أقدم من 5 سنين.',
    checks:[
      {id:'site_ext_brand', q:'مكتوب على الطفاية BAVARIA؟'},
      {id:'site_ext_green', q:'المؤشر في المنطقة الخضراء؟'},
      {id:'site_ext_date', q:'تاريخ الإنتاج مقروء ومش أقدم من 5 سنين؟'}
    ] },
  { id:'site_firstaid', folder:'Kit', title:'شنطة إسعافات الموقع', min:1, max:3,
    shoot:'صورة للشنطة مفتوحة تبين المحتوى.',
    checks:[{id:'firstaid_full', q:'محتويات الإسعافات كاملة؟'}] },

  /* ---------- PPE ---------- */
  { id:'ppe_group', folder:'PPE', title:'صورة مجمعة للعدة', min:2, max:2,
    shoot:'صورة لكل العدة الموجودة بالموقع في صورة واحدة.' },
  { id:'ppe_tags', folder:'PPE', title:'صور المعايره', min:1, max:40,
    shoot:'تصوير تواريخ انتهاء العدة وإظهار تاريخ الانتهاء بوضوح في الصورة.',
    rule:'أي تاج مش مقروء = غير واضح، أعيد تصويره. التاج اللي EXP بتاعه قرب يخلص بيتكتب في المراجعة.',
    checks:[
      {id:'tags_ins', q:'كل تاج فيه تاريخ INS ظاهر؟'},
      {id:'tags_exp', q:'كل تاج فيه EXP ولسه ساري؟'},
      {id:'tags_sn', q:'كل تاج فيه SN واضح؟'}
    ] },

  /* ---------- Risk ---------- */
  /* صور ورقة الـTBT بقت جوه شاشة الـTBT نفسها، مش خطوة في القايمة (form:true) */
  { id:'tbt_pics', folder:'TBT', form:true, title:'صور التيم في المحاضرة', min:2, max:2,
    shoot:'صورتين للتيم مجتمعين وهم بياخدوا المحاضرة (توثيق الحضور).' },
  /* ---------- Site ---------- */
  { id:'site_photos', folder:'Site', title:'صور الموقع', min:4, max:10,
    shoot:'صورة بانوراما من خارج الموقع باين فيها الموقع بالكامل، وتصوير 4 زوايا مختلفة من داخل الموقع.',
    rule:'أي خطر ظاهر في الصور لازم يكون متسجل في ورق الريسك. لو مش في أول 3 ورقات، يتكتب بخط اليد في الرابعة.',
    checks:[{id:'site_hazards', q:'أي خطر ظاهر في الصور متسجل في الريسك؟'}] },

  /* ---------- Work ---------- */
  { id:'wah', folder:'Work', title:'شغل على ارتفاعات', min:1, max:25,
    shoot:'صور العمل على ارتفاعات في أوقات مختلفة مع إظهار التأمين الكامل للفني على البرج.',
    nowork:['لا يوجد عمل على ارتفاعات'],
    checks:[
      {id:'wah_lanyard', q:'الدابل لانيارد أعلى من الفني؟'},
      {id:'wah_ppe', q:'الخوذة بدقن والجوانتي موجودين؟'}
    ] },
  { id:'lifting', folder:'Work', title:'الرفع اليدوي', min:1, max:25,
    shoot:'صور مراحل الرفع اليدوي مع إظهار وضوح التصبين وصور المساعدين بشد الحبل.',
    nowork:['لا يوجد عمل بالرفع اليدوي'],
    checks:[{id:'lift_two', q:'الرفع والسيفتي على حبلين منفصلين؟'}] },
  { id:'welding', folder:'Work', title:'العمل باللحامات أو الصاروخ', min:6, max:12,
    shoot:'مطلوب تصوير المهمات الشخصية: المريلة، الجوانتي، وش اللحام، وتصوير ماكينة اللحام.',
    nowork:['لا يوجد عمل باللحامات', 'لا يوجد عمل بالصاروخ'] }
];

/* مسؤول السلامة: خيار «بدون مسؤول السلامة» بيشيل خطوة التشيك ليست من الباكدج بالكامل.
   الخطوة بتتشال من STEPS نفسها، فكل الحسابات (الخطوات، الصور المطلوبة، المراجعة،
   التصدير Excel/PDF، الـzip) بتشيلها لوحدها من غير أي كود تاني. */
var NO_OFFICER = 'بدون مسؤول السلامة';
var CHECKLIST_ID = 'f100';
function officerVal() { return String((state.meta && state.meta.officer) || '').trim(); }
function officerNone() { return officerVal() === NO_OFFICER; }
/* التشيك ليست (F100) بتظهر بس لما فيه مسؤول سلامة متسجل */
function checklistOn() { var o = officerVal(); return !!o && o !== NO_OFFICER; }
function ckComplete() { return !checklistOn() || ckMissing().length === 0; }
function syncChecklistStep() {}
/* ===== HOI-QHS-F100 Site Check list: 30 بند، 5 أقسام (النص زي الورقة الأصلية) ===== */
var CK_SECTIONS = [
  { t: '1. Personal Protective Equipment PPEs & First Aid Kit', a: 'مهمات الوقاية الشخصية و شنطة الإسعافات الأولية', items: [
    ['Contractor`s team use proper helmets & safety shoes', 'فريق العمل يستخدم الخوذة و الحذاء المناسبين'],
    ['Riggers use proper harness, positioner, lanyards & helmet strap', 'الريجر يستخدم حزام و حبل الوسط و ماص الصدمات وذقانة'],
    ['PPE brands matches VF approved list', 'ماركة مهمات الوقاية الشخصية متوافقة مع فودافون'],
    ['PPEs checked and found in a good condition', 'مهمات الوقاية الشخصية بحالة جيدة'],
    ['PPE`s expiry dates checked and still valid', 'تاريخ مهمات الوقاية مازال صالحا'],
    ['Goggles are being used while steel cutting in progress', 'يتم استخدام نظارات اثناء قطع الحديد'],
    ['First aid kit found complete and in a good condition', 'شنطة الاسعافات كاملة و بحالة جيدة'] ] },
  { t: '2. Contractor`s IDs & Certifications', a: 'كروت تعريف الشركة و الشهادات', items: [
    ['Certified first aider staff at site', 'يوجد مسعف فى الموقع'],
    ['At least 2 certified riggers at site in working at height case', 'يوجد 2 ريجر على الاقل فى الموقع فى حالة العمل على ارتفاعات'],
    ['There is a qualified and certified supervisor on site.', 'يوجد شخص مؤهل ومدرب ومعتمد مسئول عن الموقع'],
    ['Contractor`s IDs complete at site mentioning job title', 'كروت التعريف الشخصية كاملة و بها الوظيفة'],
    ['First aider certificate found at site', 'المسعف الموجود فى الموقع لديه شهادة موثقة'],
    ['Clamping certificate found at site', 'شهادات العمل على ارتفاعات موجودة'] ] },
  { t: '3. Lifting Tools & Equipment', a: 'ادوات و معدات الرفع', items: [
    ['Pulleys, hooks, etc. are of approved brands, as per roles', 'البكرات و الهوكات من الماركات متوافق عليها طبقا للمواصفات'],
    ['Riggers use safe tool bags', 'متسلقوا الابراج يستخدمون شنطة الادوات'],
    ['Ropes are of approved brand and in a good condition', 'الاحبال المستخدمة من مارك متفق عليها و بحالة جيدة'],
    ['Crane certificates & calibrations available & valid', 'شهادات الونش و المعايرات موجودة و صالحة'] ] },
  { t: '4. Site Access', a: 'الوصول إلى الموقع و القدرة على العمل بها', items: [
    ['Site access road safe & clear', 'الطريق إلى الموقع امن وواضح'],
    ['Site entrance/egress safe', 'الدخول و الخروج من الموقع امن'],
    ['Access ladders & handrails checked', 'فحص السلالم و الدرابزين'],
    ['Hazard tape is used surrounding the working area', 'شريط المخاطر مستخدم حول منطقة العمل ان احتجنا له'],
    ['Site has safe barrier with adequate lighting for night', 'الموقع به سور و حاجز امن و اضاءة مناسبة للعمل الليلي'] ] },
  { t: '5. Site Hazard Control', a: 'الإجراءات المتخذة لتفادى المخاطر', items: [
    ['Risk assessment report found at site with action plans', 'استمارة تقييم المخاطر موجودة فى الموقع و بها خطط العمل'],
    ['In case of more hazardous sites, there is an approved method statement', 'فى حالة وجود مواقع عمل خطرة لابد من وجود تصريح عمل'],
    ['Electrical connections are secured', 'وصلات الكهرباء مؤمنة'],
    ['Site Supervisor certified to provide the risk assessment report', 'مسئول الموقع معتمد لعمل استمارة تقييم المخاطر'],
    ['Safety rails/wires are aligned together allowing safe climbing', 'الويرات و القضبان مثبتة بشكل يسمح بتسلق امن'],
    ['Emergency plan & emergency contact numbers found at site', 'خطة و ارقام الطوارئ موجودة فى الموقع'],
    ['Fire escape route and doors are mentioned and kept unobstructed', 'ممرات الهروب و الطوارئ مذكورة و غير متأثرة بأى عقبات او عوارض'],
    ['Fire extinguisher at the site calibrated and sealed', 'طفاية الحريق معايرة و مختومة'] ] }
];
var CK_CH = ['مطابقة', 'غير مطابقة', 'غير ذلك'];   /* Comply / Not Comply / N/A زي الورقة */
function ckEnsure() { var r = riskEnsure(); r.ck = r.ck || {}; r.ck.a = r.ck.a || {}; r.ck.c = r.ck.c || {}; return r.ck; }
function ckAll() { var o = []; CK_SECTIONS.forEach(function (s, si) { s.items.forEach(function (it, ii) { o.push({ k: (si + 1) + '.' + (ii + 1), s: s, en: it[0], ar: it[1] }); }); }); return o; }
function ckMissing() {
  var ck = ckEnsure(), m = [];
  ckAll().forEach(function (x) {
    var v = ck.a[x.k];
    if (!v) m.push({ k: x.k, why: 'من غير إجابة' });
    else if (v === 'bad' && !String(ck.c[x.k] || '').trim()) m.push({ k: x.k, why: 'غير مطابق من غير تعليق' });
  });
  return m;
}
function ckSet(k, v) {
  var ck = ckEnsure();
  if (ck.a[k] === v) delete ck.a[k]; else ck.a[k] = v;
  persistKV();
  var y = window.pageYOffset; render(); window.scrollTo(0, y);
}
function viewCk() {
  var ck = ckEnsure(), all = ckAll();
  var done = all.filter(function (x) { return ck.a[x.k]; }).length;
  var h = resetBtnHtml() + '<button type="button" class="btn ghost" data-act="open-f99" style="min-height:44px;margin-bottom:10px">→ خطة الطوارئ F99</button>';
  h += '<h1>Safety Checklist</h1><p class="sub">HOI-QHS-F100 · كل البنود إجبارية · التعليق إجباري مع «غير مطابقة»</p>';
  h += '<div class="progress"><i style="width:' + Math.round(done / all.length * 100) + '%"></i></div>';
  h += '<p class="sub">' + done + ' من ' + all.length + ' بند اتجاوب</p>';
  var cur = -1;
  all.forEach(function (x) {
    var si = parseInt(x.k, 10);
    if (si !== cur) { cur = si; h += '<h2 style="margin:18px 0 4px">' + esc(x.s.t) + '</h2><p class="sub" style="margin:0 0 4px">' + esc(x.s.a) + '</p>'; }
    var v = ck.a[x.k] || '';
    h += '<div class="rcard' + (v ? ' ans-' + v : '') + '" id="ck' + x.k.replace('.', '_') + '"><div class="rmain">' +
      '<div class="rhd"><span class="rnum" style="width:34px;border-radius:13px">' + x.k + '</span><b dir="ltr" style="text-align:left;font-size:14px">' + esc(x.en) + '</b></div>' +
      '<div style="margin-top:4px">' + esc(x.ar) + '</div>';
    if (v === 'bad') {
      h += '<div class="field" style="margin-top:8px"><label>التعليقات و الاجراءات التصحيحية (إجباري)</label>' +
        '<textarea data-ckc="' + x.k + '" placeholder="اكتب المخالفة والإجراء التصحيحي">' + esc(ck.c[x.k] || '') + '</textarea></div>';
    }
    h += '</div><div class="rside"><div class="rstick">' + CK_CH.map(function (c, i) {
      var key = RISK_KEYS[i], on = v === key;
      return '<button type="button" class="rch ' + (on ? 'on ' + key : '') + '" data-act="ck-set" data-k="' + x.k + '" data-v="' + key + '">' +
        '<span class="rbx">' + (on ? '✓' : '') + '</span><span class="rtx">' + c + '</span></button>';
    }).join('') + '</div></div></div>';
  });
  var bads = all.filter(function (x) { return ck.a[x.k] === 'bad'; });
  h += '<div class="card"><h2 style="margin-top:0">Violation / مخالفة · Corrective Actions / اجراءات تصحيحية</h2>';
  if (!bads.length) h += '<p class="sub">مفيش مخالفات لحد دلوقتي.</p>';
  bads.forEach(function (x) { h += '<div class="issue bad"><b>' + x.k + ' · ' + esc(x.ar) + '</b>' + esc(ck.c[x.k] || '— من غير تعليق —') + '</div>'; });
  h += '</div>';
  h += '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn" data-act="ck-done">كمّل للخطوات ←</button></div>';
  h += '<div style="height:60px"></div>';
  return h;
}
function apprHookLines() { return apprTextLines(); }
function ckTextLines() {
  if (!checklistOn()) return ['Safety Checklist HOI-QHS-F100: لا ينطبق (بدون مسؤول السلامة)'];
  var ck = ckEnsure(), L = [], c = { ok: 0, bad: 0, na: 0, none: 0 };
  ckAll().forEach(function (x) { c[ck.a[x.k] || 'none']++; });
  L.push('Safety Checklist HOI-QHS-F100 · مطابقة: ' + c.ok + ' · غير مطابقة: ' + c.bad + ' · غير ذلك: ' + c.na + (c.none ? ' · من غير إجابة: ' + c.none : '') + '');
  ckAll().forEach(function (x) {
    var v = ck.a[x.k], i = RISK_KEYS.indexOf(v);
    L.push('F100 ' + x.k + '. ' + x.ar + ' (' + x.en + ') -> ' + (i >= 0 ? CK_CH[i] : '-') + (v === 'bad' && ck.c[x.k] ? ' | ' + String(ck.c[x.k]).trim() : ''));
  });
  return L;
}

/* ===== HOI-QHS-F100: التلات فورمات التانية (TBT / تقييم السائق / فحص السيارة) ===== */
var TBT_PIC_STEP = 'tbt_pics';
var DRV_Q = [
  ['Does driver comply with road speed limits?', 'هل السائق ملتزم بسرعة المحددة للطريق؟'],
  ['Does driver fasten his seatbelt while driving?', 'هل يقوم السائق بربط حزام الأمان اثناء القيادة؟'],
  ['Do all car passengers (including you) fasten their seatbelts? Have you been asked to?', 'هل يقوم جميع ركاب السيارة (بما في ذلك أنت) بربط حزام الأمان؟ هل طُلب منك ربط الحزام؟'],
  ['Does driver use handheld mobile or any other device while driving? Are the telephone calls only for emergency and done through the car Bluetooth kit for a limited short duration?', 'هل يقوم السائق باستخدام الهاتف المحمول أو أي جهاز آخر أثناء القيادة؟ هل استخدام التليفون للطوارئ فقط و من خلال سماعة البلوتوث المثبتة بالسيارة و لمدة قصيرة؟'],
  ['Is the car clean?', 'هل السيارة نظيفة؟'],
  ['Do driver/ any passenger smoke inside the car?', 'هل يقوم السائق أو أحد الركاب بالتدخين داخل السيارة؟'],
  ['Does driver leave enough distance between his car and the car in front of him?', 'هل يترك السائق مسافة كافية بين سيارته والسيارة التي أمامه طول مدة الطريق؟'],
  ['Does driving use signals and mirrors frequently and when necessary?', 'هل يستخدم السائق الإشارات والمرايا بصورة صحيحة؟'],
  ['Does driver follow safety rules in changing lanes?', 'هل يتبع السائق قواعد السلامة في تغيير الحارات ؟'],
  ['Does driver pay full attention to other vehicles, and road users', 'هل يقوم السائق بالانتباه الكامل للمركبات ومستخدمي الطرق الأخرى؟'],
  ['Does driver keep lane as much as possible? Does he use the proper lane?', 'هل يستخدم السائق الحارة الصحيحة المخصصة له بأمان؟']
];
var VEH_ITEMS = [
  ['Have you been checked Engine Oil level?', 'هل تم فحص مستوى زيت المحرك؟'],
  ['Have the alarm devices been checked and made sure of their validity?', 'هل تم فحص جهاز الإنذار والتأكد من صلاحيته؟'],
  ['Have the wheels of the car been checked and made sure of their validity?', 'هل تم فحص عجلات السيارة و التأكد من صلاحيتها؟'],
  ['Have the brakes been checked and validated?', 'هل تم فحص الفرامل و التأكد من صلاحيتها؟'],
  ['Has the spare tire been validated?', 'هل تم التأكد من صلاحية الإطار الاحتياطي؟'],
  ['Was the lighting of the car checked and made sure of its validity?', 'هل تم فحص الإضاءة الخاصة بالمركبة و التأكد من صلاحيتها؟'],
  ['Was the fire extinguisher checked', 'هل تم التأكد من صلاحية طفاية الحريق؟'],
  ['Is the seat belt present and in good condition?', 'هل حزام الأمان موجود و بحالة جيدة؟'],
  ['Is the battery intact and its poles intact?', 'هل البطارية سليمة و أقطابها سليمة؟']
];
function tbtEnsure() {
  var r = riskEnsure(); r.tbt = r.tbt || {};
  var t = r.tbt;
  ['site', 'date', 'time', 'incharge', 'subj', 'comments'].forEach(function (k) { if (typeof t[k] !== 'string') t[k] = ''; });
  if (!Array.isArray(t.att) || !t.att.length) t.att = [{ n: '', id: '', d: '' }];
  /* رقم الموقع والتاريخ بيتاخدوا من الباكدج نفسه */
  if (!String(t.site || '').trim() && state.meta && state.meta.siteName) t.site = state.meta.siteName;
  if (!String(t.date || '').trim() && state.meta && state.meta.date) t.date = state.meta.date;
  return t;
}
function tbtMissing() {
  var t = tbtEnsure(), m = [];
  if (!String(t.site || '').trim()) m.push('رقم الموقع');
  if (!String(t.date || '').trim()) m.push('التاريخ');
  if (!String(t.time || '').trim()) m.push('الوقت');
  if (!String(t.incharge || '').trim()) m.push('الشخص المسؤول');
  var named = t.att.filter(function (a) { return String(a.n || '').trim(); });
  if (!named.length) m.push('اسم حاضر واحد على الأقل');
  named.forEach(function (a, i) {
    if (!String(a.id || mxNid(a.n) || '').trim()) m.push('الرقم القومي للحاضر ' + (i + 1));
  });
  if (!String(t.subj || '').trim()) m.push('الموضوع');
  return m;
}
function tbtPicsOk() { return shotsFor(TBT_PIC_STEP).length >= 2; }
function tbtComplete() { return !checklistOn() || (!tbtMissing().length && tbtPicsOk()); }
function drvEnsure() {
  var r = riskEnsure(); r.drv = r.drv || {};
  var d = r.drv;
  ['name', 'date', 'plate', 'emp', 'empid', 'mobile'].forEach(function (k) { if (typeof d[k] !== 'string') d[k] = ''; });
  d.q = d.q || {}; d.c = d.c || {};
  /* مربوطة بفورم بداية التقرير: بتتعبّى لوحدها وبتتابع لو اتغيّرت هناك، إلا لو المستخدم كتب فيها بنفسه */
  [['name', 'driver'], ['date', 'date'], ['plate', 'plate']].forEach(function (pr) {
    var src = state.meta[pr[1]] || '';
    var last = d['_src_' + pr[0]] || '';
    if (!d[pr[0]] || d[pr[0]] === last) { d[pr[0]] = src; d['_src_' + pr[0]] = src; }
  });
  return d;
}
function drvMissing() {
  var d = drvEnsure(), m = [];
  if (!String(d.name || '').trim()) m.push('اسم السائق');
  if (!String(d.date || '').trim()) m.push('التاريخ');
  if (!String(d.plate || '').trim()) m.push('رقم اللوحة');
  DRV_Q.forEach(function (q, i) { if (!d.q[i]) m.push('سؤال ' + (i + 1)); });
  if (!String(d.emp || '').trim()) m.push('اسم الموظف');
  if (!String(d.empid || '').trim()) m.push('الرقم الوظيفي');
  if (!String(d.mobile || '').trim()) m.push('رقم الهاتف');
  return m;
}
function drvComplete() { return !checklistOn() || !drvMissing().length; }
function vehEnsure() {
  var r = riskEnsure(); r.veh = r.veh || {};
  var v = r.veh;
  ['name', 'date', 'site', 'ctype', 'carno', 'mgr'].forEach(function (k) { if (typeof v[k] !== 'string') v[k] = ''; });
  v.a = v.a || {}; v.notes = v.notes || {};
  /* مربوطة بفورم بداية التقرير: رقم الموقع، اسم السواق، رقم السيارة (اللوحة)، التاريخ */
  [['site', 'siteName'], ['name', 'driver'], ['carno', 'plate'], ['date', 'date']].forEach(function (pr) {
    var src = state.meta[pr[1]] || '';
    var last = v['_src_' + pr[0]] || '';
    if (!v[pr[0]] || v[pr[0]] === last) { v[pr[0]] = src; v['_src_' + pr[0]] = src; }
  });
  return v;
}
function vehMissing() {
  var v = vehEnsure(), m = [];
  if (!String(v.name || '').trim()) m.push('اسم السائق');
  if (!String(v.date || '').trim()) m.push('التاريخ');
  if (!String(v.site || '').trim()) m.push('رقم الموقع');
  if (!String(v.ctype || '').trim()) m.push('نوع السيارة');
  if (!String(v.carno || '').trim()) m.push('رقم السيارة');
  VEH_ITEMS.forEach(function (q, i) { if (!v.a[i]) m.push('بند ' + (i + 1)); else if (v.a[i] === 'no' && !String(v.notes[i] || '').trim()) m.push('ملاحظة بند ' + (i + 1)); });
  return m;
}
function vehComplete() { return !checklistOn() || !vehMissing().length; }
function ynRow(kind, idx, ar, en, val, note, noNote) {
  var h = '<div class="rcard' + (val ? ' ans-' + (val === 'yes' ? 'ok' : 'bad') : '') + '" id="' + kind + idx + '"><div class="rmain">' +
    '<div class="rhd"><span class="rnum" style="width:34px;border-radius:13px">' + (idx + 1) + '</span><b dir="ltr" style="text-align:left;font-size:14px">' + esc(en) + '</b></div>' +
    '<div style="margin-top:4px">' + esc(ar) + '</div>';
  if (val === 'no' && !noNote) h += '<div class="field" style="margin-top:8px"><label>' + (kind === 'veh' ? 'ملاحظات (إجباري)' : 'تعليق (إجباري)') + '</label><textarea data-' + kind + 'c="' + idx + '" placeholder="اكتب الملاحظة">' + esc(note || '') + '</textarea></div>';
  h += '</div><div class="rside"><div class="rstick">' +
    '<button type="button" class="rch ' + (val === 'yes' ? 'on ok' : '') + '" data-act="' + kind + '-set" data-i="' + idx + '" data-v="yes"><span class="rbx">' + (val === 'yes' ? '✓' : '') + '</span><span class="rtx">نعم</span></button>' +
    '<button type="button" class="rch ' + (val === 'no' ? 'on bad' : '') + '" data-act="' + kind + '-set" data-i="' + idx + '" data-v="no"><span class="rbx">' + (val === 'no' ? '✓' : '') + '</span><span class="rtx">لا</span></button>' +
    '</div></div></div>';
  return h;
}
function formHead(prevAct, prevLabel, title, sub) {
  return '<button type="button" class="btn ghost" data-act="' + prevAct + '" style="min-height:44px;margin-bottom:10px">→ ' + prevLabel + '</button>' +
    '<h1>' + title + '</h1><p class="sub">' + sub + '</p>';
}
function shotThumbs(stepId) {
  var sh = shotsFor(stepId), h = '';
  if (!sh.length) return '<div class="empty">لسه مفيش صور</div>';
  h += '<div class="thumbs">';
  sh.forEach(function (s) {
    h += '<div class="thumb"><img src="' + (s.thumb || s.url) + '" alt="">' +
      (s.warn ? '<span class="badge-warn">مش واضحة</span>' : '') +
      '<button type="button" class="del" data-act="del-shot" data-id="' + s.id + '" aria-label="امسح">×</button></div>';
  });
  return h + '</div>';
}
function tbtPkgPeople() {
  /* القايمة المقفولة: المهندس أو التيم ليدر + مسؤول السلامة المتختارين في الباكدج */
  var m = state.meta, out = [];
  [m.engineer, m.officer].forEach(function (n) {
    n = String(n || '').trim();
    if (n && n !== NO_OFFICER && out.indexOf(n) < 0) out.push(n);
  });
  return out;
}
function tbtAttendeePeople() {
  /* الحاضرين: المهندس أو التيم ليدر + أسماء الفريق الموجودة بالموقع */
  var m = state.meta, out = [];
  var add = function (n) { n = String(n || '').trim(); if (n && out.indexOf(n) < 0) out.push(n); };
  add(m.engineer);
  teamList().forEach(add);
  return out;
}
function viewTbt() {
  var t = tbtEnsure(), m = tbtMissing(), pics = shotsFor(TBT_PIC_STEP).length;
  var h = resetBtnHtml() + formHead('open-ck', 'Safety Checklist', 'محاضرة السلامة والحاضرين', '');
  var people = tbtPkgPeople();
  if (t.incharge && people.indexOf(t.incharge) < 0) people = [t.incharge].concat(people);
  function opts(list, cur) {
    return '<option value="">اختار الاسم</option>' + list.map(function (n) {
      return '<option value="' + esc(n) + '"' + (cur === n ? ' selected' : '') + '>' + esc(n) + '</option>';
    }).join('');
  }
  h += '<div class="card"><div class="field"><label>رقم الموقع</label><input value="' + esc(state.meta.siteName || t.site) + '" readonly></div>' +
    '<div class="field"><label>التاريخ</label><input value="' + esc(state.meta.date || t.date) + '" readonly></div>' +
    '<div class="field"><label>الوقت</label><input data-tbtf="time" value="' + esc(t.time) + '" placeholder="10:30"></div>' +
    '<div class="field"><label>الشخص المسؤول</label><select data-tbtf="incharge">' + opts(people, t.incharge) + '</select></div></div>';
  h += '<h2 style="margin:18px 0 4px">Attendance Persons / الحاضرين</h2>';
  var attList = tbtAttendeePeople();
  var used = t.att.map(function (a) { return String(a.n || '').trim(); });
  t.att.forEach(function (a, i) {
    var auto = mxNid(a.n);
    var nid = a.id || auto;
    var own = String(a.n || '').trim();
    var mine = attList.filter(function (n) { return n === own || used.indexOf(n) < 0 || used.indexOf(n) === i; });
    if (own && mine.indexOf(own) < 0) mine = [own].concat(mine);
    h += '<div class="card" style="padding:10px"><div class="rhd"><b>حاضر ' + (i + 1) + '</b>' +
      (t.att.length > 1 ? '<button type="button" class="btn ghost" data-act="tbt-del" data-i="' + i + '" style="min-height:32px;padding:2px 10px">حذف</button>' : '') + '</div>' +
      '<div class="field"><label>الاسم</label><select data-att="' + i + ':n">' + opts(mine, own) + '</select></div>' +
      '<div class="field"><label>بطاقة الرقم القومي</label><input data-att="' + i + ':id" value="' + esc(nid) + '" inputmode="numeric" placeholder="14 رقم"' + (auto ? ' readonly' : '') + '></div></div>';
  });
  h += '<div class="btn-row"><button type="button" class="btn secondary" data-act="tbt-add">+ أضف حاضر</button></div>';
  h += '<div class="card" style="margin-top:12px"><div class="field"><label>الموضوع</label><textarea data-tbtf="subj" placeholder="موضوع المحاضرة">' + esc(t.subj) + '</textarea></div>' +
    '<div class="field"><label>التعليقات</label><textarea data-tbtf="comments" placeholder="تعليقات">' + esc(t.comments) + '</textarea></div></div>';
  h += '<h2 style="margin:18px 0 4px">صور التيم أثناء المحاضرة (2 صور إجباري)</h2>' +
    '<p class="sub">صورتين للتيم مجتمعين وهم بياخدوا المحاضرة — بتنزل جوه PDF الـTBT.</p>' + shotThumbs(TBT_PIC_STEP);
  h += '<div class="btn-row"><button type="button" class="btn" data-act="tbt-cap">📷 صوّر التيم</button></div>';
  h += '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn" data-act="tbt-done">كمّل للخطوات ←</button></div><div style="height:60px"></div>';
  return h;
}
function viewDrv() {
  var d = drvEnsure(), m = drvMissing();
  var h = resetBtnHtml() + formHead('open-tbt', 'Toolbox Talk', 'نموذج تقييم السائق', 'HOI-QHS-F100 · تقييم سلامة وجودة السائق');
  h += '<p class="sub">' + (m.length ? 'ناقص ' + m.length + ': ' + m.slice(0, 3).join(' · ') : 'الفورمة مكتملة') + '</p>';
  h += '<div class="card"><div class="field"><label>اسم السائق</label><input data-drvf="name" value="' + esc(d.name) + '"></div>' +
    '<div class="field"><label>التاريخ</label><input data-drvf="date" value="' + esc(d.date) + '" placeholder="YYYY-MM-DD"></div>' +
    '<div class="field"><label>رقم اللوحة</label><input data-drvf="plate" value="' + esc(d.plate) + '"></div></div>';
  DRV_Q.forEach(function (q, i) { h += ynRow('drv', i, q[1], q[0], d.q[i], '', true); });
  h += '<div class="card" style="margin-top:12px"><div class="field"><label>اسم الموظف</label><input data-drvf="emp" value="' + esc(d.emp) + '"></div>' +
    '<div class="field"><label>الرقم الوظيفي</label><input data-drvf="empid" value="' + esc(d.empid) + '"></div>' +
    '<div class="field"><label>رقم الهاتف</label><input data-drvf="mobile" value="' + esc(d.mobile) + '" inputmode="tel"></div></div>';
  h += '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn" data-act="drv-done">كمّل لنموذج المحاضرة ←</button></div><div style="height:60px"></div>';
  return h;
}
function viewVeh() {
  var v = vehEnsure(), m = vehMissing();
  var h = resetBtnHtml() + formHead('open-drv', 'تقييم السائق', 'نموذج فحص السيارة', 'HOI-QHS-F100 · فحص السيارة اليومي · الملاحظة إجبارية مع «لا»');
  h += '<p class="sub">' + (m.length ? 'ناقص ' + m.length + ': ' + m.slice(0, 3).join(' · ') : 'الفورمة مكتملة') + '</p>';
  h += '<div class="card"><div class="field"><label>اسم السائق</label><input data-vehf="name" value="' + esc(v.name) + '"></div>' +
    '<div class="field"><label>التاريخ</label><input data-vehf="date" value="' + esc(v.date) + '" placeholder="YYYY-MM-DD"></div>' +
    '<div class="field"><label>رقم الموقع</label><input data-vehf="site" value="' + esc(v.site) + '"></div>' +
    '<div class="field"><label>نوع السيارة</label><select data-vehf="ctype"><option value="">— اختر —</option>' +
    [['sedan', 'ملاكي (SEDAN)'], ['truck', 'نقل (SINGLE / JUMP)']].map(function (o) { return '<option value="' + o[0] + '"' + (v.ctype === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></div>' +
    '<div class="field"><label>رقم السيارة</label><input data-vehf="carno" value="' + esc(v.carno) + '"></div></div>';
  VEH_ITEMS.forEach(function (q, i) { h += ynRow('veh', i, q[1], q[0], v.a[i], v.notes[i]); });
  h += '<div class="card" style="margin-top:12px"><div class="field"><label>تعليق مدير الحركة</label><textarea data-vehf="mgr" placeholder="تعليق مدير الحركة">' + esc(v.mgr) + '</textarea></div></div>';
  h += '<div class="btn-row" style="margin-top:14px"><button type="button" class="btn" data-act="veh-done">كمّل لتقييم السائق ←</button></div><div style="height:60px"></div>';
  return h;
}
function tbtTextLines() {
  if (!checklistOn()) return ['Toolbox Talk: لا ينطبق (بدون مسؤول السلامة)'];
  var t = tbtEnsure(), L = [];
  L.push('Toolbox Talk · موقع ' + (t.site || '-') + ' · تاريخ ' + (t.date || '-') + ' · وقت ' + (t.time || '-') + ' · المسؤول ' + (t.incharge || '-'));
  t.att.forEach(function (a, i) { if (String(a.n || '').trim()) L.push('TBT حاضر ' + (i + 1) + ': ' + a.n + (a.id ? ' | ' + a.id : '') + (a.d ? ' | ' + a.d : '')); });
  if (t.subj) L.push('TBT الموضوع: ' + t.subj);
  if (t.comments) L.push('TBT التعليقات: ' + t.comments);
  L.push('TBT صور المحاضرة: ' + shotsFor(TBT_PIC_STEP).length);
  return L;
}
function drvTextLines() {
  if (!checklistOn()) return ['Driver Safety & Quality Evaluation: لا ينطبق (بدون مسؤول السلامة)'];
  var d = drvEnsure(), L = [], yes = 0, no = 0;
  DRV_Q.forEach(function (q, i) { if (d.q[i] === 'yes') yes++; if (d.q[i] === 'no') no++; });
  L.push('Driver Safety & Quality Evaluation · ' + (d.name || '-') + ' · لوحة ' + (d.plate || '-') + ' · تاريخ ' + (d.date || '-') + ' · نعم ' + yes + ' · لا ' + no);
  DRV_Q.forEach(function (q, i) { L.push('DRV ' + (i + 1) + '. ' + q[1] + ' -> ' + (d.q[i] === 'yes' ? 'نعم' : d.q[i] === 'no' ? 'لا' : '-')); });
  L.push('DRV الموظف: ' + (d.emp || '-') + ' · وظيفي ' + (d.empid || '-') + ' · موبايل ' + (d.mobile || '-'));
  return L;
}
function vehTextLines() {
  if (!checklistOn()) return ['Vehicle Daily Check-up: لا ينطبق (بدون مسؤول السلامة)'];
  var v = vehEnsure(), L = [], yes = 0, no = 0;
  VEH_ITEMS.forEach(function (q, i) { if (v.a[i] === 'yes') yes++; if (v.a[i] === 'no') no++; });
  L.push('Vehicle Daily Check-up · ' + (v.name || '-') + ' · سيارة ' + (v.carno || '-') + ' · نوع ' + (v.ctype === 'truck' ? 'نقل' : v.ctype === 'sedan' ? 'ملاكي' : '-') + ' · موقع ' + (v.site || '-') + ' · تاريخ ' + (v.date || '-') + ' · نعم ' + yes + ' · لا ' + no);
  VEH_ITEMS.forEach(function (q, i) { L.push('VEH ' + (i + 1) + '. ' + q[1] + ' -> ' + (v.a[i] === 'yes' ? 'نعم' : v.a[i] === 'no' ? 'لا' : '-') + (v.a[i] === 'no' && v.notes[i] ? ' | ' + v.notes[i] : '')); });
  if (v.mgr) L.push('VEH تعليق مدير الحركة: ' + v.mgr);
  return L;
}

/* ===== اعتماد الشغل من فريق السلامة (Work Approval) =====
   الباكدج «بدون مسؤول السلامة»: خطوة صور الشغل بتتقفل لحد ما الأدمن يعتمد. */
var APPROVER_ROLES = ['admin'];
function isApprover() { var h = HOIAUTH(); return !!h && APPROVER_ROLES.indexOf(String(h.role || '')) >= 0; }
function apprKey() { return String((state.meta && state.meta.siteName) || '').replace(/[\s\-_]+/g, '').toLowerCase(); }
function apprPkgId() {
  var m = state.meta || {};
  return [apprKey() || 'nos', String(m.date || '').replace(/[^0-9]/g, ''), String(m.section || '').replace(/\s+/g, '')].join('-');
}
function apprState() { if (!state.appr) state.appr = { status: '', comment: '', at: '', by: '', cycle: 1, loaded: false, busy: false, list: null }; return state.appr; }
function workLocked() { return officerNone() && apprState().status !== 'approved'; }
function apprFetch(q, opts) {
  var h = HOIAUTH();
  if (!h) return Promise.reject(new Error('nologin'));
  opts = opts || {};
  opts.headers = Object.assign({ 'x-app-ver': APP_VER, 'x-user-token': h.token }, opts.headers || {});
  opts.cache = 'no-store';
  return fetch(CONFIG.dataUrl + '?approve=' + q, opts).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
}
function apprLoad() {
  if (!officerNone()) { apprState().loaded = true; return Promise.resolve(); }
  var a = apprState();
  return apprFetch('status&pkg=' + encodeURIComponent(apprPkgId())).then(function (j) {
    a.status = String((j && j.status) || '');
    a.comment = String((j && j.comment) || '');
    a.at = String((j && j.decided_at) || '');
    a.by = String((j && j.decided_by_name) || '');
    a.cycle = Number((j && j.cycle) || 1);
    a.loaded = true;
    render();
  }).catch(function () { a.loaded = true; });
}
function apprSubmit() {
  var a = apprState();
  if (a.busy) return;
  a.busy = true; render();
  apprFetch('submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pkg: apprPkgId(), site: state.meta.siteName || '', site_key: apprKey(), officer: state.meta.officer || '', section: state.meta.section || '', date: state.meta.date || '' })
  }).then(function (j) { a.status = String((j && j.status) || 'pending'); a.busy = false; toast('طلب الاعتماد اتبعت لفريق السلامة'); render(); })
    .catch(function () { a.busy = false; toast('الطلب مش اتبعت - جرب تاني'); render(); });
}
function apprDecide(pkg, status, comment) {
  if (status === 'commented' && !String(comment || '').trim()) { toast('التعليق إجباري مع Comment'); return; }
  apprFetch('decide', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ pkg: pkg, status: status, comment: String(comment || '').trim() })
  }).then(function () { toast('اتسجل القرار'); state.appr.list = null; apprList(); })
    .catch(function () { toast('القرار مش اتسجل - جرب تاني'); });
}
function apprList() {
  if (!isApprover()) return;
  apprFetch('list').then(function (j) { apprState().list = (j && j.items) || []; render(); })
    .catch(function () { apprState().list = []; render(); });
}
function apprTextLines() {
  if (!officerNone()) return ['اعتماد الشغل: لا ينطبق (فيه مسؤول سلامة)'];
  var a = apprState();
  if (a.status === 'approved') return ['اعتماد الشغل: معتمد · ' + (a.by || '-') + ' · ' + (a.at || '-') + (a.comment ? ' | ' + a.comment : '')];
  if (a.status === 'commented') return ['اعتماد الشغل: مرفوض بتعليق · ' + (a.by || '-') + ' · ' + (a.at || '-') + ' | ' + a.comment];
  if (a.status === 'rejected') return ['اعتماد الشغل: غير معتمد (مقفول) · ' + (a.by || '-') + ' · ' + (a.at || '-') + (a.comment ? ' | ' + a.comment : '')];
  return ['اعتماد الشغل: لسه مستني اعتماد فريق السلامة'];
}
function viewWorkLocked(st) {
  var a = apprState();
  var h = '<button type="button" class="btn ghost" data-nav="steps" style="min-height:44px;margin-bottom:10px">→ كل الخطوات</button>';
  h += '<p class="pill">' + st.folder + '</p>';
  h += '<h1>' + esc(st.title) + '</h1>';
  h += '<div class="card"><b>بانتظار اعتماد الشغل من فريق السلامة</b>';
  if (a.status === 'commented') h += '<p class="sub">فريق السلامة رجّع الباكدج بتعليق: ' + esc(a.comment) + '</p><p class="sub">عدّل اللي مطلوب وابعت نفس الباكدج تاني.</p>';
  else if (a.status === 'rejected') h += '<p class="sub">الباكدج ده مرفوض نهائي. ابدأ باكدج جديد.</p>';
  else h += '<p class="sub">صور الشغل مقفولة لحد ما فريق السلامة يعتمد، ومش هتترفع قبل كده.</p>';
  if (a.status !== 'rejected') h += '<div class="btn-row"><button type="button" class="btn" data-act="appr-submit">' + (a.status ? 'ابعت الاعتماد تاني' : 'اطلب اعتماد الشغل') + '</button></div>';
  h += '</div><div style="height:60px"></div>';
  return h;
}
function viewAppr() {
  var h = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:10px">→ الرئيسية</button><h1>اعتماد الشغل</h1>';
  if (!isApprover()) { h += '<div class="card"><p class="sub">الشاشة دي لفريق السلامة (admin) بس.</p></div>'; return h; }
  var L = apprState().list;
  if (L === null) { h += '<div class="card"><p class="sub">بنحمّل الطلبات...</p></div>'; return h; }
  if (!L.length) { h += '<div class="empty">مفيش باكدجات مستنية اعتماد</div>'; return h; }
  L.forEach(function (a) {
    h += '<div class="card"><b>' + esc(a.site || a.pkg_id) + '</b>' +
      '<p class="sub">' + esc(a.section || '-') + ' · ' + esc(a.submitted_by || '-') + ' · ' + esc(a.submitted_at || '-') + ' · دورة ' + (a.cycle || 1) + '</p>' +
      '<div class="field"><label>تعليق (إجباري مع Comment)</label><textarea data-apprc="' + esc(a.pkg_id) + '"></textarea></div>' +
      '<div class="btn-row"><button type="button" class="btn" data-act="appr-ok" data-pkg="' + esc(a.pkg_id) + '">Approved</button>' +
      '<button type="button" class="btn danger" data-act="appr-no" data-pkg="' + esc(a.pkg_id) + '">Not Approved</button></div>' +
      '<div class="btn-row"><button type="button" class="btn secondary" data-act="appr-cm" data-pkg="' + esc(a.pkg_id) + '">Comment وإرجاع للعامل</button></div></div>';
  });
  return h;
}

/* ---------------- state ---------------- */
var state = {
  screen: 'home',
  mode: 'physical',   /* وضع التقرير: physical = مراجعة مسؤول السلامة | remote = اعتماد الإدارة */
  stepId: null,
  meta: { siteName:'', siteCode:'', type:'RT', section:'Civil', date:'', engineer:'', team:'', officer:'', driver:'', plate:'', gov:'', activity:'', contractor:'' },
  checks: {},
  notes: {},
  skip: {},         // {stepId:[{label, ts}]} بنود "لا يوجد عمل"
  globalNote: '',
  shots: [],        // {id, stepId, name, folder, blob, ts, size, type}
  preview: null,     // {url, ts, stepId}
  reject: null,      // {warn, stepId}
  dlg: null,         // ديالوج جوه التطبيق {ok, no, act}
  storage: 'memory',
  uploaded: false,
  sentAt: 0,        // وقت آخر إرسال ناجح لتقرير الإكسل
  sending: false,
  sendErr: '',
  sentReceipt: null,   // إيصال إرسال: التقرير وصل تيليجرام — الزرار بعد كده بيحفظ نسخة السيرفر بس
  needSendAgain: false,
  sendAgainOk: false,
  pending: null,     // تقرير مستني الشبكة (بيتبعت لوحده)
  outbox: [],        // طابور التقارير المستنية الشبكة
  sendMsg: '',
  sendPct: 0,
  code: '',
  needUpdate: false,   // السيرفر رفض طريقة المصادقة القديمة: النسخة قديمة
  risk: null,
  appr: null,        // اعتماد الشغل: {status, comment, at, by, cycle, loaded, busy, list}
  matrix: { q:'', grp:'all', contr:'', nid:false },
  ppe: { q:'', grp:'all', exp:'all', limit:40 }
};
var exportState = { busy:false, blob:null, name:'', err:'', saving:null, savedPath:'' };
var APP_VER = '40';   // بيتقرا على السيرفر عشان نعرف مين لسه على نسخة قديمة
var STORE_MODE = 'xlsx';  /* إيه اللي بيتخزن على السيرفر بعد الإرسال:
                             'xlsx' = نفس ملف الإكسل اللي بيتبعت (افتراضي - أصغر وأسرع)
                             'zip'  = الباكدج الكامل (إكسل + PDF + الصور) - أبطأ وأكبر بكتير */

/* الباكدج الشغال والباكدجات المقفولة.
   الصور نفسها بتفضل في نفس المكان في ذاكرة التطبيق؛ الباكدج مجرد قائمة
   بمعرّفات صوره، فإقفال باكدج ما بيمسحش أي صورة ولا بياخد مساحة زيادة. */
var pkgState = { id: '', shotIds: [] };
var archives = [];
/* زر «ابدأ باكدج جديد»: الحالة بتاعت الدوستين (تأكيد الضغط التاني) */
var newPkg = { _armed: false };

var $app = document.getElementById('app');
var $topstat = document.getElementById('topstat');
var $tabbar = document.getElementById('tabbar');
var $cam = document.getElementById('cam');
var $overlay = document.getElementById('overlay');
var $toast = document.getElementById('toast');

/* ---------------- storage ---------------- */
var DB_NAME = 'hoi-safety-pkg', DB_VER = 2;
var db = null;

function openDB() {
  return new Promise(function (resolve) {
    try {
      if (!window.indexedDB) return resolve(false);
      var req = indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = function () {
        var d = req.result;
        if (!d.objectStoreNames.contains('shots')) {
          var s = d.createObjectStore('shots', { keyPath: 'id' });
          s.createIndex('stepId', 'stepId');
        }
        if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv');
        if (!d.objectStoreNames.contains('outbox')) d.createObjectStore('outbox', { keyPath: 'id' });
      };
      req.onsuccess = function () { db = req.result; resolve(true); };
      req.onerror = function () { resolve(false); };
      req.onblocked = function () { resolve(false); };
      setTimeout(function () { if (!db) resolve(false); }, 2500);
    } catch (e) { resolve(false); }
  });
}
function idbPut(store, val, key) {
  return new Promise(function (res) {
    if (!db) return res(false);
    try {
      var tx = db.transaction(store, 'readwrite');
      var os = tx.objectStore(store);
      if (key === undefined) os.put(val); else os.put(val, key);
      tx.oncomplete = function () { res(true); };
      tx.onerror = function () { res(false); };
    } catch (e) { res(false); }
  });
}
function idbDel(store, key) {
  return new Promise(function (res) {
    if (!db) return res(false);
    try {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).delete(key);
      tx.oncomplete = function () { res(true); };
      tx.onerror = function () { res(false); };
    } catch (e) { res(false); }
  });
}
function idbGetAll(store) {
  return new Promise(function (res) {
    if (!db) return res([]);
    try {
      var tx = db.transaction(store, 'readonly');
      var r = tx.objectStore(store).getAll();
      r.onsuccess = function () { res(r.result || []); };
      r.onerror = function () { res([]); };
    } catch (e) { res([]); }
  });
}
function idbGet(store, key) {
  return new Promise(function (res) {
    if (!db) return res(null);
    try {
      var tx = db.transaction(store, 'readonly');
      var r = tx.objectStore(store).get(key);
      r.onsuccess = function () { res(r.result === undefined ? null : r.result); };
      r.onerror = function () { res(null); };
    } catch (e) { res(null); }
  });
}
function idbClear(store) {
  return new Promise(function (res) {
    if (!db) return res(false);
    try {
      var tx = db.transaction(store, 'readwrite');
      tx.objectStore(store).clear();
      tx.oncomplete = function () { res(true); };
      tx.onerror = function () { res(false); };
    } catch (e) { res(false); }
  });
}

async function persistKV() {
  if (!db) return;
  await idbPut('kv', { meta: state.meta, checks: state.checks, notes: state.notes, skip: state.skip, globalNote: state.globalNote, risk: state.risk }, 'state');
  _pendEdits = 0;
}

/* ---------------- الباكدج: قائمة صوره وإقفاله ---------------- */
function newPkgId() {
  return 'pk_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
}
function persistPkg() {
  if (db) idbPut('kv', { id: pkgState.id, shotIds: pkgState.shotIds }, 'pkg');
}
function persistArchives() {
  if (db) idbPut('kv', archives, 'archives');
}
function rememberShot(id) {
  if (pkgState.shotIds.indexOf(id) < 0) pkgState.shotIds.push(id);
  persistPkg();
}
function forgetShot(id) {
  var i = pkgState.shotIds.indexOf(id);
  if (i >= 0) { pkgState.shotIds.splice(i, 1); persistPkg(); }
}

/* بيقفل الباكدج الحالي ويحفظه في الباكدجات السابقة، وبعدين يفتح باكدج جديد فاضي */
async function finishPackage(reason) {
  await settlePending();
  var pkg = null;
  if (state.shots.length) {
    var started = state.shots.reduce(function (m, s) { return m && m < s.ts ? m : s.ts; }, state.shots[0].ts);
    pkg = {
      id: pkgState.id,
      folder: pkgFolderName(),
      startedAt: started,
      finishedAt: Date.now(),
      sentAt: reason === 'sent' ? Date.now() : 0,
      meta: JSON.parse(JSON.stringify(state.meta)),
      checks: JSON.parse(JSON.stringify(state.checks)),
      notes: JSON.parse(JSON.stringify(state.notes)),
      skip: JSON.parse(JSON.stringify(state.skip)),
      globalNote: state.globalNote,
      risk: JSON.parse(JSON.stringify(riskEnsure())),
      shotIds: pkgState.shotIds.slice(),
      count: state.shots.length,
      saved: state.pkgSaved || ''
    };
    archives = archives.filter(function (a) { return a.id !== pkg.id; });
    archives.unshift(pkg);
    await persistArchives();
  }
  state.shots.forEach(function (s) { if (s.url && s.url.indexOf('blob:') === 0) URL.revokeObjectURL(s.url); });
  state.shots = [];
  state.checks = {}; state.notes = {}; state.skip = {}; state.globalNote = '';
  state.risk = riskNew(); riskSyncSteps();
  state.preview = null; state.reject = null;
  /* مسؤول السلامة بيفضل زي ما هو: نفس الشخص على نفس التليفون */
  state.meta = { siteName:'', siteCode:'', type:'RT', section:'Civil', date: todayISO(), engineer:'', team:'', officer: state.meta.officer || '', driver:'', plate:'', gov:'', activity:'', contractor:'' };
  exportState = { busy:false, blob:null, name:'', err:'', saving:null, savedPath:'' };
  state.uploaded = false; state.sentAt = 0; state.sending = false; state.sendErr = ''; state.pkgSaved = '';
  await receiptClear();
  pkgState = { id: newPkgId(), shotIds: [] };
  await persistKV();
  persistPkg();
  state.screen = 'start';
  render();
  return pkg;
}

/* يرجّع باكدج مقفول للشغل تاني، ومعاه صوره وختمه */
async function restorePackage(i) {
  var a = archives[i];
  if (!a) return;
  if (pkgState.shotIds.length) await finishPackage('switched');
  archives = archives.filter(function (x) { return x.id !== a.id; });
  await persistArchives();
  pkgState = { id: a.id, shotIds: a.shotIds.slice() };
  persistPkg();
  var all = db ? await idbGetAll('shots') : [];
  var byId = {};
  (all || []).forEach(function (s) { byId[s.id] = s; });
  state.shots = a.shotIds.map(function (id) { return byId[id]; }).filter(function (s) { return s && s.blob; });
  state.shots.sort(function (x, y) { return x.ts - y.ts; });
  state.shots.forEach(function (s) { s.url = s.thumb || URL.createObjectURL(s.blob); });
  state.meta = Object.assign({}, state.meta, a.meta);
  state.checks = a.checks || {}; state.notes = a.notes || {}; state.skip = a.skip || {}; state.globalNote = a.globalNote || '';
  state.risk = a.risk || Object.assign(riskNew(), { legacy: true }); riskSyncSteps();
  state.sentAt = a.sentAt || 0; state.sending = false; state.sendErr = ''; state.uploaded = false;
  state.preview = null; state.reject = null;
  exportState = { busy:false, blob:null, name:'', err:'', saving:null, savedPath:'' };
  await persistKV();
  state.screen = 'export';
  render();
  toast('الباكدج رجع زي ما كان');
}

function viewArchive() {
  var html = '<h1>الباكدجات السابقة</h1>';
  if (!archives.length) {
    html += '<div class="empty">مفيش باكدجات مقفولة لسه</div>';
  } else {
    html += '<p class="sub">دي الباكدجات اللي اتقفلت. صورها وأصلها محفوظين على التليفون.</p>';
    archives.forEach(function (a, i) {
      html += '<div class="card"><b>' + esc(a.folder) + '</b>' +
        '<p class="sub">' + a.count + ' صورة · اتقفل ' + esc(Helpers.stampText(a.finishedAt)) +
        (a.sentAt ? ' · التقرير اتبعت' : '') +
        (a.saved === 'ok' ? ' · نسخة السيرفر: محفوظة' : (a.saved === 'failed' ? ' · نسخة السيرفر: مش محفوظة' : '')) + '</p>' +
        '<div class="btn-row"><button type="button" class="btn secondary" data-act="restore-pkg" data-i="' + i + '">افتح الباكدج ده تاني</button></div></div>';
    });
  }
  return html;
}

/* ---------------- helpers ---------------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
  });
}
function stepById(id) {
  for (var i = 0; i < STEPS.length; i++) if (STEPS[i].id === id) return STEPS[i];
  return null;
}
function shotsFor(id) {
  return state.shots.filter(function (s) { return s.stepId === id; });
}
function countFor(id) { return shotsFor(id).length; }
function skipFor(id) { return state.skip[id] || []; }
function stepDone(st) { return countFor(st.id) >= st.min || skipFor(st.id).length > 0; }
function listSteps() { return STEPS.filter(function (st) { return !st.form; }); }
function missingSteps() { return listSteps().filter(function (st) { return !stepDone(st); }); }
function doneSteps() { return listSteps().filter(stepDone).length; }
function todayISO() {
  var d = new Date();
  var m = String(d.getMonth() + 1).padStart(2, '0');
  var day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}
function fmtDate(iso) {
  if (!iso) return '';
  var p = iso.split('-');
  if (p.length !== 3) return iso;
  return p[2] + '-' + p[1] + '-' + p[0];
}
function fmtTime(ts) {
  var d = new Date(ts);
  var hh = String(d.getHours()).padStart(2, '0');
  var mm = String(d.getMinutes()).padStart(2, '0');
  return hh + ':' + mm;
}
function fmtSize(b) {
  if (b > 1048576) return (b / 1048576).toFixed(1) + ' MB';
  if (b > 1024) return Math.round(b / 1024) + ' KB';
  return b + ' B';
}
function toast(msg) {
  $toast.textContent = msg;
  $toast.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { $toast.hidden = true; }, 2600);
}
function pkgFolderName() {
  var code = (state.meta.siteName || '').trim() || 'بدون رقم';
  var type = (state.meta.section || 'Civil').trim();
  var date = fmtDate(state.meta.date || todayISO());
  return (code + '  ' + type + '  ' + date).replace(/[\\/:*?"<>|]/g, '-');
}

/* ---------------- render ---------------- */
/* تحديث الماتريكس في الخلفية: من غير ما يمسح أو يعطّل حاجة، ومبيرسمش الشاشة لو بيكتب أو في خطوة تصوير */
var _mxQuiet = false, _mxStartTried = false;
function mxNeedsSync() {
  var d = DATA.matrix;
  if (!d || !d.records || !d.records.length) return true;
  return !d.records.some(function (r) { return r.group === 'Drivers' || r.group === 'Cars'; });
}
function quietRefresh() {
  if (_mxQuiet || !CONFIG.dataUrl || !HOIAUTH() || navigator.onLine === false) return;
  _mxQuiet = true;
  refreshData('matrix').then(function (ok) {
    _mxQuiet = false;
    if (!ok) return;
    var a = document.activeElement;
    var typing = a && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName);
    if (state.screen === 'home' || state.screen === 'matrix' || (state.screen === 'start' && !typing)) render();
  }, function () { _mxQuiet = false; });
}
/* الشاشات اللي محتاجة ملفات تقيلة (خرايط/مواقع/تتبع): بنحمّلها أول ما تتفتح،
   وبنعرض سطر انتظار بدل شاشة فاضية. الملفات precached، فبعد أول مرة بتبقى فورية. */
function lazyScreen(name, files, title, get) {
  var html = get();
  if (html) return html;
  hoiLoad(files).then(function () { if (state.screen === name) render(); });
  return '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>' +
    '<h1>' + title + '</h1><div class="card"><p>بنجهّز الشاشة...</p></div>';
}

function render() {
  if (render._last !== state.screen) { render._last = state.screen; _pendEdits = 0; }

  /* فريق الميدان في الفيزيكال: خمسة نماذج بالترتيب (تقييم مخاطر، خطة طوارئ، فحص العربية، تقييم السواق، نموذج المحاضرة)
     وبعدها يقف مستني اعتماد مسؤول السلامة. التشيك ليست والصور شغل مسؤول السلامة بس. */
  var _wr = revRole(), _wm = state.mode || 'physical';
  if (render._role !== _wr) {
    if (render._role !== undefined) { state.rev = null; state.screen = 'home'; }
    render._role = _wr;
  }
  /* التخزين مقفول: منسيبش المستخدم يملأ باكدج مش هيتحفظ */
  if (state.storageBlocked) state.screen = 'home';
  var _fieldPhys = (_wr === 'field' && _wm === 'physical');
  if (_fieldPhys) {
    var _next5 = !riskComplete() ? 'risk' : (!f99Complete() ? 'f99' : (!vehComplete() ? 'veh' : (!drvComplete() ? 'drv' : (!tbtComplete() ? 'tbt' : 'wait'))));
    if (['ck','steps','step','export','report'].indexOf(state.screen) >= 0) state.screen = _next5;
    else if (state.screen === 'drv' && (!riskComplete() || !f99Complete() || !vehComplete())) state.screen = _next5;
    else if (state.screen === 'tbt' && (!riskComplete() || !f99Complete() || !vehComplete() || !drvComplete())) state.screen = _next5;
  } else if (_wr === 'field' && _wm === 'remote' && state.screen === 'report') {
    var _pk0 = revState().site && revState().site.package;
    if (!_pk0 || _pk0.status !== 'approved') state.screen = 'wait';
  }

  syncChecklistStep();
  if (!_fieldPhys) {
    if (['steps','step','export','report','ck'].indexOf(state.screen) >= 0 && !riskComplete()) { state.screen = 'risk'; toast('كمّل تقييم المخاطر الأول: كل البنود إجبارية'); }
    if (['steps','step','export','report','ck'].indexOf(state.screen) >= 0 && !f99Complete()) { state.screen = 'f99'; toast('كمّل خطة الطوارئ F99 الأول: إلزامية'); }
    /* بعد F99 على طول: التشيك ليست بتظهر لوحدها لو فيه مسؤول سلامة، ومتظهرش خالص لو «بدون مسؤول» */
    if (['steps','step','export','report'].indexOf(state.screen) >= 0 && !ckComplete()) { state.screen = 'ck'; }
    if (['steps','step','export','report'].indexOf(state.screen) >= 0 && !tbtComplete()) { state.screen = 'tbt'; }
    if (['steps','step','export','report'].indexOf(state.screen) >= 0 && !drvComplete()) { state.screen = 'drv'; }
    if (['steps','step','export','report'].indexOf(state.screen) >= 0 && !vehComplete()) { state.screen = 'veh'; }
    if (['ck','tbt','drv','veh'].indexOf(state.screen) >= 0 && !checklistOn()) state.screen = 'steps';
  }
  if (state.screen === 'start' && !_mxStartTried && mxNeedsSync()) { _mxStartTried = true; setTimeout(quietRefresh, 0); }
  var html = '';
  if (state.storageBlocked) html = viewStorageBlocked();
  else if (state.screen === 'home') html = viewHome();
  else if (state.screen === 'matrix') html = viewMatrix();
  else if (state.screen === 'ppe') html = viewPPE();
  else if (state.screen === 'mode') html = viewMode();
  else if (state.screen === 'wait') { if (!revState().site && !revState().busy) revLoadSite(); html = viewWait(); }
  else if (state.screen === 'start') html = viewStart();
  else if (state.screen === 'risk') html = viewRisk();
  else if (state.screen === 'f99') html = viewF99();
  else if (state.screen === 'f99s') html = viewSketch();
  else if (state.screen === 'ck') html = viewCk();
  else if (state.screen === 'tbt') html = viewTbt();
  else if (state.screen === 'drv') html = viewDrv();
  else if (state.screen === 'veh') html = viewVeh();
  else if (state.screen === 'appr') html = viewAppr();
  else if (state.screen === 'review') { if (revState().items === null && revState().site === null && !revState().busy) { if (revRole() === 'safety' || revRole() === 'owner' || revRole() === 'admin') revLoadList(); else revLoadSite(); } html = viewReview(); }
  else if (state.screen === 'steps') html = viewSteps();
  else if (state.screen === 'step') html = viewStep();
  else if (state.screen === 'export') html = viewExport();
  else if (state.screen === 'report') html = viewReport();
  else if (state.screen === 'archive') html = viewArchive();
  else if (state.screen === 'track') html = lazyScreen('track', ['lib/leaflet.css', 'lib/leaflet.js', 'track.js'], 'HOI Live Location', function () { return window.TRACK ? window.TRACK.html() : ''; });
  else if (state.screen === 'sites') html = lazyScreen('sites', ['lib/leaflet.css', 'lib/leaflet.js', 'sites.js'], 'Sites Location', function () { return window.SITES ? window.SITES.html() : ''; });
  else if (state.screen === 'awareness') html = lazyScreen('awareness', ['awareness.js?v=' + (window.HOI_V || Date.now())], 'HOI Awareness', function () { return window.AWARENESS ? window.AWARENESS.html() : ''; });
  if (state.storage === 'memory' && state.screen !== 'home') {
    html = '<div class="issue bad" style="margin:8px 0"><b>التخزين المؤقت بس</b>الصور هتضيع لو قفلت التطبيق. متقفلش التطبيق قبل ما تجهّز الباكدج.</div>' + html;
  }
  $app.innerHTML = html;
  if (window.TRACK) { if (state.screen === 'track') window.TRACK.mount(); else window.TRACK.leave(); }
  if (window.SITES) { if (state.screen === 'sites') window.SITES.mount(); else window.SITES.leave(); }
  if (window.AWARENESS) { if (state.screen === 'awareness') window.AWARENESS.mount(); else window.AWARENESS.leave(); }
  $overlay.innerHTML = overlayHtml();
  if (state.screen === 'step') {
    $cam.setAttribute('data-step', state.stepId);
  }
  renderTop();
  renderTabs();
  window.scrollTo(0, 0);
  if (state.screen === 'risk') riskAfterRender();
  if (state.screen === 'f99s') sketchAfterRender();
  suspNotes();
}

/* ---------- زرار «الرجوع» لبيانات الموقع في شاشات الفورمات ---------- */
var _pendEdits = 0;
var FORM_SCREENS = ['risk', 'f99', 'f99s', 'ck', 'tbt', 'drv', 'veh'];
function pendEditsMark() { _pendEdits++; }
function flushEdits() {
  try { saveMeta(); } catch (e) {}
  try { persistKV(); } catch (e) {}
  _pendEdits = 0;
}
function backToSite() {
  if (_pendEdits > 0 && !window.confirm('فيه تعديلات لسه مش متحفظة. ترجع لبيانات الموقع؟')) return;
  flushEdits();
  state.screen = 'start';
  render();
  window.scrollTo(0, 0);
}

function renderTop() {
  var tb = document.querySelector('.topbar');
  if (tb) tb.style.display = state.screen === 'home' ? 'none' : 'flex';
  var n = state.shots.length;
  var d = doneSteps();
  var tbk = document.getElementById('topback');
  if (officerNone() && !apprState().loaded && !apprState().busy) apprLoad();
  if (tbk) {
    var isForm = FORM_SCREENS.indexOf(state.screen) >= 0;
    tbk.style.display = (isForm || ['start','steps','step','report','export','archive'].indexOf(state.screen) >= 0) ? '' : 'none';
    var wantNav = isForm ? 'site-data' : 'home';
    if (tbk.getAttribute('data-nav') !== wantNav) {
      tbk.setAttribute('data-nav', wantNav);
      tbk.setAttribute('aria-label', isForm ? 'الرجوع لبيانات الموقع' : 'القائمة الرئيسية');
      tbk.innerHTML = '<span class="ar">→ </span>' + (isForm ? 'الرجوع' : 'الرئيسية');
    }
  }
  if (['home','matrix','ppe','start','risk','f99','f99s','mode','review','wait'].indexOf(state.screen) >= 0) { $topstat.textContent = ''; return; }
  $topstat.innerHTML = '<span class="mono">' + n + '</span> صورة · <span class="mono">' + d + '/' + listSteps().length + '</span> خطوة';
}

function renderTabs() {
  var show = ['steps','step','report','export','archive'].indexOf(state.screen) >= 0;
  $tabbar.style.display = show ? 'flex' : 'none';
  var map = { steps:['steps','step'], report:['report'], export:['export','archive'] };
  Array.prototype.forEach.call($tabbar.querySelectorAll('.tab'), function (b) {
    var k = b.getAttribute('data-nav');
    b.classList.toggle('active', map[k].indexOf(state.screen) >= 0);
  });
}

/* القسم (Civil / Telecom) بيفلتر الفيلد تيم بالعمود Department؛ السواقين والعربيات مفيهمش Department فبتتفلتر بالمقاول بس */
function mxDept(sec) { return sec === 'Civil' || sec === 'Telecom' ? sec : ''; }
function mxEngineers(contr, dept) {
  var out = [];
  datasetFor('matrix').records.forEach(function (r) {
    if (r.group !== 'Field team' && r.group !== 'Drivers') return;
    if (dept && (r.group !== 'Field team' || r.dept !== dept)) return;
    if (!/engineer|team leader|^t\.?\s?l\.?$/i.test(r.title || '')) return;
    if (contr && normContr(r.contractor) !== contr) return;
    out.push({ n: r.name, a: /active/i.test(r.status || '') });
  });
  /* مقاول من غير مهندس أو تيم ليدر شغّال: نضيف فريقه عشان القائمة متفضلش ناقصة */
  var anyActive = out.some(function (o) { return o.a; });
  out = out.map(function (o) { return o.n; });
  if (!anyActive && contr) out = out.concat(mxTeamList(contr, dept));
  return out.filter(function (v, i, a) { return v && a.indexOf(v) === i; }).sort();
}
/* توحيد أسماء المقاولين اللي جاية من الشيت (الشيت فيه MOON / CYCLE / Dam telecom / Smart Solution) */
var CONTR_ALIASES = { 'cycle':'Cycle', 'moon':'Moon', 'zamzam':'Zamzam', 'dam telecom':'DAM Telecom',
  'mobile radio':'Mobile Radio', 'upper telecom':'Upper Telecom', 'target':'Target',
  'smart solution':'Smart Saluation', 'smart saluation':'Smart Saluation', 'in-house team':'In-House Team' };
function normContr(v) {
  var k = String(v || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return CONTR_ALIASES[k] || String(v || '').trim();
}
function mxNameList(grp, contr, dept) {
  var out = [];
  datasetFor('matrix').records.forEach(function (r) {
    if (r.group !== grp) return;
    if (dept && grp === 'Field team' && r.dept !== dept) return;
    if (contr && normContr(r.contractor) !== contr) return;
    if (r.name) out.push(r.name);
  });
  return out.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort(function (a, b) {
    a = a.toLowerCase(); b = b.toLowerCase(); return a < b ? -1 : a > b ? 1 : 0;
  });
}
function mxNid(name) {
  var n = String(name || '').trim().toLowerCase();
  if (!n) return '';
  var out = '';
  datasetFor('matrix').records.forEach(function (r) { if (String(r.name || '').trim().toLowerCase() === n && r.nid) out = String(r.nid); });
  return out;
}
function mxTeamList(contr, dept) { return mxNameList('Field team', contr || '', dept || ''); }
function mxDriverList(contr) { return mxNameList('Drivers', contr || ''); }
function mxPlateList(contr) {
  var out = [];
  datasetFor('matrix').records.forEach(function (r) {
    if (r.group !== 'Cars') return;
    if (contr && normContr(r.contractor) !== contr) return;
    if (r.plate) out.push(r.plate);
  });
  return out.filter(function (v, i, a) { return a.indexOf(v) === i; }).sort();
}
/* الموقوفين بيظهروا في القوائم بعلامة، واختيارهم بيطلّع تنبيه بس ويكمّل عادي */
function mxIsSusp(groups, key) {
  if (!key) return false;
  return datasetFor('matrix').records.some(function (r) {
    if (groups.indexOf(r.group) < 0) return false;
    if ((r.group === 'Cars' ? r.plate : r.name) !== key) return false;
    return !/active/i.test(r.status || '');
  });
}
var MX_G_PERSON = ['Field team', 'Drivers'];
function suspLabel(n, groups) { return n + (mxIsSusp(groups, n) ? ' (موقوف)' : ''); }
var _suspWarned = {};
/* أسماء الفريق: اللي اتضافوا + الاسم المختار في القايمة قبل ما يتضاف */
function teamPending() {
  var l = teamList().slice();
  var sel = document.getElementById('f_team_add');
  if (sel && sel.value && l.indexOf(sel.value) < 0) l.push(sel.value);
  return l;
}
function suspNotes() {
  if (state.screen !== 'start') return;
  var m = state.meta;
  var items = [
    ['engineer', 'اسم المهندس أو التيم ليدر', m.engineer ? [m.engineer] : [], MX_G_PERSON],
    ['team', 'أسماء الفريق', teamPending(), ['Field team']],
    ['driver', 'اسم السواق', m.driver ? [m.driver] : [], ['Drivers']],
    ['plate', 'رقم اللوحة', m.plate ? [m.plate] : [], ['Cars']]
  ];
  var fresh = [];
  var nowBad = {};
  items.forEach(function (it) {
    var el = document.getElementById('w_' + it[0]);
    var bad = it[2].filter(function (n) { return mxIsSusp(it[3], n); });
    if (el) {
      if (bad.length) {
        el.style.display = '';
        el.innerHTML = '<b>تنبيه: ' + (it[0] === 'plate' ? 'العربية دي موقوفة' : (bad.length > 1 ? 'دول موقوفين' : 'الشخص ده موقوف')) + '</b>' + bad.map(esc).join('، ') + ' (تقدر تكمل عادي)';
      } else { el.style.display = 'none'; el.innerHTML = ''; }
    }
    bad.forEach(function (n) {
      var k = it[0] + '|' + n;
      nowBad[k] = 1;
      if (!_suspWarned[k]) { _suspWarned[k] = 1; fresh.push(n); }
    });
  });
  Object.keys(_suspWarned).forEach(function (k) { if (!nowBad[k]) delete _suspWarned[k]; });
  if (fresh.length) toast('تنبيه: ' + fresh.join('، ') + ' موقوف - تقدر تكمل عادي');
}
function mxSafetyList() {
  var recs = datasetFor('matrix').records;
  var out = [];
  recs.forEach(function (r) { if (r.group === 'Safety team' && /^\s*(safety\s+)?officer\s*$/i.test(r.title || '') && r.name) out.push(r.name); });
  if (!out.length) return [];
  return out.filter(function (v, i, a) { return a.indexOf(v) === i; })
    .sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0; });
}
/* أسماء مسؤولي السلامة من حسابات التطبيق اللي دورها safety — الطلب لازم يوصل للي بيعتمد فعلًا.
   لو الحسابات ماجاتش (نت قطع أو مفيش حسابات)، بنرجع لأسماء الماتريكس زي الأول. */
function acctSafetyNames() { return (state.acctSafety && state.acctSafety.length) ? state.acctSafety : null; }
var _acctSafeBusy = false;
function loadAcctSafety() {
  if (_acctSafeBusy || !CONFIG.dataUrl || !HOIAUTH() || navigator.onLine === false) return;
  _acctSafeBusy = true;
  revFetch('?officers=1').then(function (j) {
    _acctSafeBusy = false;
    if (j && j.ok && j.officers) {
      var a = j.officers.filter(Boolean);
      var old = (state.acctSafety || []).join('|');
      state.acctSafety = a;
      if (a.join('|') !== old) render();
    }
  }).catch(function () { _acctSafeBusy = false; });
}
function teamList() {
  return (state.meta.team || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
}
function viewStorageBlocked() {
  return '<h1>التخزين مش شغال</h1>' +
    '<div class="issue bad"><b>مش هنقدر نحفظ الشغل</b>التخزين على الجهاز مقفول، فأي صور أو بيانات هتضيع أول ما تقفل التطبيق.</div>' +
    '<div class="card"><p class="sub">اقفل أي نافذة تانية للتطبيق مفتوحة، وبعدها دوس «جرّب تاني». لو لسه واقف، اقفل التطبيق نفسه وافتحه من جديد.</p></div>' +
    '<div class="btn-row"><button type="button" class="btn" data-act="storage-retry">جرّب تاني</button></div>';
}

function viewMode() {
  var mode = state.mode || 'physical';
  var base = 'display:block;width:100%;box-sizing:border-box;text-align:center;border-radius:16px;padding:22px 18px;font-family:inherit;font-size:22px;font-weight:800;cursor:pointer;margin-top:12px;';
  var on = base + 'background:#0b5fa5;border:1.5px solid #0b5fa5;color:#fff;';
  var off = base + 'background:#fff;border:1.5px solid #d7e0ea;color:#12233a;';
  var h = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:10px">\u2192 \u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629</button>';
  h += '<h1>HOI Report</h1>';
  h += '<button type="button" style="' + (mode === 'physical' ? on : off) + '" data-mode="physical">Physical</button>';
  h += '<button type="button" style="' + (mode === 'remote' ? on : off) + '" data-mode="remote">Remotely</button>';
  return h;
}

function viewStart() {
  var m = state.meta;
  var eng = mxEngineers(m.contractor || '', mxDept(m.section));
  if (m.engineer && eng.indexOf(m.engineer) < 0) eng = [m.engineer].concat(eng);
  var team = mxTeamList(m.contractor || '', mxDept(m.section));
  var drvs = mxDriverList(m.contractor || '');
  if (m.driver && drvs.length && drvs.indexOf(m.driver) < 0) drvs = [m.driver].concat(drvs);
  var plts = mxPlateList(m.contractor || '');
  if (m.plate && plts.length && plts.indexOf(m.plate) < 0) plts = [m.plate].concat(plts);
  var safe = acctSafetyNames() || mxSafetyList();
  loadAcctSafety();
  if (m.officer && m.officer !== NO_OFFICER && safe.length && safe.indexOf(m.officer) < 0) safe = [m.officer].concat(safe);
  var picked = teamList();
  var teamChips = picked.length
    ? '<div class="chips">' + picked.map(function (n, i) {
        return '<span class="chip">' + esc(suspLabel(n, ['Field team'])) + '<button type="button" data-act="team-del" data-i="' + i + '" aria-label="شيل">×</button></span>';
      }).join('') + '</div>'
    : '';
  return '' +
    '<div class="splash">' +
      '<div class="splash-logo"><img src="icons/logo.png" alt="HOI MEA"></div>' +
      '<div class="splash-title">HOIMEA Report</div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="row2">' +
        '<div class="field"><label for="f_name">رقم الموقع</label>' +
          '<input id="f_name" placeholder="مثال: 0094" value="' + esc(m.siteName) + '"></div>' +
        '<div class="field"><label for="f_type">نوع الموقع</label>' +
          '<select id="f_type">' + ['RT','GF','PT','Cow','RRD','GRD','Comuflag','Pole'].map(function (t) {
            return '<option value="' + t + '"' + (m.type === t ? ' selected' : '') + '>' + t + '</option>';
          }).join('') + '</select></div>' +
      '</div>' +
      '<div class="field"><label for="f_gov">المحافظة</label>' +
        '<input id="f_gov" placeholder="مثال: القاهرة" value="' + esc(m.gov || '') + '"></div>' +
      '<div class="field"><label for="f_section">القسم</label>' +
        '<select id="f_section">' + ['Civil','Telecom'].map(function (t) {
          return '<option value="' + t + '"' + ((m.section || 'Civil') === t ? ' selected' : '') + '>' + t + '</option>';
        }).join('') + '</select></div>' +
      '<div class="field"><label for="f_act">النشاط اللي بيتم في الموقع</label>' +
        '<select id="f_act">' + actOptions(m.section || 'Civil', m.activity || '') + '</select>' +
        '<input id="f_act_other" placeholder="اكتب النشاط" style="margin-top:8px;' + (actIsOther(m.section || 'Civil', m.activity || '') ? '' : 'display:none;') + '" value="' + esc(actIsOther(m.section || 'Civil', m.activity || '') ? m.activity : '') + '"></div>' +
      '<div class="field"><label for="f_contr">المقاول</label>' +
        '<select id="f_contr">' + contrOptions(m.section || 'Civil', m.contractor || '') + '</select></div>' +
      '<div class="field"><label for="f_date">التاريخ</label>' +
        '<input id="f_date" type="date" value="' + esc(m.date || todayISO()) + '"></div>' +
      '<div class="field"><label for="f_engineer">اسم المهندس أو التيم ليدر</label>' +
        (eng.length
          ? '<select id="f_engineer"><option value="">اختار الاسم</option>' + eng.map(function (n) {
              return '<option value="' + esc(n) + '"' + (m.engineer === n ? ' selected' : '') + '>' + esc(suspLabel(n, MX_G_PERSON)) + '</option>';
            }).join('') + '</select>'
          : '<input id="f_engineer" placeholder="الاسم" value="' + esc(m.engineer) + '">') +
        '<div class="issue bad" id="w_engineer" style="display:none;margin-top:8px"></div>' +
      '</div>' +
      '<div class="field"><label for="f_team_add">أسماء الفريق الموجود بالموقع</label>' +
        (team.length
          ? '<div class="row2" style="grid-template-columns:1fr auto"><select id="f_team_add"><option value="">اختار اسم</option>' +
              team.map(function (n) { return '<option value="' + esc(n) + '">' + esc(suspLabel(n, ['Field team'])) + '</option>'; }).join('') +
            '</select><button type="button" class="btn secondary" style="margin:0" data-act="team-add">أضف</button></div>'
          : '<input id="f_team" placeholder="اسم في كل سطر" value="' + esc(m.team) + '">') +
        teamChips +
        '<div class="issue bad" id="w_team" style="display:none;margin-top:8px"></div>' +
      '</div>' +
      '<div class="field"><label for="f_officer">اسم مسؤول السلامة</label>' +
        (safe.length
          ? '<select id="f_officer"><option value="">اختار الاسم</option>' + safe.map(function (n) {
              return '<option value="' + esc(n) + '"' + (m.officer === n ? ' selected' : '') + '>' + esc(n) + '</option>';
            }).join('') +
            '<option value="' + esc(NO_OFFICER) + '"' + (m.officer === NO_OFFICER ? ' selected' : '') + '>' + esc(NO_OFFICER) + '</option>' +
            '</select>'
          : '<input id="f_officer" placeholder="الاسم" value="' + esc(m.officer) + '">' +
            '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn ghost" style="min-height:40px;margin:0" data-act="no-officer">' + esc(NO_OFFICER) + '</button></div>') +
      '</div>' +
      '<div class="row2">' +
        '<div class="field"><label for="f_driver">اسم السواق</label>' +
          (drvs.length
            ? '<select id="f_driver"><option value="">اختار السواق</option>' + drvs.map(function (n) {
                return '<option value="' + esc(n) + '"' + (m.driver === n ? ' selected' : '') + '>' + esc(suspLabel(n, ['Drivers'])) + '</option>';
              }).join('') + '</select>'
            : '<input id="f_driver" placeholder="الاسم" value="' + esc(m.driver) + '">') +
        '</div>' +
        '<div class="field"><label for="f_plate">رقم اللوحة</label>' +
          (plts.length
            ? '<select id="f_plate"><option value="">اختار اللوحة</option>' + plts.map(function (n) {
                return '<option value="' + esc(n) + '"' + (m.plate === n ? ' selected' : '') + '>' + esc(suspLabel(n, ['Cars'])) + '</option>';
              }).join('') + '</select>'
            : '<input id="f_plate" placeholder="ف س ن 2358" value="' + esc(m.plate) + '">') +
        '</div>' +
      '</div>' +
      '<div class="issue bad" id="w_driver" style="display:none;margin-top:8px"></div>' +
      '<div class="issue bad" id="w_plate" style="display:none;margin-top:8px"></div>' +
    '</div>' +
    '<div class="btn-row"><button type="button" class="btn" data-act="begin">ابدأ</button></div>' +
    (state.shots.length ? '<div class="btn-row"><button type="button" class="btn secondary" data-act="resume">كمّل الباكدج اللي شغال (' + state.shots.length + ' صورة)</button></div>' : '') +
    '<p class="sub" style="margin-top:16px">لو قفلت الصفحة أو الموبايل قفل، الصور اللي خدتها بتفضل محفوظة على التليفون وتقدر تكمل.</p>';
}

function viewSteps() {
  var html = '';
  var miss = missingSteps().length;
  html += resetBtnHtml() + '<h1>الخطوات</h1>';
  if (isApprover()) {
    var _an = (state.appr && state.appr.list) ? state.appr.list.length : 0;
    html += '<div class="btn-row"><button type="button" class="btn ghost" data-act="open-appr" style="min-height:40px">🔔 اعتماد الشغل' + (_an ? ' · ' + _an : '') + '</button></div>';
  }
  html += '<div class="progress"><i style="width:' + Math.round(doneSteps() / listSteps().length * 100) + '%"></i></div>';
  html += '<p class="sub">' + doneSteps() + ' من ' + listSteps().length + ' خطوة خلصت' + (miss ? ' · ناقص ' + miss : ' · كله تمام') + '</p>';
  html += '<div class="btn-row"><button type="button" class="btn secondary" data-act="open-risk">تقييم المخاطر</button></div><div class="btn-row"><button type="button" class="btn secondary" data-act="open-f99">خطة طوارئ الموقع F99</button></div>';
  /* زرار التشيك ليست: بيفتح الفورمة في أي وقت، وبيبان بس لما فيه مسؤول سلامة متسجل */
  if (checklistOn()) {
    var _ckm = ckMissing().length;
    var _tb = tbtMissing(), _tbp = shotsFor(TBT_PIC_STEP).length;
    var _dm = drvMissing().length, _vm = vehMissing().length;
    html += '<div class="btn-row"><button type="button" class="btn secondary" data-act="open-ck">التشيك ليست F100 · ' + (_ckm ? 'ناقصة ' + _ckm : 'مكتملة') + '</button></div>';
    html += '<div class="btn-row"><button type="button" class="btn secondary" data-act="open-tbt">Toolbox Talk TBT · ' + ((_tb.length || _tbp < 2) ? 'ناقصة ' + (_tb.length + (_tbp < 2 ? 1 : 0)) : 'مكتملة') + '</button></div>';
    html += '<div class="btn-row"><button type="button" class="btn secondary" data-act="open-drv">تقييم السائق · ' + (_dm ? 'ناقصة ' + _dm : 'مكتملة') + '</button></div>';
    html += '<div class="btn-row"><button type="button" class="btn secondary" data-act="open-veh">فحص السيارة · ' + (_vm ? 'ناقصة ' + _vm : 'مكتملة') + '</button></div>';
  }

  FOLDERS.forEach(function (f) {
    var steps = STEPS.filter(function (s) { return s.folder === f && !s.form; });
    if (!steps.length) return;
    var c = steps.reduce(function (a, s) { return a + countFor(s.id); }, 0);
    html += '<div class="folder-head"><h2>' + f + '</h2><span class="fc">' + c + ' صورة</span></div>';
    steps.forEach(function (st) {
      var n = countFor(st.id);
      var sk = skipFor(st.id);
      var cls = (n >= st.min || sk.length) ? 'done' : (n > 0 ? 'partial missing' : 'missing');
      var hint = sk.length ? sk.map(function (k) { return k.label; }).join(' · ')
        : (n >= st.min ? 'خلصت' : (n ? 'ناقص ' + (st.min - n) : 'لسه مبدأناش'));
      html += '<button type="button" class="step ' + cls + '" data-act="open-step" data-step="' + st.id + '">' +
        '<span class="badge">' + (sk.length ? 'لا يوجد عمل' : n + '/' + st.min) + '</span>' +
        '<span class="st-main"><span class="st-title">' + esc(st.title) + '</span>' +
        '<span class="st-hint">' + esc(hint) + '</span></span>' +
        '</button>';
    });
  });
  html += '<div class="btn-row" style="margin-top:20px"><button type="button" class="btn" data-nav="export">جهّز الباكدج</button></div>';
  return html;
}

function viewStep() {
  var st = stepById(state.stepId);
  if (!st) return '<p>خطوة غير موجودة</p>';
  if (st.folder === 'Work' && workLocked()) return viewWorkLocked(st);
  var shots = shotsFor(st.id);
  var n = shots.length;
  var ck = state.checks[st.id] || {};
  var skipped = skipFor(st.id);
  var html = '';
  html += '<button type="button" class="btn ghost" data-nav="steps" style="min-height:44px;margin-bottom:10px">→ كل الخطوات</button>';
  html += '<p class="pill">' + st.folder + '</p> ' +
          '<span class="pill ' + ((n >= st.min || skipped.length) ? '' : 'req') + '">' +
          (skipped.length ? 'لا يوجد عمل' : (n >= st.min ? 'مكتمل' : 'مطلوب ' + st.min)) + '</span>';
  html += '<h1>' + esc(st.title) + '</h1>';
  html += '<div class="card"><b>صوّر إيه بالظبط</b><p>' + esc(st.shoot) + '</p>' +
          '<p class="sub">المطلوب: ' + st.min + (st.max > st.min ? ' إلى ' + st.max : '') + ' صورة</p></div>';
  if (st.rule) html += '<div class="rule"><b>القاعدة</b>' + esc(st.rule) + '</div>';

  if (st.rkLinks && st.nowork) {
    html += '<div class="card"><b>من تقييم المخاطر</b><p class="sub">لو البند خارج نطاق العمل، اختاره في تقييم المخاطر وهيتسجل هنا لوحده. ' + (skipped.length ? 'متسجل: ' + esc(skipped.map(function (k) { return k.label; }).join(' · ')) : 'البند ده مطلوب فيه صور.') + '</p><div class="btn-row"><button type="button" class="btn secondary" data-act="open-risk">افتح تقييم المخاطر</button></div></div>';
  } else if (st.nowork && st.nowork.length) {
    html += '<div class="card"><b>بند</b><p class="sub">لو الحالة دي مش موجودة في الموقع، دوس عليها ومش هتحتاج تصور الخطوة دي. البند بيتسجل في التقرير باسم مسؤول السلامة ووقت الإعلان.</p>';
    st.nowork.forEach(function (label) {
      var on = skipped.some(function (k) { return k.label === label; });
      html += '<div class="btn-row"><button type="button" class="btn ' + (on ? '' : 'secondary') + '" data-act="nowork" data-step="' + st.id + '" data-label="' + esc(label) + '">' +
        (on ? '✓ ' : '') + esc(label) + '</button></div>';
    });
    if (skipped.length) {
      html += '<p class="sub">متسجل: ' + esc(skipped.map(function (k) { return k.label; }).join(' · ')) +
        ' · ' + Helpers.stampText(skipped[0].ts) + '</p>';
    }
    html += '</div>';
  }

  var unclear = shots.filter(function (s) { return s.warn; });
  if (unclear.length) {
    html += '<div class="warnbar"><b>في ' + unclear.length + ' صورة مش واضحة</b>' +
      'غالباً مهزوزة أو ضلمة. الأفضل تصورها تاني بدل ما تتحط في الباكدج.</div>';
  }
  if (n) {
    html += '<div class="thumbs">';
    shots.forEach(function (s) {
      html += '<div class="thumb"><img src="' + (s.thumb || s.url) + '" alt="">' +
        (s.warn ? '<span class="badge-warn">مش واضحة</span>' : '') +
        '<button type="button" class="del" data-act="del-shot" data-id="' + s.id + '" aria-label="امسح">×</button></div>';
    });
    html += '</div>';
  } else {
    html += '<div class="empty">لسه مفيش صور في الخطوة دي</div>';
  }

  if (st.checks && st.checks.length) {
    html += '<h2>تأكيد سريع</h2><div class="checks">';
    st.checks.forEach(function (c) {
      var v = ck[c.id];
      html += '<div class="check ' + (v === false ? 'no' : '') + '">' +
        '<span class="cq">' + esc(c.q) + '</span>' +
        '<div class="seg">' +
          '<button type="button" class="' + (v === true ? 'sel-ok' : '') + '" data-act="check-set" data-step="' + st.id + '" data-check="' + c.id + '" data-val="1">تمام</button>' +
          '<button type="button" class="' + (v === false ? 'sel-bad' : '') + '" data-act="check-set" data-step="' + st.id + '" data-check="' + c.id + '" data-val="0">مشكلة</button>' +
        '</div></div>';
    });
    html += '</div>';
  }

  html += '<div class="field" style="margin-top:14px"><label for="note">ملاحظة على الخطوة (اختياري)</label>' +
    '<textarea id="note" data-note-step="' + st.id + '" placeholder="أي حاجة مش واضحة أو محتاجة متابعة">' + esc(state.notes[st.id] || '') + '</textarea></div>';

  var nextId = nextStepId(st.id);
  html += '<div class="capture-bar">' +
    '<button type="button" class="btn" data-act="capture" data-step="' + st.id + '">📷 صوّر</button>' +
    '<div class="btn-row">' +
      '<button type="button" class="btn ghost" data-act="open-step" data-step="' + nextId + '">اللي بعدها ←</button>' +
    '</div>' +
    '</div>';
  html += '<div style="height:190px"></div>';
  return html;
}

function nextStepId(id) {
  for (var i = 0; i < STEPS.length; i++) {
    if (STEPS[i].id === id) {
      for (var j = i + 1; j < STEPS.length; j++) if (!STEPS[j].form) return STEPS[j].id;
      return STEPS[i].id;
    }
  }
  return STEPS[0].id;
}

function viewReview() {
  var miss = missingSteps();
  var falseChecks = [];
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      if (ck[c.id] === false) falseChecks.push({ step: st, q: c.q });
    });
  });
  var unanswered = [];
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      if (ck[c.id] === undefined && countFor(st.id) > 0) unanswered.push({ step: st, q: c.q });
    });
  });

  var html = '<h1>المراجعة</h1>';
  html += '<div class="stat-grid">' +
    '<div class="stat"><div class="n">' + state.shots.length + '</div><div class="l">صورة</div></div>' +
    '<div class="stat"><div class="n">' + doneSteps() + '/' + listSteps().length + '</div><div class="l">خطوة مكتملة</div></div>' +
    '</div>';

  if (!miss.length && !falseChecks.length && !unanswered.length) {
    html += '<div class="issue ok"><b>الباكدج كامل</b>كل الخطوات المطلوبة فيها صور، وكل التأكيدات تمام. تقدر تجهّز الملف وتبعته.</div>';
  }

  if (miss.length) {
    html += '<h2>خطوات ناقصة (' + miss.length + ')</h2>';
    miss.forEach(function (st) {
      var n = countFor(st.id);
      html += '<div class="issue bad"><b>' + esc(st.folder) + ' - ' + esc(st.title) + '</b>' +
        'فيها ' + n + ' من ' + st.min + ' صورة. ' +
        '<button type="button" class="btn ghost" style="min-height:40px;margin-top:8px" data-act="open-step" data-step="' + st.id + '">افتح الخطوة</button></div>';
    });
  }

  if (falseChecks.length) {
    html += '<h2>تأكيدات فيها مشكلة (' + falseChecks.length + ')</h2>';
    falseChecks.forEach(function (f) {
      html += '<div class="issue bad"><b>' + esc(f.step.folder) + ' - ' + esc(f.step.title) + '</b>' + esc(f.q) +
        '<div style="margin-top:6px">اتعلم عليها "لأ". لازم تتحل قبل ما الباكدج يتبعت، أو تتكتب في الملاحظات.</div>' +
        '<button type="button" class="btn ghost" style="min-height:40px;margin-top:8px" data-act="open-step" data-step="' + f.step.id + '">افتح الخطوة</button></div>';
    });
  }

  if (unanswered.length) {
    html += '<h2>تأكيدات لسه متجاوبتش (' + unanswered.length + ')</h2>';
    unanswered.forEach(function (f) {
      html += '<div class="issue warn"><b>' + esc(f.step.folder) + ' - ' + esc(f.step.title) + '</b>' + esc(f.q) +
        '<button type="button" class="btn ghost" style="min-height:40px;margin-top:8px" data-act="open-step" data-step="' + f.step.id + '">افتح الخطوة</button></div>';
    });
  }

  html += '<div class="btn-row"><button type="button" class="btn" data-nav="export">جهّز الباكدج</button></div>';
  return html;
}

/* قايمة التقارير المستنية الشبكة (طابور الأوفلاين) */
function outboxHtml() {
  var ob = state.outbox || [];
  if (!ob.length) return '';
  var rows = ob.map(function (it) {
    var when = it.at ? new Date(it.at).toLocaleString('ar-EG-u-nu-latn') : '';
    return '<div class="issue ' + (it.failed ? 'bad' : 'warn') + '" style="margin-top:10px">' +
      '<b>' + esc(it.site || 'تقرير') + (it.date ? ' — ' + esc(it.date) : '') + '</b>' +
      '<span>' + esc(when) + (it.blob ? ' · ' + fmtSize(it.blob.size) : '') + (it.tries ? ' · محاولات: ' + it.tries : '') + '</span>' +
      (it.failed ? '<span>مش اتبعت: ' + esc(it.err || 'مرفوض من السيرفر') + '</span>' : '') +
      '<div class="btn-row" style="margin-top:8px">' +
        '<button type="button" class="btn" style="min-height:36px;margin:0;font-size:15px" data-act="ob-send" data-id="' + esc(it.id) + '">ارفع دلوقتي</button>' +
        '<button type="button" class="btn ghost" style="min-height:36px;margin:0" data-act="ob-del" data-id="' + esc(it.id) + '">امسح</button>' +
      '</div></div>';
  }).join('');
  return '<div class="card"><b>مستنيين النت (' + ob.length + ')</b>' +
    '<p class="sub">محفوظين على التليفون، وهيبعتوا لوحدهم أول ما الشبكة ترجع.</p>' + rows + '</div>';
}

function viewExport() {
  var html = '<h1>الباكدج</h1>';
  var folder = pkgFolderName();
  html += '<div class="card"><b>اسم الفولدر</b><p class="mono ltr">' + esc(folder) + '</p>' +
    '<p class="sub">' + state.shots.length + ' صورة في ' + FOLDERS.length + ' فولدر + INDEX.txt</p></div>';

  /* ارسل التقرير: بيتبعت لوحده على السيرفر (إكسل خفيف بالصور جوّاه) من غير زيب */
  if (CONFIG.uploadUrl) {
    var _recBad = !!(state.sentReceipt && state.sentReceipt.saved !== 'ok');
    html += '<div class="card"><b>تقرير الإكسل</b>' +
      '<p class="sub">ارسل لمسؤول السلامه</p>' +
      '<div class="issue warn">سيتم ارسال التقرير وبدء باكدج جديد</div>' +
      (_recBad
        ? '<div class="btn-row"><button type="button" class="btn" style="font-size:17px" data-act="retry-save"' + (state.sending ? ' disabled' : '') + '>احفظ نسخة السيرفر تاني</button></div>'
        : '<div class="btn-row"><button type="button" class="btn" style="font-size:17px" data-act="send-report"' + (state.sending ? ' disabled' : '') + '>ارسل التقرير وابدء باكدج جديد</button></div>') +
      (state.sending ? '<div class="issue"><b>بنبعت التقرير</b><span id="sendtxt">' + esc(state.sendMsg || 'بنجهّز التقرير...') + '</span><div class="progress" style="margin-top:8px"><i id="sendbar" style="width:' + (state.sendPct || 0) + '%"></i></div></div>' : '') +
      (state.sentAt && !state.sending && !state.sendErr ? '<div class="issue ok"><b>اتبعث</b>تقرير الإكسل وصل في ' + esc(new Date(state.sentAt).toLocaleString('ar-EG-u-nu-latn')) + '</div>' : '') +
      outboxHtml() +
      ((state.sendErr || _recBad) && !state.sending ? '<div class="issue bad"><b>' + esc(state.sendErrTitle || (_recBad ? 'اتبعت بس مش محفوظ' : 'مش اتبعت')) + '</b>' + esc(state.sendErr || SAVED_FAIL_MSG) +
        (_recBad
          ? '<button type="button" class="btn ghost" style="min-height:36px;margin-top:6px" data-act="retry-save">احفظ نسخة السيرفر تاني</button>' +
            '<button type="button" class="btn ghost" style="min-height:36px;margin-top:6px" data-act="send-again">ابعت تقرير جديد</button>'
          : (state.needSendAgain
              ? '<button type="button" class="btn ghost" style="min-height:36px;margin-top:6px" data-act="send-again">ابعت تقرير جديد</button>'
              : '<button type="button" class="btn ghost" style="min-height:36px;margin-top:6px" data-act="send-report">جرّب تاني</button>')) + '</div>' : '') +
      '</div>';
  }

  var miss = missingSteps().length;
  if (miss) html += '<div class="issue warn"><b>لسه فيه ' + miss + ' خطوة ناقصة</b>لو جهزت الباكدج دلوقتي، النقص هيتكتب في INDEX.txt.</div>';

  if (exportState.busy) {
    html += '<div class="card"><b>بنجهّز الملف...</b><div class="progress"><i id="expbar" style="width:0"></i></div>' +
      '<p class="sub" id="exptext">بنجهّز الملف...</p></div>';
  } else if (exportState.blob) {
    html += '<div class="card"><b>الملف جاهز</b>' +
      '<p class="mono ltr">' + esc(exportState.name) + ' · ' + fmtSize(exportState.blob.size) + '</p>' +
      '<div class="btn-row"><button type="button" class="btn" data-act="share">ابعته على واتساب</button></div>' +
      '<div class="btn-row"><button type="button" class="btn secondary" data-act="download">نزّل الملف على التليفون</button></div>' +
      (CONFIG.uploadUrl ? '<div class="btn-row"><button type="button" class="btn secondary" data-act="upload">ارفع الباكدج كامل على سيرفر الشركة</button></div>' : '') +
      (state.uploaded ? '<div class="issue ok"><b>اترفع</b>الباكدج وصل على السيرفر.</div>' : '') +
      (exportState.saving ? '<div class="card"><b>بنحفظ الملف على التليفون</b>' +
        '<div class="progress"><i id="savebar" style="width:' + Math.round(exportState.saving.done / exportState.saving.total * 100) + '%"></i></div>' +
        '<p class="sub" id="savetext">بنحفظ الملف ' + Math.round(exportState.saving.done / exportState.saving.total * 100) + '%</p></div>' : '') +
      (exportState.savedPath ? '<div class="issue ok"><b>الملف اتحفظ على التليفون</b>' + esc(exportState.savedPath) + '</div>' : '') +
      '<p class="sub">لو الواتساب مش بيتفتح، نزّل الملف وابعته من الواتساب عادي.</p></div>';
  } else {
    html += '<div class="btn-row"><button type="button" class="btn" data-act="build"' + (state.shots.length ? '' : ' disabled') + '>جهّز الملف</button></div>';
    if (!state.shots.length) html += '<div class="empty">مفيش صور لسه</div>';
  }

  html += '<h2>ملاحظة عامة</h2>' +
    '<div class="field"><textarea id="globalnote" placeholder="أي حاجة عايز تذكرها في التقرير">' + esc(state.globalNote) + '</textarea></div>';

  html += '<h2>ابدأ باكدج جديد</h2>' +
    '<div class="btn-row"><button type="button" class="btn ghost" data-act="reset">امسح كل حاجة وابدأ من الأول</button></div>';
  if (archives.length) {
    html += '<div class="btn-row"><button type="button" class="btn ghost" data-nav="archive">الباكدجات السابقة (' + archives.length + ')</button></div>';
  }
  return html;
}

/* ---------------- actions ---------------- */
function bindEvents() {
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act],[data-nav],[data-mode]');
    if (!t) return;
    var nav = t.getAttribute('data-nav');
    if (nav) {
      if (nav === 'report-flow') {
        if (state.storageBlocked) { toast('التخزين مش شغال — مش هنقدر نحفظ الشغل'); return; }
        var _rf = '';
        try { _rf = localStorage.getItem('hoimea.role') || ''; } catch (e2) {}
        if (_rf === 'owner' || _rf === 'admin' || _rf === 'safety') {
          var _rs = revState(); _rs.items = null; _rs.site = null; _rs.cur = null; state.screen = 'review';
        } else {
          state.screen = state.shots.length ? 'steps' : 'mode';
        }
        render(); return;
      }
      if (nav === 'home') { state.screen = 'home'; render(); return; }
      if (nav === 'site-data') { backToSite(); return; }
      go(nav); return;
    }
    if (t.getAttribute('data-mode')) {
      e.preventDefault();
      state.mode = t.getAttribute('data-mode') === 'remote' ? 'remote' : 'physical';
      try { idbPut('kv', { v: state.mode }, 'mode'); } catch (e3) {}
      state.screen = 'start';
      render(); return;
    }
    var act = t.getAttribute('data-act');
    var stepId = t.getAttribute('data-step');
    if (riskClick(act, t)) return;
    if (act === 'open-report') { state.screen = 'report'; render(); }
    else if (act === 'new-package') {
      if (!newPkg._armed) {
        newPkg._armed = true;
        toast('دوس تاني عشان تبدأ باكدج جديد — الشغل الحالي هيتحفظ في الأرشيف');
        setTimeout(function () { newPkg._armed = false; }, 5000);
        return;
      }
      newPkg._armed = false;
      finishPackage('switched').then(function () {
        state.mode = state.mode || 'physical';
        toast('باكدج جديد — ابدأ من الأول');
        render();
      });
    }
    else if (act === 'storage-retry') {
      openDB().then(function (ok2) {
        state.storageBlocked = !ok2;
        if (ok2) state.storage = 'indexeddb';
        toast(ok2 ? 'التخزين شغال تاني' : 'لسه مقفول — اقفل التطبيق وافتحه');
        render();
      });
    }
    else if (act === 'ask-approval') { revAskApproval(); }
    else if (act === 'edit-risk') { state.screen = 'risk'; render(); }
    else if (act === 'edit-f99') { state.screen = 'f99'; render(); }
    else if (act === 'edit-veh') { state.screen = 'veh'; render(); }
    else if (act === 'edit-drv') { state.screen = 'drv'; render(); }
    else if (act === 'edit-tbt') { state.screen = 'tbt'; render(); }
    else if (act === 'begin') { saveMeta(); state.screen = !riskComplete() ? 'risk' : (!f99Complete() ? 'f99' : 'steps'); render(); }
    else if (act === 'resume') { saveMeta(); state.screen = !riskComplete() ? 'risk' : (!f99Complete() ? 'f99' : 'steps'); render(); }
    else if (act === 'open-step') { state.stepId = stepId; state.screen = 'step'; render(); }
    else if (act === 'capture') { startCapture(stepId); }
    else if (act === 'del-shot') { delShot(t.getAttribute('data-id')); }
    else if (act === 'restore-pkg') { restorePackage(parseInt(t.getAttribute('data-i'), 10)); }
    else if (act === 'nowork') {
      var nwSid = t.getAttribute('data-step');
      var nwLabel = t.getAttribute('data-label');
      var cur = skipFor(nwSid).slice();
      var at = -1;
      for (var qi = 0; qi < cur.length; qi++) if (cur[qi].label === nwLabel) at = qi;
      if (at >= 0) cur.splice(at, 1);
      else cur.push({ label: nwLabel, ts: Date.now() });
      if (cur.length) state.skip[nwSid] = cur; else delete state.skip[nwSid];
      persistKV();
      render();
    }
    else if (act === 'build') { doBuild(); }
    else if (act === 'share') { doShare(); }
    else if (act === 'download') { doDownload(); }
    else if (act === 'upload') { doUpload(); }
    else if (act === 'send-report') { doSendReport(); }
    else if (act === 'retry-save') { retrySaveOnly(); }
    else if (act === 'send-again') { state.dlg = { ok: 'أيوه ابعت تاني', no: 'رجوع', act: 'send-again', msg: 'التقرير اللي فات اتبعت خلاص لمسؤول السلامة. لو كملت، هيستلم تقرير تاني. متأكد؟' }; render(); }
    else if (act === 'retry-send') { flushOutbox(true); }
    else if (act === 'ob-send') { flushOutbox(true, t.getAttribute('data-id') || ''); }
    else if (act === 'ob-del') {
      var oid = t.getAttribute('data-id') || '';
      if (oid && window.confirm('تمسح التقرير اللي مستني ده؟ مش هيتبعت خلاص.')) {
        outboxDel(oid).then(function () { render(); toast('التقرير اتشال من الطابور'); });
      }
    }
    else if (act === 'reset') { doReset(); }
    else if (act === 'reset-all') { resetAll(); }
    else if (act === 'dlg-no') { state.dlg = null; render(); }
    else if (act === 'dlg-ok') {
      var _d = state.dlg; state.dlg = null; render();
      if (_d && _d.act === 'reset') doResetAll();
      else if (_d && _d.act === 'send-again') { state.sendAgainOk = true; doSendReport(); }
    }
    else if (act === 'check-set') {
      var sid = t.getAttribute('data-step');
      var cid = t.getAttribute('data-check');
      var val = t.getAttribute('data-val') === '1';
      state.checks[sid] = state.checks[sid] || {};
      state.checks[sid][cid] = val;
      persistKV();
      render();
    }
    else if (act === 'print') { doPrint(); }
    else if (act === 'excel') { doExcelShare(); }
    else if (act === 'pdf') { doPdfShare(); }
    else if (act === 'close-overlay') { revokePreviewUrl(); state.preview = null; state.reject = null; render(); }
    else if (act === 'retake') {
      var rsid = state.reject ? state.reject.stepId : state.stepId;
      revokePreviewUrl(); state.reject = null; state.preview = null; render();
      startCapture(rsid);
    }
    else if (act === 'print-share') { doPrintShare(); }
    else if (act === 'ck-set') { ckSet(t.getAttribute('data-k'), t.getAttribute('data-v')); }
    else if (act === 'ck-done') {
      var ckm = ckMissing();
      if (ckm.length) { toast('ناقص بند ' + ckm[0].k + ': ' + ckm[0].why + (ckm.length > 1 ? ' (و' + (ckm.length - 1) + ' كمان)' : '')); var ce = document.getElementById('ck' + ckm[0].k.replace('.', '_')); if (ce) ce.scrollIntoView({ block: 'center' }); }
      else { state.screen = 'steps'; render(); }
    }
    else if (act === 'open-tbt') { state.screen = 'tbt'; render(); }
    else if (act === 'open-drv') { state.screen = 'drv'; render(); }
    else if (act === 'open-veh') { state.screen = 'veh'; render(); }
    else if (act === 'open-appr') { state.screen = 'appr'; render(); apprList(); }
    else if (act === 'appr-submit') { apprSubmit(); }
    else if (act === 'appr-ok') { apprDecide(t.getAttribute('data-pkg'), 'approved', ''); }
    else if (act === 'appr-no') { apprDecide(t.getAttribute('data-pkg'), 'rejected', ''); }
    else if (act === 'appr-cm') { var _cm = document.querySelector('[data-apprc="' + t.getAttribute('data-pkg') + '"]'); apprDecide(t.getAttribute('data-pkg'), 'commented', _cm ? _cm.value : ''); }
    else if (act === 'tbt-add') { var _t3 = tbtEnsure(); _t3.att.push({ n: '', id: '', d: '' }); persistKV(); render(); }
    else if (act === 'tbt-del') { var _ti = parseInt(t.getAttribute('data-i'), 10); var _t4 = tbtEnsure(); _t4.att.splice(_ti, 1); if (!_t4.att.length) _t4.att.push({ n: '', id: '', d: '' }); persistKV(); render(); }
    else if (act === 'tbt-cap') { startCapture(TBT_PIC_STEP); }
    else if (act === 'tbt-done') {
      var _tm = tbtMissing();
      if (_tm.length) { toast('ناقص: ' + _tm[0] + (_tm.length > 1 ? ' (و' + (_tm.length - 1) + ' كمان)' : '')); }
      else if (!tbtPicsOk()) { toast('لازم صورتين للتيم أثناء المحاضرة'); }
      else {
        var _fp = (revRole() === 'field' && (state.mode || 'physical') === 'physical');
        state.screen = _fp ? 'wait' : 'steps';
        render();
      }
    }
    else if (act === 'drv-set' || act === 'veh-set') {
      var _k = act === 'drv-set' ? 'drv' : 'veh';
      var _ix = parseInt(t.getAttribute('data-i'), 10), _v2 = t.getAttribute('data-v');
      var _o = _k === 'drv' ? drvEnsure() : vehEnsure();
      if (_k === 'drv') { _o.q[_ix] = _o.q[_ix] === _v2 ? '' : _v2; if (_o.q[_ix] !== 'no') delete _o.c[_ix]; }
      else { _o.a[_ix] = _o.a[_ix] === _v2 ? '' : _v2; if (_o.a[_ix] !== 'no') delete _o.notes[_ix]; }
      persistKV();
      var _sy = window.pageYOffset; render(); window.scrollTo(0, _sy);
    }
    else if (act === 'drv-done') {
      var _dm2 = drvMissing();
      if (_dm2.length) { toast('ناقص: ' + _dm2[0] + (_dm2.length > 1 ? ' (و' + (_dm2.length - 1) + ' كمان)' : '')); }
      else { state.screen = 'tbt'; render(); }
    }
    else if (act === 'veh-done') {
      var _vm2 = vehMissing();
      if (_vm2.length) { toast('ناقص: ' + _vm2[0] + (_vm2.length > 1 ? ' (و' + (_vm2.length - 1) + ' كمان)' : '')); }
      else { state.screen = 'drv'; render(); }
    }
    else if (act === 'no-officer') {
      state.meta.officer = NO_OFFICER;
      persistKV();
      render();
    }
    else if (act === 'team-add') {
      var sel = document.getElementById('f_team_add');
      var nm = sel ? sel.value : '';
      if (nm) {
        var cur = teamList();
        if (cur.indexOf(nm) < 0) cur.push(nm);
        state.meta.team = cur.join(', ');
        saveMeta();
        render();
      }
    }
    else if (act === 'team-del') {
      var idx = parseInt(t.getAttribute('data-i'), 10);
      var cur2 = teamList();
      if (!isNaN(idx)) cur2.splice(idx, 1);
      state.meta.team = cur2.join(', ');
      saveMeta();
      render();
    }
    else if (act === 'data-refresh') {
      var rk = t.getAttribute('data-kind') || (state.screen === 'ppe' ? 'ppe' : 'matrix');
      toast('بنحدّث البيانات...');
      refreshData(rk).then(function (ok) {
        toast(ok ? 'البيانات اتحدّثت' : 'مفيش نت - بنعرض المحفوظ');
        render();
      });
    }
    else if (act === 'mx-contr') { var cv = t.getAttribute('data-val'); state.matrix.contr = state.matrix.contr === cv ? '' : cv; render(); }
    else if (act === 'mx-filter') { state.matrix.grp = t.getAttribute('data-val'); render(); }
    else if (act === 'mx-nid') { state.matrix.nid = !state.matrix.nid; render(); }
    else if (act === 'ppe-filter') {
      var pv = t.getAttribute('data-val');
      if (pv === 'bad' || pv === 'soon') { state.ppe.exp = (state.ppe.exp === pv ? 'all' : pv); }
      else { state.ppe.grp = pv; }
      state.ppe.limit = 40;
      render();
    }
    else if (act === 'ppe-more') { state.ppe.limit += 40; renderPPEList(); }
  });

  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el === $cam) {
      var stepId = el.getAttribute('data-step');
      var picked = Array.prototype.slice.call(el.files || []);
      el.value = '';
      addFiles(stepId, picked);
      return;
    }
    if (el.matches('[data-act="check"]')) {
      var sid = el.getAttribute('data-step');
      var cid = el.getAttribute('data-check');
      state.checks[sid] = state.checks[sid] || {};
      state.checks[sid][cid] = el.checked;
      persistKV();
      render();
      return;
    }
    if (el.id === 'f_section') {
      var fa = document.getElementById('f_act');
      if (fa) fa.innerHTML = actOptions(el.value || 'Civil', '');
      var fo = document.getElementById('f_act_other');
      if (fo) { fo.value = ''; fo.style.display = 'none'; }
      var fc = document.getElementById('f_contr');
      if (fc) fc.innerHTML = contrOptions(el.value || 'Civil', '');
      saveMeta();
      state.meta.driver = '';
      state.meta.plate = '';
      state.meta.team = '';
      state.meta.engineer = '';
      persistKV();
      render();
      return;
    }
    if (el.id === 'f_contr') {
      saveMeta();
      var nc = state.meta.contractor;
      var nd = mxDriverList(nc), np = mxPlateList(nc), nt = mxTeamList(nc, mxDept(state.meta.section)), ne = mxEngineers(nc, mxDept(state.meta.section));
      if (ne.length && state.meta.engineer && ne.indexOf(state.meta.engineer) < 0) state.meta.engineer = '';
      if (nd.length && state.meta.driver && nd.indexOf(state.meta.driver) < 0) state.meta.driver = '';
      if (np.length && state.meta.plate && np.indexOf(state.meta.plate) < 0) state.meta.plate = '';
      if (nt.length) {
        var kept = teamList().filter(function (n) { return nt.indexOf(n) >= 0; });
        state.meta.team = kept.join(', ');
      }
      persistKV();
      render();
      return;
    }
    if (el.id === 'f_act') {
      var fo2 = document.getElementById('f_act_other');
      if (fo2) {
        var other = el.value === ACT_OTHER;
        fo2.style.display = other ? '' : 'none';
        if (other) fo2.focus(); else fo2.value = '';
      }
      saveMeta();
      return;
    }
    if (el.id === 'f_type' || el.id === 'f_date' || el.id === 'f_officer' ||
        el.id === 'f_driver' || el.id === 'f_plate' || el.id === 'f_name' || el.id === 'f_engineer' || el.id === 'f_team' ||
        el.id === 'f_gov' || el.id === 'f_act_other') {
      saveMeta();
    }
  });

  document.addEventListener('change', function () { setTimeout(suspNotes, 0); });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.hasAttribute && el.hasAttribute('data-note-step')) {
      state.notes[el.getAttribute('data-note-step')] = el.value;
      clearTimeout(bindEvents._nt);
      bindEvents._nt = setTimeout(persistKV, 500);
    } else if (el.id === 'mxq') {
      state.matrix.q = el.value;
      renderMatrixList();
    } else if (el.id === 'ppeq') {
      state.ppe.q = el.value;
      state.ppe.limit = 40;
      renderPPEList();
    } else if (el.id === 'globalnote') {
      state.globalNote = el.value;
      clearTimeout(bindEvents._ng);
      bindEvents._ng = setTimeout(persistKV, 500);
    } else if (el.id === 'f_officer' || el.id === 'f_driver' || el.id === 'f_plate' || el.id === 'f_name' || el.id === 'f_engineer' || el.id === 'f_team' ||
               el.id === 'f_gov' || el.id === 'f_act' || el.id === 'f_act_other') {
      clearTimeout(bindEvents._nm);
      bindEvents._nm = setTimeout(saveMeta, 400);
    }
  });
}

document.addEventListener('input', function (e) {
  var el = e.target;
  if (!el || !el.getAttribute) return;
  if (el.getAttribute('data-ckc')) {
    ckEnsure().c[el.getAttribute('data-ckc')] = el.value;
    clearTimeout(ckEnsure._t); ckEnsure._t = setTimeout(persistKV, 500);
    return;
  }
  var _tb2 = el.getAttribute('data-tbtf');
  if (_tb2) { tbtEnsure()[_tb2] = el.value; clearTimeout(tbtEnsure._t); tbtEnsure._t = setTimeout(persistKV, 500); return; }
  var _at2 = el.getAttribute('data-att');
  if (_at2) {
    var _pp = _at2.split(':'); var _tt2 = tbtEnsure();
    if (_tt2.att[+_pp[0]]) {
      _tt2.att[+_pp[0]][_pp[1]] = el.value;
      clearTimeout(tbtEnsure._a); tbtEnsure._a = setTimeout(persistKV, 500);
      if (_pp[1] === 'n') {
        _tt2.att[+_pp[0]].id = mxNid(el.value) || '';
        var _y2 = window.pageYOffset; render(); window.scrollTo(0, _y2);
      }
    }
    return;
  }
  var _df2 = el.getAttribute('data-drvf');
  if (_df2) { drvEnsure()[_df2] = el.value; clearTimeout(drvEnsure._t); drvEnsure._t = setTimeout(persistKV, 500); return; }
  var _dc2 = el.getAttribute('data-drvc');
  if (_dc2 !== null && _dc2 !== '') { drvEnsure().c[_dc2] = el.value; clearTimeout(drvEnsure._c); drvEnsure._c = setTimeout(persistKV, 500); return; }
  var _vf2 = el.getAttribute('data-vehf');
  if (_vf2) { vehEnsure()[_vf2] = el.value; clearTimeout(vehEnsure._t); vehEnsure._t = setTimeout(persistKV, 500); return; }
  var _vc2 = el.getAttribute('data-vehc');
  if (_vc2 !== null && _vc2 !== '') { vehEnsure().notes[_vc2] = el.value; clearTimeout(vehEnsure._c); vehEnsure._c = setTimeout(persistKV, 500); return; }
});

function go(screen) {
  if (screen === 'steps' && state.screen === 'start') saveMeta();
  state.screen = screen;
  render();
}

function saveMeta() {
  var g = function (id) { var el = document.getElementById(id); return el ? el.value : ''; };
  if (document.getElementById('f_name')) {
    state.meta.siteName = g('f_name').trim();
    state.meta.siteCode = '';
    state.meta.type = g('f_type') || 'RT';
    state.meta.section = g('f_section') || 'Civil';
    state.meta.date = g('f_date') || todayISO();
    state.meta.engineer = g('f_engineer').trim();
    state.meta.officer = g('f_officer').trim();
    state.meta.driver = g('f_driver').trim();
    state.meta.plate = g('f_plate').trim();
    state.meta.gov = g('f_gov').trim();
    var act = g('f_act');
    state.meta.activity = (act === ACT_OTHER) ? g('f_act_other').trim() : act.trim();
    state.meta.contractor = g('f_contr').trim();
  }
  persistKV();
}

async function addFiles(stepId, fileList) {
  var st = stepById(stepId);
  if (!st || !fileList || !fileList.length) return;
  fileList = Array.prototype.slice.call(fileList);
  var existing = shotsFor(stepId);
  if (existing.length + fileList.length > st.max) {
    toast('الخطوة دي مسموح فيها ' + st.max + ' صورة كحد أقصى');
  }
  for (var i = 0; i < fileList.length; i++) {
    var f = fileList[i];
    if (!/^image\//.test(f.type || '')) continue;
    if (existing.length >= st.max) break;
    var base = f.name || ('IMG_' + Date.now() + '.jpg');
    var pre = st.rk ? ('RK' + (st.rk < 10 ? '0' : '') + st.rk + '_') : (st.rkx ? ('CORRECTIVE' + st.rkx + '_') : '');
    var name = uniqueName(pre + base, st.folder);
    var ts = Date.now();
    var rec = {
      id: 'sh_' + ts + '_' + Math.random().toString(36).slice(2, 8),
      stepId: stepId,
      folder: st.folder,
      name: name,
      ts: ts,
      size: f.size,
      type: f.type || 'image/jpeg',
      blob: f,
      url: null
    };
    var q = null;
    try { q = await Helpers.analyze(f); } catch (e) { q = null; }
    if (q && q.warn) {
      state.reject = { warn: q.warn, stepId: stepId };
      render();
      return;
    }
    /* الصورة بتظهر على طول بالنسخة المصغّرة، والختم والبصمة والحفظ
       بيكملوا في الخلفية (finishShot) عشان مفيش انتظار بعد التصوير */
    rec.thumb = (q && q.thumb) || '';
    rec.url = rec.thumb;
    rec.stamp = null;
    rec.sha = '';
    rec.ready = false;
    state.shots.push(rec);
    existing.push(rec);
    rememberShot(rec.id);
    /* البريفيو بيعرض الملف الأصلي بكامل جودته على طول (المصغّرة 320 كانت بتتكبر وتبان باهتة) */
    var _pvUrl = rec.thumb;
    try { _pvUrl = URL.createObjectURL(f); } catch (e) { _pvUrl = rec.thumb; }
    state.preview = { id: rec.id, url: _pvUrl, ts: ts, stepId: stepId, pending: true };
    render();
    toast('تم');
    finishShot(rec, f);
  }
}

/* ---------------- تجهيز الصورة في الخلفية ----------------
   الختم (تاريخ وساعة) والبصمة وحفظ الصورة على الموبايل بيكلفوا أكتر من
   ثانية على صورة كاميرا كاملة، وكانوا بيأخّروا ظهور الصورة. بقوا بيشتغلوا
   بعد ما الصورة تظهر، وواحد ورا التاني عشان الذاكرة ما تتزحمش. */
var captureJobs = [];
var captureChain = Promise.resolve();

function queueCaptureJob(fn) {
  var p = captureChain.then(fn, fn);
  captureChain = p.catch(function () {});
  captureJobs.push(p);
  p.catch(function () {}).then(function () {
    var i = captureJobs.indexOf(p);
    if (i >= 0) captureJobs.splice(i, 1);
  });
  return p;
}

/* لازم تتنفذ قبل أي تصدير: مفيش زيب أو تقرير قبل ما كل صورة يبقى ليها ختم وبصمة */
function settlePending() {
  return Promise.all(captureJobs.slice());
}

function finishShot(rec, f) {
  return queueCaptureJob(async function () {
    if (!rec.stamp) {
      try { rec.stamp = await Helpers.stampFile(f, rec.ts); } catch (e) { rec.stamp = null; }
    }
    if (!rec.sha) {
      try { rec.sha = await Helpers.sha256(f); } catch (e) { rec.sha = ''; }
    }
    rec.ready = true;
    if (db) { try { await idbPut('shots', rec); } catch (e) {} }
    var mine = state.preview && state.preview.id === rec.id;
    if (mine) {
      if (rec.stamp) {
        var u = URL.createObjectURL(rec.stamp);
        revokePreviewUrl();
        state.preview.url = u;
      }
      state.preview.pending = false;
      render();
    } else if (state.screen === 'step' || state.screen === 'steps' || state.screen === 'export') {
      render();
    }
    prepExportAssets(rec);
  });
}

/* تجهيز مسبق لحاجتين بيستخدمهم تجهيز الملف: CRC الملفين (للزيب) ونسخة معاينة
   مصغرة للتقرير. بيتعملوا في الخلفية بعد التصوير عشان تجهيز الملف مايعملهمش وقت الانتظار.
   المعاينة بتدخل في الإكسل والـPDF بس. الأصل والصورة المختومة في الزيب مش بيتلمسوا. */
function prepExportAssets(rec) {
  return queueCaptureJob(async function () {
    try { await crcOfBlob(rec.blob); if (rec.stamp) await crcOfBlob(rec.stamp); } catch (e) {}
    if (!rec.prev) {
      try { rec.prev = await Helpers.preview(rec.stamp || rec.blob); } catch (e) { rec.prev = null; }
      if (rec.prev && db) { try { await idbPut('shots', rec); } catch (e2) {} }
    }
  });
}
async function ensureExportAssets(onProgress) {
  var n = state.shots.length;
  for (var i = 0; i < n; i++) {
    var s = state.shots[i];
    if (!s.prev) { try { s.prev = await Helpers.preview(s.stamp || s.blob); } catch (e) { s.prev = null; } }
    if (onProgress) onProgress(i + 1, n);
  }
}

function revokePreviewUrl() {
  var u = state.preview && state.preview.url;
  if (u && u.indexOf('blob:') === 0) { try { URL.revokeObjectURL(u); } catch (e) {} }
}

function uniqueName(name, folder) {
  var used = {};
  state.shots.forEach(function (s) { if (s.folder === folder) used[s.name.toLowerCase()] = true; });
  if (!used[name.toLowerCase()]) return name;
  var dot = name.lastIndexOf('.');
  var stem = dot > 0 ? name.slice(0, dot) : name;
  var ext = dot > 0 ? name.slice(dot) : '';
  var i = 2;
  while (used[(stem + '_' + i + ext).toLowerCase()]) i++;
  return stem + '_' + i + ext;
}

async function delShot(id) {
  var idx = -1;
  for (var i = 0; i < state.shots.length; i++) if (state.shots[i].id === id) idx = i;
  if (idx < 0) return;
  var s = state.shots[idx];
  if (s.url) URL.revokeObjectURL(s.url);
  state.shots.splice(idx, 1);
  forgetShot(id);
  if (db) await idbDel('shots', id);
  render();
}

async function doReset() {
  if (doReset._armed) {
    state.shots.forEach(function (s) { if (s.url) URL.revokeObjectURL(s.url); });
    state.shots = [];
    state.checks = {}; state.notes = {}; state.skip = {}; state.globalNote = '';
    state.risk = riskNew(); riskSyncSteps();
    state.preview = null; state.reject = null;
    state.meta = { siteName:'', siteCode:'', type:'RT', section:'Civil', date:todayISO(), engineer:'', team:'', officer:'', driver:'', plate:'', gov:'', activity:'', contractor:'' };
    exportState = { busy:false, blob:null, name:'', err:'' };
    archives = []; pkgState = { id: newPkgId(), shotIds: [] };
    if (db) { await idbClear('shots'); await idbClear('kv'); }
    state.screen = 'start';
    doReset._armed = false;
    render();
    toast('اتمسح كله');
    return;
  }
  doReset._armed = true;
  toast('دوس تاني عشان تمسح كل حاجة فعلاً');
  setTimeout(function () { doReset._armed = false; }, 4000);
}

/* «ابدء من جديد»: يمسح المراحل والصور المحلية بس، ومش بيلمس أي حاجة على السيرفر */
function resetBtnHtml() {
  return '<div class="btn-row" style="margin:0 0 10px"><button type="button" class="btn danger" data-act="reset-all" style="min-height:42px">↺ ابدء من جديد</button></div>';
}
function resetAll() {
  state.dlg = { ok: 'تأكيد', no: 'رجوع', act: 'reset' };
  render();
}
async function doResetAll() {
  state.shots.forEach(function (s) { if (s.url) URL.revokeObjectURL(s.url); });
  state.shots = [];
  state.checks = {}; state.notes = {}; state.skip = {}; state.globalNote = '';
  state.risk = riskNew(); riskSyncSteps();
  state.preview = null; state.reject = null;
  state.meta = { siteName:'', siteCode:'', type:'RT', section:'Civil', date:todayISO(), engineer:'', team:'', officer:'', driver:'', plate:'', gov:'', activity:'', contractor:'' };
  exportState = { busy:false, blob:null, name:'', err:'' };
  state.uploaded = false; state.sentAt = 0; state.sending = false; state.sendErr = ''; state.pkgSaved = '';
  await receiptClear();
  pkgState = { id: newPkgId(), shotIds: [] };
  if (db) { try { await idbClear('shots'); } catch (e) {} }
  await persistKV();
  persistPkg();
  state.screen = 'start';
  render();
  window.scrollTo(0, 0);
  toast('اتمسح كله - ابدأ باكدج جديد');
}

/* ---------------- ZIP ---------------- */
var CRC_TABLE = (function () {
  var t = new Uint32Array(256);
  for (var n = 0; n < 256; n++) {
    var c = n;
    for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
/* نفس CRC32 بالظبط، بس بيقرا 8 بايت في الدورة (أسرع بكتير على الموبايل) */
var CRC_T8 = (function () {
  var t = [CRC_TABLE];
  for (var k = 1; k < 8; k++) {
    var p = t[k - 1], cur = new Uint32Array(256);
    for (var n = 0; n < 256; n++) cur[n] = (p[n] >>> 8) ^ CRC_TABLE[p[n] & 0xFF];
    t.push(cur);
  }
  return t;
})();
function crc32(u8) {
  var T0 = CRC_T8[0], T1 = CRC_T8[1], T2 = CRC_T8[2], T3 = CRC_T8[3], T4 = CRC_T8[4], T5 = CRC_T8[5], T6 = CRC_T8[6], T7 = CRC_T8[7];
  var c = 0xFFFFFFFF, i = 0, n = u8.length, lim = n - 7;
  while (i < lim) {
    var a = (c ^ (u8[i] | (u8[i + 1] << 8) | (u8[i + 2] << 16) | (u8[i + 3] << 24))) >>> 0;
    c = T7[a & 0xFF] ^ T6[(a >>> 8) & 0xFF] ^ T5[(a >>> 16) & 0xFF] ^ T4[a >>> 24] ^
        T3[u8[i + 4]] ^ T2[u8[i + 5]] ^ T1[u8[i + 6]] ^ T0[u8[i + 7]];
    i += 8;
  }
  for (; i < n; i++) c = T0[(c ^ u8[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}
/* CRC بتتحسب مرة واحدة لكل ملف وتتخزن (بتتحسب في الخلفية بعد التصوير) */
var crcCache = new WeakMap();
async function crcOfBlob(blob) {
  var got = crcCache.get(blob);
  if (got !== undefined) return got;
  var v = crc32(new Uint8Array(await blob.arrayBuffer()));
  crcCache.set(blob, v);
  return v;
}
function dosDateTime(d) {
  var time = ((d.getHours() & 31) << 11) | ((d.getMinutes() & 63) << 5) | ((Math.floor(d.getSeconds() / 2)) & 31);
  var date = (((d.getFullYear() - 1980) & 127) << 9) | (((d.getMonth() + 1) & 15) << 5) | (d.getDate() & 31);
  return { time: time, date: date };
}
async function buildZip(entries, onProgress) {
  var enc = new TextEncoder();
  var parts = [], central = [], offset = 0, done = 0;
  for (var i = 0; i < entries.length; i++) {
    var e = entries[i];
    var crc = await crcOfBlob(e.blob);
    var buf = { length: e.blob.size };
    var nameB = enc.encode(e.path);
    var dt = dosDateTime(e.date || new Date());

    var lh = new Uint8Array(30 + nameB.length);
    var dv = new DataView(lh.buffer);
    dv.setUint32(0, 0x04034b50, true);
    dv.setUint16(4, 20, true);
    dv.setUint16(6, 0x0800, true);
    dv.setUint16(8, 0, true);
    dv.setUint16(10, dt.time, true);
    dv.setUint16(12, dt.date, true);
    dv.setUint32(14, crc, true);
    dv.setUint32(18, buf.length, true);
    dv.setUint32(22, buf.length, true);
    dv.setUint16(26, nameB.length, true);
    dv.setUint16(28, 0, true);
    lh.set(nameB, 30);
    parts.push(lh, e.blob);

    var ch = new Uint8Array(46 + nameB.length);
    var cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, dt.time, true);
    cv.setUint16(14, dt.date, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, buf.length, true);
    cv.setUint32(24, buf.length, true);
    cv.setUint16(28, nameB.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    ch.set(nameB, 46);
    central.push(ch);

    offset += lh.length + buf.length;
    done++;
    if (onProgress) onProgress(done, entries.length);
  }
  var centralSize = 0;
  for (var j = 0; j < central.length; j++) centralSize += central[j].length;
  var end = new Uint8Array(22);
  var ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);
  return new Blob(parts.concat(central, [end]), { type: 'application/zip' });
}

/* ---------------- index text ---------------- */
function buildIndexText() {
  var L = [];
  var folder = pkgFolderName();
  L.push('باكدج سلامة الموقع');
  L.push('==================');
  L.push('الفولدر: ' + folder);
  L.push('رقم الموقع: ' + (state.meta.siteName || '-'));
  L.push('المحافظة: ' + (state.meta.gov || '-'));
  L.push('النشاط: ' + (state.meta.activity || '-'));
  L.push('المقاول: ' + (state.meta.contractor || '-'));
  L.push('القسم: ' + (state.meta.section || '-'));
  L.push('نوع الموقع: ' + (state.meta.type || '-'));
  L.push('تاريخ الموقع: ' + fmtDate(state.meta.date || todayISO()));
  L.push('مسؤول السلامة: ' + (state.meta.officer || '-'));
  L.push('السواق: ' + (state.meta.driver || '-'));
  L.push('رقم اللوحة: ' + (state.meta.plate || '-'));
  L.push('تاريخ تجهيز الملف: ' + fmtDate(todayISO()) + ' ' + fmtTime(Date.now()));
  L.push('عدد الصور: ' + state.shots.length);
  L.push('الصور في الفولدرات عليها ختم التاريخ والساعة بس، وده الوقت اللي الصورة اتاخدت فيه من ساعة الجهاز.');
  L.push('الأصل من غير أي تعديل ولا قص ولا ضغط موجود في فولدر _Original بنفس المسار.');
  L.push('عمود sha256 هو بصمة الملف الأصلي، تقدر تتأكد بيها إن الصورة مااتعدلتش.');
  L.push('');

  L.push('عدد الصور في كل فولدر');
  L.push('----------------------');
  FOLDERS.forEach(function (f) {
    var n = state.shots.filter(function (s) { return s.folder === f; }).length;
    L.push(f + ': ' + n);
  });
  L.push('');

  L.push('قائمة الصور');
  L.push('-----------');
  FOLDERS.forEach(function (f) {
    var rows = state.shots.filter(function (s) { return s.folder === f; });
    if (!rows.length) return;
    L.push('');
    L.push('[' + f + ']');
    rows.sort(function (a, b) { return a.ts - b.ts; });
    var idx = 0;
    var seenStep = {};
    rows.forEach(function (s) {
      var st = stepById(s.stepId);
      if (!seenStep[s.stepId]) { seenStep[s.stepId] = true; idx = 0; }
      idx++;
      L.push('  ' + s.name + '  |  ' + (st ? st.title : 'خطوة قديمة') + '  |  ' + Helpers.stampText(s.ts) + '  |  ' + fmtSize(s.size) +
        (s.warn ? '  |  مش واضحة' : '') + (s.sha ? '  |  sha256 ' + s.sha : ''));
    });
  });
  L.push('');

  L.push('تقييم المخاطر (HOI-QHS-F99)');
  L.push('---------------------------');
  riskTextLines().forEach(function (l) { L.push(l); });
  L.push('');
  L.push('خطة طوارئ الموقع (F99)');
  L.push('----------------------');
  f99Lines().forEach(function (l) { L.push(l[0] + ': ' + (l[1] || '-')); });
  L.push('');

  L.push('المراجعة');
  L.push('--------');
  var any = false;
  STEPS.forEach(function (st) {
    skipFor(st.id).forEach(function (k) {
      any = true;
      L.push('[لا يوجد عمل] ' + st.folder + ' - ' + st.title + ': ' + k.label +
        '  |  ' + (state.meta.officer || '-') + '  |  ' + Helpers.stampText(k.ts));
    });
  });
  STEPS.forEach(function (st) {
    var n = countFor(st.id);
    if (n < st.min && !skipFor(st.id).length) {
      any = true;
      L.push('[ناقص] ' + st.folder + ' - ' + st.title + ' (' + n + '/' + st.min + ')');
    }
  });
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      if (ck[c.id] === false) { any = true; L.push('[مشكلة] ' + st.folder + ' - ' + st.title + ': ' + c.q + ' -> لا'); }
    });
  });
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) {
      if (ck[c.id] === undefined && countFor(st.id) > 0) { any = true; L.push('[متأكدش] ' + st.folder + ' - ' + st.title + ': ' + c.q); }
    });
  });
  if (!any) L.push('[تمام] كل الخطوات المطلوبة كاملة وكل التأكيدات تمام.');
  L.push('');

  L.push('ملاحظات');
  L.push('-------');
  var hasNote = false;
  STEPS.forEach(function (st) {
    if (state.notes[st.id] && state.notes[st.id].trim()) {
      hasNote = true;
      L.push(st.folder + ' - ' + st.title + ': ' + state.notes[st.id].trim());
    }
  });
  if (state.globalNote && state.globalNote.trim()) { hasNote = true; L.push('عام: ' + state.globalNote.trim()); }
  if (!hasNote) L.push('لا يوجد');
  L.push('');
  return L.join('\r\n');
}

/* ---------------- build / share ---------------- */
async function doBuild() {
  if (exportState.busy) return;
  exportState.busy = true; exportState.blob = null; exportState.err = '';
  render();
  var T0 = Date.now();
  function prog(txt, frac) {
    var bar = document.getElementById('expbar');
    var t = document.getElementById('exptext');
    if (bar) bar.style.width = Math.max(2, Math.min(100, Math.round(frac * 100))) + '%';
    if (t) t.textContent = txt;
  }
  try {
    prog('بنخلّص تجهيز الصور...', 0.02);
    await settlePending();
    await ensureExportAssets();
    await hoiLoad(['xlsx.js', 'pdf.js']);
    var folder = pkgFolderName();
    var entries = [];
    var idxBlob = new Blob([buildIndexText()], { type: 'text/plain;charset=utf-8' });
    entries.push({ path: folder + '/INDEX.txt', blob: idxBlob, date: new Date() });
    /* الإكسل والـPDF بيتبنوا مع بعض: ترميز الصفحات والصور بيشتغل على أكتر من نواة */
    var xlDone = false, pdfFrac = 0;
    function repProg() { prog('بنجهّز التقرير: إكسل ' + (xlDone ? '✓' : '...') + ' · PDF ' + Math.round(pdfFrac * 100) + '%', 0.05 + 0.5 * ((xlDone ? 0.3 : 0) + 0.7 * pdfFrac)); }
    repProg();
    var res = await Promise.all([
      buildReportXlsx().then(function (b) { xlDone = true; repProg(); return b; }),
      ReportPdf.build(function (f) { pdfFrac = f; repProg(); }).catch(function () { return null; }) /* لو الـPDF فشل، الزيب يكمل بالإكسل */
    ]);
    entries.push({ path: folder + '/REPORT.xlsx', blob: res[0], date: new Date() });
    try { var rp = await RiskPdf.build(); entries.push({ path: folder + '/RISK-ASSESSMENT.pdf', blob: rp, date: new Date() }); } catch (er) {}
    if (checklistOn()) {
      try { var kp = await F100Pdf.build(); entries.push({ path: folder + '/F100-CHECKLIST.pdf', blob: kp, date: new Date() }); } catch (er) {}
      try { entries.push({ path: folder + '/TBT.pdf', blob: await TBTFormPdf.build(), date: new Date() }); } catch (er) {}
      try { entries.push({ path: folder + '/DRIVER-EVAL.pdf', blob: await DriverEvalPdf.build(), date: new Date() }); } catch (er) {}
      try { entries.push({ path: folder + '/VEHICLE-CHECK.pdf', blob: await VehiclePdf.build(), date: new Date() }); } catch (er) {}
    }
    try { var fp = await F99Pdf.build(); entries.push({ path: folder + '/F99-EMERGENCY-PLAN.pdf', blob: fp, date: new Date() }); } catch (er) {}
    try { var sk = riskEnsure().f99.sketch; if (sk) entries.push({ path: folder + '/F99-SKETCH.png', blob: await (await fetch(sk)).blob(), date: new Date() }); } catch (er) {}
    if (res[1]) entries.push({ path: folder + '/REPORT.pdf', blob: res[1], date: new Date() });
    var ordered = [];
    FOLDERS.forEach(function (f) {
      state.shots.filter(function (s) { return s.folder === f; })
        .sort(function (a, b) { return a.ts - b.ts; })
        .forEach(function (s) { ordered.push(s); });
    });
    ordered.forEach(function (s) {
      entries.push({ path: folder + '/' + s.folder + '/' + s.name, blob: s.stamp || s.blob, date: new Date(s.ts) });
      entries.push({ path: folder + '/_Original/' + s.folder + '/' + s.name, blob: s.blob, date: new Date(s.ts) });
    });
    var zip = await buildZip(entries, function (d, total) {
      prog('بنجمع الملف ' + d + ' من ' + total, 0.55 + 0.45 * d / total);
    });
    var name = folder.replace(/\s+/g, '_') + '.zip';
    exportState.blob = zip;
    exportState.name = name;
    exportState.busy = false;
    exportState.ms = Date.now() - T0;
    render();
    toast('الملف جاهز');
  } catch (err) {
    exportState.busy = false;
    exportState.err = String(err && err.message || err);
    render();
    toast('حصلت مشكلة في تجهيز الملف');
  }
}

function zipFile() {
  return new File([exportState.blob], exportState.name, { type: 'application/zip' });
}

async function doShare() {
  if (!exportState.blob) return;
  if (await nativeShare(exportState.blob, exportState.name, 'application/zip')) { toast('اتبعت'); return; }
  toast('المشاركة مش متاحة هنا، بننزّل الملف');
  doDownload();
}

function doDownload() {
  if (!exportState.blob) return;
  if (window.Hoimea && window.Hoimea.stageBegin) { nativeSave(); return; }
  var url = URL.createObjectURL(exportState.blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = exportState.name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 4000);
}

/* الحفظ على التليفون من جوه تطبيق أندرويد: الزيب كبير (ممكن يوصل 40 ميجا)
   فبيتبعت للتطبيق على أجزاء، والتطبيق بيحفظه في فولدر Downloads ويرجع المسار. */
async function nativeSave() {
  if (exportState.saving) return;
  exportState.saving = { done: 0, total: exportState.blob.size };
  exportState.savedPath = '';
  render();
  var token = await stageBlob(exportState.blob, exportState.name, function (done, total) {
    exportState.saving = { done: done, total: total };
    var pct = Math.round(done / total * 100);
    var bar = document.getElementById('savebar');
    var txt = document.getElementById('savetext');
    if (bar) bar.style.width = pct + '%';
    if (txt) txt.textContent = 'بنحفظ الملف ' + pct + '%';
  });
  exportState.saving = null;
  if (!token) {
    render();
    toast('مش قادر أحفظ الملف، جرّب زر واتساب');
    return;
  }
  var path = window.Hoimea.stageSaveToDownloads(token, exportState.name);
  if (path) {
    exportState.savedPath = path;
    render();
    toast('الملف اتحفظ في ' + path);
    return;
  }
  render();
  if (window.Hoimea.needsPermission && window.Hoimea.needsPermission()) {
    toast('وافق على إذن التخزين والملف هيتحفظ لوحده');
  } else {
    toast('مش قادر أحفظ الملف، جرّب زر واتساب');
  }
}
window.__saved = function (p) {
  exportState.savedPath = p || '';
  render();
  toast('الملف اتحفظ في Downloads');
};
window.__saveFailed = function () {
  toast('مش قادر أحفظ الملف، جرّب زر واتساب');
};



/* إرسال تقرير الإكسل لوحده (خفيف، بالصور جوّاه) على السيرفر عشان يوصل للمسؤول */
/* رفع التقرير: XHR عشان نعرف نسبة الرفع الحقيقية، ومهلة واضحة بدل انتظار مالوش آخر */
var SEND_STALL_MS = 15000, SEND_REPLY_MS = 45000, SEND_MAX_MS = 150000;
function sendProg(msg, pct) {
  state.sendMsg = msg; if (pct != null) state.sendPct = pct;
  var t = document.getElementById('sendtxt'), b = document.getElementById('sendbar');
  if (t) t.textContent = msg;
  if (b && pct != null) b.style.width = pct + '%';
}
function postReport(url, fd, headers) {
  return new Promise(function (resolve, reject) {
    var x = new XMLHttpRequest(), t0 = Date.now(), lastMove = Date.now(), upDone = false, finished = false, timer;
    function end(fn, v) { if (finished) return; finished = true; clearInterval(timer); fn(v); }
    x.open('POST', url);
    Object.keys(headers).forEach(function (k) { x.setRequestHeader(k, headers[k]); });
    x.upload.onprogress = function (e) {
      lastMove = Date.now();
      if (e.lengthComputable && e.total) {
        var mb = function (n) { return (n / 1048576).toFixed(1); };
        sendProg('بنرفع الملف: ' + mb(e.loaded) + ' من ' + mb(e.total) + ' ميجا', 20 + Math.round(70 * e.loaded / e.total));
      }
    };
    x.upload.onload = function () { upDone = true; lastMove = Date.now(); sendProg('الملف وصل السيرفر، بيتبعت لمسؤول السلامة...', 92); };
    x.onload = function () { end(resolve, x); };
    x.onerror = function () { end(reject, { kind: 'net' }); };
    x.onabort = function () { end(reject, { kind: 'abort' }); };
    timer = setInterval(function () {
      var now = Date.now();
      if (now - t0 > SEND_MAX_MS || now - lastMove > (upDone ? SEND_REPLY_MS : SEND_STALL_MS)) {
        var k = upDone ? 'noreply' : 'stall';
        end(reject, { kind: k }); try { x.abort(); } catch (e) {}
      }
    }, 1000);
    x.send(fd);
  });
}
/* فحص سريع للنت قبل الإرسال: طلب صغير على السيرفر من غير كود */
function pingServer(ms) {
  return new Promise(function (resolve) {
    var x = new XMLHttpRequest(), t0 = Date.now(), done = false;
    function fin(ok) { if (done) return; done = true; resolve({ ok: ok, ms: Date.now() - t0 }); }
    x.open('GET', CONFIG.uploadUrl + '?ping=1&_=' + Date.now());
    x.timeout = ms;
    x.onload = function () { fin(x.status >= 200 && x.status < 300); };
    x.onerror = function () { fin(false); };
    x.ontimeout = function () { fin(false); };
    x.send();
  });
}
function newSendId() {
  var a = new Uint8Array(12);
  try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < 12; i++) a[i] = Math.floor(Math.random() * 256); }
  return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
}
/* ---- ملخص التقرير للوحة المتابعة: بيتبعت مع نفس الطلب، مش بيغيّر التقرير نفسه ---- */
function sendSummary() {
  var notes = [];
  STEPS.forEach(function (st) {
    var t = String(state.notes[st.id] || '').trim();
    if (t) notes.push({ s: st.folder + ' - ' + st.title, t: t.slice(0, 600) });
  });
  var g = String(state.globalNote || '').trim();
  if (g) notes.push({ s: 'ملاحظة عامة', t: g.slice(0, 600) });
  var issues = [];
  STEPS.forEach(function (st) {
    var ck = state.checks[st.id] || {};
    (st.checks || []).forEach(function (c) { if (ck[c.id] === false) issues.push(c.q); });
  });
  if (checklistOn()) ckAll().forEach(function (x) { if (ckEnsure().a[x.k] === 'bad') issues.push('F100 ' + x.k + ' ' + x.ar + ' - ' + String(ckEnsure().c[x.k] || '').trim().slice(0, 120)); });
  return {
    site: String(state.meta.siteName || '').trim().slice(0, 30),
    section: state.meta.section || '',
    photos: state.shots.length,
    missing: missingSteps().length,
    notes: notes,
    issues: issues
  };
}

/* ---- إرسال تلقائي لما النت يرجع ----
   التقرير بيتحفظ على التليفون بنفس رقم الإرسال، فلو المحاولة كانت وصلت
   السيرفر والرد ضاع، المحاولة الجديدة بترجع "وصل" من غير ما يتبعت مرتين. */
var PEND_KEY = 'pendingSend';
var OB = 'outbox';
var pendTimer = null;
function pkgSig() {
  var first = state.shots.length ? state.shots[0].ts : 0;
  return [state.shots.length, first, String(state.meta.siteName || ''), String(state.meta.date || '')].join('|');
}
function pendView(item) {
  return item ? { at: item.at, tries: item.tries || 0, name: item.name, size: item.blob ? item.blob.size : 0 } : null;
}
async function outboxRefresh() {
  var items = [];
  try { items = await idbGetAll(OB); } catch (e) { items = []; }
  items = (items || []).filter(function (x) { return x && x.id && x.blob; });
  items.sort(function (a, b) { return (a.at || 0) - (b.at || 0); });
  state.outbox = items;
  state.pending = items.length ? pendView(items[0]) : null;
  return items;
}
/* حفظ التقرير على الجهاز. بيرجّع {ok:false, why:'space'} لو المساحة مش كفاية */
async function outboxAdd(item) {
  if (!item || !item.id) item = Object.assign({}, item, { id: newSendId() });
  var need = (item.blob && item.blob.size ? item.blob.size : 0) + 1048576;
  try {
    if (navigator.storage && navigator.storage.estimate) {
      var est = await navigator.storage.estimate();
      var quota = Number(est.quota || 0), usage = Number(est.usage || 0);
      if (quota && (quota - usage) < need) return { ok: false, why: 'space' };
    }
  } catch (e) {}
  var ok = false;
  try { ok = await idbPut(OB, item); } catch (e) { ok = false; }
  if (!ok) return { ok: false, why: 'space' };
  await outboxRefresh();
  startPendTimer();
  return { ok: true };
}
async function outboxDel(id) {
  try { await idbDel(OB, id); } catch (e) {}
  await outboxRefresh();
}
function startPendTimer() {
  if (pendTimer) return;
  pendTimer = setInterval(function () { flushOutbox(false); }, 45000);
}
async function loadOutbox() {
  /* ترحيل التقرير الواحد القديم لو كان محفوظ من نسخة أقدم */
  try {
    var old = await idbGet('kv', PEND_KEY);
    if (old && old.id && old.blob) { await idbPut(OB, old); await idbDel('kv', PEND_KEY); }
  } catch (e) {}
  var items = await outboxRefresh();
  if (items.length) startPendTimer();
  return items;
}
function obNetish(e) {
  var k = e && e.kind;
  return k === 'weaknet' || k === 'net' || k === 'stall' || k === 'noreply' || k === 'abort' ||
    (k === 'http' && (e.status >= 500 || e.status === 408 || e.status === 429));
}
function obWhy(e) {
  if (e && e.kind === 'http') return 'السيرفر رد بكود ' + e.status;
  if (e && e.kind) return String(e.kind);
  return 'خطأ غير معروف';
}
/* بيمشي على الطابور واحد ورا التاني. manual = المستخدم دوس بنفسه، وonlyId = تقرير واحد بس */
async function flushOutbox(manual, onlyId) {
  if (state.sending) return;
  var items = await outboxRefresh();
  if (!items.length) { render(); return; }
  if (navigator.onLine === false) {
    if (manual) toast('النت لسه واصل مش شغال - هيحاول لوحده');
    return;
  }
  var todo = items.filter(function (it) { return onlyId ? it.id === onlyId : (manual || !it.failed); });
  if (!todo.length) { if (manual) toast('التقرير ده فشل قبل كده - دوس ارفع دلوقتي جوه الكارت'); return; }
  state.sending = true; state.sendErr = ''; render();
  var sentOk = 0, stopped = false;
  for (var i = 0; i < todo.length; i++) {
    var it = todo[i];
    state.sendMsg = 'بنرفع ' + (i + 1) + ' من ' + todo.length + ' — ' + (it.site || 'تقرير') + (it.date ? ' — ' + it.date : '');
    state.sendPct = 20; render();
    try {
      var fd = new FormData();
      fd.append('file', new File([it.blob], it.name, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      fd.append('site', it.site || '');
      fd.append('officer', it.officer || '');
      fd.append('date', it.date || todayISO());
      if (it.summary) fd.append('summary', it.summary);
      var res = await postReport(CONFIG.uploadUrl + '?report=1', fd, { 'x-app-ver': APP_VER, 'x-send-id': it.id });
      if (res.status < 200 || res.status >= 300) throw { kind: 'http', status: res.status };
      try { await storeSentFile(it.blob, it.name, it.site || '', it.officer || '', it.date || todayISO()); } catch (e3) {}
      var same = pkgSig() === it.sig;
      await outboxDel(it.id);
      sentOk++;
      if (same) { try { await finishPackage('sent'); } catch (e2) {} }
      toast('اتبعت: ' + (it.site || 'تقرير') + (it.date ? ' — ' + it.date : ''));
    } catch (e) {
      it.tries = (it.tries || 0) + 1;
      it.lastTry = Date.now();
      if (obNetish(e)) {
        try { await idbPut(OB, it); } catch (er) {}
        stopped = true;
        break;
      }
      it.failed = true;
      it.err = obWhy(e);
      try { await idbPut(OB, it); } catch (er) {}
    }
  }
  state.sending = false;
  state.sendPct = 100;
  await outboxRefresh();
  render();
  if (sentOk) toast(sentOk === 1 ? 'التقرير اللي كان مستني اتبعت' : (sentOk + ' تقارير اتبعتوا'));
  else if (stopped && manual) toast('لسه مش قادر يبعت - هيحاول لوحده تاني');
}

/* بوابة الإرسال: الفيزيكال لازم اعتماد RA/EP، والريموت التقرير 2 لازم اعتماد التقرير 1 */
async function revGateOk() {
  var mode = state.mode || 'physical';
  try {
    var j = await revFetch('?site=1&pkg=' + encodeURIComponent(apprPkgId()));
    if (!j || !j.ok) return { ok: true, why: '' };   /* لو السيرفر مش متاح مانقفلش الشغل */
    if (mode === 'physical') {
      var ra = j.ra && j.ra.status === 'approved', ep = j.ep && j.ep.status === 'approved';
      if (!ra || !ep) return { ok: false, why: 'وضع فيزيكال: التقرير مايتبعتش قبل ما مسؤول السلامة يعتمد تقييم المخاطر وخطة الطوارئ.' };
    } else {
      var pk = j.package && j.package.status === 'approved';
      if (!pk) return { ok: false, why: 'وضع ريموت: التقرير 2 مايتبعتش قبل ما الإدارة تعتمد التقرير 1.' };
    }
    return { ok: true, why: '' };
  } catch (e) { return { ok: true, why: '' }; }
}

async function doSendReport() {
  if (state.sending || !CONFIG.uploadUrl) return;
  /* إيصال الإرسال: لو التقرير ده وصل تيليجرام قبل كده، مش بنبعته تاني من غير تأكيد صريح من المستخدم */
  var _rec0 = await receiptGet();
  if (_rec0 && _rec0.saved !== 'ok' && !state.sendAgainOk) {
    state.sending = false;
    state.sendErr = 'التقرير ده اتبعت خلاص لمسؤول السلامة. الناقص نسخة السيرفر بس، فاضغط «احفظ نسخة السيرفر تاني». ولو عايز تبعت تقرير جديد خالص، ده محتاج تأكيد منك.';
    state.sendErrTitle = 'اتبعت خلاص — مش هنبعته تاني';
    state.needSendAgain = true;
    render();
    return;
  }
  state.sendAgainOk = false;
  state.sending = true;
  state.sendErr = ''; state.sendErrTitle = '';
  state.sendMsg = 'بنجهّز التقرير...'; state.sendPct = 3;
  render();
  var tAll = Date.now();
  var sendId = newSendId();
  try {
    var gate = await revGateOk();
    if (!gate.ok) { state.sending = false; state.sendErr = gate.why; render(); toast('مش هينفع يتبعت دلوقتي'); return; }
    await settlePending();
    sendProg('بنخلّص تجهيز الصور...', 8);
    await ensureExportAssets();
    sendProg('بنجهّز ملف الإكسل...', 14);
    await hoiLoad(['xlsx.js']);
    var revSite = null;
    try { revSite = (revState().site && revState().site.pkg === apprPkgId()) ? revState().site : null; } catch (e) {}
    var approvalOnly = (state.mode === 'remote') && !(revSite && revSite.package && revSite.package.status === 'approved');
    var blob = await buildReportXlsx({ mode: state.mode || 'physical', approvalOnly: approvalOnly });
    var nm = 'REPORT-' + pkgFolderName().replace(/\s+/g, '_') + '.xlsx';
    if (!HOIAUTH()) throw { kind: 'http', status: 401 };
    var siteField = ((state.meta.siteName || '') + ' ' + (state.meta.section || '')).trim();
    var summaryJson = JSON.stringify(sendSummary());
    sendProg('بنتأكد من النت...', 18);
    var pg = await pingServer(6000);
    if (!pg.ok) { sendProg('النت ضعيف جدًا، بنجرب تاني...', 18); pg = await pingServer(6000); }
    if (!pg.ok) throw { kind: 'weaknet' };
    if (pg.ms > 2500) sendProg('النت بطيء، الإرسال ممكن ياخد وقت...', 20);
    var res = null, tries = 2;
    for (var attempt = 1; attempt <= tries; attempt++) {
      var fd2 = new FormData();
      fd2.append('file', new File([blob], nm, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      fd2.append('site', siteField);
      fd2.append('officer', state.meta.officer || '');
      fd2.append('date', state.meta.date || todayISO());
      fd2.append('summary', summaryJson);
      sendProg(attempt > 1 ? 'الرفع وقف، بنحاول تاني على اتصال جديد...' : 'بنرفع الملف...', 20);
      try {
        res = await postReport(CONFIG.uploadUrl + '?report=1', fd2, { 'x-app-ver': APP_VER, 'x-send-id': sendId });
        break;
      } catch (e2) {
        if (attempt >= tries || !e2 || e2.kind === 'http') throw e2;
      }
    }
    if (res.status === 401) await noteAuthRefused({ status: 401, clone: function () { return { json: function () { return Promise.resolve({}); }, text: function () { return Promise.resolve(res.responseText || ''); } }; }, json: function () { return Promise.resolve({}); }, text: function () { return Promise.resolve(res.responseText || ''); } });
    if (res.status < 200 || res.status >= 300) throw { kind: 'http', status: res.status };
    state.sentAt = Date.now();
    /* إيصال الإرسال (بيتحفظ على التليفون): أي إعادة محاولة بعد كده بتحفظ نسخة السيرفر بس */
    await receiptSet({ id: sendId, name: nm, site: siteField, officer: state.meta.officer || '', date: state.meta.date || todayISO(), at: Date.now(), saved: 'pending', blob: blob, pkgId: apprPkgId() });
    sendProg('بنحفظ نسخة من التقرير على السيرفر...', 92);
    /* نسخة السيرفر: محاولة + إعادتين. لو فشلت، المستخدم لازم يعرف وميتقالوش «تم» */
    var savedOk = await storeSentFile(blob, nm, siteField, state.meta.officer || '', state.meta.date || todayISO());
    state.pkgSaved = savedOk ? 'ok' : 'failed';
    if (state.sentReceipt) { state.sentReceipt.saved = savedOk ? 'ok' : 'failed'; await receiptSet(state.sentReceipt); }
    /* نفس الملف اللي اتبعت بنحفظ نسخة منه على السيرفر كمان، عشان يبقى قابل للتنزيل بعدين */
    if ((state.mode || 'physical') === 'physical' && revRole() === 'safety') {
      try { await revFetch('?submit=1', { method: 'POST', body: { kind: 'package', pkg: apprPkgId(), site: (state.meta.siteName || ''), section: (state.meta.section || ''), officer: (state.meta.officer || ''), mode: 'physical', data: { shots: state.shots.length, steps: STEPS.length, completed_by: 'safety', photos: pkgThumbs(), saved: state.pkgSaved } } }); } catch (e) {}
    }
    state.sending = false;
    exportState.sendMs = Date.now() - tAll;
    if (!savedOk) {
      /* التقرير وصل تليجرام بس نسخة السيرفر فشلت: مفيش «تم»، والباكدج بيفضل مفتوح عشان يتبعت تاني */
      state.sendErr = 'التقرير اتبعت بس محفوظش على السيرفر. متمسحش الصور من التليفون وابعتلي تاني.';
      state.sendErrTitle = 'اتبعت بس مش محفوظ';
      state.sendPct = 100;
      render();
      return;
    }
    await receiptClear();
    var closed = await finishPackage('sent');
    toast(closed ? 'التقرير اتبعت - الباكدج اتقفل وبدأت واحد جديد' : 'التقرير اتبعت');
  } catch (e) {
    state.sending = false;
    var k = e && e.kind;
    var netish = k === 'weaknet' || k === 'net' || k === 'stall' || k === 'noreply' || k === 'abort' ||
      (k === 'http' && (e.status >= 500 || e.status === 408 || e.status === 429));
    if (netish && CONFIG.uploadUrl) {
      /* الشبكة قطعت: التقرير بيتحفظ على التليفون وهيبعت لوحده أول ما ترجع */
      var q = await outboxAdd({
        id: sendId, name: nm, blob: blob, site: siteField, officer: state.meta.officer || '',
        date: state.meta.date || todayISO(), summary: summaryJson,
        sig: pkgSig(), at: Date.now(), tries: 0
      });
      if (!q.ok) {
        state.sendErr = 'مساحة الجهاز خلصت، فالتقرير مش اتحفظ على التليفون. نزّل الملف من زر «نزّل الملف على التليفون» أو فضّي مساحة وجرّب تاني.';
        render();
        toast('مساحة الجهاز خلصت - التقرير مش اتحفظ');
        return;
      }
      state.sendErr = 'النت قطع قبل ما التقرير يوصل. التقرير محفوظ على التليفون وهيبعت لوحده أول ما الشبكة ترجع.';
      render();
      toast('التقرير محفوظ على التليفون - هيبعت لوحده لما النت يرجع');
      return;
    }
    var why = '';
    if (e && e.kind === 'http') why = 'السيرفر رد بكود ' + e.status;
    else if (e && e.kind === 'abort') why = 'الاتصال اتقفل قبل ما يخلص';
    else if (e && (e.message || e.name)) why = String(e.name || '') + ': ' + String(e.message || '').slice(0, 140);
    else if (e && e.kind) why = String(e.kind);
    try { console.error('send failed', e); window.__lastSendErr = why; } catch (x) {}
    if (e && e.status === 401) {
      state.sendErr = 'الجلسة انتهت أو مش مسجّل دخول. اعمل دخول تاني من زر الحساب.';
    } else if (e && e.kind === 'http' && e.status === 413) {
      state.sendErr = 'التقرير كبير على السيرفر (413). قلل عدد الصور أو ابعت من التليفون. (' + why + ')';
    } else if (e && e.kind === 'http') {
      state.sendErr = 'السيرفر رفض التقرير. (' + why + ') ابعت للدعم الرقم ده.';
    } else {
      state.sendErr = 'التقرير مش اتجهّز أو اتقطع قبل الإرسال. جرّب تاني. السبب: ' + (why || 'غير معروف');
    }
    render();
    toast('التقرير مش اتبعت');
  }
}

/* رفع الباكدج على السيرفر (بيشتغل بس لو CONFIG.uploadUrl متظبط) */
async function doUpload() {
  if (!exportState.blob || !CONFIG.uploadUrl) return;
  try {
    toast('بنرفع الباكدج...');
    var fd = new FormData();
    fd.append('file', new File([exportState.blob], exportState.name, { type: 'application/zip' }));
    fd.append('site', ((state.meta.siteName || '') + ' ' + (state.meta.section || '')).trim());
    fd.append('officer', state.meta.officer || '');
    fd.append('date', state.meta.date || todayISO());
    fd.append('pkg', apprPkgId());
    var res = await fetch(CONFIG.uploadUrl, {
      method: 'POST',
      headers: { 'x-app-ver': APP_VER },
      body: fd
    });
    if (res.status === 401) await noteAuthRefused(res);
    if (res.status === 403) { toast('صور الشغل محتاجة اعتماد فريق السلامة الأول'); throw new Error('approval'); }
    if (!res.ok) throw new Error('http ' + res.status);
    state.uploaded = true;
    render();
    toast('الباكدج اترفع');
  } catch (e) {
    toast('الرفع فشل - نزّل الملف وابعته');
  }
}




/* تخزين نسخة من الملف اللي اتبعت على سيرفر الشركة (باكدج) — لو فشل مش بيأثر على الإرسال */
/* ---------------- إيصال الإرسال + إعادة حفظ نسخة السيرفر بس ---------------- */
var RECEIPT_KEY = 'sentReceipt';
var SAVED_FAIL_MSG = 'التقرير اتبعت بس محفوظش على السيرفر. متمسحش الصور من التليفون، واضغط «احفظ نسخة السيرفر تاني».';

async function receiptSet(rec) {
  state.sentReceipt = rec || null;
  try { if (rec) await idbPut('kv', rec, RECEIPT_KEY); else await idbDel('kv', RECEIPT_KEY); } catch (e) {}
}
async function receiptGet() {
  if (state.sentReceipt && state.sentReceipt.blob) return state.sentReceipt;
  try {
    var r = await idbGet('kv', RECEIPT_KEY);
    if (r && r.blob) { state.sentReceipt = r; return r; }
  } catch (e) {}
  return null;
}
async function receiptClear() {
  state.sentReceipt = null;
  state.needSendAgain = false;
  state.sendAgainOk = false;
  try { await idbDel('kv', RECEIPT_KEY); } catch (e) {}
}

/* الزرار بعد فشل نسخة السيرفر: بيعيد الحفظ بس — مفيش إرسال تاني لتيليجرام */
async function retrySaveOnly() {
  if (state.sending) return;
  var rec = await receiptGet();
  if (!rec || !rec.blob) {
    state.sending = false;
    state.sendErr = 'مش لاقي الملف اللي اتبعت على التليفون، فمش هينفع نحفظ نسخة السيرفر لوحده. لو عايز تبعت تقرير تاني لمسؤول السلامة، ده محتاج تأكيد منك.';
    state.sendErrTitle = 'نسخة السيرفر لسه ناقصة';
    state.needSendAgain = true;
    render();
    return;
  }
  state.sending = true; state.sendErr = ''; state.sendErrTitle = '';
  state.sendMsg = 'بنحفظ نسخة من التقرير على السيرفر...'; state.sendPct = 92;
  render();
  var okSaved = false;
  try { okSaved = await storeSentFile(rec.blob, rec.name, rec.site, rec.officer, rec.date); } catch (e) { okSaved = false; }
  state.pkgSaved = okSaved ? 'ok' : 'failed';
  rec.saved = okSaved ? 'ok' : 'failed';
  await receiptSet(rec);
  if ((state.mode || 'physical') === 'physical' && revRole() === 'safety') {
    try { await revFetch('?submit=1', { method: 'POST', body: { kind: 'package', pkg: apprPkgId(), site: (state.meta.siteName || ''), section: (state.meta.section || ''), officer: (state.meta.officer || ''), mode: 'physical', data: { shots: state.shots.length, steps: STEPS.length, completed_by: 'safety', photos: pkgThumbs(), saved: state.pkgSaved } } }); } catch (e) {}
  }
  state.sending = false;
  if (!okSaved) {
    state.sendErr = SAVED_FAIL_MSG;
    state.sendErrTitle = 'اتبعت بس مش محفوظ';
    state.sendPct = 100;
    render();
    toast('لسه مش محفوظ على السيرفر');
    return;
  }
  await receiptClear();
  var closed = await finishPackage('sent');
  toast(closed ? 'التقرير اتبعت - الباكدج اتقفل وبدأت واحد جديد' : 'التقرير اتبعت');
}

async function storeSentFile(blob, name, site, officer, date) {
  if (!CONFIG.uploadUrl || !HOIAUTH() || navigator.onLine === false) return false;
  var body = blob, fname = name || 'REPORT.xlsx', mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (STORE_MODE === 'zip') {
    /* الباكدج الكامل: بنستخدم نفس مسار «جهّز الباكدج» */
    try {
      await doBuild();
      if (exportState.blob) { body = exportState.blob; fname = exportState.name || 'package.zip'; mime = 'application/zip'; }
    } catch (e) {}
  }
  if (!body) return false;
  /* محاولة أولى + إعادتين. أي فشل (نت/سيرفر) بيتعاد تاني قبل ما نعتبره فشل نهائي */
  var ATTEMPTS = 3;
  for (var attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      var fd = new FormData();
      fd.append('file', new File([body], fname, { type: mime }));
      fd.append('site', site || '');
      fd.append('officer', officer || '');
      fd.append('date', date || todayISO());
      var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var tm = ctl ? setTimeout(function () { try { ctl.abort(); } catch (e) {} }, 20000) : null;
      var res = await fetch(CONFIG.uploadUrl, {
        method: 'POST',
        headers: { 'x-app-ver': APP_VER },
        body: fd,
        signal: ctl ? ctl.signal : undefined
      });
      if (tm) clearTimeout(tm);
      if (res.ok) return true;
      if (res.status === 401) await noteAuthRefused(res);
      /* 413/4xx مش هتتحل بإعادة المحاولة */
      if (res.status >= 400 && res.status < 500 && res.status !== 408 && res.status !== 429) return false;
    } catch (e) {}
    if (attempt < ATTEMPTS) {
      sendProg('محفوظش على السيرفر — بنحاول تاني (' + attempt + '/' + (ATTEMPTS - 1) + ')...', 92);
      await new Promise(function (r) { setTimeout(r, 1200 * attempt); });
    }
  }
  return false;
}

/* ---- capture: native camera in the APK, file input in the browser ---- */
function startCapture(stepId) {
  $cam.setAttribute('data-step', stepId);
  $cam.value = '';
  try {
    if (window.Hoimea && window.Hoimea.capture) {
      window.Hoimea.capture(stepId);
      return;
    }
  } catch (e) {}
  $cam.click();
}
window.__nativePhoto = function (name, stepId) {
  var url = 'https://hoimea.local/__photo/' + encodeURIComponent(name);
  function done(blob) {
    if (!blob || !blob.size) throw new Error('empty');
    addFiles(stepId || state.stepId, [new File([blob], name, { type: 'image/jpeg' })]);
  }
  function viaBridge() {
    // fetch() can be blocked when the app runs from the hosted address; the
    // native bridge hands over the same untouched bytes
    var b64 = window.Hoimea && window.Hoimea.photoBase64 ? window.Hoimea.photoBase64(name) : '';
    if (!b64) throw new Error('nobridge');
    var bin = atob(b64), u8 = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    done(new Blob([u8], { type: 'image/jpeg' }));
  }
  fetch(url).then(function (r) { if (!r.ok) throw new Error('http'); return r.blob(); }).then(done)
    .catch(function () {
      try { viaBridge(); } catch (e) { toast('الصورة اتصورت بس مدخلتش التطبيق، جرّب تصوّر تاني'); }
    });
};
window.__camError = function (msg) {
  toast(msg || 'الكاميرا مش بتفتح - اسمح للتطبيق بالكاميرا من إعدادات التليفون');
};

/* زر الرجوع في تطبيق أندرويد */
window.__appBack = function () {
  if (state.preview || state.reject) { revokePreviewUrl(); state.preview = null; state.reject = null; render(); return true; }
  if (state.screen === 'ck') { state.screen = 'f99'; render(); return true; }
  if (state.screen === 'tbt') { state.screen = 'ck'; render(); return true; }
  if (state.screen === 'drv') { state.screen = 'tbt'; render(); return true; }
  if (state.screen === 'veh') { state.screen = 'drv'; render(); return true; }
  if (state.screen === 'step') { state.screen = 'steps'; render(); return true; }
  if (state.screen === 'archive') { state.screen = 'export'; render(); return true; }
  if (state.screen !== 'home') { state.screen = 'home'; render(); return true; }
  return false;
};

/* ---------------- boot ---------------- */
async function boot() {
  showLocalCopyNotice();
  window.addEventListener('online', function () { flushOutbox(false); });
  /* الرئيسية تترسم على طول قبل أي قراءة من التخزين، عشان الفتح يبقى فوري
     والصور والبيانات تتقرا في الخلفية وبعدها الشاشة تتحدّث */
  bindEvents();
  /* دخول جديد (حتى لو التطبيق كان فاتح): نبدأ من رئيسية الدور الجديد مش من شاشة الدور القديم */
  document.addEventListener('hoi:login', function () {
    state.rev = null;
    state.screen = 'home';
    render._role = undefined;
    render();
  });
  state.screen = 'home';
  render();
  var ok = await openDB();
  state.storageBlocked = !ok;
  if (ok) {
    state.storage = 'indexeddb';
    await loadCachedData();
    /* الوضع (فيزيكال/ريموت) بيفضل زي ما هو لو التطبيق اتقفل بالغلط واتفتح تاني */
    try {
      var md = await idbGet('kv', 'mode');
      if (md && (md.v === 'remote' || md.v === 'physical')) state.mode = md.v;
    } catch (e0) {}
    var ck = await idbGet('kv', 'code');
    var kv = await idbGet('kv', 'state');
    if (kv) {
      if (kv.meta) state.meta = Object.assign(state.meta, kv.meta);
      if (['Civil','Telecom','Other'].indexOf(state.meta.type) >= 0) {
        state.meta.section = state.meta.type;
        state.meta.type = 'RT';
      }
      if (!state.meta.section) state.meta.section = 'Civil';
      if (kv.checks) state.checks = kv.checks;
      if (kv.notes) state.notes = kv.notes;
      if (kv.skip) state.skip = kv.skip;
      if (kv.globalNote) state.globalNote = kv.globalNote;
      if (kv.risk) state.risk = kv.risk;
    }
    var shots = await idbGetAll('shots');
    var allShots = (shots || []).filter(function (s) { return s && s.blob; });
    var byId = {};
    allShots.forEach(function (s) { byId[s.id] = s; });
    var pkgKV = await idbGet('kv', 'pkg');
    var archKV = await idbGet('kv', 'archives');
    try { var _rc0 = await idbGet('kv', RECEIPT_KEY); if (_rc0 && _rc0.blob) state.sentReceipt = _rc0; } catch (eR) {}
    archives = Array.isArray(archKV) ? archKV : [];
    if (pkgKV && pkgKV.id && Array.isArray(pkgKV.shotIds)) {
      pkgState = { id: pkgKV.id, shotIds: pkgKV.shotIds.slice() };
    } else {
      // أول تشغيل بعد التحديث: الصور اللي على التليفون بتاعة الباكدج اللي شغال
      pkgState = { id: newPkgId(), shotIds: allShots.map(function (s) { return s.id; }) };
      persistPkg();
    }
    state.shots = pkgState.shotIds.map(function (id) { return byId[id]; }).filter(function (s) { return !!s; });
    var REMAP = { car_license:'car_licenses', driver_license:'car_licenses', };
    state.shots.forEach(function (s) { if (REMAP[s.stepId]) s.stepId = REMAP[s.stepId]; });
    state.shots.sort(function (a, b) { return a.ts - b.ts; });
  }
  if (!state.meta.date) state.meta.date = todayISO();
  riskBuildSteps(); riskEnsure(); riskSyncSteps();
  state.shots.forEach(function (s) { s.url = s.thumb || URL.createObjectURL(s.blob); });
  /* صور اتقفل التطبيق وهي لسه بتتجهّز: نكمّلها بدل ما تفضل من غير ختم أو بصمة */
  state.shots.forEach(function (s) { if (!s.stamp || !s.sha) finishShot(s, s.blob); });

  /* تقرير كان مستني الشبكة من مرة فاتت: بنعرضه وبنحاول تاني */
  var queued = await loadOutbox();
  /* لو المستخدم لسه على الرئيسية بنحدّثها بالصور والعدادات اللي اتقرت. لو راح لشاشة تانية منبقاش نلخبطه */
  if (state.screen === 'home') render(); else renderTop();
  if (queued && queued.length && navigator.onLine !== false) setTimeout(function () { flushOutbox(false); }, 2500);
  quietRefresh();
  if (HOIAUTH() && CONFIG.dataUrl && navigator.onLine !== false) {
    refreshData('ppe').then(function () { if (state.screen === 'ppe' || state.screen === 'matrix') render(); });
  }

  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol) && !window.Hoimea) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
}


window.onerror = function (msg, src, line) {
  try {
    toast('خطأ في التطبيق: ' + msg);
    var b = document.createElement('div');
    b.className = 'issue bad';
    b.style.margin = '8px';
    b.innerHTML = '<b>حصل خطأ</b>' + String(msg) + ' (سطر ' + line + ')';
    document.body.insertBefore(b, document.body.firstChild);
  } catch (e) {}
};

boot();

/* expose for testing */
window.__app = {
  state: state, STEPS: STEPS, buildZip: buildZip, buildIndexText: buildIndexText,
  render: render, addFiles: addFiles, pkgFolderName: pkgFolderName,
  buildReportHtml: buildReportHtml, buildReportText: buildReportText,
  Helpers: Helpers, buildReportXlsx: function () { return buildReportXlsx.apply(null, arguments); },
  go: function (s) { state.screen = s; render(); },
  settlePending: settlePending, matrixRecords: function () { return mxData(); },
  matrixUrl: CONFIG.dataUrl, appVer: APP_VER,
  finishPackage: finishPackage, restorePackage: restorePackage,
  archives: function () { return archives.slice(); }, pkgState: function () { return pkgState; }
};

function overlayHtml() {
  if (state.dlg) {
    return '<div class="overlay"><div class="ovcard">' +
      (state.dlg.msg ? '<div class="issue bad" style="margin-bottom:10px">' + esc(state.dlg.msg) + '</div>' : '') +
      '<div class="btn-row" style="margin-top:0"><button type="button" class="btn danger" data-act="dlg-ok" style="min-height:46px">' + esc(state.dlg.ok) + '</button></div>' +
      '<div class="btn-row"><button type="button" class="btn ghost" data-act="dlg-no" style="min-height:46px">' + esc(state.dlg.no) + '</button></div>' +
      '</div></div>';
  }
  if (state.reject) {
    var msg = state.reject.warn === 'blur' ? 'الصورة مهزوزة أو مش واضحة.' :
      (state.reject.warn === 'dark' ? 'الصورة ضلمة جداً.' : 'الصورة فيها إضاءة زيادة بتبيّض التفاصيل.');
    return '<div class="overlay"><div class="ovcard">' +
      '<div class="ovbad">✕</div>' +
      '<h2>الصورة مش واضحة</h2>' +
      '<p>' + msg + ' التطبيق مش هيحفظها. صوّرها تاني بثبات وفي إضاءة أحسن.</p>' +
      '<div class="btn-row"><button type="button" class="btn" data-act="retake">صوّر تاني</button></div>' +
      '<div class="btn-row"><button type="button" class="btn ghost" data-act="close-overlay">إلغاء</button></div>' +
      '</div></div>';
  }
  if (state.preview) {
    return '<div class="overlay"><div class="ovcard">' +
      '<img class="ovimg" src="' + state.preview.url + '" alt="">' +
      '<p class="okline">' + (state.preview.pending ? 'بنجهّز الصورة وحفظها...' : 'اتحفظت · <span class="mono">' + Helpers.stampText(state.preview.ts) + '</span>') + '</p>' +
      '<div class="btn-row"><button type="button" class="btn" data-act="close-overlay">تم</button></div>' +
      '</div></div>';
  }
  return '';
}

function viewHome() {
  var h = '';
  h += '<div class="home-hero">' +
    '<div class="home-by">By.Mohamed Sabry</div>' +
    '<div class="home-logo"><img src="icons/logo.png" alt="HOI MEA"></div>' +
    '<div class="home-hero-sub">Site Safety Package</div>' +
    '</div>';
  if (state.outbox && state.outbox.length) {
    h += '<div class="issue warn" style="margin:0 0 12px"><b>فيه ' + state.outbox.length + ' مستنيين النت</b>' +
      '<span>محفوظين على التليفون وهيبعتوا لوحدهم أول ما الشبكة ترجع.</span>' +
      '<button type="button" class="btn ghost" style="min-height:36px;margin-top:8px" data-nav="export">شوفهم</button></div>';
  }
  h += '<div class="tiles">';
  h += '<button type="button" class="tile" data-nav="matrix">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M10 4v16"/></svg></span><span class="tile-t">HOI Matrix</span>' +
    '<span class="tile-s">بيانات العاملين بالموقع</span></button>';
  h += '<button type="button" class="tile" data-nav="ppe">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 17a8 8 0 0 1 16 0"/><path d="M9 9a3 3 0 0 1 6 0"/><path d="M3 17h18"/></svg></span><span class="tile-t">HOI PPE</span>' +
    '<span class="tile-s">فحص العدة والمعدات</span></button>';
  h += '<button type="button" class="tile primary" data-nav="report-flow">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-2.5h5L16 7"/></svg></span><span class="tile-t">HOI Report</span>' +
    '<span class="tile-s">تقارير وصور المواقع</span></button>';
  h += '<button type="button" class="tile" data-nav="track">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg></span>' +
    '<span class="tile-t">HOI Live Location</span>' +
    '<span class="tile-s">متابعة العربيات بالمواقع</span></button>';
  h += '<button type="button" class="tile" data-nav="sites">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14 0 18M12 3c-3 3.5-3 14 0 18"/></svg></span>' +
    '<span class="tile-t">Sites Location</span>' +
    '<span class="tile-s">جميع أماكن المواقع</span></button>';
  h += '<button type="button" class="tile" data-nav="awareness">' +
    '<span class="tile-ico"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.2l5 2.8-5 2.8z"/></svg></span>' +
    '<span class="tile-t">HOI Awareness</span>' +
    '<span class="tile-s">فيديوهات التوعية</span></button>';
  h += '</div>';
  return h;
}


/* ---------------- data store (server + cache) ---------------- */
var DATA = { matrix: null, ppe: null };
function datasetFor(kind) {
  var cached = DATA[kind];
  if (cached && cached.records && cached.records.length) return cached;
  var seed = null;
  if (seed && seed.records) return { records: seed.records, updated: seed.updated || '', source: seed.source || '', seed: true };
  return { records: [], updated: '', source: '' };
}
async function persistData() {
  if (!db) return;
  await idbPut('kv', { matrix: DATA.matrix, ppe: DATA.ppe }, 'datasets');
}
async function loadCachedData() {
  var kv = await idbGet('kv', 'datasets');
  if (kv) { DATA.matrix = kv.matrix || null; DATA.ppe = kv.ppe || null; }
}
/* السيرفر بقى بيرفض الكود في الرابط: معناها النسخة اللي على التليفون قديمة */
async function noteAuthRefused(res) {
  try {
    var j = await res.json();
    if (j && j.error === 'auth moved to header') {
      state.needUpdate = true;
      render();
      return true;
    }
  } catch (e) {}
  return false;
}
async function refreshData(kind) {
  if (!CONFIG.dataUrl || !HOIAUTH()) return false;
  try {
    var res = await fetch(CONFIG.dataUrl + '?data=' + kind, { cache: 'no-store', headers: { 'x-app-ver': APP_VER } });
    if (res.status === 401 && await noteAuthRefused(res)) return false;
    if (!res.ok) return false;
    var j = await res.json();
    if (!j || !Array.isArray(j.records) || !j.records.length) return false;
    DATA[kind] = { records: j.records, updated: j.updated || '', source: j.source || '' };
    await persistData();
    return true;
  } catch (e) {
    return false;
  }
}

/* الجلسة: لما يكون فيه حساب مسجّل دخول، الكود الشخصي مش مطلوب */
function HOIAUTH() { try { return window.HOI && window.HOI.token ? window.HOI : null; } catch (e) { return null; } }

/* ---------------- HOI Matrix ---------------- */
// (كان هنا PIN محلي ثابت للشاشة - اتشال: مفيش بوابة محلية، الصلاحية على السيرفر)
var MX_LABELS = {
  'WAH-P':'WAH عملي','WAH-T':'WAH نظري','RA':'RA','FA':'First Aid','FF':'Fire Fighting','EC':'EC',
  'MCU':'MCU','PPE':'PPE inspect','Lifting':'Lifting','Scaffold':'Scaffold','NEBOSH':'NEBOSH',
  'OSHA':'OSHA','ISO45001':'ISO 45001','RDT':'RDT','Legal':'Legal'
};
function mxData() { return datasetFor('matrix').records || []; }
function mxToday() { return todayISO(); }
function mxDayDiff(dstr) {
  if (!dstr || !/^\d{4}-\d{2}-\d{2}$/.test(dstr)) return null;
  var a = new Date(dstr + 'T00:00:00'), b = new Date(mxToday() + 'T00:00:00');
  return Math.round((a - b) / 86400000);
}
function mxChip(k, v) {
  var lab = MX_LABELS[k] || k;
  var dd = mxDayDiff(v);
  if (dd === null) return '<span class="mx-chip done">' + esc(lab) + ' ✓</span>';
  var cls = dd < 0 ? 'bad' : (dd <= 60 ? 'soon' : 'ok');
  return '<span class="mx-chip ' + cls + '">' + esc(lab) + ' <bdi>' + esc(v) + '</bdi></span>';
}
var MX_CONTRACTORS = ['Cycle','Zamzam','Moon','DAM Telecom','Mobile Radio','Upper Telecom','Target','Smart Saluation','In-House Team'];
function mxFiltered() {
  var q = (state.matrix.q || '').trim().toLowerCase();
  var g = state.matrix.grp || 'all';
  return mxData().filter(function (r) {
    if (r.group !== 'Field team' && r.group !== 'Safety team') return false;
    if (g === 'field' && r.group !== 'Field team') return false;
    if (g === 'safety' && r.group !== 'Safety team') return false;
    if (g !== 'all' && g !== 'field' && g !== 'safety' && r.dept !== g) return false;
    if (state.matrix.contr && normContr(r.contractor) !== state.matrix.contr) return false;
    if (!q) return true;
    return (r.name + ' ' + r.cid + ' ' + r.nid + ' ' + r.title + ' ' + r.dept + ' ' + r.mob).toLowerCase().indexOf(q) >= 0;
  });
}
function mxCard(r) {
  var chips = '';
  for (var k in r.courses) {
    if (!r.courses[k]) continue;
    chips += mxChip(k, r.courses[k]);
  }
  var expired = 0;
  for (var k2 in r.courses) {
    var dd = mxDayDiff(r.courses[k2]);
    if (dd !== null && dd < 0) expired++;
  }
  return '<div class="mx-card">' +
    '<div class="mx-head"><span class="mx-name">' + esc(r.name) + '</span>' +
      '<span class="mx-st ' + (/active/i.test(r.status) ? 'ok' : 'off') + '">' + esc(r.status || '-') + '</span></div>' +
    '<div class="mx-sub">' + esc(r.title || '-') + ' · ' + esc(r.dept || '-') + ' · ' + esc(r.group) + '</div>' +
    '<div class="mx-ids">' +
      '<span>كود <b class="mono">' + esc(r.cid || '-') + '</b></span>' +
      (state.matrix.nid ? '<span>قومي <b class="mono">' + esc(r.nid || '-') + '</b></span>' : '') +
      (r.mob ? '<a href="tel:' + esc(r.mob) + '">' + esc(r.mob) + '</a>' : '') +
    '</div>' +
    (chips ? '<div class="mx-chips">' + chips + '</div>' : '<div class="mx-sub">مفيش كورسات مسجلة</div>') +
    (expired ? '<div class="mx-warn">' + expired + ' كورس منتهي</div>' : '') +
  '</div>';
}
function mxListHtml() {
  var list = mxFiltered();
  if (!list.length) return '<div class="card"><p>مفيش نتايج بالبحث ده.</p></div>';
  var h = '<div class="mx-count">' + list.length + ' من ' + mxData().filter(function (r) { return r.group === 'Field team' || r.group === 'Safety team'; }).length + '</div>';
  for (var i = 0; i < list.length; i++) h += mxCard(list[i]);
  return h;
}
function renderMatrixList() {
  var el = document.getElementById('mxlist');
  if (el) el.innerHTML = mxListHtml();
}


/* ============ مراجعة تقييم المخاطر وخطة الطوارئ ============ */
var REVIEW_URL = String(CONFIG.dataUrl || '').replace(/rapid-task\/?$/, 'review');
function revToken() { try { return localStorage.getItem('hoimea.token') || ''; } catch (e) { return ''; } }
function revRole() { try { return localStorage.getItem('hoimea.role') || ''; } catch (e) { return ''; } }
function revState() { if (!state.rev) state.rev = { items: null, busy: false, err: '', cur: null, site: null, comment: '' }; return state.rev; }
function revFetch(q, opts) {
  opts = opts || {};
  opts.headers = Object.assign({ 'x-user-token': revToken() }, opts.headers || {});
  if (opts.body && typeof opts.body !== 'string') {
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(opts.body);
  }
  return fetch(REVIEW_URL + q, opts).then(function (r) { return r.json().catch(function () { return { ok: false }; }); });
}
function revLoadList() {
  var r = revState(); r.busy = true; r.err = ''; render();
  revFetch('?list=1').then(function (j) {
    r.busy = false; r.items = (j && j.ok && j.items) || [];
    if (!j || !j.ok) r.err = (j && j.error) || 'مش عارفين نجيب اللستة';
    render();
  }).catch(function () { r.busy = false; r.err = 'مفيش اتصال'; render(); });
}
function revLoadSite() {
  var r = revState(); r.busy = true; render();
  revFetch('?site=1&pkg=' + encodeURIComponent(apprPkgId())).then(function (j) {
    r.busy = false; r.site = (j && j.ok) ? j : null; render();
  }).catch(function () { r.busy = false; render(); });
}
/* صورة كاملة لبيانات الموقع اللي الفريق دخّلها، بتروح مع الطلب عشان مسؤول السلامة يكمّل على نفس الداتا */
function siteSnapshot() {
  var v = vehEnsure(), d = drvEnsure(), t = tbtEnsure();
  return {
    meta: {
      siteName: state.meta.siteName || '', type: state.meta.type || '', gov: state.meta.gov || '',
      section: state.meta.section || '', activity: state.meta.activity || '', contractor: state.meta.contractor || '',
      date: state.meta.date || '', engineer: state.meta.engineer || '', team: state.meta.team || '',
      driver: state.meta.driver || '', plate: state.meta.plate || '', officer: state.meta.officer || ''
    },
    veh: { name: v.name || '', date: v.date || '', site: v.site || '', ctype: v.ctype || '', carno: v.carno || '', mgr: v.mgr || '', a: v.a || {}, notes: v.notes || {} },
    drv: { name: d.name || '', date: d.date || '', plate: d.plate || '', emp: d.emp || '', empid: d.empid || '', mobile: d.mobile || '', q: d.q || {}, c: d.c || {} },
    tbt: { site: t.site || '', date: t.date || '', time: t.time || '', incharge: t.incharge || '', subj: t.subj || '', comments: t.comments || '', att: (t.att || []).map(function (a) { return { n: a.n || '', id: a.id || '', d: a.d || '' }; }) }
  };
}

/* نسخ مصغّرة من صور الباكدج بتروح مع الطلب، عشان الإدارة تشوف الصور قبل ما تعتمد.
   بنبع أول 16 صورة بس (كل واحدة مصغّرة 320 بكسل) عشان الطلب يفضل صغير. */
function pkgThumbs() {
  var out = [];
  (state.shots || []).forEach(function (s) {
    if (out.length >= 16) return;
    var t = s.thumb || '';
    if (!t || t.indexOf('data:image/') !== 0) return;
    var st = stepById(s.stepId);
    out.push({ s: (st && st.title) || s.folder || '', n: s.name || '', t: t });
  });
  return out;
}

function revPayload(kind) {
  var payload;
  if (kind === 'ra') {
    var rr = riskEnsure();
    var ans = RISK_ITEMS.map(function (it, i) { return riskAnswer(i); });
    /* ملاحظات البنود مش موجودة في الفورم؛ rr.t دي طوابع وقت الإجابة فمش بتتبعت */
    var txt = RISK_ITEMS.map(function () { return ''; });
    payload = { risks: riskFormRows(), note: (state.globalNote || '').trim(), ans: ans, txt: txt, site: siteSnapshot() };
  } else if (kind === 'ep') {
    var f = riskEnsure().f99, ff = {};
    ['hospital', 'rescue', 'evac', 'firstaid', 'fire', 'assembly', 'dist', 'eta', 'map', 'phone'].forEach(function (k) { ff[k] = f[k] == null ? '' : f[k]; });
    payload = { lines: f99Lines(), f99: ff };
  } else {
    payload = { shots: state.shots.length, steps: STEPS.length, mode: state.mode || 'physical', done_at: new Date().toISOString() };
  }
  return payload;
}

function revSubmit(kind) {
  var r = revState();
  if (r.busy) return Promise.resolve(false);
  var payload = revPayload(kind);
  r.busy = true; render(); toast('بنبعت للمراجعة...');
  return revFetch('?submit=1', { method: 'POST', body: {
    kind: kind, pkg: apprPkgId(), site: (state.meta.siteName || ''), section: (state.meta.section || ''),
    officer: (state.meta.officer || ''), data: payload, mode: state.mode || 'physical'
  } }).then(function (j) {
    r.busy = false;
    toast(j && j.ok ? 'اتبعت للمراجعة' : ('مش اتبعت: ' + ((j && j.error) || 'خطأ')));
    revLoadSite();
    return !!(j && j.ok);
  }).catch(function () { r.busy = false; toast('مفيش اتصال'); render(); return false; });
}

/* فريق الميدان: يطلب اعتماد مسؤول السلامة (تقييم المخاطر + خطة الطوارئ) وبعدها بيقف */
function revAskApproval() {
  var r = revState();
  if (r.busy) return;
  var send = function (kind) {
    return revFetch('?submit=1', { method: 'POST', body: {
      kind: kind, pkg: apprPkgId(), site: (state.meta.siteName || ''), section: (state.meta.section || ''),
      officer: (state.meta.officer || ''), data: revPayload(kind), mode: state.mode || 'physical'
    } });
  };
  r.busy = true; render(); toast('بنبعت للمراجعة...');
  send('ra').then(function () { return send('ep'); }).then(function (j) {
    r.busy = false;
    toast(j && j.ok ? 'اتبعت لمسؤول السلامة — مستني الاعتماد' : 'مش اتبعت — جرّب تاني');
    revLoadSite();
  }).catch(function () { r.busy = false; toast('مفيش اتصال'); render(); });
}

/* مسؤول السلامة بيكمل على نفس البيانات المعتمدة: بنرجّع تقييم المخاطر وخطة الطوارئ من البند المعتمد */
function revRestore(item) {
  var pkg = (item && item.pkg) || apprPkgId();
  return revFetch('?site=1&pkg=' + encodeURIComponent(pkg)).then(function (j) {
    var r = riskEnsure();
    try {
      var ra = j && j.ok && j.ra && j.ra.data;
      if (ra && ra.ans && ra.ans.length) {
        for (var i = 0; i < RISK_ITEMS.length && i < ra.ans.length; i++) {
          if (ra.ans[i]) r.a[i + 1] = ra.ans[i];
          /* ra.txt القديمة كانت طوابع وقت — مش بنكتبها في خريطة الوقت */
        }
      }
      var ep = j && j.ok && j.ep && j.ep.data;
      if (ep && ep.f99) {
        Object.keys(ep.f99).forEach(function (k) { if (ep.f99[k] !== '' && ep.f99[k] != null) r.f99[k] = ep.f99[k]; });
      }
      var snap = ra && ra.site;
      if (snap) {
        if (snap.meta) Object.keys(snap.meta).forEach(function (k) { if (snap.meta[k] !== '' && snap.meta[k] != null) state.meta[k] = snap.meta[k]; });
        var vv = vehEnsure();
        if (snap.veh) { ['name', 'date', 'site', 'ctype', 'carno', 'mgr'].forEach(function (k) { if (snap.veh[k] != null) vv[k] = snap.veh[k]; }); if (snap.veh.a) vv.a = snap.veh.a; if (snap.veh.notes) vv.notes = snap.veh.notes; }
        var dd = drvEnsure();
        if (snap.drv) { ['name', 'date', 'plate', 'emp', 'empid', 'mobile'].forEach(function (k) { if (snap.drv[k] != null) dd[k] = snap.drv[k]; }); if (snap.drv.q) dd.q = snap.drv.q; if (snap.drv.c) dd.c = snap.drv.c; }
        var tt = tbtEnsure();
        if (snap.tbt) { ['site', 'date', 'time', 'incharge', 'subj', 'comments'].forEach(function (k) { if (snap.tbt[k] != null) tt[k] = snap.tbt[k]; }); if (snap.tbt.att && snap.tbt.att.length) tt.att = snap.tbt.att; }
      }
      r.legacy = true;
    } catch (e) {}
    try { persistKV(); } catch (e2) {}
    return true;
  }).catch(function () { try { riskEnsure().legacy = true; } catch (e) {} return false; });
}
function revDecide(id, st, comment) {
  var r = revState();
  if (r.busy) return;
  r.busy = true; render();
  revFetch('?decide=1', { method: 'POST', body: { id: id, status: st, comment: comment || '' } }).then(function (j) {
    r.busy = false;
    toast(j && j.ok ? (st === 'approved' ? 'تم الاعتماد' : 'رجع للتعديل') : ('مش اتحفظ: ' + ((j && j.error) || 'خطأ')));
    r.cur = null; revLoadList();
  }).catch(function () { r.busy = false; render(); });
}
var REV_KIND_AR = { ra: 'تقييم مخاطر', ep: 'خطة طوارئ', package: 'باكدج التقرير', report2: 'التقرير الشامل', checklist: 'التشيك ليست' };
var REV_ST_AR = { pending: 'مستني مراجعة', approved: 'معتمد', needs_changes: 'محتاج تعديل' };
function revBadge(x) {
  if (!x) return '<span class="pill">لم يبدأ</span>';
  var cls = x.status === 'approved' ? 'ok' : (x.status === 'needs_changes' ? 'bad' : 'warn');
  return '<span class="pill ' + cls + '">' + (REV_ST_AR[x.status] || x.status) + '</span>';
}
function viewWait() {
  var r = revState();
  var s0 = r.site;
  var mode = state.mode || 'physical';
  var back = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:10px">→ الرئيسية</button>';
  var h = back + '<h1>HOI Report</h1>';
  if (r.busy && !s0) return h + '<p class="sub">بنجيب حالة المراجعة...</p>';
  var locBadge = function (row, done) {
    if (row) return revBadge(row);
    return done ? '<span class="pill warn">مكتمل · مش مبعوت</span>' : '<span class="pill">لم يبدأ</span>';
  };
  h += '<div class="card"><b>' + esc(state.meta.siteName || 'موقع') + '</b>';
  if (mode === 'physical') {
    h += '<p class="sub">تقييم المخاطر: ' + locBadge(s0 && s0.ra, riskComplete()) + '</p>' +
      '<p class="sub">خطة الطوارئ: ' + locBadge(s0 && s0.ep, f99Complete()) + '</p></div>';
    if (s0 && s0.ra && s0.ra.comment && s0.ra.status === 'needs_changes') h += '<div class="issue bad"><b>مطلوب تعديل (تقييم المخاطر)</b>' + esc(s0.ra.comment) + '</div>';
    if (s0 && s0.ep && s0.ep.comment && s0.ep.status === 'needs_changes') h += '<div class="issue bad"><b>مطلوب تعديل (خطة الطوارئ)</b>' + esc(s0.ep.comment) + '</div>';
    var raOk = !!(s0 && s0.ra && s0.ra.status === 'approved'), epOk = !!(s0 && s0.ep && s0.ep.status === 'approved');
    if (!(raOk && epOk)) h += '<div class="btn-row"><button type="button" class="btn" data-act="ask-approval">طلب اعتماد مسؤول السلامة</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="edit-risk">تعديل تقييم المخاطر</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="edit-f99">تعديل خطة الطوارئ</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="edit-veh">تعديل فحص العربية</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="edit-drv">تعديل تقييم السواق</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="edit-tbt">تعديل نموذج المحاضرة</button></div>';
    if (raOk && epOk) {
      h += '<div class="issue ok"><b>معتمد</b>مسؤول السلامة بيستكمل التشيك ليست وباقي صور الموقع من عنده.</div>';
      h += '<div class="btn-row"><button type="button" class="btn secondary" data-act="new-package">ابدأ باكدج جديد</button></div>';
    }
    else h += '<div class="issue warn"><b>واقف مستني اعتماد مسؤول السلامة</b></div>';
    return h;
  }
  var pk = s0 && s0.package, r2 = s0 && s0.report2;
  h += '<p class="sub">التقرير 1 (الباكدج): ' + locBadge(pk, (state.shots || []).length > 0) + '</p>' +
    '<p class="sub">التقرير 2 (الشامل): ' + locBadge(r2, false) + '</p></div>';
  if (pk && pk.comment && pk.status === 'needs_changes') h += '<div class="issue bad"><b>رجوع من الإدارة</b>' + esc(pk.comment) + '</div>';
  if (!pk || pk.status === 'needs_changes') h += '<div class="btn-row"><button type="button" class="btn" data-rev="package">إرسال التقرير 1 للإدارة</button></div>';
  if (pk && pk.status === 'approved') {
    h += '<div class="issue ok"><b>التقرير 1 معتمد</b>تقدر تكمل التقرير 2 بعد الشغل.</div>';
    if (!r2 || r2.status === 'needs_changes') h += '<div class="btn-row"><button type="button" class="btn" data-act="open-report">افتح التقرير 2</button></div>';
    h += '<div class="btn-row"><button type="button" class="btn secondary" data-act="new-package">ابدأ باكدج جديد</button></div>';
  } else {
    h += '<div class="issue warn"><b>واقف مستني اعتماد الإدارة</b></div>';
  }
  return h;
}

function viewReview() {
  var r = revState();
  var _back = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:10px">→ الرئيسية</button>';
  if (r.busy && !r.items) return _back + '<h1>HOI Report</h1><p class="sub">بنجيب البيانات...</p>';
  if (r.group) { var _g = revFindGroup(r.group); if (_g) return viewRevGroup(_g); r.group = null; }
  if (r.cur) return viewRevItem(r.cur);
  var role = revRole();
  var reviewer = (role === 'owner' || role === 'admin' || role === 'safety');
  var h = _back + '<h1>HOI Report</h1>';
  if (r.err) h += '<div class="issue bad">' + esc(r.err) + '</div>';
  if (!reviewer) {
    /* المهندس/التيم ليدر: وضع التقرير + حالة موقعي + الإرسال للمراجعة */
    var s = r.site;
    var mode = state.mode || 'physical';
    h += '<div class="card"><b>وضع التقرير</b>' +
      '<div class="btn-row"><button type="button" class="btn' + (mode === 'physical' ? '' : ' ghost') + '" data-rev-mode="physical">فيزيكال (مسؤول السلامة)</button>' +
      '<button type="button" class="btn' + (mode === 'remote' ? '' : ' ghost') + '" data-rev-mode="remote">ريموت (الإدارة)</button></div>' +
      '<p class="sub">الحالي: ' + (mode === 'physical' ? 'فيزيكال' : 'ريموت') + '</p></div>';
    if (mode === 'physical') {
      h += '<div class="card"><b>' + esc(state.meta.siteName || 'موقع') + '</b>' +
        '<p class="sub">تقييم المخاطر: ' + revBadge(s && s.ra) + '</p>' +
        '<p class="sub">خطة الطوارئ: ' + revBadge(s && s.ep) + '</p></div>';
      if (s && s.ra && s.ra.comment && s.ra.status === 'needs_changes') h += '<div class="issue bad"><b>مطلوب تعديل (تقييم المخاطر)</b>' + esc(s.ra.comment) + '</div>';
      if (s && s.ep && s.ep.comment && s.ep.status === 'needs_changes') h += '<div class="issue bad"><b>مطلوب تعديل (خطة الطوارئ)</b>' + esc(s.ep.comment) + '</div>';
      h += '<div class="btn-row"><button type="button" class="btn" data-rev="ra">إرسال تقييم المخاطر للمراجعة</button></div>';
      h += '<div class="btn-row"><button type="button" class="btn" data-rev="ep">إرسال خطة الطوارئ للمراجعة</button></div>';
      if (s && s.ra && s.ra.status === 'approved' && s && s.ep && s.ep.status === 'approved') {
        h += '<div class="issue ok"><b>معتمد</b>مسؤول السلامة كمّل باقي الصور بعد الاعتماد.</div>';
      } else {
        h += '<div class="issue warn"><b>الصور الباقية مقفولة</b>لازم مسؤول السلامة يعتمد تقييم المخاطر وخطة الطوارئ الأول.</div>';
      }
      return h;
    }
    /* ريموت: تقرير 1 (باكدج) ثم تقرير 2 بعد الاعتماد */
    var pk = s && s.package, r2 = s && s.report2;
    h += '<div class="card"><b>' + esc(state.meta.siteName || 'موقع') + '</b>' +
      '<p class="sub">التقرير 1 (الباكدج): ' + revBadge(pk) + '</p>' +
      '<p class="sub">التقرير 2 (الشامل): ' + revBadge(r2) + '</p></div>';
    if (pk && pk.comment && pk.status === 'needs_changes') h += '<div class="issue bad"><b>رجوع من الإدارة</b>' + esc(pk.comment) + '</div>';
    if (!pk || pk.status === 'needs_changes') {
      h += '<div class="btn-row"><button type="button" class="btn" data-rev="package">إرسال التقرير 1 للإدارة</button></div>';
    }
    if (pk && pk.status === 'approved') {
      if (!r2 || r2.status === 'needs_changes') h += '<div class="btn-row"><button type="button" class="btn" data-rev="report2">إرسال التقرير 2 (بعد الشغل)</button></div>';
      else h += '<p class="sub">التقرير 2: ' + revBadge(r2) + '</p>';
    } else {
      h += '<div class="issue warn"><b>التقرير 2 مقفول</b>مايتفتحش قبل ما الإدارة تعتمد التقرير 1.</div>';
    }
    return h;
  }
  /* مسؤول السلامة: صف واحد لكل موقع + اللي بعته، والدوس عليه بيفتح كل الفورمات */
  var REV_ST_LIST = { pending: 'مستني اعتماد', needs_changes: 'محتاج تعديل', approved: 'معتمد' };
  var groups = revGroups(r.items || []);
  var todo = groups.filter(function (g) { return revGroupStatus(g) !== 'approved'; });
  var done = groups.filter(function (g) { return revGroupStatus(g) === 'approved'; });
  h += '<p class="sub">مستني مراجعتك: ' + todo.length + '</p>';
  if (!todo.length) h += '<div class="card"><b>مفيش حاجة مستنية</b><p class="sub">كل التقييمات والخطط المرسلة اتراجعت.</p></div>';
  if (done.length) {
    h += '<h2 style="margin:18px 0 8px">معتمد — استكمل الصور</h2>';
    done.forEach(function (g) { h += revGroupRow(g); });
  }
  todo.forEach(function (g) { h += revGroupRow(g); });
  return h;
}

/* مجموعة = نفس الموقع + نفس اللي بعت (المهندس/التيم ليدر) */
function revGroups(items) {
  var map = {}, out = [];
  (items || []).forEach(function (it) {
    var k = String(it.pkg || '') + '|' + String(it.by || '');
    if (!map[k]) { map[k] = { key: k, pkg: it.pkg, site: it.site, section: it.section, by: it.by, created: it.created_at, items: [] }; out.push(map[k]); }
    map[k].items.push(it);
    if (it.created_at && (!map[k].created || it.created_at < map[k].created)) map[k].created = it.created_at;
  });
  return out;
}
function revGroupStatus(g) {
  var st = (g.items || []).map(function (x) { return x.status; });
  if (st.indexOf('needs_changes') >= 0) return 'needs_changes';
  if (st.indexOf('pending') >= 0) return 'pending';
  return 'approved';
}
function revGroupRow(g) {
  var st = revGroupStatus(g);
  var ST = { pending: 'مستني اعتماد', needs_changes: 'محتاج تعديل', approved: 'معتمد' };
  return '<button type="button" class="tile noico" style="width:100%;text-align:right" data-rev-group="' + esc(g.key) + '">' +
    '<span class="tile-t">' + esc(g.site || 'موقع') + ' · ' + esc(g.by || '-') + '</span>' +
    '<span class="tile-s">' + (ST[st] || st) + ' · ' + esc(g.created || '') + ' · ' + (g.items || []).length + ' فورم</span></button>';
}
/* شاشة المجموعة: كل الفورمات اللي بعتها نفس الشخص لنفس الموقع، وبعدها القرار */
function viewRevGroup(g) {
  var h = '<button type="button" class="btn ghost" data-rev-back="1" style="min-height:44px;margin-bottom:10px">→ كل المراجعات</button>';
  var st = revGroupStatus(g);
  var ST = { pending: 'مستني اعتماد', needs_changes: 'محتاج تعديل', approved: 'معتمد' };
  h += '<h1>' + esc(g.site || 'موقع') + '</h1>';
  h += '<p class="sub">' + esc(g.by || '-') + (g.section ? ' · ' + esc(g.section) : '') + ' · ' + (ST[st] || st) + '</p>';
  var ra = (g.items || []).filter(function (x) { return x.kind === 'ra'; })[0] || null;
  var ep = (g.items || []).filter(function (x) { return x.kind === 'ep'; })[0] || null;
  var snap = (ra && ra.data && ra.data.site) || null;
  if (snap) h += revMetaCard(snap.meta);
  if (ra && ra.data) h += revRisksCard(ra.data);
  else h += '<div class="card"><b>تقييم المخاطر</b><p class="sub">لسه مابعتش.</p></div>';
  if (ep && ep.data) h += revPlanCard(ep.data);
  else h += '<div class="card"><b>خطة الطوارئ</b><p class="sub">لسه مابعتش.</p></div>';
  if (snap) { h += revVehCard(snap.veh); h += revDrvCard(snap.drv); h += revTbtCard(snap.tbt); }
  var role = revRole();
  if (role === 'owner' || role === 'admin' || role === 'safety') {
    if (st === 'approved') {
      h += '<div class="issue ok"><b>معتمد</b></div>';
      if (role === 'safety') h += '<div class="btn-row"><button type="button" class="btn" data-rev-gcont="' + esc(g.key) + '">استكمل الصور</button></div>';
    } else {
      h += '<div class="card"><b>القرار</b>' +
        '<div class="btn-row"><button type="button" class="btn" data-rev-gok="' + esc(g.key) + '">اعتماد</button></div>' +
        '<label class="sub">سبب الرجوع للتعديل (إجباري لو هترجع)</label>' +
        '<input id="revgm" type="text" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #cdd8e4;border-radius:10px" />' +
        '<div class="btn-row"><button type="button" class="btn danger" data-rev-gno="' + esc(g.key) + '">رجوع للتعديل</button></div></div>';
    }
  }
  return h;
}
function revFindGroup(key) {
  var gs = revGroups(revState().items || []);
  for (var i = 0; i < gs.length; i++) if (gs[i].key === key) return gs[i];
  return null;
}
/* مسؤول السلامة بيكمل على نفس البيانات المعتمدة */
function revContinueWith(cur) {
  var r = revState();
  cur = cur || {};
  state.meta.siteName = cur.site || state.meta.siteName;
  state.meta.section = cur.section || state.meta.section;
  state.meta.officer = (localStorage.getItem('hoimea.name') || state.meta.officer);
  state.meta.date = todayISO();
  state.mode = 'physical';
  toast('بنجهّز بيانات الاعتماد...');
  revRestore(cur).then(function () {
    r.cur = null;
    r.group = null;
    state.screen = 'steps';
    render();
  });
}
/* اعتماد أو رجوع لكل الفورمات في المجموعة */
function revDecideGroup(g, st, comment) {
  var r = revState();
  if (r.busy || !g) return;
  var todo = (g.items || []).filter(function (x) { return x.status !== st; });
  if (!todo.length) { toast('مفيش حاجة محتاجة قرار'); return; }
  r.busy = true; render();
  var i = 0;
  function step() {
    if (i >= todo.length) {
      r.busy = false; r.group = null;
      toast(st === 'approved' ? 'تم الاعتماد' : 'رجع للتعديل');
      revLoadList();
      return;
    }
    var it = todo[i++];
    revFetch('?decide=1', { method: 'POST', body: { id: it.id, status: st, comment: comment || '' } })
      .then(function (j) {
        if (!j || !j.ok) { r.busy = false; toast('مش اتحفظ: ' + ((j && j.error) || 'خطأ')); revLoadList(); return; }
        step();
      })
      .catch(function () { r.busy = false; toast('مفيش اتصال'); render(); });
  }
  step();
}
/* ===== ملخص بيانات الموقع اللي جت مع الطلب =====
   مسؤول السلامة بيشوفه قبل ما يدوس «استكمل الصور»: بيانات الموقع، فحص العربية،
   تقييم السواق، وملخص المحاضرة — كلها من الصورة اللي بعتها فريق الميدان مع تقييم المخاطر. */
var REV_CTYPE_AR = { truck: 'نقل', sedan: 'ملاكي' };
function revRow(lbl, val) {
  var v = String(val == null ? '' : val).trim();
  if (!v) return '';
  return '<p class="sub"><b>' + esc(lbl) + ':</b> ' + esc(v) + '</p>';
}
function revYNCount(obj, list) {
  var yes = 0, no = 0, bad = [];
  (list || []).forEach(function (q, i) {
    var a = obj && obj[i];
    if (a === 'yes') yes++; else if (a === 'no') { no++; bad.push(i); }
  });
  return { yes: yes, no: no, bad: bad, total: (list || []).length };
}
/* الملاحظة بتظهر بس لو نص حقيقي: أي رقم لوحده (طابع وقت) مبيتعرضش كملاحظة */
function revNoteText(v) {
  if (v == null) return '';
  if (typeof v === 'number') return '';
  var s = String(v).trim();
  if (!s) return '';
  if (/^[0-9]+$/.test(s)) return '';
  return s;
}
/* الفورم في وضع قراءة: نفس بنود الفورم ونفس الاختيارات، والخيار اللي اتختار بيبان مفعّل */
function revChip(label, on) {
  return '<span class="rvf-chip' + (on ? ' on' : '') + '">' + (on ? '✓ ' : '') + esc(label) + '</span>';
}
function revYNChips(val) {
  return '<span class="rvf-chips">' + revChip('نعم', val === 'yes') + revChip('لا', val === 'no') + '</span>';
}
function revRisksCard(d) {
  d = d || {};
  var ans = d.ans || [], txt = d.txt || [];
  var rows = d.risks || [];
  /* البنود القديمة (قبل ما الأكواد تتبعت) بنستخرج منها الإجابة من آخر خانة في السطر */
  if (!ans.length && rows.length) {
    var derived = rows.map(function (r0) {
      var row = Array.isArray(r0) ? r0 : [r0.h || r0.n || '', r0.c || '', r0.s != null ? r0.s : '', r0.l != null ? r0.l : '', r0.score != null ? r0.score : ''];
      var last = String(row[row.length - 1] == null ? '' : row[row.length - 1]).trim();
      var k = RISK_CH.indexOf(last);
      return k >= 0 ? RISK_KEYS[k] : '';
    });
    if (derived.length && derived.filter(Boolean).length === derived.length) ans = derived;
  }
  /* لو الاستخراج فشل: بنرجع للعرض القديم */
  if (!ans.length && rows.length) {
    var ho = '<div class="card"><b>البنود (' + rows.length + ')</b>';
    rows.forEach(function (r0) {
      var row = Array.isArray(r0) ? r0 : [r0.h || r0.n || '', r0.c || '', r0.s != null ? r0.s : '', r0.l != null ? r0.l : '', r0.score != null ? r0.score : ''];
      ho += '<p class="sub">' + row.map(function (c) { return esc(String(c == null ? '' : c)); }).join(' | ') + '</p>';
    });
    if (d.note) ho += '<p class="sub">ملاحظة: ' + esc(d.note) + '</p>';
    return ho + '</div>';
  }
  var h = '<div class="card"><b>تقييم المخاطر (' + RISK_ITEMS.length + ' بند)</b>';
  RISK_ITEMS.forEach(function (it, i) {
    var v = String(ans[i] || '');
    h += '<div class="rvf-item">';
    h += '<div class="rvf-h">' + (i + 1) + '. ' + esc(it.n || '') + '</div>';
    if (it.e) h += '<div class="rvf-r"><span class="rvf-k">المعرض للخطر</span>' + esc(it.e) + '</div>';
    if (it.c && it.c.length) h += '<div class="rvf-r"><span class="rvf-k">التحكم فى المخاطر</span>' + esc(it.c.join(' · ')) + '</div>';
    var ii = it.i || [];
    h += '<div class="rvf-r"><span class="rvf-k">الشدة</span><b>' + esc(String(ii[0] == null ? '-' : ii[0])) + '</b>' +
      '<span class="rvf-k" style="margin-inline-start:14px">الاحتمالية</span><b>' + esc(String(ii[1] == null ? '-' : ii[1])) + '</b>' +
      '<span class="rvf-k" style="margin-inline-start:14px">التقييم</span><b>' + esc(String(ii[2] == null ? '-' : ii[2])) + '</b></div>';
    h += '<div class="rvf-chips">' + RISK_CH.map(function (c, k) { return revChip(c, v === RISK_KEYS[k]); }).join('') + '</div>';
    var _nt = revNoteText(txt[i]);
    if (_nt) h += '<div class="rvf-note">' + esc(_nt) + '</div>';
    h += '</div>';
  });
  if (d.note) h += '<p class="sub" style="margin-top:10px">ملاحظة: ' + esc(d.note) + '</p>';
  return h + '</div>';
}
function revPlanCard(d) {
  d = d || {};
  var f = d.f99 || {};
  var LBL = [['hospital', 'اقرب مستشفى للموقع'], ['phone', 'رقم السائق'], ['rescue', 'المسؤول عن الانقاذ داخل الموقع'],
    ['evac', 'المسؤول عن اخلاء الموقع'], ['firstaid', 'المسؤول عن الاسعافات الاوليه'], ['fire', 'المسؤول عن مكافحه الحريق'],
    ['assembly', 'نقطة التجمع'], ['dist', 'المسافة المقدرة (كم)'], ['eta', 'الوقت المتوقع للوصول (دقيقة)'], ['map', 'ملاحظات على الخريطة']];
  var any = false;
  var h = '<div class="card"><b>خطة الطوارئ</b>';
  LBL.forEach(function (kv) {
    var v = String(f[kv[0]] == null ? '' : f[kv[0]]).trim();
    if (!v) return;
    any = true;
    h += '<div class="rvf-r"><span class="rvf-k">' + esc(kv[1]) + '</span>' + esc(v) + '</div>';
  });
  if (!any && d.lines && d.lines.length) {
    d.lines.forEach(function (l) {
      h += '<p class="sub">' + esc(Array.isArray(l) ? (l[0] + ': ' + (l[1] || '-')) : String(l)) + '</p>';
    });
  }
  return h + '</div>';
}
/* كروت القراءة منفصلة عشان شاشة المجموعة ترتب الفورمات: موقع ← مخاطر ← طوارئ ← عربية ← سواق ← محاضرة */
function revMetaCard(m) {
  m = m || {};
  var h = '<div class="card"><b>بيانات الموقع (اللي جت مع الطلب)</b>';
  h += revRow('الموقع', m.siteName);
  h += revRow('القسم', m.section);
  h += revRow('المحافظة', m.gov);
  h += revRow('النشاط', m.activity);
  h += revRow('المقاول', m.contractor);
  h += revRow('التاريخ', m.date);
  h += revRow('المهندس', m.engineer);
  h += revRow('التيم', m.team);
  h += revRow('السواق', m.driver);
  h += revRow('اللوحة', m.plate);
  h += revRow('مسؤول السلامة', m.officer);
  return h + '</div>';
}
function revVehCard(v) {
  v = v || {};
  var vc = revYNCount(v.a, VEH_ITEMS);
  var h = '<div class="card"><b>فحص العربية</b>';
  h += revRow('السواق', v.name);
  h += revRow('السيارة', v.carno);
  h += revRow('النوع', REV_CTYPE_AR[v.ctype] || v.ctype);
  h += revRow('الموقع', v.site);
  h += revRow('التاريخ', v.date);
  h += '<p class="sub">نعم ' + vc.yes + ' · لا ' + vc.no + (vc.total - vc.yes - vc.no > 0 ? ' · من غير إجابة ' + (vc.total - vc.yes - vc.no) : '') + '</p>';
  VEH_ITEMS.forEach(function (q, i) {
    var n = String((v.notes || {})[i] || '').trim();
    h += '<div class="rvf-item"><div class="rvf-r" style="margin:0">' + (i + 1) + '. ' + esc(q[1]) + '</div>' + revYNChips((v.a || {})[i]) +
      ((v.a || {})[i] === 'no' && n ? '<div class="rvf-note">' + esc(n) + '</div>' : '') + '</div>';
  });
  h += revRow('تعليق مدير الحركة', v.mgr);
  return h + '</div>';
}
function revDrvCard(d) {
  d = d || {};
  var dc = revYNCount(d.q, DRV_Q);
  var h = '<div class="card"><b>تقييم السواق</b>';
  h += revRow('السواق', d.name);
  h += revRow('اللوحة', d.plate);
  h += revRow('التاريخ', d.date);
  h += revRow('الموظف', d.emp);
  h += revRow('الرقم الوظيفي', d.empid);
  h += revRow('الموبايل', d.mobile);
  h += '<p class="sub">نعم ' + dc.yes + ' · لا ' + dc.no + (dc.total - dc.yes - dc.no > 0 ? ' · من غير إجابة ' + (dc.total - dc.yes - dc.no) : '') + '</p>';
  DRV_Q.forEach(function (q, i) {
    h += '<div class="rvf-item"><div class="rvf-r" style="margin:0">' + (i + 1) + '. ' + esc(q[1]) + '</div>' + revYNChips((d.q || {})[i]) + '</div>';
  });
  return h + '</div>';
}
function revTbtCard(t) {
  t = t || {};
  var att = (t.att || []).filter(function (a) { return String((a && a.n) || '').trim(); });
  var h = '<div class="card"><b>ملخص المحاضرة (TBT)</b>';
  h += revRow('الموقع', t.site);
  h += revRow('التاريخ', t.date);
  h += revRow('الوقت', t.time);
  h += revRow('المسؤول', t.incharge);
  h += revRow('الموضوع', t.subj);
  h += revRow('التعليقات', t.comments);
  h += '<p class="sub">الحاضرين: ' + att.length + '</p>';
  att.forEach(function (a) {
    h += '<p class="sub">' + esc(a.n) + (a.id ? ' · ' + esc(a.id) : '') + (a.d ? ' · ' + esc(a.d) : '') + '</p>';
  });
  return h + '</div>';
}
function revSiteSummary(snap) {
  if (!snap) return '';
  return revMetaCard(snap.meta) + revVehCard(snap.veh) + revDrvCard(snap.drv) + revTbtCard(snap.tbt);
}
function revPhotosCard(d) {
  d = d || {};
  var ph = (d.photos || []).filter(function (x) { return x && x.t; });
  var total = Number(d.shots || 0) || ph.length;
  var h = '<div class="card"><b>صور الباكدج</b>';
  h += '<p class="sub">عدد الصور: ' + total + (ph.length && ph.length < total ? ' · المعروض: ' + ph.length : '') + '</p>';
  if (ph.length) {
    h += '<div class="thumbs">';
    ph.forEach(function (x) {
      h += '<div class="thumb"><img src="' + x.t + '" alt="">' + (x.s ? '<div class="ts">' + esc(x.s) + '</div>' : '') + '</div>';
    });
    h += '</div>';
  } else if (!total) {
    h += '<p class="sub">مفيش صور متسجلة مع الباكدج.</p>';
  } else {
    h += '<p class="sub">الصور نفسها جوه ملف الباكدج اللي اتبعت.</p>';
  }
  return h + '</div>';
}
function viewRevItem(it) {
  var h = '<button type="button" class="btn ghost" data-rev-back="1" style="min-height:44px;margin-bottom:10px">→ كل المراجعات</button>';
  h += '<h1>' + REV_KIND_AR[it.kind] || it.kind + '</h1>';
  h += '<p class="sub">' + esc(it.site) + ' · ' + esc(it.section) + ' · ' + esc(it.by) + ' · ' + esc(it.created_at) + '</p>';
  h += '<p class="sub">الحالة: ' + revBadge(it) + '</p>';
  var d = it.data || {};
  var ps = it._pkgSite || null;            /* الباكدج: تقييم المخاطر وخطة الطوارئ بتوع نفس الباكدج */
  var ra = (it.kind === 'ra') ? it : ((ps && ps.ra) || null);
  var ep = (it.kind === 'ep') ? it : ((ps && ps.ep) || null);
  if (ra && ra.data) h += revRisksCard(ra.data);
  if (ep && ep.data) h += revPlanCard(ep.data);
  if (it.kind === 'package' || it.kind === 'report2') {
    var _pd = (ps && ps.package && ps.package.data) || d;
    h += revPhotosCard(_pd);
    if (_pd && (_pd.saved === 'ok' || _pd.saved === 'failed')) {
      h += '<div class="issue ' + (_pd.saved === 'ok' ? 'ok' : 'bad') + '"><b>نسخة السيرفر</b>' +
        (_pd.saved === 'ok' ? 'محفوظة على السيرفر.' : 'مش محفوظة على السيرفر — التقرير اتبعت بس الملف مش متحفظ.') + '</div>';
    }
  }
  var _snap = it._snap || (it.data && it.data.site) || (ra && ra.data && ra.data.site) || null;
  if (_snap) h += revSiteSummary(_snap);
  else if (it._snapLoad) h += '<div class="card"><p class="sub">بنجيب بيانات الموقع اللي جت مع الطلب...</p></div>';
  if ((state.mode || 'physical') === 'physical' && revRole() === 'safety' && it.status === 'approved') {
    h += '<div class="btn-row"><button type="button" class="btn" data-rev-continue="' + it.id + '">استكمل الصور</button></div>';
  }
  h += '<div class="card"><b>القرار</b>' +
    '<div class="btn-row"><button type="button" class="btn" data-rev-ok="' + it.id + '">اعتماد</button></div>' +
    '<label class="sub">سبب الرجوع للتعديل (إجباري لو هترجع)</label>' +
    '<input id="revcm" type="text" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #cdd8e4;border-radius:10px" />' +
    '<div class="btn-row"><button type="button" class="btn danger" data-rev-no="' + it.id + '">رجوع للتعديل</button></div></div>';
  return h;
}
document.addEventListener('click', function (ev) {
  var t = ev.target && ev.target.closest ? ev.target.closest('[data-rev],[data-rev-open],[data-rev-ok],[data-rev-no],[data-rev-back],[data-rev-mode],[data-rev-continue],[data-rev-group],[data-rev-gok],[data-rev-gno],[data-rev-gcont]') : null;
  if (!t) return;
  var r = revState();
  if (t.getAttribute('data-rev-mode')) {
    ev.preventDefault();
    state.mode = t.getAttribute('data-rev-mode') === 'remote' ? 'remote' : 'physical';
    try { idbPut('kv', { v: state.mode }, 'mode'); } catch (e) {}
    render(); return;
  }
  if (t.getAttribute('data-rev')) { ev.preventDefault(); revSubmit(t.getAttribute('data-rev')); return; }
  if (t.getAttribute('data-rev-back')) { ev.preventDefault(); r.cur = null; r.group = null; render(); return; }
  if (t.getAttribute('data-rev-group')) { ev.preventDefault(); r.cur = null; r.group = t.getAttribute('data-rev-group'); render(); return; }
  if (t.getAttribute('data-rev-gok')) { ev.preventDefault(); revDecideGroup(revFindGroup(t.getAttribute('data-rev-gok')), 'approved', ''); return; }
  if (t.getAttribute('data-rev-gno')) {
    ev.preventDefault();
    var gm = document.getElementById('revgm');
    var gcm = gm ? String(gm.value || '').trim() : '';
    if (!gcm) { toast('اكتب سبب الرجوع'); return; }
    revDecideGroup(revFindGroup(t.getAttribute('data-rev-gno')), 'needs_changes', gcm);
    return;
  }
  if (t.getAttribute('data-rev-gcont')) {
    ev.preventDefault();
    var gc = revFindGroup(t.getAttribute('data-rev-gcont')) || {};
    var gcur = (gc.items || []).filter(function (x) { return x.kind === 'ra'; })[0] || (gc.items || [])[0] || {};
    revContinueWith(gcur);
    return;
  }
  if (t.getAttribute('data-rev-open')) {
    ev.preventDefault();
    var id = Number(t.getAttribute('data-rev-open'));
    var cur0 = (r.items || []).filter(function (x) { return Number(x.id) === id; })[0] || null;
    r.cur = cur0;
    /* تقييم المخاطر بيجي معاه صورة الموقع كاملة؛ لو البند خطة طوارئ بنجيبها من نفس الباكدج */
    if (cur0 && cur0.pkg && (cur0.kind === 'ep' || cur0.kind === 'package' || cur0.kind === 'report2')) {
      cur0._snapLoad = true;
      revFetch('?site=1&pkg=' + encodeURIComponent(cur0.pkg)).then(function (j) {
        cur0._pkgSite = (j && j.ok) ? j : null;
        cur0._snap = (j && j.ok && j.ra && j.ra.data && j.ra.data.site) || null;
        cur0._snapLoad = false;
        if (r.cur === cur0) render();
      }).catch(function () { cur0._snapLoad = false; if (r.cur === cur0) render(); });
    }
    render(); return;
  }
  if (t.getAttribute('data-rev-continue')) {
    ev.preventDefault();
    revContinueWith(r.cur || {});
    return;
  }
  if (t.getAttribute('data-rev-ok')) { ev.preventDefault(); revDecide(Number(t.getAttribute('data-rev-ok')), 'approved', ''); return; }
  if (t.getAttribute('data-rev-no')) {
    ev.preventDefault();
    var el = document.getElementById('revcm');
    var cm = el ? String(el.value || '').trim() : '';
    if (!cm) { toast('اكتب سبب الرجوع'); return; }
    revDecide(Number(t.getAttribute('data-rev-no')), 'needs_changes', cm);
    return;
  }
});

function viewMatrix() {
  var back = '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>';

  if (!mxData().length) {
    return back + '<h1>HOI Matrix</h1><div class="card"><p>البيانات لسه مجابتش.</p>' +
      '<button type="button" class="btn" data-act="data-refresh" data-kind="matrix">نزّل البيانات</button>' +
      '<p class="sub" style="margin-top:10px">محتاج نت أول مرة. بعد كده البيانات بتتخزن على التليفون.</p></div>';
  }
  var g = state.matrix.grp || 'all';
  var chips = [['all','الكل'],['field','Field team'],['safety','Safety team'],['Civil','Civil'],['Telecom','Telecom']]
    .map(function (c) {
      return '<button type="button" class="mx-f' + (g === c[0] ? ' on' : '') + '" data-act="mx-filter" data-val="' + c[0] + '">' + esc(c[1]) + '</button>';
    }).join('');
  var src = datasetFor('matrix');
  return back +
    '<h1>HOI Matrix</h1>' +
    '<div class="field" style="margin-top:0"><input id="mxq" type="search" placeholder="ابحث بالاسم أو الكود أو الرقم القومي" value="' + esc(state.matrix.q) + '"></div>' +
    '<div class="mx-filters">' + chips + '</div>' +
    '<div class="mx-filters">' + MX_CONTRACTORS.map(function (c) {
      return '<button type="button" class="mx-f' + (state.matrix.contr === c ? ' on' : '') + '" data-act="mx-contr" data-val="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('') + '</div>' +
    '<div class="mx-tools">' +
      '<button type="button" class="btn ghost" data-act="mx-nid" style="min-height:40px;font-size:14px">' + (state.matrix.nid ? 'إخفاء الأرقام القومية' : 'إظهار الأرقام القومية') + '</button>' +

    '</div>' +
    '<div id="mxlist">' + mxListHtml() + '</div>' +
    (CONFIG.dataUrl ? '<div class="btn-row"><button type="button" class="btn ghost" data-act="data-refresh" data-kind="matrix">تحديث البيانات من السيرفر</button></div>' : '') +
    '<p class="sub" style="margin:14px 2px 24px">' + (src.seed ? 'بيانات محفوظة جوه التطبيق' : 'البيانات من ملف ' + esc(src.source || '')) + ' · آخر تحديث ' + esc(src.updated || '') + '</p>';
}

/* ---------------- HOI PPE ---------------- */
function ppeData() { return datasetFor('ppe').records || []; }
function ppeStatus(e) {
  var dd = mxDayDiff(e);
  if (dd === null) return { cls: 'done', label: 'بدون تاريخ', days: null };
  if (dd < 0) return { cls: 'bad', label: 'منتهي من ' + Math.abs(dd) + ' يوم', days: dd };
  if (dd <= 60) return { cls: 'soon', label: 'باقي ' + dd + ' يوم', days: dd };
  return { cls: 'ok', label: 'ساري', days: dd };
}
function ppeFiltered() {
  var q = (state.ppe.q || '').trim().toLowerCase();
  var g = state.ppe.grp || 'all';
  var exp = state.ppe.exp || 'all';
  return ppeData().filter(function (r) {
    if (g === 'in' && r.g !== 'in') return false;
    if (g === 'sub' && r.g !== 'sub') return false;
    if (exp !== 'all') {
      var st = ppeStatus(r.e);
      if (exp === 'bad' && st.cls !== 'bad') return false;
      if (exp === 'soon' && st.cls !== 'soon') return false;
    }
    if (!q) return true;
    var hay = [r.i, r.a, r.b, r.s, r.p, r.cs, r.c, r.o, r.d, r.inv].join(' ').toLowerCase();
    return hay.indexOf(q) >= 0;
  });
}
function ppeCard(r) {
  var st = ppeStatus(r.e);
  var rows = '';
  function row(lab, val, mono) {
    if (!val) return '';
    return '<span>' + esc(lab) + ' <b class="' + (mono ? 'mono ltr' : '') + '">' + esc(val) + '</b></span>';
  }
  rows += row('سيريال', r.s, true);
  rows += row('بليت', r.p, true);
  rows += row('شهادة', r.c, false);
  rows += row('آخر معايرة', r.k, false);
  rows += row('تنتهي', r.e, false);
  rows += row('صنع', r.m, false);
  var who = [r.b, r.d, r.o].filter(function (x) { return !!x; }).join(' · ');
  return '<div class="mx-card">' +
    '<div class="mx-head"><span class="mx-name">' + esc(r.i || '-') +
      (r.a ? ' <span class="ppe-ar">' + esc(r.a) + '</span>' : '') + '</span>' +
      '<span class="mx-chip ' + st.cls + '">' + esc(st.label) + '</span></div>' +
    (who ? '<div class="mx-sub">' + esc(who) + '</div>' : '') +
    '<div class="ppe-rows">' + rows + '</div>' +
  '</div>';
}
function ppeListHtml() {
  var all = ppeFiltered();
  var lim = state.ppe.limit || 40;
  if (!all.length) return '<div class="card"><p>مفيش عدة بالبحث ده.</p></div>';
  var h = '<div class="mx-count">' + all.length + ' نتيجة' + (all.length > lim ? ' · بنعرض أول ' + lim : '') + '</div>';
  for (var i = 0; i < Math.min(all.length, lim); i++) h += ppeCard(all[i]);
  if (all.length > lim) h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="ppe-more">عرض المزيد</button></div>';
  return h;
}
function renderPPEList() {
  var el = document.getElementById('ppelist');
  if (el) el.innerHTML = ppeListHtml();
}
function viewPPE() {
  if (!ppeData().length) {
    return '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>' +
      '<h1>HOI PPE</h1><div class="card"><p>بيانات العدة لسه مجابتش.</p>' +
      '<button type="button" class="btn" data-act="data-refresh" data-kind="ppe">نزّل البيانات</button>' +
      '<p class="sub" style="margin-top:10px">محتاج نت أول مرة. بعد كده البيانات بتتخزن على التليفون.</p></div>';
  }
  var g = state.ppe.grp || 'all';
  var exp = state.ppe.exp || 'all';
  var all = ppeData();
  var bad = 0, soon = 0;
  all.forEach(function (r) {
    var st = ppeStatus(r.e);
    if (st.cls === 'bad') bad++;
    else if (st.cls === 'soon') soon++;
  });
  function chip(val, label, on) {
    return '<button type="button" class="mx-f' + (on ? ' on' : '') + '" data-act="ppe-filter" data-val="' + val + '">' + esc(label) + '</button>';
  }
  var src = datasetFor('ppe');
  return '<button type="button" class="btn ghost" data-nav="home" style="min-height:44px;margin-bottom:12px">→ الرئيسية</button>' +
    '<h1>HOI PPE</h1>' +
    '<p class="sub">' + all.length + ' عدة · <b style="color:#a3271d">' + bad + ' منتهي</b> · <b style="color:#7a5a00">' + soon + ' بينتهي في 60 يوم</b></p>' +
    '<div class="field" style="margin-top:8px"><input id="ppeq" type="search" placeholder="ابحث بالسيريال أو الكود أو الاسم أو الماركة" value="' + esc(state.ppe.q) + '"></div>' +
    '<div class="mx-filters">' +
      chip('all', 'الكل', g === 'all') + chip('in', 'In House', g === 'in') + chip('sub', 'Subcontractor', g === 'sub') +
      chip('bad', 'منتهي', exp === 'bad') + chip('soon', 'بينتهي قريب', exp === 'soon') +
    '</div>' +
    '<div id="ppelist">' + ppeListHtml() + '</div>' +
    (CONFIG.dataUrl ? '<div class="btn-row"><button type="button" class="btn ghost" data-act="data-refresh" data-kind="ppe">تحديث البيانات من السيرفر</button></div>' : '') +
    '<p class="sub" style="margin:14px 2px 24px">' + (src.seed ? 'بيانات محفوظة جوه التطبيق' : 'البيانات من ملف ' + esc(src.source || '')) + ' · آخر تحديث ' + esc(src.updated || '') + '</p>';
}

/* أي كتابة في شاشات الفورمات أو بيانات الموقع بتتحسب تعديل معلّق لحد ما persistKV يخلص */
document.addEventListener('input', function () {
  var sc = state.screen;
  if (sc === 'start' || FORM_SCREENS.indexOf(sc) >= 0) pendEditsMark();
}, true);

/* الـselect بيفتح الاختيار بـinput في المتصفحات الحديثة، وبنمرر change لنفس المسار للأمان */
document.addEventListener('change', function (e) {
  var el = e.target;
  if (el && el.tagName === 'SELECT' && (el.getAttribute('data-att') || el.getAttribute('data-tbtf'))) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
}, true);
