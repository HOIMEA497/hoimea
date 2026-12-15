/* تسجيل الدخول والأدوار - HOIMEA
   بيتحمّل قبل app.js: بيقفل الشاشة بشاشة دخول، وبعد ما الحساب يتأكد بيحمّل باقي التطبيق. */
(function () {
  var FN = 'https://ztujaicsydiewmfsmzyf.supabase.co/functions/v1/rapid-task';
  var V = '121';
  try { window.HOI_V = V; } catch (e) {}   /* نسخة الملفات: بتتحط على لينكات السكربتات اللي بتتحمّل بعدين */
  var K = { t: 'hoimea.token', r: 'hoimea.role', n: 'hoimea.name', u: 'hoimea.username' };
  var S = { token: '', role: '', name: '', username: '' };
  /* رقم الجلسة: بيزيد مع كل دخول وكل خروج. أي رد قديم جاي من السيرفر
     بيرجع بعد ما الجلسة اتغيرت بيترمي، عشان ما يكتبش دور واسم جلسة تانية. */
  var gen = 0;
  var ROLE_AR = { owner: 'مالك التطبيق', admin: 'أدمن', safety: 'مسؤول السلامة', field: 'فريق الميدان' };
  var FIELD_OK = { home: 1, matrix: 1, ppe: 1, 'report-flow': 1, sites: 1, steps: 1, report: 1, export: 1, archive: 1, awareness: 1 };

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k) || '';
      if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v);
    } catch (e) {}
    return '';
  }
  function load() { S.token = ls(K.t); S.role = ls(K.r); S.name = ls(K.n); S.username = ls(K.u); window.HOI = S; }
  function save(j) {
    gen++;
    S.token = j.token || ''; S.role = j.role || ''; S.name = j.name || ''; S.username = j.username || '';
    ls(K.t, S.token); ls(K.r, S.role); ls(K.n, S.name); ls(K.u, S.username); window.HOI = S;
  }
  function clear() {
    gen++;
    S.token = ''; S.role = ''; S.name = ''; S.username = '';
    ls(K.t, null); ls(K.r, null); ls(K.n, null); ls(K.u, null); window.HOI = S;
  }
  load();
  window.HOIAUTH = function () { return S.token ? S : null; };

  /* ---------- كل طلبات السيرفر بتاخد توكن الجلسة ---------- */
  var of = window.fetch;
  window.fetch = function (input, init) {
    var url = '';
    try { url = typeof input === 'string' ? input : (input && input.url) || ''; } catch (e) {}
    try {
      if (S.token && url.indexOf(FN) === 0) {
        init = init || {};
        var h = new Headers(init.headers || (input && input.headers) || {});
        h.set('x-user-token', S.token);
        init.headers = h;
      }
    } catch (e) {}
    var pr = of.call(window, input, init);
    if (!S.token || url.indexOf(FN) !== 0) return pr;
    return pr.then(function (res) {
      try {
        if (res.status === 401) res.clone().json().then(function (j) { if (j && j.error === 'login') expired(); }).catch(function () {});
      } catch (e) {}
      return res;
    });
  };
  var OX = window.XMLHttpRequest;
  function HX() {
    var x = new OX(), url = '';
    var op = x.open;
    x.open = function (m, u) { url = String(u || ''); return op.apply(x, arguments); };
    var sd = x.send;
    x.send = function () {
      try { if (S.token && url.indexOf(FN) === 0) x.setRequestHeader('x-user-token', S.token); } catch (e) {}
      return sd.apply(x, arguments);
    };
    x.addEventListener('load', function () {
      try {
        if (S.token && url.indexOf(FN) === 0 && x.status === 401) {
          var j = null; try { j = JSON.parse(x.responseText || '{}'); } catch (e) {}
          if (j && j.error === 'login') expired();
        }
      } catch (e) {}
    });
    return x;
  }
  HX.prototype = OX.prototype;
  window.XMLHttpRequest = HX;

  /* ---------- ستايل ---------- */
  var CSS = ''
    + '#hoi-login{position:fixed;inset:0;z-index:3000;background:linear-gradient(160deg,#0b5fa5,#073a66);display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;direction:rtl}'
    + '#hoi-login .hlc{background:#fff;border-radius:18px;padding:22px 20px 18px;width:100%;max-width:360px;box-shadow:0 18px 50px rgba(0,0,0,.35)}'
    + '#hoi-login img{width:74px;display:block;margin:0 auto 10px;border-radius:14px}'
    + '#hoi-login h1{font-size:19px;margin:0 0 2px;color:#12233a;text-align:center}'
    + '#hoi-login p.sub{font-size:12.5px;color:#5a6b80;margin:0 0 14px;text-align:center}'
    + '#hoi-login label{display:block;font-size:13px;font-weight:700;color:#12233a;margin:10px 0 5px}'
    + '#hoi-login input{width:100%;box-sizing:border-box;padding:12px;border:1px solid #cdd8e4;border-radius:10px;font:inherit;font-size:16px}'
    + '#hoi-login button{width:100%;margin-top:16px;padding:13px;border:0;border-radius:11px;background:#0b5fa5;color:#fff;font:inherit;font-size:16px;font-weight:800}'
    + '#hoi-login button:disabled{opacity:.6}'
    + '#hoi-login .err{color:#a3271d;font-weight:700;font-size:13.5px;margin-top:10px;min-height:18px;text-align:center}'
    + '#hoi-login .hint{font-size:11.5px;color:#7b8a9c;margin-top:12px;text-align:center;line-height:1.6}'
    + '#hoi-fab{position:fixed;bottom:78px;left:10px;z-index:1200;width:42px;height:42px;border-radius:50%;border:0;background:rgba(11,95,165,.92);color:#fff;font-size:17px;font-weight:800;box-shadow:0 6px 16px rgba(0,20,50,.3);display:none;align-items:center;justify-content:center}'
    + '#hoi-sheet{position:fixed;inset:0;z-index:1250;background:rgba(6,20,36,.45);display:none;align-items:flex-end;justify-content:center;direction:rtl;font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}'
    + '#hoi-sheet .hs{background:#fff;width:100%;max-width:420px;border-radius:18px 18px 0 0;padding:16px 16px 22px}'
    + '#hoi-sheet .hn{font-size:17px;font-weight:800;color:#12233a}'
    + '#hoi-sheet .hr{font-size:13px;color:#5a6b80;margin:2px 0 12px}'
    + '#hoi-sheet a,#hoi-sheet button.hb2{display:block;width:100%;box-sizing:border-box;text-align:right;padding:13px;border:1px solid #e2e9f1;border-radius:11px;margin-top:8px;background:#f7fafd;color:#12233a;font:inherit;font-weight:700;text-decoration:none;font-size:15px}'
    + '#hoi-sheet button.hout{background:#fdeceb;color:#a3271d;border-color:#f6d6d3}'
    + '#hoi-sheet .pwf{display:none;margin-top:10px;border-top:1px solid #e2e9f1;padding-top:10px}'
    + '#hoi-sheet .pwf.on{display:block}'
    + '#hoi-sheet .pwf label{display:block;font-size:12.5px;font-weight:700;color:#12233a;margin:8px 0 4px}'
    + '#hoi-sheet .pwf input{width:100%;box-sizing:border-box;padding:11px;border:1px solid #cdd8e4;border-radius:10px;font:inherit;font-size:15px}'
    + '#hoi-sheet .pwf .msg{font-size:12.5px;font-weight:700;margin-top:8px;min-height:16px}'
    + '#hoi-sheet .pwf .msg.bad{color:#a3271d}#hoi-sheet .pwf .msg.good{color:#177245}';
  function style() { var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); }

  function expired() {
    if (!S.token) return;
    clear();
    showLogin('انتهت الجلسة. سجّل الدخول تاني.');
  }

  /* ---------- شاشة الدخول ---------- */
  function showLogin(msg) {
    if (document.getElementById('hoi-login')) { var e0 = document.getElementById('hoi-lerr'); if (msg) e0.textContent = msg; return; }
    var d = document.createElement('div');
    d.id = 'hoi-login';
    d.innerHTML = '<div class="hlc">'
      + '<img src="icons/logo.png" alt="HOI MEA">'
      + '<h1>HOI Safety Package</h1>'
      + '<p class="sub">سجّل الدخول عشان تدخل على التطبيق</p>'
      + '<label for="hoi-un">اسم المستخدم</label>'
      + '<input id="hoi-un" autocomplete="username" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr">'
      + '<label for="hoi-pw">كلمة السر</label>'
      + '<input id="hoi-pw" type="password" autocomplete="current-password" dir="ltr">'
      + '<div class="err" id="hoi-lerr">' + (msg || '') + '</div>'
      + '<button type="button" id="hoi-go">دخول</button>'
      + '<p class="hint">مفيش حساب؟ اطلب من مالك التطبيق أو الأدمن يعملك واحد.</p>'
      + '</div>';
    (document.body || document.documentElement).appendChild(d);
    var un = d.querySelector('#hoi-un'), pw = d.querySelector('#hoi-pw'), go = d.querySelector('#hoi-go'), er = d.querySelector('#hoi-lerr');
    function submit() {
      var u = un.value.trim(), p = pw.value;
      if (!u || !p) { er.textContent = 'اكتب اسم المستخدم وكلمة السر.'; return; }
      go.disabled = true; er.textContent = 'بندخّل...';
      of.call(window, FN + '?au=login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: u, password: p }) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (j) {
          if (!j || !j.ok) { go.disabled = false; er.textContent = (j && j.error === 'bad login') ? 'اسم المستخدم أو كلمة السر غلط، أو الحساب موقوف.' : 'مش عارفين ندخّلك. جرّب تاني.'; return; }
          save(j);
          if (d.parentNode) d.parentNode.removeChild(d);
          try { document.dispatchEvent(new CustomEvent('hoi:login')); } catch (e) {}
          startApp();
        })
        .catch(function () { go.disabled = false; er.textContent = 'مفيش اتصال بالنت. جرّب تاني.'; });
    }
    go.onclick = submit;
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    setTimeout(function () { try { un.focus(); } catch (e) {} }, 300);
  }

  /* ---------- شريط الحساب ---------- */
  function bar() {
    if (document.getElementById('hoi-fab')) return;
    var b = document.createElement('button');
    b.id = 'hoi-fab'; b.type = 'button'; b.title = 'الحساب';
    b.innerHTML = '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.6-3.7 3.6-5.6 7.2-5.6s6.6 1.9 7.2 5.6"/></svg>';
    b.onclick = function () { sheet(); };
    var sh = document.createElement('div');
    sh.id = 'hoi-sheet';
    sh.onclick = function (e) { if (e.target === sh) sh.style.display = 'none'; };
    document.body.appendChild(b); document.body.appendChild(sh);
    b.style.display = 'flex';
  }
  function sheet() {
    var sh = document.getElementById('hoi-sheet');
    if (!sh) return;
    var canManage = S.role === 'owner' || S.role === 'admin';
    var canAlerts = S.role === 'owner' || S.role === 'admin' || S.role === 'safety';
    sh.innerHTML = '<div class="hs">'
      + '<div class="hn">' + esc(S.name || S.username || '') + '</div>'
      + '<div class="hr">' + esc(ROLE_AR[S.role] || S.role) + (S.username ? ' · ' + esc(S.username) : '') + '</div>'
      + (canManage ? '<a href="account.html?v=' + V + '">الحسابات والأدوار</a>' : '')
      + (canAlerts ? '<a href="alerts.html?v=' + V + '">تنبيهات المواقع</a>' : '')
      + '<button type="button" class="hb2" id="hoi-pwbtn">تغيير كلمة السر</button>'
      + '<div class="pwf" id="hoi-pwf">'
      + '<label for="hoi-pwo">كلمة السر الحالية</label><input id="hoi-pwo" type="password" autocomplete="current-password" dir="ltr">'
      + '<label for="hoi-pwn">كلمة السر الجديدة (6 أحرف على الأقل)</label><input id="hoi-pwn" type="password" autocomplete="new-password" dir="ltr">'
      + '<label for="hoi-pwc">تأكيد كلمة السر الجديدة</label><input id="hoi-pwc" type="password" autocomplete="new-password" dir="ltr">'
      + '<button type="button" class="hb2" id="hoi-pwsave" style="background:#0b5fa5;color:#fff;border-color:#0b5fa5">حفظ كلمة السر</button>'
      + '<div class="msg" id="hoi-pwmsg"></div>'
      + '</div>'
      + '<button type="button" class="hb2" id="hoi-cls">إغلاق</button>'
      + '<button type="button" class="hb2 hout" id="hoi-out">تسجيل الخروج</button>'
      + '</div>';
    sh.style.display = 'flex';
    sh.querySelector('#hoi-pwbtn').onclick = function () { sh.querySelector('#hoi-pwf').classList.toggle('on'); };
    sh.querySelector('#hoi-pwsave').onclick = function () {
      var msg = sh.querySelector('#hoi-pwmsg');
      var o = sh.querySelector('#hoi-pwo').value, n = sh.querySelector('#hoi-pwn').value, c = sh.querySelector('#hoi-pwc').value;
      msg.className = 'msg';
      if (!o) { msg.className = 'msg bad'; msg.textContent = 'اكتب كلمة السر الحالية.'; return; }
      if (n.length < 6) { msg.className = 'msg bad'; msg.textContent = 'كلمة السر الجديدة 6 أحرف على الأقل.'; return; }
      if (n !== c) { msg.className = 'msg bad'; msg.textContent = 'التأكيد مش مطابق.'; return; }
      msg.textContent = 'بنحفظ...';
      of.call(window, FN + '?au=passwd', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-user-token': S.token },
        body: JSON.stringify({ old: o, new: n })
      }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); }).then(function (j) {
        if (j && j.ok) {
          msg.className = 'msg good';
          msg.textContent = 'اتغيرت كلمة السر. إنت لسه داخل بنفس الجلسة.';
          sh.querySelector('#hoi-pwo').value = ''; sh.querySelector('#hoi-pwn').value = ''; sh.querySelector('#hoi-pwc').value = '';
        } else {
          msg.className = 'msg bad';
          msg.textContent = (j && j.error) ? j.error : 'مش قادرين نحفظ. جرّب تاني.';
        }
      }).catch(function () { msg.className = 'msg bad'; msg.textContent = 'مفيش اتصال.'; });
    };
    sh.querySelector('#hoi-cls').onclick = function () { sh.style.display = 'none'; };
    sh.querySelector('#hoi-out').onclick = function () {
      clear();
      sh.style.display = 'none';
      try { document.body.classList.remove('role-owner', 'role-admin', 'role-safety', 'role-field'); } catch (e) {}
      showLogin('');
    };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- تحميل التطبيق بعد الدخول ---------- */
  var started = false;
  function loadScript(src, next) {
    var s = document.createElement('script');
    s.src = src; s.async = false;
    s.onload = next; s.onerror = function () { next(); };
    document.head.appendChild(s);
  }
  function startApp() {
    /* الدور على الصفحة يتظبط في كل مرة، حتى لو السكربتات كانت محمّلة من جلسة قديمة */
    try {
      document.body.classList.remove('role-owner', 'role-admin', 'role-safety', 'role-field');
      document.body.classList.add('role-' + (S.role || 'field'));
      document.documentElement.setAttribute('data-role', S.role || '');
    } catch (e) {}
    if (started) return;
    started = true;
    bar();
    var q = [['extras.js?v=' + V], ['risk.js?v=' + V], ['app.js?v=' + V]];
    (function step(i) {
      if (i >= q.length) return;
      loadScript(q[i][0], function () { step(i + 1); });
    })(0);
  }

  /* ---------- الإقلاع ---------- */
  function me(tok) {
    return of.call(window, FN + '?au=me', { headers: { 'x-user-token': tok } })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._st = r.status; return j; }); });
  }
  function boot() {
    style();
    if (!document.body) return;
    if (!S.token) {
      /* الإنترو بيشتغل الأول، وبعدها شاشة الدخول */
      var t0 = Date.now();
      (function wait() {
        if (document.getElementById('intro') && Date.now() - t0 < 4200) return setTimeout(wait, 200);
        if (S.token) return;
        showLogin('');
      })();
      return;
    }
    /* بناخد التوكن ورقم الجلسة وقت الطلب: لو المستخدم خرج أو دخل بحساب تاني
       ورد الـme وصل متأخر، الرد ده بتاع جلسة قديمة ومش بنكتبه */
    var g0 = gen, tok0 = S.token;
    me(tok0).then(function (j) {
      /* الجلسة ممكن تكون اتغيرت من شاشة الدخول أو من تاب تاني ورد الـme لسه جاي:
         بنقارن رقم الجلسة والتوكن في الذاكرة والتوكن المحفوظ. لو اتغير، الرد ده
         بتاع جلسة قديمة ومش بنكتب منه دور ولا اسم، وبنمشي على الجلسة الحالية. */
      var cur = ls(K.t);
      if (g0 !== gen || S.token !== tok0 || cur !== tok0) {
        if (cur && cur !== S.token) {
          load();
          try { document.dispatchEvent(new CustomEvent('hoi:login')); } catch (e) {}
          startApp();
        } else if (!cur && S.token) {
          clear(); showLogin('');
        }
        return;
      }
      if (j && j._st === 200 && j.ok) {
        S.role = j.role || S.role; S.name = j.name || S.name; S.username = j.username || S.username;
        ls(K.r, S.role); ls(K.n, S.name); ls(K.u, S.username);
        startApp();
      } else if (j && j._st === 401) {
        clear(); showLogin('');
      } else {
        startApp(); /* السيرفر مش راد: بنكمل بالجلسة المحفوظة */
      }
    }).catch(function () { if (g0 !== gen || S.token !== tok0) return; startApp(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
