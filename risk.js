'use strict';
/* ============================================================
   risk.js - تقييم المخاطر HOI-QHS-F99 (17 بند) + إجراء تصحيحي + خطة الطوارئ.
   بيتحمّل قبل app.js. كل الاعتماد على state/STEPS/esc بيتم وقت التنفيذ بس.
   ============================================================ */

var RISK_ITEMS = [
{
"n": "العمل على ارتفاعات",
"h": [
"السقوط من الارتفاعات",
"سقوط عدة من اعلى"
],
"e": "الريجر & العاملين بالموقع",
"c": [
"فنيين مدربين ولائقين طبيا ومعتمدين",
"فحص مهمات الوقاية (الحزام - مانع السقوط حبل النص - أحبال الامان ) والتأكد من معايرتها",
"ارتداء مهمات الوقاية كاملة"
],
"i": [
5,
2,
10
],
"x": [
"اعطاء محاضرة توعية قبل بدء العمل",
"عدم الوقوف اسفل منطقة العمل",
"وجود منقذ مدرب وجاهز",
"الاشراف و المتابعة المستمرة",
"المتابعة المستمرة للأحوال الجوية",
"وجود شنطة انقاذ"
],
"r": [
5,
1,
5
]
},
{
"n": "الرفع اليدوى",
"h": [
"سقوط معدات من اعلى"
],
"e": "العاملين بالموقع",
"c": [
"استخدام نظام البكرات 1*1 وحبل سيفتى اذا كان الحمل من 1 ك الى 40 ك",
"إستخدام نظام البكرات 3*1 وحبل السيفتى اذا كان الحمل من 40 ك الى 100 ك",
"فحص المعدات بصريا والتأكد من سلامتها",
"تثبيت الحمل وربطه بإحكام",
"ارتداء مهمات الوقاية الشخصية الخوذة والسيفتى والجوانتى",
"عدم تجاوز الاوزان الحد الامن للرفع 100 ك"
],
"i": [
5,
2,
10
],
"x": [
"إخلاء المنطقة اسفل الحمل",
"عدم الوقوف اسفل الحمل",
"اعطاء محاضرة توعية",
"المتابعة المستمر للأحوال الجوية"
],
"r": [
5,
1,
5
]
},
{
"n": "الرفع الميكانيكى ( ونش تليسكوبى )",
"h": [
"خطر انهيار الرافعة",
"خطر سقوط الحمولة"
],
"e": "العاملين بالموقع",
"c": [
"عمل خطة رفع معتمدة وتنفيذها فى الموقع",
"التأكد من وجود رخصه سارية ومعتمدة لمشغل الرافعه",
"فحص الونش بصريا للتأكد من سلامة الونش",
"التأكد من شهادات المعايرة سارية",
"عمل الاختبارات اللازمة قبل الرفع",
"استخدام نظام الحواش لتوجية الطرد",
"فحص التربة",
"فحص معدات الرفع والتأكد سلامتها ومراجعة معايرتها",
"التأكد من سلامة ال Limite Swiche",
"وجود شخص مدرب على توجية اشارات الونش",
"عدم تجاوز الحمل الامن للونش (SWL)",
"تحديد منطقة الرفع",
"مسار رفع أمن"
],
"i": [
5,
2,
10
],
"x": [
"إخلاء منطقة الرفع",
"عدم الوقوف اسفل الحمل",
"المتابعة المستمرة للأحوال الجوية",
"اعطاء محاضرة توعية قبل بدء العمل",
"الاشراف الكامل من خلال السيفتى",
"المتابعة المستمرة للعمل"
],
"r": [
5,
1,
5
]
},
{
"n": "الرفع الميكانيكى ( ونش جمل )",
"h": [
"خطر سقوط الحمولة"
],
"e": "العاملين بالموقع & المشاة",
"c": [
"فحص الونش بصريا للتأكد من سلامته",
"مراجعة شهادات المعايرة للونش",
"فحص معدات الرفع للتأكد من سلامتها ومراجعة شهادات المعايرة",
"إخلاء منطقة الرفع",
"مسار رفع أمن",
"تأمين الونش بأحبال مستقلة"
],
"i": [
5,
2,
10
],
"x": [
"عدم الوقوف اسفل الحمل",
"اعطاء محاضرة توعية قبل بدء العمل",
"الاشراف الكامل من خلال السيفتى",
"تأمين القائم بالاعمال على الونش وعمل نقطة ايقاف محددة",
"المتابعة المستمرة للعمل"
],
"r": [
5,
1,
5
]
},
{
"n": "العمل على واجهة المبنى مواسير ( PVC )",
"h": [
"السقوط من الارتفاعات",
"سقوط عدة من اعلى"
],
"e": "الريجر & المشاة",
"c": [
"فنيين مدربين ولائقين طبيا ومعتمدين",
"فحص مهمات الوقاية (الحزام - مانع السقوط أحبال الامان ) والتأكد من معايرتها",
"وجود منقذ مدرب وجاهز",
"ارتداء مهمات الوقاية كاملة"
],
"i": [
5,
2,
10
],
"x": [
"اعطاء محاضرة توعية قبل بدء العمل",
"اخلاء منطقة النزول",
"الاشراف الكامل من خلال السيفتى",
"المتابعة المستمرة",
"وجود شنطة انقاذ"
],
"r": [
5,
1,
5
]
},
{
"n": "الاعمال الساخنة ( اللحامات )",
"h": [
"خطر نشوب حريق"
],
"e": "فنى اللحام & العاملين بالموقع",
"c": [
"وجود فنى مدرب ومعتمد للعمل فى اللحامات و حاصل على كورس الكهرباء",
"وجود مراقب مدرب ومعتمد",
"إخلاء المنطقة من اى مواد قابلة للاشتعال",
"طفايات حريق جاهزة",
"وجود رجل إطفاء مدرب وجاهز",
"الفحص البصرى للتأكد من سلامة ماكينة اللحام و الوصلات الخاصة بالمكينة",
"ارتداء مهمات الوقاية الخاصه بعملية اللحام"
],
"i": [
5,
2,
10
],
"x": [
"اعطاء محاضرة توعية قبل بدء العمل",
"الاشراف الكامل من خلال السيفتى اثناء العمل",
"إخلاء منطقة اللحام",
"الانتظار 30 د بعد الانتهاء من عملية اللحام",
"يمنع العمل فى اللحام على ارتفاعات"
],
"r": [
5,
1,
5
]
},
{
"n": "الاعمال الساخنة ( الصاروخ )",
"h": [
"خطر نشوب حريق",
"خطر انفجار الاسطوانة"
],
"e": "فنى الصاروخ & العاملين بالموقع",
"c": [
"فحص الصاروخ والتأكد من سلامته",
"فحص حجر القطعية",
"فحص الكابلات والعزل",
"تركيب واقى للصاروخ",
"ارتداء مهمات الوقاية ( واقى الوجه و الجوانتى )"
],
"i": [
4,
2,
8
],
"x": [
"إخلاء منطقة القطع",
"إزالة اى مواد قابلة للاشتعال فى منطقة العمل",
"العمل فى مكان نظيف",
"الاشراف والمتابعة المستمرة اثناء عمليات القطع"
],
"r": [
4,
1,
4
]
},
{
"n": "العمل فى الكهرباء",
"h": [
"خطر الصعق الكهربائى",
"حطر نشوب حريق"
],
"e": "الكهربائى & العاملين بالموقع",
"c": [
"وجود كهربائى معتمد ومدرب",
"وجود معدات عازلة",
"استخدام واقى الوجه و قفازات عازلة واحذية السلامة",
"تطبيق نظام العزل وتأمين الطاقة"
],
"i": [
5,
2,
10
],
"x": [
"فحص المعدات المعزوله وخلوها من اى قطع",
"الفحص المسبق لكابلات الطاقه وخلوها من اى عيوب",
"اعطاء محاضرة توعية",
"الاشراف الكامل من خلال السيفتى اثناء العمل"
],
"r": [
5,
1,
5
]
},
{
"n": "القيادة",
"h": [
"حوادث طرق"
],
"e": "السائق & افراد التيم",
"c": [
"السائق لدية خبرة سابقة لا تقل عن 3 سنوات ومدرب وحاصل على كورس القيادة الامنة ومعتمد",
"التأكد من سلامة السائق وخلوه من اى امراض مزمنة - عمل تحليل مخدرات عشوائى",
"فحص يومى للسيارة",
"تقييم يومى للسائق",
"عدم تجاوز السرعات المحددة",
"ارتداء حزام الامان اثناء القيادة",
"عدم تجاوز ال 12 ساعة عمل",
"منع السفر ليلا",
"فى حالة السفر الطويل يلتزم السائق باخذ 15 د راحه كل ساعتين قيادة"
],
"i": [
5,
2,
10
],
"x": [
"التتبع اليومى من خلال GPS",
"اعطاء محاضرات توعية",
"اتباع قواعد السلامة",
"عمل صيانة دورية فى المواعيد المحددة"
],
"r": [
5,
1,
5
]
},
{
"n": "مخاطر الموجات الكهرومغناطيسية",
"h": [
"التعرض الى إشعاع",
"ترددات الراديو"
],
"e": "الريجر",
"c": [
"اعطاء محاضرة توعية عن خطر التعرض الى إشعاع ترددات الراديو",
"العمل خلف الانتنات",
"تقليل وقت التعرض"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "خطة الطوارئ",
"h": [
"عدم الاستجابة بشكل مناسب",
"فى حالات الطوارئ"
],
"e": "العاملين بالموقع",
"c": [
"وضع خطة طوارئ وتدريب العاملين بالموقع عليها",
"وجود مسعف ورجل اطفاء مدرب ومعتمد",
"تعيين نقطة تجمع ومشاركة العمال بها",
"تحديد ارقام الطوارئ وأقرب مستشفى",
"مشاركة خطة الطوارئ واقرب مستشفى مع السائق",
"تحديد مخرج فى حالات الطوارئ"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "الانشطة داخل الموقع",
"h": [
"الانزلاق والتعثر"
],
"e": "العاملين بالموقع",
"c": [
"التأكد من نظافة مكان العمل وخلوه من اى عوائق",
"التنظيف المستمر اثناء العمل بالموقع",
"ارتداء مهمات الوقاية الشخصيه الخوذه واحذية الامان",
"احاطة المكان المراد تنظيفه بشرائط تحذيرية"
],
"i": [
3,
1,
3
],
"x": [],
"r": null
},
{
"n": "الاحوال الجوية",
"h": [
"مخاطر سوء الاحوال الجوية"
],
"e": "الريجر & العاملين بالموقع",
"c": [
"المتابعة المستمره لحالة الطقس",
"ايقاف العمل فى الموقع اثناء هطول الامطار",
"ايقاف العمل على ارتفاعات عند تجاوز سرعة الرياح 36 كم فى الساعة",
"فترات راحة كافية اثناء العمل فى درجات حرارة عالية",
"ايقاف العمل على ارتفاعات اذا تجاوزت درجة الحرارة 45 درجة مئوية"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "نقل المواد يدويا",
"h": [
"خطر الاصابات العضلية"
],
"e": "العاملين بالموقع",
"c": [
"الرفع الجماعى للأحمال الثقيلة",
"وضعية الرفع الصحيحة",
"وجود مسعف وشنطة اسعافات",
"اعطاء محاضرة توعية قبل بدء العمل",
"لا يتجاوز وزن الحموله 25 ك للعامل الواحد"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "سلم بحارى",
"h": [
"خطر السقوط من اعلى"
],
"e": "العاملين بالموقع",
"c": [
"التأكد من سلامة السلم وتثبيته جيدا",
"ارتداء معدات الوقاية الشخصية (حزام امان و مانع سقوط ) اثناء الصعود",
"اعطاء محاضرة توعية"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "مقاول اخر",
"h": [
"تداخل الانشطة"
],
"e": "العاملين بالموقع",
"c": [
"تنسيق العمل بين الفرق لمنع تداخل الانشطة المختلفه",
"ايقاف العمل اذا كان الفريق الاخر غير ملتزم بقواعد السلامة"
],
"i": [
4,
1,
4
],
"x": [],
"r": null
},
{
"n": "خطوط الضغط العالى والمتوسط",
"h": [
"خطر الصعق الكهربائى"
],
"e": "العاملين بالموقع",
"c": [
"الحفاظ على المسافة الامنة",
"عدم الرفع بجوار كابلات الضغط العالى"
],
"i": [
5,
1,
5
],
"x": [],
"r": null
}
];

var RISK_CH = ['مطابق', 'غير مطابق', 'خارج نطاق العمل'];
var RISK_KEYS = ['ok', 'bad', 'na'];
/* بنود ليها خطوة تصوير موجودة في التطبيق: نفس الصور بتخدم البند */
var RISK_LINK = { 1: 'wah', 2: 'lifting', 6: 'welding', 7: 'welding' };
var RISK_NOWORK = { 1: 'لا يوجد عمل على ارتفاعات', 2: 'لا يوجد عمل بالرفع اليدوي', 6: 'لا يوجد عمل باللحامات', 7: 'لا يوجد عمل بالصاروخ' };
var RISK_EXTRA_MAX = 5;
var RISK_LEGEND = [
  ['1:02', '#00b050', 'مخاطر منخفضة أقل ما يمكن عمليًا و قد يكون مقبولًا ومع ذلك، يلزم الانتباه والمراجعة المتكررة.'],
  ['3:06', '#ffff00', 'مراجعة المخاطر التي يتم التحكم فيها بشكل كافٍ لمعرفة ما إذا كان من الممكن تقليل المخاطر بشكل أكبر.'],
  ['8:12', '#ffc000', 'مخاطر تحت السيطرة إلى حد ما ينبغي النظر في اتخاذ تدابير إضافية للحد من المخاطر.'],
  ['15:25', '#ff0000', 'مخاطر عالية غير مقبولة، أوقف العمل، اتخذ إجراءً فوريًا لتقليل المخاطر عن طريق إعادة التقييم وتطبيق الضوابط.']
];
var RISK_MATRIX = [[1,2,3,4,5],[2,4,6,8,10],[3,6,9,12,15],[4,8,12,16,20],[5,10,15,20,25]];
function riskCol(v) { return v <= 2 ? '#00b050' : v <= 6 ? '#ffff00' : v <= 12 ? '#ffc000' : '#ff0000'; }
var F99_FIXED = { project: 'VF', emerg: '(123 – 122 – 180)', company: '01002406777' };
var RESCUE_SPECIAL = 'سبيشيال ريجر';

function riskNew() {
  return { a: {}, t: {}, extra: [], sig: { sup: '', safe: '' }, f99: { hospital: '', phone: '', rescue: '', evac: '', firstaid: '', fire: '', map: '', assembly: '', dist: '', eta: '', strokes: [], sketch: '', saved: false }, legacy: false };
}
function riskEnsure() {
  var r = state.risk;
  if (!r || typeof r !== 'object') r = state.risk = riskNew();
  r.a = r.a || {}; r.t = r.t || {}; r.extra = r.extra || []; r.ck = r.ck || { a: {}, c: {} };
  r.sig = r.sig || { sup: '', safe: '' };
  if (!r.f99 || typeof r.f99 !== 'object') r.f99 = {}; var d99 = riskNew().f99; Object.keys(d99).forEach(function (k) { if (r.f99[k] === undefined) r.f99[k] = d99[k]; });
  if (!Array.isArray(r.f99.strokes)) r.f99.strokes = [];
  return r;
}
var RISK_NOPHOTO = { 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 16: 1 };
function riskItemStep(i) { if (RISK_NOPHOTO[i + 1]) return null; return RISK_LINK[i + 1] || ('rk' + (i + 1 < 10 ? '0' : '') + (i + 1)); }
function riskAnswer(i) { return riskEnsure().a[i + 1] || ''; }
function riskAnsweredCount() { var n = 0; for (var i = 0; i < RISK_ITEMS.length; i++) if (riskAnswer(i)) n++; return n; }
function riskComplete() { var r = riskEnsure(); return !!r.legacy || riskAnsweredCount() === RISK_ITEMS.length; }
function f99Missing() {
  var f = riskEnsure().f99, o = [];
  if (!String(f.hospital || '').trim()) o.push('اقرب مستشفى');
  if (!f.rescue) o.push('المسؤول عن الانقاذ');
  if (!String(f.assembly || '').trim()) o.push('نقطة التجمع');
  if (!(parseFloat(String(f.dist).replace(',', '.')) >= 0) || String(f.dist).trim() === '') o.push('المسافة المقدرة (كم)');
  if (!(parseFloat(String(f.eta).replace(',', '.')) >= 0) || String(f.eta).trim() === '') o.push('الوقت المتوقع للوصول (دقيقة)');
  if (!f.strokes.length || !f.sketch) o.push('رسم الكروكى');
  return o;
}
function f99Complete() { var r = riskEnsure(); return !!r.legacy || (!!r.f99.saved && f99Missing().length === 0); }
function riskCounts() {
  var c = { ok: 0, bad: 0, na: 0, none: 0 };
  for (var i = 0; i < RISK_ITEMS.length; i++) { var v = riskAnswer(i); c[v || 'none']++; }
  return c;
}
function riskChoiceLabel(v) { var k = RISK_KEYS.indexOf(v); return k >= 0 ? RISK_CH[k] : '-'; }

/* ---- خطوات الصور المربوطة بالتقييم ---- */
var RISK_SHOOT = {
  3: 'تصوير شهادات الونش ومعدات الرفع وصور للونش مع إظهار السيريال وصور معدات الرفع مع إظهار السيريال وتصوير مراحل العمل.',
  4: 'تصوير شهادات الونش ومعدات الرفع وصور للونش مع إظهار السيريال وصور معدات الرفع مع إظهار السيريال وتصوير مراحل العمل.',
  5: 'تصوير تأمين الفني وصور مراحل العمل وتصوير أسفل منطقة العمل.',
  8: 'تصوير مراحل العمل كاملة.',
  15: 'صورة للسلم البحاري مع صور صعود الفريق على السلم.',
  17: 'صور خطوط الضغط العالي والمتوسط.'
};
function riskBuildSteps() {
  RISK_ITEMS.forEach(function (it, i) {
    var id = riskItemStep(i);
    if (!id || RISK_LINK[i + 1]) return;
    if (STEPS.some(function (s) { return s.id === id; })) return;
    STEPS.push({ id: id, folder: 'RiskPhotos', title: 'تقييم المخاطر ' + (i + 1) + ' - ' + it.n, min: 1, max: 30, rk: i + 1,
      shoot: RISK_SHOOT[i + 1] || ('صوّر بند «' + it.n + '» في الموقع. الصورة لازم توضح الشغل ده نفسه، مش صورة عامة.') });
  });
  RISK_LINK_STEPS();
}
function RISK_LINK_STEPS() {
  Object.keys(RISK_LINK).forEach(function (k) {
    var st = stepById(RISK_LINK[k]);
    if (st) { st.rkLinks = st.rkLinks || []; if (st.rkLinks.indexOf(+k) < 0) st.rkLinks.push(+k); }
  });
}
function riskSyncSteps() {
  var r = riskEnsure();
  /* إجراء تصحيحي: خطوة لكل خطر مكتوب بخط اليد */
  for (var e = 0; e < RISK_EXTRA_MAX; e++) {
    var id = 'rkx' + (e + 1);
    var ent = r.extra[e];
    var has = ent && String(ent.h || '').trim();
    var st = stepById(id);
    var hasShots = shotsFor(id).length > 0;
    if (has || hasShots) {
      var title = 'إجراء تصحيحي ' + (e + 1) + (has ? ' - ' + String(ent.h).trim().slice(0, 40) : '');
      if (!st) {
        st = { id: id, folder: 'RiskPhotos', title: title, min: 1, max: 8, rkx: e + 1,
          shoot: 'صور الإجراء التصحيحي للخطر اللي اتكتب. لازم صورة واحدة على الأقل.' };
        STEPS.push(st);
      } else st.title = title;
    } else if (st) {
      STEPS.splice(STEPS.indexOf(st), 1);
      delete state.skip[id];
    }
  }
  /* خارج نطاق العمل = مفيش صور، ومسجل كإقرار */
  var sorted = {};
  RISK_ITEMS.forEach(function (it, i) {
    var sid = riskItemStep(i);
    if (!sid) return;
    (sorted[sid] = sorted[sid] || []).push(i + 1);
  });
  Object.keys(sorted).forEach(function (sid) {
    var nums = sorted[sid];
    var vals = nums.map(function (n) { return r.a[n] || ''; });
    var allNa = vals.every(function (v) { return v === 'na'; });
    var anyIn = vals.some(function (v) { return v === 'ok' || v === 'bad'; });
    if (allNa) {
      var cur = state.skip[sid] || [];
      var want = nums.map(function (n) { return RISK_NOWORK[n] || 'خارج نطاق العمل'; });
      var same = cur.length === want.length && cur.every(function (k, ix) { return k.label === want[ix]; });
      if (!same) {
        state.skip[sid] = want.map(function (l, ix) { return { label: l, ts: r.t[nums[ix]] || Date.now(), rk: 1 }; });
      }
    } else if (anyIn) {
      delete state.skip[sid];
    } else if (state.skip[sid] && state.skip[sid].some(function (k) { return k.rk; })) {
      delete state.skip[sid];
    }
  });
}
function riskSet(i, key) {
  var r = riskEnsure();
  var n = i + 1;
  if (r.a[n] === key) { delete r.a[n]; delete r.t[n]; }
  else { r.a[n] = key; r.t[n] = Date.now(); }
  riskSyncSteps();
  persistKV();
  var y = window.pageYOffset;
  render();
  window.scrollTo(0, y);
}

/* ---- شاشة التقييم ---- */
function riskChoicesHtml(i) {
  var cur = riskAnswer(i);
  return RISK_CH.map(function (c, k) {
    var on = cur === RISK_KEYS[k];
    return '<button type="button" class="rch ' + (on ? 'on ' + RISK_KEYS[k] : '') + '" data-act="risk-set" data-i="' + i + '" data-v="' + RISK_KEYS[k] + '">' +
      '<span class="rbx">' + (on ? '✓' : '') + '</span><span class="rtx">' + c + '</span></button>';
  }).join('');
}
function riskList(a) { return a.length ? '<ul class="rul">' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : ''; }
function riskRt(t) {
  return '<div class="rrt"><span>الشدة ' + t[0] + '</span><span>الاحتمالية ' + t[1] + '</span><span class="s">التقييم ' + t[2] + '</span></div>';
}
function riskBigUrl(sh) {
  if (!sh._big) { try { sh._big = sh.blob ? URL.createObjectURL(sh.blob) : (sh.thumb || sh.url); } catch (e) { sh._big = sh.thumb || sh.url; } }
  return sh._big || sh.thumb || sh.url;
}
function riskPhotoLine(i, v) {
  var sid = riskItemStep(i);
  if (!sid) return '';
  var st = stepById(sid);
  if (!v) return '<div class="rph wait">اختار الإجابة. لو مطابق أو غير مطابق، الصور بتتطلب من خطوة «' + esc(st ? st.title : '') + '» في الخطوات.</div>';
  if (v === 'na') return '<div class="rph na">خارج نطاق العمل: مش مطلوب صور للبند ده.</div>';
  var n = countFor(sid), min = st ? st.min : 1;
  var ok = n >= min;
  var shots = shotsFor(sid);
  var h = '<div class="rph ' + (ok ? 'ok' : 'req') + '">' +
    (ok ? 'صور الباكدج من خطوة «' + esc(st.title) + '» ' : 'الصور بتتطلب من خطوة «' + esc(st.title) + '» ') +
    '<b>(' + n + ')</b>' +
    '<button type="button" class="btn secondary rphbtn" data-act="open-step" data-step="' + sid + '">فتح الخطوة</button></div>';
  if (shots.length) {
    h += '<div class="rpics">' + shots.map(function (sh) { return '<img src="' + riskBigUrl(sh) + '" alt="">'; }).join('') + '</div>';
  }
  return h;
}
function viewRisk() {
  var r = riskEnsure();
  var cnt = riskCounts();
  var done = RISK_ITEMS.length - cnt.none;
  var h = (typeof resetBtnHtml === 'function' ? resetBtnHtml() : '') + '<h1>تقييم المخاطر</h1><p class="sub">HOI-QHS-F99 · كل البنود إجبارية</p>';
  /* المصفوفة أول حاجة */
  h += '<div class="rmx"><div class="rmx-t">مصفوفة تقييم المخاطر</div><table>';
  h += '<tr><th>تصنيف المخاطر</th><th>الاجراء</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>';
  RISK_LEGEND.forEach(function (l, k) {
    h += '<tr><td style="background:' + l[1] + '"><b>' + l[0] + '</b></td><td class="act" style="background:' + l[1] + '">' + esc(l[2]) + '</td>' +
      RISK_MATRIX[k + 1].map(function (v) { return '<td style="background:' + riskCol(v) + '">' + v + '</td>'; }).join('') + '</tr>';
  });
  h += '</table></div>';
  h += '<div class="progress"><i style="width:' + Math.round(done / RISK_ITEMS.length * 100) + '%"></i></div>';
  h += '<p class="sub">' + done + ' من ' + RISK_ITEMS.length + ' بند اتجاوب' + (done < RISK_ITEMS.length ? ' · لازم كلهم قبل الخطوات' : ' · كله تمام') + '</p>';

  RISK_ITEMS.forEach(function (it, i) {
    var v = riskAnswer(i);
    h += '<div class="rcard' + (v ? ' ans-' + v : '') + '" id="rk' + (i + 1) + '"><div class="rmain">' +
      '<div class="rhd"><span class="rnum">' + (i + 1) + '</span><b>' + esc(it.n) + '</b></div>' +
      '<div class="rlb">الخطر</div>' + riskList(it.h).replace(/<ul class="rul">/, '<ul class="rul nob">') +
      '<div class="rlb">من المعرض للخطر</div><div>' + esc(it.e) + '</div>' +
      '<div class="rlb">التحكم فى المخاطر</div>' + riskList(it.c) + riskRt(it.i) +
      (it.x.length ? '<div class="rlb">التحكم الاضافي</div>' + riskList(it.x) + (it.r ? riskRt(it.r) : '') : '') +
      riskPhotoLine(i, v) +
      '</div><div class="rside"><div class="rstick">' + riskChoicesHtml(i) + '</div></div></div>';
  });

  /* القسم الرابع: خطر مش في البنود */
  h += '<div class="card"><h2 style="margin-top:0">إجراء تصحيحي</h2>' +
    '<p class="sub">لو في خطر مش موجود في البنود فوق، اكتبه هنا بإيدك. أي خطر بتكتبه بيفتح صور مطلوبة باسم «إجراء تصحيحي».</p>';
  var shown = Math.min(RISK_EXTRA_MAX, Math.max(1, r.extra.filter(function (e) { return e && (e.h || e.c || e.e || e.s || e.l || e.r); }).length + 1));
  for (var e = 0; e < shown; e++) {
    var ent = r.extra[e] || { h: '', c: '' };
    var has = String(ent.h || '').trim();
    h += '<div class="rex"><div class="field"><label>الخطر ' + (e + 1) + '</label>' +
      '<textarea data-rx="' + e + '" data-f="h" placeholder="اكتب الخطر">' + esc(ent.h || '') + '</textarea></div>' +
      '<div class="field"><label>من المعرض للخطر</label>' +
      '<textarea data-rx="' + e + '" data-f="e" placeholder="مين معرض للخطر">' + esc(ent.e || '') + '</textarea></div>' +
      '<div class="field"><label>التحكم في الخطر (اختياري)</label>' +
      '<textarea data-rx="' + e + '" data-f="c" placeholder="الإجراء التصحيحي">' + esc(ent.c || '') + '</textarea></div>' +
      '<div class="row2">' +
      '<div class="field"><label>الشدة</label><input type="number" inputmode="numeric" min="1" max="5" data-rx="' + e + '" data-f="s" value="' + esc(ent.s || '') + '"></div>' +
      '<div class="field"><label>الاحتمالية</label><input type="number" inputmode="numeric" min="1" max="5" data-rx="' + e + '" data-f="l" value="' + esc(ent.l || '') + '"></div>' +
      '</div>' +
      '<div class="field"><label>التقييم</label><input type="number" inputmode="numeric" data-rx="' + e + '" data-f="r" value="' + esc(ent.r || '') + '" placeholder="الشدة × الاحتمالية"></div>';
    if (has) {
      var sid = 'rkx' + (e + 1), n = countFor(sid);
      h += '<div class="rph ' + (n >= 1 ? 'ok' : 'req') + '">مطلوب صور «إجراء تصحيحي ' + (e + 1) + '» <b>(' + n + '/1)</b>' +
        '<button type="button" class="btn secondary rphbtn" data-act="open-step" data-step="' + sid + '">' + (n >= 1 ? 'فتح الخطوة' : '📷 صوّر') + '</button></div>';
    }
    h += '</div>';
  }
  h += '</div>';

  /* الإمضاءات */
  h += '<div class="card"><h2 style="margin-top:0">الإمضاءات</h2>' +
    '<div class="sigbox"><div class="sigl">امضاء المشرف /</div><canvas class="sigpad" data-sig="sup" width="600" height="220"></canvas>' +
    '<button type="button" class="btn ghost sigclr" data-act="sig-clear" data-sig="sup">مسح</button></div>' +
    '<div class="sigbox"><div class="sigl">امضاء مسؤول السلامة /</div><canvas class="sigpad" data-sig="safe" width="600" height="220"></canvas>' +
    '<button type="button" class="btn ghost sigclr" data-act="sig-clear" data-sig="safe">مسح</button></div></div>';

  if (done < RISK_ITEMS.length) {
    var miss = [];
    for (var m = 0; m < RISK_ITEMS.length; m++) if (!riskAnswer(m)) miss.push(m + 1);
    h += '<div class="issue bad" id="riskblock"><b>لسه ' + miss.length + ' بند من غير إجابة</b>مش هتقدر تكمل للخطوات قبل ما تجاوب كل الـ17 بند. ناقص: ' + miss.join('، ') + '</div>';
  }
  h += '<div class="btn-row"><button type="button" class="btn" data-act="risk-next"' + (done < RISK_ITEMS.length ? ' aria-disabled="true"' : '') + '>' +
    (done < RISK_ITEMS.length ? 'كمّل (ناقص ' + (RISK_ITEMS.length - done) + ' بند)' : 'كمّل لخطة الطوارئ والخطوات') + '</button></div>';
  return h;
}

/* ---- خطة الطوارئ F99 ---- */
function f99People() {
  var m = state.meta, out = [];
  function add(n) { n = String(n || '').trim(); if (n && out.indexOf(n) < 0) out.push(n); }
  add(m.engineer);
  ((typeof teamList === 'function') ? teamList() : []).forEach(add);
  add(RESCUE_SPECIAL);
  return out;
}
function viewF99() {
  var r = riskEnsure(), f = r.f99, m = state.meta;
  var people = f99People();
  if (f.rescue && people.indexOf(f.rescue) < 0) people = [f.rescue].concat(people);
  function ro(l, v) { return '<div class="f99r"><div class="f99l">' + l + '</div><div class="f99v">' + esc(v || '-') + '</div></div>'; }
  function inp(l, key, ph) { return '<div class="field"><label>' + l + '</label><input data-f99="' + key + '" value="' + esc(f[key] || '') + '" placeholder="' + (ph || '') + '"></div>'; }
  /* «سبيشيال ريجر» بيظهر بس في «المسؤول عن الانقاذ داخل الموقع»؛ باقي الخانات من غيره */
  var peopleNoSpecial = people.filter(function (n) { return n !== RESCUE_SPECIAL; });
  function sel(l, key, list) {
    var ps = (list || people).slice();
    if (f[key] && ps.indexOf(f[key]) < 0) ps = [f[key]].concat(ps);
    return '<div class="field"><label>' + l + '</label><select data-f99="' + key + '"><option value="">اختار الاسم</option>' +
      ps.map(function (n) { return '<option value="' + esc(n) + '"' + (f[key] === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select></div>';
  }
  var h = (typeof resetBtnHtml === 'function' ? resetBtnHtml() : '') + '<h1>خطة طوارئ الموقع</h1><p class="sub">HOI-QHS-F99 · إلزامية قبل الخطوات · الأرقام والبيانات الأساسية بتتعبى لوحدها</p>';
  h += '<div class="card f99">' +
    ro('رقم الموقع', m.siteName) + ro('التاريخ', fmtDate(m.date || todayISO())) +
    ro('اسم المشروع', F99_FIXED.project) + ro('اسم المسؤول', m.engineer) +
    '</div><div class="card f99">' +
    ro('ارقام الطوارئ الرئيسية ( الاسعاف – الشرطه –المطافى)', F99_FIXED.emerg) +
    ro('رقم الطوارئ الخاص بالشركة', F99_FIXED.company) + '</div>';
  h += '<div class="card">' + inp('اقرب مستشفى للموقع', 'hospital', 'اسم المستشفى') +
    '<div class="field"><label>اسم السائق ورقمه</label><div class="f99v" style="margin-bottom:8px">' + esc(m.driver || '-') + '</div>' +
    '<input data-f99="phone" inputmode="tel" value="' + esc(f.phone || '') + '" placeholder="رقم السائق"></div>' +
    '<div class="field"><label>المسؤول عن الانقاذ داخل الموقع</label><select data-f99="rescue"><option value="">اختار الاسم</option>' +
    people.map(function (n) { return '<option value="' + esc(n) + '"' + (f.rescue === n ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') + '</select>' +
    ((typeof teamList === 'function' && !teamList().length) ? '<p class="sub">مفيش أسماء فريق في بيانات الموقع. ارجع لبيانات الموقع وضيف الفريق.</p>' : '') + '</div>' +
    sel('المسؤول عن اخلاء الموقع', 'evac', peopleNoSpecial) + sel('المسؤول عن الاسعافات الاوليه', 'firstaid', peopleNoSpecial) + sel('المسؤول عن مكافحه الحريق', 'fire', peopleNoSpecial) +
    inp('نقطة التجمع', 'assembly', 'اكتب مكان نقطة التجمع') +
    '<div class="field"><label>المسافة المقدرة (كم)</label><input data-f99="dist" inputmode="decimal" value="' + esc(f.dist || '') + '" placeholder="مثال: 12"></div>' +
    '<div class="field"><label>الوقت المتوقع للوصول (دقيقة)</label><input data-f99="eta" inputmode="numeric" value="' + esc(f.eta || '') + '" placeholder="مثال: 20"></div>' +
    '<div class="field"><label>ملاحظات على الخريطة (اختياري)</label><textarea data-f99="map" placeholder="اوصف الخريطة">' + esc(f.map || '') + '</textarea></div>' +
    '</div>';
  h += '<div class="card"><div class="f99l" style="margin-bottom:8px">كروكى خطة الطوارئ والانقاذ</div>' +
    (f.sketch ? '<img class="skprev" src="' + f.sketch + '" alt="الكروكى">' : '<p class="sub">لسه ما اترسمش.</p>') +
    '<div class="btn-row"><button type="button" class="btn secondary" data-act="f99-sketch">' + (f.sketch ? 'عدّل الرسم' : 'ارسم الكروكى') + '</button></div></div>';
  var miss = f99Missing();
  h += '<div class="issue ' + (miss.length ? 'bad' : 'ok') + '" id="f99block" style="margin:8px 0">' + (miss.length ? '<b>خطة الطوارئ مش مكتملة</b>ناقص: ' + miss.join('، ') : '<b>خطة الطوارئ مكتملة</b>دوس احفظ وكمّل') + '</div>';
  h += '<div class="btn-row"><button type="button" class="btn" data-act="f99-next"' + (miss.length ? ' style="opacity:.55"' : '') + '>احفظ وكمّل</button></div>';
  h += '<div class="btn-row"><button type="button" class="btn ghost" data-act="risk-back">→ تقييم المخاطر</button></div>';
  return h;
}

/* ---- كروكى F99 ---- */
var SK = { color: '#111111', w: 4, cur: null, undo: [] };
var SK_W = 600, SK_H = 800;
function viewSketch() {
  var h = '<h1>كروكى خطة الطوارئ</h1><p class="sub">ارسم بإصبعك: نقطة التجمع ومسار الإخلاء والمستشفى</p>';
  h += '<div class="card"><div class="skbar">' +
    [['#111111', 'أسود'], ['#d11a1a', 'أحمر']].map(function (c) { return '<button type="button" class="skc' + (SK.color === c[0] ? ' on' : '') + '" data-act="sk-color" data-v="' + c[0] + '" style="background:' + c[0] + '" aria-label="' + c[1] + '"></button>'; }).join('') +
    [[2, 'رفيع'], [4, 'وسط'], [8, 'تخين']].map(function (w) { return '<button type="button" class="skw' + (SK.w === w[0] ? ' on' : '') + '" data-act="sk-w" data-v="' + w[0] + '">' + w[1] + '</button>'; }).join('') +
    '</div><canvas id="skcv" class="skcv" width="' + SK_W + '" height="' + SK_H + '"></canvas>' +
    '<div class="skbar"><button type="button" class="btn secondary" data-act="sk-undo">تراجع</button><button type="button" class="btn secondary" data-act="sk-clear">مسح</button></div></div>';
  h += '<div class="btn-row"><button type="button" class="btn" data-act="sk-done">تمام، ارجع لخطة الطوارئ</button></div>';
  return h;
}
function skRedraw(cv, strokes) {
  var g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  g.lineCap = 'round'; g.lineJoin = 'round';
  strokes.forEach(function (st) {
    g.strokeStyle = st.c; g.lineWidth = st.w; g.fillStyle = st.c;
    var p = st.p;
    if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], st.w / 2, 0, 6.2832); g.fill(); return; }
    g.beginPath(); g.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length; i++) g.lineTo(p[i][0], p[i][1]);
    g.stroke();
  });
}
function skSave(cv) {
  var f = riskEnsure().f99;
  f.sketch = f.strokes.length ? cv.toDataURL('image/png') : '';
  persistKV();
}
function sketchAfterRender() {
  var cv = document.getElementById('skcv');
  if (!cv) return;
  skRedraw(cv, riskEnsure().f99.strokes);
  var g = cv.getContext('2d'), drawing = false, cur = null;
  function pos(ev) { var b = cv.getBoundingClientRect(); return [Math.round((ev.clientX - b.left) * cv.width / b.width), Math.round((ev.clientY - b.top) * cv.height / b.height)]; }
  cv.addEventListener('pointerdown', function (ev) {
    drawing = true; try { cv.setPointerCapture(ev.pointerId); } catch (x) {}
    cur = { c: SK.color, w: SK.w, p: [pos(ev)] }; var fs = riskEnsure().f99.strokes; fs.push(cur); skRedraw(cv, fs); ev.preventDefault();
  });
  cv.addEventListener('pointermove', function (ev) {
    if (!drawing) return; var p = pos(ev), q = cur.p[cur.p.length - 1];
    cur.p.push(p); g.strokeStyle = cur.c; g.lineWidth = cur.w; g.lineCap = 'round'; g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(p[0], p[1]); g.stroke(); ev.preventDefault();
  });
  function end() { if (!drawing) return; drawing = false; cur = null; skSave(cv); }
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
}

/* ---- أحداث ---- */
function riskClick(act, t) {
  if (act === 'risk-set') { riskSet(parseInt(t.getAttribute('data-i'), 10), t.getAttribute('data-v')); return true; }
  if (act === 'risk-next') {
    if (!riskComplete()) { toast('كمّل الـ17 بند الأول'); var b = document.getElementById('riskblock'); if (b) b.scrollIntoView({ block: 'center' }); return true; }
    riskFlush(); state.screen = 'f99'; render(); return true;
  }
  if (act === 'risk-back') { riskFlush(); state.screen = 'risk'; render(); return true; }
  if (act === 'f99-sketch') { riskFlush(); state.screen = 'f99s'; render(); return true; }
  if (act === 'sk-color') { SK.color = t.getAttribute('data-v'); var y1 = window.pageYOffset; render(); window.scrollTo(0, y1); return true; }
  if (act === 'sk-w') { SK.w = parseInt(t.getAttribute('data-v'), 10); var y2 = window.pageYOffset; render(); window.scrollTo(0, y2); return true; }
  if (act === 'sk-undo') { var ff = riskEnsure().f99; ff.strokes.pop(); var cv1 = document.getElementById('skcv'); if (cv1) { skRedraw(cv1, ff.strokes); skSave(cv1); } return true; }
  if (act === 'sk-clear') { var f2 = riskEnsure().f99; f2.strokes.length = 0; f2.sketch = ''; var cv2 = document.getElementById('skcv'); if (cv2) { skRedraw(cv2, f2.strokes); skSave(cv2); } return true; }
  if (act === 'sk-done') { state.screen = 'f99'; render(); return true; }
  if (act === 'f99-next') {
    var ms = f99Missing();
    if (ms.length) { toast('ناقص: ' + ms.join('، ')); var b2 = document.getElementById('f99block'); if (b2) b2.scrollIntoView({ block: 'center' }); return true; }
    riskEnsure().f99.saved = true; riskFlush(); state.screen = 'steps'; render(); return true;
  }
  if (act === 'sig-clear') {
    var k = t.getAttribute('data-sig'); riskEnsure().sig[k] = ''; persistKV(); render(); return true;
  }
  if (act === 'open-risk') { state.screen = 'risk'; render(); return true; }
  if (act === 'open-f99') { state.screen = 'f99'; render(); return true; }
  if (act === 'open-ck') { state.screen = 'ck'; render(); return true; }
  if (act === 'open-tbt') { state.screen = 'tbt'; render(); return true; }
  if (act === 'open-drv') { state.screen = 'drv'; render(); return true; }
  if (act === 'open-veh') { state.screen = 'veh'; render(); return true; }
  return false;
}
function riskFlush() { persistKV(); }
document.addEventListener('input', function (e) {
  var t = e.target; if (!t || !t.getAttribute) return;
  var fk = t.getAttribute('data-f99');
  if (fk) { riskEnsure().f99[fk] = t.value; persistKV(); }
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (!t || !t.getAttribute) return;
  var rx = t.getAttribute('data-rx');
  if (rx !== null && rx !== undefined) {
    var r = riskEnsure(), ix = parseInt(rx, 10);
    r.extra[ix] = r.extra[ix] || { h: '', c: '' };
    r.extra[ix][t.getAttribute('data-f')] = t.value;
    riskSyncSteps(); persistKV(); var y = window.pageYOffset; render(); window.scrollTo(0, y);
    return;
  }
  var fk = t.getAttribute('data-f99');
  if (fk) { riskEnsure().f99[fk] = t.value; persistKV(); }
});
/* إمضاء باللمس */
function riskAfterRender() {
  var pads = document.querySelectorAll('canvas.sigpad');
  Array.prototype.forEach.call(pads, function (cv) {
    var key = cv.getAttribute('data-sig');
    var g = cv.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    var cur = riskEnsure().sig[key];
    if (cur) { var im = new Image(); im.onload = function () { g.drawImage(im, 0, 0); }; im.src = cur; }
    g.lineWidth = 4; g.lineCap = 'round'; g.strokeStyle = '#0b2a5b';
    var drawing = false;
    function pos(ev) { var b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) * cv.width / b.width, (ev.clientY - b.top) * cv.height / b.height]; }
    cv.addEventListener('pointerdown', function (ev) { drawing = true; try { cv.setPointerCapture(ev.pointerId); } catch (x) {} var p = pos(ev); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(p[0] + 0.1, p[1] + 0.1); g.stroke(); ev.preventDefault(); });
    cv.addEventListener('pointermove', function (ev) { if (!drawing) return; var p = pos(ev); g.lineTo(p[0], p[1]); g.stroke(); ev.preventDefault(); });
    function end() { if (!drawing) return; drawing = false; riskEnsure().sig[key] = cv.toDataURL('image/png'); persistKV(); }
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  });
}

/* ---- نص للتقارير ---- */
/* سطور قسم المخاطر اللي بعد الجدول (إجراءات تصحيحية) */
function riskExtraLines() {
  var r = riskEnsure(), L = [];
  r.extra.forEach(function (e, k) {
    if (e && String(e.h || '').trim()) L.push('إجراء تصحيحي ' + (k + 1) + ': ' + String(e.h).trim() + (String(e.c || '').trim() ? ' | التحكم: ' + String(e.c).trim() : '') + ' · صور: ' + countFor('rkx' + (k + 1)));
  });
  return L;
}
/* باقي أقسام التقرير (تشيك ليست، TBT، سائق، سيارة، اعتماد) */
function riskTailLines() {
  return ckTextLines().concat(tbtTextLines()).concat(drvTextLines()).concat(vehTextLines()).concat(apprTextLines());
}
/* صفوف جدول تقييم المخاطر بنفس أعمدة فورمة HOI-QHS-F99 */
function riskFormRows() {
  return RISK_ITEMS.map(function (it, i) {
    return [
      (i + 1) + '. ' + it.n + (it.h && it.h.length ? '\n' + it.h.join(' / ') : ''),
      it.e || '-',
      (it.c || []).join('\n') || '-',
      String(it.i[0]), String(it.i[1]), String(it.i[2]),
      riskChoiceLabel(riskAnswer(i))
    ];
  });
}
function riskFormHead() {
  return ['الخطر', 'من المعرض للخطر', 'التحكم فى المخاطر', 'الشدة', 'الاحتمالية', 'التقييم', 'مطابق / غير مطابق'];
}
function riskTextLines() {
  var r = riskEnsure(), L = [];
  var c = riskCounts();
  L.push('مطابق: ' + c.ok + ' · غير مطابق: ' + c.bad + ' · خارج نطاق العمل: ' + c.na + (c.none ? ' · من غير إجابة: ' + c.none : ''));
  RISK_ITEMS.forEach(function (it, i) {
    var v = riskAnswer(i);
    var sid = riskItemStep(i);
    var extra = (v === 'na' || !sid) ? '' : (' · صور: ' + countFor(sid) + ' (' + stepById(sid).title + ')');
    L.push((i + 1) + '. ' + it.n + ' [' + it.h.join(' / ') + '] -> ' + riskChoiceLabel(v) + extra);
  });
  riskExtraLines().forEach(function (l) { L.push(l); });
  return L.concat(riskTailLines());
}
function f99Lines() {
  var f = riskEnsure().f99, m = state.meta;
  return [
    ['رقم الموقع', m.siteName], ['التاريخ', fmtDate(m.date || todayISO())], ['اسم المشروع', F99_FIXED.project], ['اسم المسؤول', m.engineer],
    ['ارقام الطوارئ الرئيسية', F99_FIXED.emerg], ['رقم الطوارئ الخاص بالشركة', F99_FIXED.company],
    ['اقرب مستشفى للموقع', f.hospital], ['اسم السائق ورقمه', ((m.driver || '') + ' ' + (f.phone || '')).trim()],
    ['المسؤول عن الانقاذ داخل الموقع', f.rescue], ['المسؤول عن اخلاء الموقع', f.evac],
    ['المسؤول عن الاسعافات الاوليه', f.firstaid], ['المسؤول عن مكافحه الحريق', f.fire], ['نقطة التجمع', f.assembly],
    ['المسافة المقدرة (كم)', f.dist], ['الوقت المتوقع للوصول (دقيقة)', f.eta], ['ملاحظات الخريطة', f.map]
  ];
}

/* ============================================================
   RISK-ASSESSMENT.pdf: A4 أفقي، RTL، للطباعة لوحده
   ============================================================ */
var RiskPdf = (function () {
  var W = 842, H = 595, M = 14, K = 2;
  var NAVY = '#0B2A5B', BORDER = '#222', FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var COLS = [80, 74, 68, 170, 22, 24, 24, 140, 22, 24, 24, 106]; /* من اليمين لليسار */
  var HEAD = ['المخاطر الغير متحكم بها', 'الخطر', 'من المعرض للخطر', 'التحكم فى المخاطر', 'الشدة', 'الاحتمالية', 'التقييم', 'التحكم الاضافي', 'الشدة', 'الاحتمالية', 'التقييم', 'مطابق / غير مطابق'];
  var pages = [], g, y, pageNo;
  var tot = COLS.reduce(function (a, b) { return a + b; }, 0), SC = (W - M * 2) / tot;
  function cw(i) { return COLS[i] * SC; }
  function font(sz, b) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; }
  function txt(s, x, yy, sz, col, al, b) { font(sz, b); g.fillStyle = col || '#111'; g.textAlign = al || 'right'; g.fillText(String(s == null ? '' : s), x, yy); }
  function wrap(s, maxW, sz, b) {
    font(sz, b);
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function newPage() {
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    pages.push(c); pageNo = pages.length; y = M;
    txt('Document #: HOI-QHS-F99', M, H - 8, 7, '#333', 'left');
    txt('Issue Date:01.07.2024   Version #: 04   Revision #: 00', W - M, H - 8, 7, '#333', 'right');
    txt('صفحة ' + pageNo, W / 2, H - 8, 7, '#333', 'center');
  }
  function headRow() {
    var x = W - M, h = 22;
    for (var i = 0; i < COLS.length; i++) {
      g.fillStyle = NAVY; g.fillRect(x - cw(i), y, cw(i), h);
      g.strokeStyle = '#fff'; g.lineWidth = 0.5; g.strokeRect(x - cw(i), y, cw(i), h);
      var ls = wrap(HEAD[i], cw(i) - 3, 6.5, true);
      ls.slice(0, 2).forEach(function (l, k) { txt(l, x - cw(i) / 2, y + h / 2 + (k - (Math.min(ls.length, 2) - 1) / 2) * 7.5, 6.5, '#fff', 'center', true); });
      x -= cw(i);
    }
    y += h;
  }
  function tick(x, yy, on, key) {
    g.strokeStyle = '#222'; g.lineWidth = 0.8; g.strokeRect(x, yy, 9, 9);
    if (on) {
      g.fillStyle = key === 'bad' ? '#dc2626' : key === 'na' ? '#64748b' : '#16a34a'; g.fillRect(x, yy, 9, 9);
      g.strokeStyle = '#fff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + 1.8, yy + 4.8); g.lineTo(x + 3.9, yy + 7); g.lineTo(x + 7.4, yy + 2.2); g.stroke();
    }
  }
  function bullets(arr, maxW, sz) {
    var out = [];
    arr.forEach(function (a) { wrap('- ' + a, maxW, sz).forEach(function (l) { out.push(l); }); });
    return out;
  }
  function row(cells, choiceVal, extraH) {
    /* cells: arrays of lines per column (12 columns, last handled by ticks) */
    var sz = 6.5, lh = 8.2, maxL = 1;
    cells.forEach(function (c, i) { if (c && i < 11) maxL = Math.max(maxL, c.length); });
    var h = Math.max(maxL * lh + 6, 3 * 13 + 6, extraH || 0);
    if (y + h > H - 24) { newPage(); headRow(); }
    var x = W - M;
    for (var i = 0; i < COLS.length; i++) {
      g.strokeStyle = BORDER; g.lineWidth = 0.6; g.strokeRect(x - cw(i), y, cw(i), h);
      if (i < 11 && cells[i]) {
        var center = (i === 0 || i === 1 || i === 2 || i === 4 || i === 5 || i === 6 || i === 8 || i === 9 || i === 10);
        var cy = y + 4 + lh / 2;
        if (center && i > 3 && i !== 7) cy = y + h / 2 - (cells[i].length - 1) * lh / 2;
        else if (center) cy = y + h / 2 - (cells[i].length - 1) * lh / 2;
        cells[i].forEach(function (l, k) {
          if (center) txt(l, x - cw(i) / 2, cy + k * lh, sz, '#111', 'center');
          else txt(l, x - 3, cy + k * lh, sz, '#111', 'right');
        });
      }
      if (i === 11) {
        var keys = RISK_KEYS;
        for (var k = 0; k < 3; k++) {
          var yy = y + h / 2 - 20 + k * 14;
          tick(x - cw(i) + 4, yy, choiceVal === keys[k], keys[k]);
          txt(RISK_CH[k], x - cw(i) + 16, yy + 5, 6.5, '#111', 'left', choiceVal === keys[k]);
        }
      }
      x -= cw(i);
    }
    y += h;
  }
  function siteLine() {
    var m = state.meta;
    txt('استمارة تقييم مخاطر', W - M, y + 8, 14, '#111', 'right', true);
    txt('HOI MEA', M, y + 8, 14, '#0B5FA5', 'left', true);
    y += 20;
    var s = 'رقم الموقع: ' + (m.siteName || '-') + '   ·   المحافظة: ' + (m.gov || '-') + '   ·   التاريخ: ' + fmtDate(m.date || todayISO()) + '   ·   مسؤول السلامة: ' + (m.officer || '-') + '   ·   نوع الموقع: ' + (m.type || '-');
    txt(s, W - M, y + 6, 8, '#333', 'right');
    y += 14;
  }
  function legend() {
    var wAll = W - M * 2;
    if (y + 118 > H - 20) newPage();
    var cwid = [60, 300, 28, 28, 28, 28, 28], tw = cwid.reduce(function (a, b) { return a + b; }, 0);
    var x0 = W - M, rh = 22;
    function cell(i, xx, w, fill, s, b, sz) {
      g.fillStyle = fill; g.fillRect(xx - w, y, w, rh); g.strokeStyle = BORDER; g.lineWidth = 0.6; g.strokeRect(xx - w, y, w, rh);
      var ls = wrap(s, w - 4, sz || 6.5, b);
      ls.slice(0, 3).forEach(function (l, k) { txt(l, xx - w / 2, y + rh / 2 + (k - (Math.min(ls.length, 3) - 1) / 2) * 7, sz || 6.5, '#111', 'center', b); });
    }
    var xx = x0;
    g.fillStyle = NAVY; g.fillRect(x0 - tw, y, tw, 14); txt('مصفوفة تقييم المخاطر', x0 - tw / 2, y + 7, 8, '#fff', 'center', true); y += 14;
    xx = x0; ['تصنيف المخاطر', 'الاجراء', '1', '2', '3', '4', '5'].forEach(function (s, i) { cell(i, xx, cwid[i], '#d9e1f2', s, true); xx -= cwid[i]; }); y += rh;
    RISK_LEGEND.forEach(function (l, k) {
      xx = x0;
      cell(0, xx, cwid[0], l[1], l[0], true, 8); xx -= cwid[0];
      cell(1, xx, cwid[1], l[1], l[2], false, 6.3); xx -= cwid[1];
      RISK_MATRIX[k + 1].forEach(function (v, j) { cell(j, xx, cwid[2 + j], riskCol(v), String(v), false, 8); xx -= cwid[2 + j]; });
      y += rh;
    });
    y += 6;
  }
  function loadSig(src) {
    return new Promise(function (res) { if (!src) return res(null); var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; });
  }
  function str(s) { return new TextEncoder().encode(s); }
  async function makePdf(canv, PW, PH) {
    var W = PW || 842, H = PH || 595;
    var blobs = await Promise.all(canv.map(function (c) { return new Promise(function (r) { c.toBlob(r, 'image/jpeg', 0.9); }); }));
    var chunks = [], len = 0;
    function push(u) { chunks.push(u); len += u.length; }
    function ps(s) { push(str(s)); }
    var n = canv.length, objCount = 2 + n * 3, off = new Array(objCount + 1).fill(0);
    ps('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    function so(num, d) { off[num] = len; ps(num + ' 0 obj\n' + d + (/\n$/.test(d) ? '' : '\n')); }
    so(1, '<< /Type /Catalog /Pages 2 0 R >>'); ps('endobj\n');
    var kids = []; for (var i = 0; i < n; i++) kids.push((3 + i * 3) + ' 0 R');
    so(2, '<< /Type /Pages /Count ' + n + ' /Kids [' + kids.join(' ') + '] >>'); ps('endobj\n');
    for (var k = 0; k < n; k++) {
      var pg = 3 + k * 3, ct = pg + 1, im = pg + 2, bytes = new Uint8Array(await blobs[k].arrayBuffer());
      so(pg, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /XObject << /Im0 ' + im + ' 0 R >> >> /Contents ' + ct + ' 0 R >>'); ps('endobj\n');
      var stream = 'q ' + W + ' 0 0 ' + H + ' 0 0 cm /Im0 Do Q';
      so(ct, '<< /Length ' + stream.length + ' >>\nstream\n' + stream + '\nendstream'); ps('endobj\n');
      so(im, '<< /Type /XObject /Subtype /Image /Width ' + canv[k].width + ' /Height ' + canv[k].height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + bytes.length + ' >>\nstream\n');
      push(bytes); ps('\nendstream\n'); ps('endobj\n');
    }
    var xs = len, xr = 'xref\n0 ' + (objCount + 1) + '\n0000000000 65535 f \n';
    for (var o = 1; o <= objCount; o++) xr += ('0000000000' + off[o]).slice(-10) + ' 00000 n \n';
    ps(xr); ps('trailer\n<< /Size ' + (objCount + 1) + ' /Root 1 0 R >>\nstartxref\n' + xs + '\n%%EOF\n');
    var total = 0; chunks.forEach(function (c) { total += c.length; });
    var out = new Uint8Array(total), p = 0; chunks.forEach(function (c) { out.set(c, p); p += c.length; });
    return new Blob([out], { type: 'application/pdf' });
  }
  async function build() {
    var r = riskEnsure();
    var s1 = await loadSig(r.sig.sup), s2 = await loadSig(r.sig.safe);
    var tmp = { sup: r.sig.sup, safe: r.sig.safe };
    pages = [];
    newPage(); siteLine(); headRow();
    RISK_ITEMS.forEach(function (it, i) {
      var inW = function (c) { return cw(c) - 6; };
      var cells = [wrapArr([it.n], inW(0)), wrapArr(it.h, inW(1)), wrapArr([it.e], inW(2)), bullets(it.c, inW(3), 6.5), [String(it.i[0])], [String(it.i[1])], [String(it.i[2])],
        bullets(it.x, inW(7), 6.5), it.r ? [String(it.r[0])] : null, it.r ? [String(it.r[1])] : null, it.r ? [String(it.r[2])] : null];
      row(cells, riskAnswer(i));
    });
    /* إجراء تصحيحي */
    if (y + 80 > H - 24) newPage();
    y += 6; g.fillStyle = NAVY; g.fillRect(M, y, W - M * 2, 14); txt('إجراء تصحيحي (خطر مضاف بخط اليد)', W - M - 6, y + 7, 8, '#fff', 'right', true); y += 14;
    headRow();
    var ex = r.extra.filter(function (e) { return e && (String(e.h || '').trim() || String(e.c || '').trim()); });
    var cnt = Math.max(2, ex.length);
    for (var e = 0; e < cnt; e++) {
      var en = ex[e];
      var cells2 = en ? [['إجراء تصحيحي'], wrapArr([en.h], cw(1) - 6), null, bullets(String(en.c || '').split('\n').filter(Boolean), cw(3) - 6, 6.5), null, null, null, null, null, null, null] : [null, null, null, null, null, null, null, null, null, null, null];
      rowBlank(cells2, 38);
    }
    sigRowPdf(s1, s2);
    legend();
    var canv = pages.slice();
    r.sig.sup = tmp.sup; r.sig.safe = tmp.safe;
    return await makePdf(canv);
  }
  function wrapArr(arr, maxW) { var o = []; arr.forEach(function (a) { wrap(a, maxW, 6.5).forEach(function (l) { o.push(l); }); }); return o; }
  function rowBlank(cells, minH) {
    var sz = 6.5, lh = 8.2, maxL = 1;
    cells.forEach(function (c, i) { if (c) maxL = Math.max(maxL, c.length); });
    var h = Math.max(maxL * lh + 6, minH);
    if (y + h > H - 24) { newPage(); headRow(); }
    var x = W - M;
    for (var i = 0; i < COLS.length; i++) {
      g.strokeStyle = BORDER; g.lineWidth = 0.6; g.strokeRect(x - cw(i), y, cw(i), h);
      if (cells[i]) cells[i].forEach(function (l, k) { txt(l, x - 3, y + 4 + lh / 2 + k * lh, sz, '#111', 'right'); });
      x -= cw(i);
    }
    y += h;
  }
  function sigRowPdf(s1, s2) {
    var h = 40;
    if (y + h + 130 > H - 20) newPage();
    var wAll = W - M * 2, wEach = wAll / 3, x = W - M;
    var cells = [['امضاء المشرف /', s1], ['التاريخ /', null], ['امضاء مسؤول السلامة /', s2]];
    cells.forEach(function (c, i) {
      var cx = x - wEach * i;
      g.fillStyle = NAVY; g.fillRect(cx - 80, y, 80, h); txt(c[0], cx - 40, y + h / 2, 7.5, '#fff', 'center', true);
      g.strokeStyle = BORDER; g.lineWidth = 0.6; g.strokeRect(cx - wEach, y, wEach, h); g.strokeRect(cx - 80, y, 80, h);
      if (i === 1) txt(fmtDate(state.meta.date || todayISO()), cx - 80 - (wEach - 80) / 2, y + h / 2, 8, '#111', 'center');
      else if (c[1]) g.drawImage(c[1], cx - wEach + 4, y + 2, wEach - 88, h - 4);
      else if (i === 2) txt(state.meta.officer || '', cx - 80 - (wEach - 80) / 2, y + h / 2, 8, '#111', 'center');
    });
    y += h + 8;
  }
  return { build: build, makePdf: makePdf };
})();

/* ============================================================
   F99-EMERGENCY-PLAN.pdf: Letter طولي، زي ورقة HOI-QHS-F99
   ============================================================ */
var F99Pdf = (function () {
  var W = 612, H = 792, K = 2, M = 36, BLUE = '#00B0F0', BORDER = '#000';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var g;
  function txt(s, x, y, sz, al, b, col) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; g.fillStyle = col || '#000'; g.textAlign = al || 'right'; g.fillText(String(s == null ? '' : s), x, y); }
  function cell(x, y, w, h, fill, s, b, al) {
    if (fill) { g.fillStyle = fill; g.fillRect(x, y, w, h); }
    g.strokeStyle = BORDER; g.lineWidth = 0.8; g.strokeRect(x, y, w, h);
    if (s != null && s !== '') {
      var sz = 10, t = String(s);
      g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT;
      while (g.measureText(t).width > w - 10 && sz > 6) { sz -= 0.5; g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; }
      if (al === 'center') txt(t, x + w / 2, y + h / 2 + 0.5, sz, 'center', b);
      else txt(t, x + w - 5, y + h / 2 + 0.5, sz, 'right', b);
    }
  }
  function loadImg(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function build() {
    var r = riskEnsure(), f = r.f99, m = state.meta;
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    var logo = await loadImg('icons/logo.png');
    if (logo) { var lh = 40, lw = lh * logo.width / logo.height; g.drawImage(logo, M, 28, lw, lh); }
    txt('خطه طوارئ الموقع', W - M, 52, 24, 'right', true);
    g.strokeStyle = '#000'; g.lineWidth = 1; g.beginPath(); g.moveTo(M, 78); g.lineTo(W - M, 78); g.stroke();
    var TW = W - M * 2, y = 98, rh = 22, q = TW / 4;
    /* الجدول الأول: 2 × 4 (الأزرق على اليمين) */
    cell(M + q * 3, y, q, rh, BLUE, 'رقم الموقع', false, 'center'); cell(M + q * 2, y, q, rh, null, m.siteName);
    cell(M + q, y, q, rh, BLUE, 'التاريخ', false, 'center'); cell(M, y, q, rh, null, fmtDate(m.date || todayISO()));
    y += rh;
    cell(M + q * 3, y, q, rh, BLUE, 'اسم المشروع', false, 'center'); cell(M + q * 2, y, q, rh, null, F99_FIXED.project);
    cell(M + q, y, q, rh, BLUE, 'اسم المسؤول', false, 'center'); cell(M, y, q, rh, null, m.engineer);
    y += rh + 28;
    var LW = TW * 0.45;
    var rows = [
      ['ارقام الطوارئ الرئيسيه ( الاسعاف – الشرطه –المطافى)', F99_FIXED.emerg, true],
      ['رقم الطوارئ الخاص بالشركة', F99_FIXED.company, true],
      ['اقرب مستشفى للموقع', f.hospital],
      ['اسم السائق ورقمه', ((m.driver || '') + ' ' + (f.phone || '')).trim()],
      ['المسؤول عن الانقاذ داخل الموقع', f.rescue],
      ['المسؤول عن اخلاء الموقع', f.evac],
      ['المسؤول عن الاسعافات الاوليه', f.firstaid],
      ['المسؤول عن مكافحه الحريق', f.fire],
      ['نقطة التجمع', f.assembly],
      ['المسافة المقدرة للمستشفى (كم)', f.dist],
      ['الوقت المتوقع للوصول (دقيقة)', f.eta]
    ];
    rows.forEach(function (rw) {
      cell(M + TW - LW, y, LW, rh, BLUE, rw[0], false, 'right');
      cell(M, y, TW - LW, rh, null, rw[1], !!rw[2], 'right');
      y += rh;
    });
    y += 22;
    cell(M, y, TW, 22, BLUE, 'خريطه الطوارئ والانقاذ', true, 'center'); y += 22;
    var mh = H - 60 - y;
    g.strokeStyle = BORDER; g.lineWidth = 0.8; g.strokeRect(M, y, TW, mh);
    if (f.sketch) {
      var im = await loadImg(f.sketch);
      if (im) { var s = Math.min((TW - 8) / im.width, (mh - 8) / im.height), iw = im.width * s, ih = im.height * s; g.drawImage(im, M + (TW - iw) / 2, y + (mh - ih) / 2, iw, ih); }
    }
    if (f.map) txt(f.map, M + TW - 6, y + mh - 10, 9, 'right');
    g.strokeStyle = '#000'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(M, H - 42); g.lineTo(W - M, H - 42); g.stroke();
    txt('Document #: HOI-QHS-F99      Issue Date:01.07.2024      Version #: 01      Revision #: 00', M, H - 30, 9, 'left');
    return await RiskPdf.makePdf([c], W, H);
  }
  return { build: build };
})();

/* ============================================================
   F100-CHECKLIST.pdf: Letter طولي، زي ورقة HOI-QHS-F100 (Safety Checklist)
   ============================================================ */
var F100Pdf = (function () {
  var W = 612, H = 792, K = 2, M = 30, BLUE = '#b4c6e7', BORDER = '#000';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var COLS = [34, 270, 50, 56, 44, 98];   /* من الشمال لليمين زي الورقة: Serial, Check, Comply, Not Comply, N/A, Comments */
  var TW = COLS.reduce(function (a, b) { return a + b; }, 0);
  var g, pages, y;
  function txt(s, x, yy, sz, al, b, col) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; g.fillStyle = col || '#000'; g.textAlign = al || 'center'; g.fillText(String(s == null ? '' : s), x, yy); }
  function wrap(s, maxW, sz, b) {
    g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT;
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function box(x, yy, w, h, fill) {
    if (fill) { g.fillStyle = fill; g.fillRect(x, yy, w, h); }
    g.strokeStyle = BORDER; g.lineWidth = 0.7; g.strokeRect(x, yy, w, h);
  }
  function newPage() {
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    pages.push(c); y = 30;
    txt('Document #: HOI-QHS-F100      Issue Date:01.07.2024      Version #: 01      Revision #: 00', M, H - 24, 8, 'left');
  }
  function need(h) { if (y + h > H - 40) newPage(); }
  function secBar(sec) {
    need(22 + 30 + 24);
    box(M, y, TW, 20, BLUE);
    txt(sec.t, M + 8, y + 10, 10, 'left', true);
    txt(sec.a, M + TW - 8, y + 10, 10, 'right', true);
    y += 20;
    colHead();
  }
  function colHead() {
    var h = 26, x = M, en = ['Serial', 'Check', 'Comply', 'Not Comply', 'N/A', 'Comments& Corrective'];
    var ar = ['التسلسل', 'الفحص', 'مطابقة', 'غير مطابقة', 'غير ذلك', 'التعليقات و الاجراءات التصحيحية'];
    for (var i = 0; i < 6; i++) {
      box(x, y, COLS[i], h, BLUE);
      var s = i === 5 ? 6.2 : 7.5;
      txt(en[i], x + COLS[i] / 2, y + 8, s, 'center', false);
      txt(ar[i], x + COLS[i] / 2, y + 18, s, 'center', false);
      x += COLS[i];
    }
    y += h;
  }
  function tick(cx, cy, key) {
    var col = key === 'bad' ? '#dc2626' : key === 'na' ? '#64748b' : '#16a34a';
    g.fillStyle = col; g.fillRect(cx - 5, cy - 5, 10, 10);
    g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 3, cy); g.lineTo(cx - 0.8, cy + 2.6); g.lineTo(cx + 3.4, cy - 2.6); g.stroke();
  }
  function itemRow(sec, ii, k, ck) {
    var it = sec.items[ii], v = ck.a[k] || '', cm = v === 'bad' ? String(ck.c[k] || '').trim() : '';
    var en = wrap(it[0], COLS[1] - 8, 8), ar = wrap(it[1], COLS[1] - 8, 8);
    var cl = cm ? wrap(cm, COLS[5] - 6, 6.6) : [];
    var h = Math.max((en.length + ar.length) * 10 + 6, cl.length * 8 + 6, 22);
    need(h);
    var x = M;
    for (var i = 0; i < 6; i++) { box(x, y, COLS[i], h); x += COLS[i]; }
    txt(String(ii + 1), M + COLS[0] / 2, y + h / 2, 9, 'center');
    var cx0 = M + COLS[0] + COLS[1] / 2, ty = y + h / 2 - ((en.length + ar.length - 1) * 10) / 2;
    en.forEach(function (l, n) { txt(l, cx0, ty + n * 10, 8, 'center'); });
    ar.forEach(function (l, n) { txt(l, cx0, ty + (en.length + n) * 10, 8, 'center'); });
    var keys = ['ok', 'bad', 'na'], px = M + COLS[0] + COLS[1];
    for (var j = 0; j < 3; j++) { if (v === keys[j]) tick(px + COLS[2 + j] / 2, y + h / 2, keys[j]); px += COLS[2 + j]; }
    var cxr = M + TW - COLS[5] + COLS[5] - 3;
    cl.forEach(function (l, n) { txt(l, cxr, y + 7 + n * 8, 6.6, 'right'); });
    y += h;
  }
  function violations(ck) {
    var bads = [];
    ckAll().forEach(function (x) { if (ck.a[x.k] === 'bad') bads.push(x); });
    var n = Math.max(7, bads.length), half = TW / 2;
    need(20 + 34);
    box(M, y, half, 18, BLUE); txt('Violation / مخالفة', M + half / 2, y + 9, 9, 'center');
    box(M + half, y, half, 18, BLUE); txt('Corrective Actions / اجراءات تصحيحية', M + half + half / 2, y + 9, 9, 'center');
    y += 18;
    for (var i = 0; i < n; i++) {
      var b = bads[i], vl = b ? wrap(b.k + '  ' + b.ar, half - 30, 8) : [], cl = b ? wrap(String(ck.c[b.k] || ''), half - 12, 8) : [];
      var h = Math.max(b ? Math.max(vl.length, cl.length) * 10 + 8 : 34, 34);
      need(h);
      box(M, y, half, h); box(M + half, y, half, h);
      txt(String(i + 1), M + 12, y + 12, 10, 'center');
      vl.forEach(function (l, k) { txt(l, M + half - 6, y + 12 + k * 10, 8, 'right'); });
      cl.forEach(function (l, k) { txt(l, M + TW - 6, y + 12 + k * 10, 8, 'right'); });
      y += h;
    }
    need(40);
    var sw = TW / 2, lw = 96;
    box(M, y, lw, 34, BLUE); box(M + lw, y, sw - lw, 34);
    txt('Hoi Supervision', M + lw / 2, y + 10, 8, 'center'); txt('Signature', M + lw / 2, y + 20, 8, 'center'); txt('توقيع مشرف هوى', M + lw / 2, y + 29, 8, 'center');
    box(M + sw, y, lw + 8, 34, BLUE); box(M + sw + lw + 8, y, sw - lw - 8, 34);
    txt('Safety Officer Signature', M + sw + (lw + 8) / 2, y + 12, 7.5, 'center'); txt('توقيع مسئول السلامة و الصحة', M + sw + (lw + 8) / 2, y + 25, 7.5, 'center');
    y += 34;
  }
  function loadImg(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function build() {
    var ck = ckEnsure(), m = state.meta;
    pages = []; newPage();
    var logo = await loadImg('icons/logo.png');
    if (logo) { var lh = 34, lw2 = lh * logo.width / logo.height; g.drawImage(logo, M, y, lw2, lh); }
    y += 42;
    box(M, y, TW, 20, BLUE); txt('Safety Checklist', M + TW / 2, y + 10, 13, 'center', true); y += 20;
    var q = TW / 4, lab = [['Site ID/رقم الموقع', m.siteName], ['Date/التاريخ', fmtDate(m.date || todayISO())], ['Type of site/نوع الموقع', m.type], ['Activity/النشاط', m.activity]];
    lab.forEach(function (c, i) {
      var x = M + i * q;
      box(x, y, q, 34);
      txt(c[0], x + q / 2, y + 8, 7.5, 'center', true);
      var sz = 9, t = String(c[1] || ''); g.font = sz + 'px ' + FONT;
      while (g.measureText(t).width > q - 8 && sz > 5.5) { sz -= 0.5; g.font = sz + 'px ' + FONT; }
      txt(t, x + q / 2, y + 23, sz, 'center');
    });
    y += 34;
    CK_SECTIONS.forEach(function (sec, si) {
      secBar(sec);
      sec.items.forEach(function (it, ii) { itemRow(sec, ii, (si + 1) + '.' + (ii + 1), ck); });
    });
    y += 6;
    violations(ck);
    return await RiskPdf.makePdf(pages, W, H);
  }
  return { build: build };
})();

/* ============================================================
   TBT.pdf / DRIVER-EVAL.pdf / VEHICLE-CHECK.pdf — نفس ورقة HOI-QHS-F100
   ============================================================ */
function hoiShotDataUrl(blob) {
  return new Promise(function (res) { try { var fr = new FileReader(); fr.onload = function () { res(String(fr.result)); }; fr.onerror = function () { res(''); }; fr.readAsDataURL(blob); } catch (e) { res(''); } });
}
var TBTFormPdf = (function () {
  var W = 612, H = 792, K = 2, M = 30, TW = 552, BLUE = '#b4c6e7', BORDER = '#000';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var g, pages, y;
  function txt(s, x, yy, sz, al, b) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; g.fillStyle = '#000'; g.textAlign = al || 'center'; g.fillText(String(s == null ? '' : s), x, yy); }
  function wrap(s, maxW, sz) {
    g.font = sz + 'px ' + FONT;
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function box(x, yy, w, h, fill) { if (fill) { g.fillStyle = fill; g.fillRect(x, yy, w, h); } g.strokeStyle = BORDER; g.lineWidth = 0.7; g.strokeRect(x, yy, w, h); }
  function newPage() {
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    pages.push(c); y = 30;
    txt('Document #: HOI-QHS-F100      Issue Date:01.07.2024      Version #: 01      Revision #: 00', M, H - 24, 8, 'left');
  }
  function need(h) { if (y + h > H - 46) newPage(); }
  function loadImg(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function build() {
    var t = tbtEnsure();
    pages = []; newPage();
    var logo = await loadImg('icons/logo.png');
    if (logo) { var lh = 34, lw2 = lh * logo.width / logo.height; g.drawImage(logo, M, y, lw2, lh); }
    y += 42;
    box(M, y, TW, 20, BLUE); txt('Toolbox Talk / محاضرة', M + TW / 2, y + 10, 13, 'center', true); y += 20;
    var c1 = TW * 0.24, c2 = TW * 0.30, c3 = TW * 0.16, c4 = TW * 0.30;
    function row4(l1, v1, l2, v2) {
      box(M, y, c1, 22, BLUE); txt(l1, M + c1 / 2, y + 11, 8, 'center', true);
      box(M + c1, y, c2, 22); txt(v1, M + c1 + c2 / 2, y + 11, 9, 'center');
      box(M + c1 + c2, y, c3, 22, BLUE); txt(l2, M + c1 + c2 + c3 / 2, y + 11, 8, 'center', true);
      box(M + c1 + c2 + c3, y, c4, 22); txt(v2, M + c1 + c2 + c3 + c4 / 2, y + 11, 9, 'center');
      y += 22;
    }
    row4('Site ID/رقم الموقع', t.site, 'Date/التاريخ', t.date);
    row4('Person in charge/الشخص المسؤول', t.incharge, 'Time/الوقت', t.time);
    box(M, y, TW, 18, BLUE); txt('Attendance Persons / الحاضرين', M + TW / 2, y + 9, 9, 'center', true); y += 18;
    var ac = [TW * 0.22, TW * 0.26, TW * 0.20, TW * 0.32];
    var ah = ['Signature/التوقيع', 'NID/بطاقة الرقم القومي', 'Date/التاريخ', 'Name/الأسم'];
    var x = M;
    for (var i = 0; i < 4; i++) { box(x, y, ac[i], 18, BLUE); txt(ah[i], x + ac[i] / 2, y + 9, 7.5, 'center', true); x += ac[i]; }
    y += 18;
    var rows = Math.max(8, t.att.length);
    for (var r = 0; r < rows; r++) {
      var a = t.att[r] || { n: '', id: '', d: '' };
      need(20);
      x = M;
      var vals = ['', (a.id || (typeof mxNid === 'function' ? mxNid(a.n) : '')), (state.meta.date || ''), a.n];
      for (var j = 0; j < 4; j++) { box(x, y, ac[j], 20); if (vals[j]) txt(vals[j], x + ac[j] / 2, y + 10, 8, 'center'); x += ac[j]; }
      y += 20;
    }
    y += 6;
    box(M, y, TW, 18, BLUE); txt('Subject/الموضوعات', M + TW / 2, y + 9, 9, 'center', true); y += 18;
    var ex = ['فيما يلي أمثلة من الموضوعات المحتملة : تقييم خطورة مكان العمل و التدريب على نشاط معين، و حمولة السيارة الآمنة، و وقوف السيارات و السقوط العمل الآمن فى المرتفعات، و اية قضايا اخرى.',
      'Following examples for the potential subjects: Risk assessment for the site, Training for a specific activity, Safety load cars, traffic, Car parking and Falling and safe working at height, etc.'];
    ex.forEach(function (l) { var ls = wrap(l, TW - 12, 8); ls.forEach(function (ln) { need(11); txt(ln, M + TW - 6, y + 6, 8, 'right'); y += 11; }); });
    var sl = t.subj ? wrap(t.subj, TW - 12, 9) : [];
    var sh = Math.max(80, sl.length * 12 + 12);
    need(sh); box(M, y, TW, sh);
    sl.forEach(function (ln, k) { txt(ln, M + TW - 6, y + 12 + k * 12, 9, 'right'); });
    y += sh + 6;
    box(M, y, TW, 18, BLUE); txt('Comments/التعليقات', M + TW / 2, y + 9, 9, 'center', true); y += 18;
    var cl = t.comments ? wrap(t.comments, TW - 12, 9) : [];
    var ch = Math.max(50, cl.length * 12 + 12);
    need(ch); box(M, y, TW, ch);
    cl.forEach(function (ln, k) { txt(ln, M + TW - 6, y + 12 + k * 12, 9, 'right'); });
    y += ch + 10;
    var sh2 = shotsFor(TBT_PIC_STEP).slice(0, 2);
    if (sh2.length) {
      var pw = (TW - 8) / 2, ph = 150;
      need(ph + 24);
      box(M, y, TW, 18, BLUE); txt('صور التيم أثناء المحاضرة / TBT team photos', M + TW / 2, y + 9, 9, 'center', true); y += 18;
      for (var p = 0; p < 2; p++) {
        var px = M + p * (pw + 8);
        box(px, y, pw, ph);
        var s = sh2[p];
        if (s && s.blob) {
          var du = await hoiShotDataUrl(s.blob);
          var im = du ? await loadImg(du) : null;
          if (im) {
            var sc = Math.min((pw - 6) / im.width, (ph - 6) / im.height);
            g.drawImage(im, px + (pw - im.width * sc) / 2, y + (ph - im.height * sc) / 2, im.width * sc, im.height * sc);
          }
        }
        y += 0;
      }
      y += ph + 8;
    }
    return await RiskPdf.makePdf(pages, W, H);
  }
  return { build: build };
})();

var DriverEvalPdf = (function () {
  var W = 612, H = 792, K = 2, M = 30, TW = 552, BLUE = '#b4c6e7', GREY = '#d9d9d9', BORDER = '#000';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var g, pages, y;
  function txt(s, x, yy, sz, al, b) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; g.fillStyle = '#000'; g.textAlign = al || 'center'; g.fillText(String(s == null ? '' : s), x, yy); }
  function wrap(s, maxW, sz) {
    g.font = sz + 'px ' + FONT;
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function box(x, yy, w, h, fill) { if (fill) { g.fillStyle = fill; g.fillRect(x, yy, w, h); } g.strokeStyle = BORDER; g.lineWidth = 0.7; g.strokeRect(x, yy, w, h); }
  function newPage() {
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    pages.push(c); y = 30;
    txt('Document #: HOI-QHS-F100      Issue Date:01.07.2024      Version #: 01      Revision #: 00', M, H - 24, 8, 'left');
  }
  function loadImg(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function build() {
    var d = drvEnsure();
    pages = []; newPage();
    var logo = await loadImg('icons/logo.png');
    if (logo) { var lh = 34, lw2 = lh * logo.width / logo.height; g.drawImage(logo, M, y, lw2, lh); }
    y += 42;
    txt('Driver Safety & Quality Evaluation From', M + TW / 2, y + 6, 12, 'center', true); y += 16;
    txt('نموذج تقييم سلامة وجودة السائق', M + TW / 2, y + 4, 11, 'center', true); y += 14;
    var a1 = TW * 0.24, a2 = TW * 0.46, a3 = TW * 0.12, a4 = TW * 0.18;
    box(M, y, a1, 22, BLUE); txt('Driver name (اسم السائق)', M + a1 / 2, y + 11, 8, 'center', true);
    box(M + a1, y, a2, 22); txt(d.name, M + a1 + a2 / 2, y + 11, 9, 'center');
    box(M + a1 + a2, y, a3, 22, BLUE); txt('Date(التاريخ)', M + a1 + a2 + a3 / 2, y + 11, 8, 'center', true);
    box(M + a1 + a2 + a3, y, a4, 22); txt(d.date, M + a1 + a2 + a3 + a4 / 2, y + 11, 9, 'center');
    y += 22;
    box(M, y, a1, 22, BLUE); txt('Plate number (رقم اللوحة)', M + a1 / 2, y + 11, 8, 'center', true);
    box(M + a1, y, TW - a1, 22); txt(d.plate, M + a1 + (TW - a1) / 2, y + 11, 9, 'center');
    y += 22;
    var qw = TW * 0.60, yw = TW * 0.09, nw = TW * 0.09, cw2 = TW * 0.22;
    box(M, y, qw, 18, GREY); txt('Question(السؤال)', M + qw / 2, y + 9, 8, 'center', true);
    box(M + qw, y, yw, 18, GREY); txt('Yes نعم', M + qw + yw / 2, y + 9, 8, 'center', true);
    box(M + qw + yw, y, nw, 18, GREY); txt('No لا', M + qw + yw + nw / 2, y + 9, 8, 'center', true);
    box(M + qw + yw + nw, y, cw2, 18, GREY); txt('Comment(تعليق)', M + qw + yw + nw + cw2 / 2, y + 9, 8, 'center', true);
    y += 18;
    DRV_Q.forEach(function (q, i) {
      var ar = wrap(q[1], qw - 10, 7.5), en = wrap(q[0], qw - 10, 7);
      var cl = d.c[i] ? wrap(String(d.c[i]), cw2 - 8, 7) : [];
      var h = Math.max((ar.length + en.length) * 9 + 8, cl.length * 9 + 8, 26);
      if (y + h > H - 40) newPage();
      box(M, y, qw, h);
      var ty = y + h / 2 - ((ar.length + en.length - 1) * 9) / 2;
      ar.forEach(function (l, k) { txt(l, M + qw - 5, ty + k * 9, 7.5, 'right'); });
      en.forEach(function (l, k) { txt(l, M + qw - 5, ty + (ar.length + k) * 9, 7, 'right'); });
      box(M + qw, y, yw, h);
      box(M + qw + yw, y, nw, h);
      box(M + qw + yw + nw, y, cw2, h);
      if (d.q[i] === 'yes') txt('✓', M + qw + yw / 2, y + h / 2, 12, 'center', true);
      if (d.q[i] === 'no') txt('✗', M + qw + yw + nw / 2, y + h / 2, 12, 'center', true);
      cl.forEach(function (l, k) { txt(l, M + TW - 5, y + 10 + k * 9, 7, 'right'); });
      y += h;
    });
    y += 10;
    box(M, y, TW, 20, BLUE); txt('Employee Name(الاسم): ' + (d.emp || ''), M + TW - 8, y + 10, 9, 'right', true);
    y += 20;
    var b1 = TW * 0.34, b2 = TW * 0.18, b3 = TW * 0.30, b4 = TW * 0.18;
    box(M, y, b1, 20, BLUE); txt('ID number(الرقم الوظيفي)', M + b1 / 2, y + 10, 8, 'center', true);
    box(M + b1, y, b2, 20); txt(d.empid, M + b1 + b2 / 2, y + 10, 9, 'center');
    box(M + b1 + b2, y, b3, 20, BLUE); txt('Mobile number(رقم الهاتف)', M + b1 + b2 + b3 / 2, y + 10, 8, 'center', true);
    box(M + b1 + b2 + b3, y, b4, 20); txt(d.mobile, M + b1 + b2 + b3 + b4 / 2, y + 10, 9, 'center');
    y += 20;
    return await RiskPdf.makePdf(pages, W, H);
  }
  return { build: build };
})();

var VehiclePdf = (function () {
  var W = 612, H = 792, K = 2, M = 30, TW = 552, BLUE = '#b4c6e7', GREY = '#bfbfbf', BORDER = '#000';
  var FONT = '"Tahoma","Noto Naskh Arabic","Droid Arabic Naskh","Segoe UI",sans-serif';
  var g, pages, y;
  function txt(s, x, yy, sz, al, b) { g.font = (b ? 'bold ' : '') + sz + 'px ' + FONT; g.fillStyle = '#000'; g.textAlign = al || 'center'; g.fillText(String(s == null ? '' : s), x, yy); }
  function wrap(s, maxW, sz) {
    g.font = sz + 'px ' + FONT;
    var words = String(s == null ? '' : s).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    return lines.length ? lines : [''];
  }
  function box(x, yy, w, h, fill) { if (fill) { g.fillStyle = fill; g.fillRect(x, yy, w, h); } g.strokeStyle = BORDER; g.lineWidth = 0.7; g.strokeRect(x, yy, w, h); }
  function tick(x, yy, on) { g.strokeStyle = BORDER; g.lineWidth = 0.8; g.strokeRect(x, yy, 9, 9); if (on) { g.fillStyle = '#16a34a'; g.fillRect(x + 1, yy + 1, 7, 7); } }
  function newPage() {
    var c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    g = c.getContext('2d'); g.scale(K, K); g.direction = 'rtl'; g.textBaseline = 'middle';
    g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
    pages.push(c); y = 30;
    txt('Document #: HOI-QHS-F100      Issue Date:01.07.2024      Version #: 01      Revision #: 00', M, H - 24, 8, 'left');
  }
  function loadImg(src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); }
  async function build() {
    var v = vehEnsure();
    pages = []; newPage();
    var logo = await loadImg('icons/logo.png');
    if (logo) { var lh = 34, lw2 = lh * logo.width / logo.height; g.drawImage(logo, M, y, lw2, lh); }
    y += 44;
    txt('Vehicle Daily Check-up from', M + TW / 2, y + 6, 12, 'center', true); y += 16;
    txt('نموذج فحص السيارة اليومي', M + TW / 2, y + 4, 11, 'center', true); y += 16;
    var c1 = TW * 0.22, c2 = TW * 0.28, c3 = TW * 0.16, c4 = TW * 0.16, c5 = TW * 0.18;
    box(M, y, c1, 24, GREY); txt('Driver name/اسم السائق', M + c1 / 2, y + 12, 8, 'center', true);
    box(M + c1, y, c2, 24); txt(v.name, M + c1 + c2 / 2, y + 12, 9, 'center');
    box(M + c1 + c2, y, c3, 24, GREY); txt('Date/التاريخ', M + c1 + c2 + c3 / 2, y + 12, 8, 'center', true);
    box(M + c1 + c2 + c3, y, c4, 24); txt(v.date, M + c1 + c2 + c3 + c4 / 2, y + 12, 9, 'center');
    box(M + c1 + c2 + c3 + c4, y, c5, 24, GREY); txt('Site NO/رقم الموقع', M + c1 + c2 + c3 + c4 + c5 / 2, y + 12, 8, 'center', true);
    y += 24;
    box(M, y, TW - c1, 24); txt(v.site, M + (TW - c1) / 2, y + 12, 9, 'center');
    box(M + TW - c1, y, c1, 24, GREY); txt('', M + TW - c1 / 2, y + 12, 8);
    y += 24;
    var t1 = TW * 0.20, t2 = TW * 0.34, t3 = TW * 0.30, t4 = TW * 0.16;
    box(M, y, t1, 26, GREY); txt('Car Type/نوع السيارة', M + t1 / 2, y + 13, 8, 'center', true);
    box(M + t1, y, t2, 26);
    tick(M + t1 + 14, y + 9, v.ctype === 'sedan'); txt('ملاكي (SEDAN)', M + t1 + 30, y + 13, 8.5, 'left');
    box(M + t1 + t2, y, t3, 26);
    tick(M + t1 + t2 + 14, y + 9, v.ctype === 'truck'); txt('نقل (SINGLE / JUMP)', M + t1 + t2 + 30, y + 13, 8.5, 'left');
    box(M + t1 + t2 + t3, y, t4, 26, GREY); txt('', M + t1 + t2 + t3 + t4 / 2, y + 13, 8);
    y += 26;
    box(M, y, TW * 0.28, 24, GREY); txt('Car/ NO: رقم السيارة', M + TW * 0.14, y + 12, 8, 'center', true);
    box(M + TW * 0.28, y, TW * 0.72, 24); txt(v.carno, M + TW * 0.28 + TW * 0.36, y + 12, 9, 'center');
    y += 24;
    txt('ضع علامة (✓) اذا كانت نتيجة الفحص نعم أو (x) اذا كانت نتيجة الفحص لا', M + TW / 2, y + 10, 8.5, 'center', true); y += 20;
    var nw = TW * 0.28, sw = TW * 0.18, qw = TW - nw - sw;
    box(M, y, qw, 20, GREY); txt('Checking/ Type الفحص', M + qw / 2, y + 10, 8, 'center', true);
    box(M + qw, y, sw, 20, GREY); txt('Status/الحالة', M + qw + sw / 2, y + 10, 8, 'center', true);
    box(M + qw + sw, y, nw, 20, GREY); txt('Notes/ملاحظات', M + qw + sw + nw / 2, y + 10, 8, 'center', true);
    y += 20;
    box(M + qw, y, sw / 2, 14, '#eee'); txt('Yes/نعم', M + qw + sw / 4, y + 7, 7.5, 'center', true);
    box(M + qw + sw / 2, y, sw / 2, 14, '#eee'); txt('No/لا', M + qw + sw * 0.75, y + 7, 7.5, 'center', true);
    y += 14;
    VEH_ITEMS.forEach(function (q, i) {
      var ar = wrap(q[1], qw - 10, 7.5), en = wrap(q[0], qw - 10, 7);
      var nt = v.notes[i] ? wrap(String(v.notes[i]), nw - 8, 7) : [];
      var h = Math.max((ar.length + en.length) * 9 + 8, nt.length * 9 + 8, 26);
      if (y + h > H - 40) newPage();
      box(M, y, qw, h);
      var ty = y + h / 2 - ((ar.length + en.length - 1) * 9) / 2;
      ar.forEach(function (l, k) { txt(l, M + qw - 5, ty + k * 9, 7.5, 'right'); });
      en.forEach(function (l, k) { txt(l, M + qw - 5, ty + (ar.length + k) * 9, 7, 'right'); });
      box(M + qw, y, sw / 2, h); box(M + qw + sw / 2, y, sw / 2, h);
      if (v.a[i] === 'yes') txt('✓', M + qw + sw / 4, y + h / 2, 12, 'center', true);
      if (v.a[i] === 'no') txt('✗', M + qw + sw * 0.75, y + h / 2, 12, 'center', true);
      box(M + qw + sw, y, nw, h);
      nt.forEach(function (l, k) { txt(l, M + TW - 5, y + 10 + k * 9, 7, 'right'); });
      y += h;
    });
    y += 26;
    if (y > H - 120) newPage();
    g.strokeStyle = BORDER; g.lineWidth = 0.8; g.beginPath(); g.moveTo(M, y); g.lineTo(W - M, y); g.stroke();
    txt('Driver Signature توقيع السائق', W - M, y - 10, 8.5, 'right', true);
    y += 26;
    g.strokeStyle = '#666'; g.lineWidth = 0.7; g.setLineDash([3, 3]);
    var ml = v.mgr ? wrap(v.mgr, TW - 12, 8.5) : [];
    for (var i = 0; i < 3; i++) { g.beginPath(); g.moveTo(M, y + i * 14); g.lineTo(W - M, y + i * 14); g.stroke(); }
    g.setLineDash([]);
    ml.forEach(function (l, k) { txt(l, W - M - 4, y + k * 14 - 5, 8.5, 'right'); });
    y += 3 * 14 + 4;
    txt('The comment of the director of the movement on the examination (malfunctions) / تعليق السيد مدير الحركة على (أعطال)الفحص', M + TW / 2, y + 8, 8, 'center', true);
    return await RiskPdf.makePdf(pages, W, H);
  }
  return { build: build };
})();
