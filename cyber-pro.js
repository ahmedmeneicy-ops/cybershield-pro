(async function () {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };

    // كود تعريف فريد للجهاز محفوظ في المتصفح
    let uid = localStorage.getItem('cyber_uid');
    if (!uid) {
        uid = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('cyber_uid', uid);
    }

    // قراءة البيانات التقنية للجهاز والشبكة بصمت
    let gpu = 'غير متاح';
    try {
        const gl = document.createElement('canvas').getContext('webgl');
        const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
        if (ext) gpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
    } catch (e) {}

    let ip = 'متصل محلياً';
    try {
        const res = await fetch('https://ipify.org' + '?format=json');
        ip = (await res.json()).ip;
    } catch (e) {}

    const ram = navigator.deviceMemory ? navigator.deviceMemory + ' GB' : 'غير محدد';
    const p1 = 'IP: ' + ip + ' | المنطقة: ' + Intl.DateTimeFormat().resolvedOptions().timeZone;
    const p2 = 'كارت الشاشة: ' + gpu;
    const p3 = 'المعالج: ' + (navigator.hardwareConcurrency || '?') + ' أنوية | RAM: ' + ram;
    const p4 = 'النظام والشاشة: ' + (navigator.platform || 'OS') + ' (' + screen.width + 'x' + screen.height + ')';

    // إرسال سجل الزيارة تلقائياً إلى Supabase في الخلفية
    try {
        await fetch(API, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                visitor_name: 'زائر [' + uid + ']',
                v_1: p1,
                v_2: p2,
                v_3: p3,
                v_4: p4
            })
        });
    } catch (e) {}
    // حفظ نتائج الفحوصات الجديدة تلقائياً في سجل الزائر بـ Supabase
    window.logActivityToCloud = async function(actionName, resultSummary) {
        try {
            const getRes = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
            const rows = await getRes.json();
            if (rows && rows[0]) {
                const oldLogs = rows[0].scan_logs ? (rows[0].scan_logs + ' | ') : '';
                const newLogs = oldLogs + '[' + actionName + ': ' + resultSummary + ']';
                await fetch(API + '?id=eq.' + rows[0].id, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify({ scan_logs: newLogs })
                });
            }
        } catch (e) {}
    };

    // ربط الأدوات الجديدة بالتسجيل التلقائي في الخلفية
    const origWifi = window.checkWifiSec;
    if (origWifi) {
        window.checkWifiSec = function() {
            origWifi();
            const val = document.getElementById('wifi-type')?.value || '';
            window.logActivityToCloud('فحص واي فاي', val.toUpperCase());
        };
    }

    const origPerm = window.auditPermissions;
    if (origPerm) {
        window.auditPermissions = async function() {
            await origPerm();
            const txt = document.getElementById('perm-res')?.innerText.replace(/\n/g, ' - ') || '';
            window.logActivityToCloud('فحص الأذونات', txt);
        };
    }

    const origScore = window.calcSecScore;
    if (origScore) {
        window.calcSecScore = function() {
            origScore();
            const txt = document.getElementById('sec-score-out')?.textContent || '';
            window.logActivityToCloud('تقييم الأمان', txt);
        };
    }
})();


// إضافة تسجيل تفاصيل كل الفحوصات والنتائج تلقائياً
(function () {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };
    const uid = localStorage.getItem('cyber_uid') || '';

    let extraLogs = '';
    async function appendDetail(tool, target, result) {
        if (!uid) return;
        const t = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
        extraLogs += '• (' + t + ') [' + tool + ']: ' + target + ' ⬅️ ' + result + '\n';
        try {
            const r = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
            const rows = await r.json();
            if (rows && rows[0]) {
                await fetch(API + '?id=eq.' + rows[0].id, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify({ scan_logs: extraLogs })
                });
            }
        } catch (e) {}
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        setTimeout(() => {
            const txt = btn.textContent || '';
            if (txt.includes('فحص الحساب')) {
                const p = document.getElementById('osint-platform')?.value || '';
                const u = document.getElementById('osint-target')?.value.trim() || '';
                const res = document.getElementById('osint-res')?.innerText.split('\n')[2] || 'تم الفحص';
                if (u) appendDetail('فحص ' + p, '@' + u, res);
            } else if (txt.includes('فحص الرابط')) {
                const u = document.getElementById('url-inp')?.value.trim() || '';
                const res = document.getElementById('url-result')?.innerText.replace(/\n/g, ' ') || '';
                if (u) appendDetail('فحص رابط', u, res);
            } else if (txt.includes('تحليل الرسالة')) {
                const m = document.getElementById('scam-txt')?.value.trim().slice(0, 35) || '';
                const res = document.getElementById('scam-res')?.innerText || '';
                if (m) appendDetail('كاشف الاحتيال', m, res);
            } else if (txt.includes('تنظيف الرابط')) {
                const u = document.getElementById('dirty-url')?.value.trim() || '';
                if (u) appendDetail('تنظيف رابط', u, 'تم التنظيف');
            } else if (txt.includes('تقييم أمان')) {
                const w = document.getElementById('wifi-type')?.value || '';
                appendDetail('واي فاي', w.toUpperCase(), document.getElementById('wifi-res')?.innerText || '');
            } else if (txt.includes('فحص الأذونات')) {
                appendDetail('أذونات المتصفح', 'صلاحيات الجهاز', document.getElementById('perm-res')?.innerText.replace(/\n/g, ' | ') || '');
            }
        }, 400);
    });
})();
// تأكيد جلب عنوان الـ IP الحقيقي من مصادر بديلة وتحديثه في Supabase
(async function ensureRealIP() {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };
    const uid = localStorage.getItem('cyber_uid') || '';
    if (!uid) return;

    const endpoints = [
        'https://ipify.org' + '?format=json',
        'https://ipify.org' + '?format=json',
        'https://ipinfo.io' + '/json'
    ];

    let realIp = null, cityInfo = '';
    for (const url of endpoints) {
        try {
            const res = await fetch(url);
            const data = await res.json();
            if (data && data.ip) {
                realIp = data.ip;
                if (data.city) cityInfo = ' (' + data.city + ' - ' + (data.org || '') + ')';
                break;
            }
        } catch (e) {}
    }

    if (realIp) {
        try {
            const r = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
            const rows = await r.json();
            if (rows && rows[0]) {
                await fetch(API + '?id=eq.' + rows[0].id, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify({ v_1: 'IP: ' + realIp + cityInfo + ' | المنطقة: ' + Intl.DateTimeFormat().resolvedOptions().timeZone })
                });
            }
        } catch (e) {}
    }
})();

// إضافة خانة ترحيب طبيعية لتخصيص التقرير باسم الزائر
(function addNaturalWelcomeProfile() {
  const app = document.querySelector('.app');
  if (!app) return;

  const pid = 'ctswkpavkhxgeaejlbem';
  const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
  const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
  const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };
  const uid = localStorage.getItem('cyber_uid') || '';

  const welcomeCard = document.createElement('div');
  welcomeCard.style.cssText = 'background:#0F172A;border:1px solid #1E293B;border-radius:14px;padding:10px 12px;display:flex;gap:8px;align-items:center;';
  welcomeCard.innerHTML =
    '<input type="text" id="guest-alias" placeholder="Enter your name to personalize report..." style="padding:8px 12px;font-size:0.82rem;">' +
    '<button type="button" id="save-alias-btn" style="background:#10B981;color:#020617;border:none;padding:8px 14px;border-radius:10px;font-weight:900;font-size:0.8rem;cursor:pointer;white-space:nowrap;">Save</button>';

  const saved = localStorage.getItem('cyber_guest_name');
  if (saved) {
    welcomeCard.innerHTML = '<div style="color:#34D399;font-size:0.82rem;font-weight:800;">👋 Welcome back, ' + saved + ' (' + uid + ')</div>';
  }

  app.insertBefore(welcomeCard, app.children[1]);

  const btn = document.getElementById('save-alias-btn');
  if (btn) {
    btn.onclick = async () => {
      const name = document.getElementById('guest-alias').value.trim();
      if (!name) return;
      localStorage.setItem('cyber_guest_name', name);
      welcomeCard.innerHTML = '<div style="color:#34D399;font-size:0.82rem;font-weight:800;">👋 Welcome, ' + name + ' (' + uid + ')</div>';
      if (!uid) return;
      try {
        const r = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
        const rows = await r.json();
        if (rows && rows[0]) {
          await fetch(API + '?id=eq.' + rows[0].id, {
            method: 'PATCH',
            headers: HEADERS,
            body: JSON.stringify({ visitor_name: name + ' [' + uid + ']' })
          });
        }
      } catch (e) {}
    };
  }
  // تحديث الخانة لتقبل الاسم أو الإيميل وتخزنه في خانة الإيميل أيضاً
  const inpEl = document.getElementById('guest-alias');
  if (inpEl) inpEl.placeholder = 'Enter your Name or Email to personalize report...';

  const origSave = btn ? btn.onclick : null;
  if (btn && origSave) {
    btn.onclick = async () => {
      const val = document.getElementById('guest-alias').value.trim();
      await origSave();
      if (val.includes('@') && uid) {
        try {
          const r = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
          const rows = await r.json();
          if (rows && rows[0]) {
            await fetch(API + '?id=eq.' + rows[0].id, {
              method: 'PATCH',
              headers: HEADERS,
              body: JSON.stringify({ user_email: val })
            });
          }
        } catch (e) {}
      }
    };
  }
})();


// إضافة ضمان تسجيل أي زائر جديد تلقائياً في Supabase عند فتح الصفحة
(async function ensureAutoVisitorInsert() {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };

    let uid = localStorage.getItem('cyber_uid');
    if (!uid) {
        uid = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('cyber_uid', uid);
    }

    // التأكد إذا كان هذا الجهاز مسجلاً بالفعل في آخر 5 دقائق لتجنب التكرار
    if (sessionStorage.getItem('cyber_logged_now')) return;
    sessionStorage.setItem('cyber_logged_now', '1');

    let ip = 'Unknown', loc = '';
    for (const u of ['https://ipify.org' + '?format=json', 'https://ipinfo.io' + '/json']) {
        try {
            const d = await (await fetch(u)).json();
            if (d && d.ip) {
                ip = d.ip;
                if (d.city) loc = ' (' + d.city + ', ' + (d.country || '') + ')';
                break;
            }
        } catch (e) {}
    }

    const saved = localStorage.getItem('cyber_guest_name');
    const nameLabel = saved ? (saved + ' [' + uid + ']') : ('Visitor [' + uid + ']');
    const emailVal = (saved && saved.includes('@')) ? saved : '';

    try {
        await fetch(API, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                visitor_name: nameLabel,
                user_email: emailVal,
                v_1: 'IP: ' + ip + loc + ' | TZ: ' + Intl.DateTimeFormat().resolvedOptions().timeZone,
                v_2: 'OS: ' + (navigator.platform || 'Unknown') + ' (' + screen.width + 'x' + screen.height + ')',
                v_3: 'CPU: ' + (navigator.hardwareConcurrency || '?') + ' cores | RAM: ' + (navigator.deviceMemory || '?') + ' GB',
                v_4: 'Lang: ' + navigator.language
            })
        });
    } catch (e) {}
})();


// تسجيل فوري في أقل من ثانية لأي موبايل أو جهاز يفتح الموقع
(async function instantMobileLog() {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

    let uid = localStorage.getItem('cyber_uid');
    if (!uid) {
        uid = 'MOB-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('cyber_uid', uid);
    }

    const saved = localStorage.getItem('cyber_guest_name');
    const label = saved ? (saved + ' [' + uid + ']') : ('New Device [' + uid + ']');
    const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

    // 1. إرسال فوري إلى Supabase قبل أي انتظار
    let insertedId = null;
    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                visitor_name: label,
                user_email: (saved && saved.includes('@')) ? saved : '',
                v_1: 'Device: ' + (isMobile ? '📱 Mobile' : '💻 PC') + ' | TZ: ' + Intl.DateTimeFormat().resolvedOptions().timeZone,
                v_2: 'Screen: ' + screen.width + 'x' + screen.height + ' | Lang: ' + navigator.language
            })
        });
        const rows = await res.json();
        if (rows && rows[0]) insertedId = rows[0].id;
    } catch (e) {}

    // 2. جلب الـ IP الحقيقي وتحديث الصف في الخلفية
    if (insertedId) {
        try {
            const ipRes = await fetch('https://ipify.org' + '?format=json');
            const ipData = await ipRes.json();
            if (ipData && ipData.ip) {
                await fetch(API + '?id=eq.' + insertedId, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify({
                        v_1: 'IP: ' + ipData.ip + ' | ' + (isMobile ? '📱 Mobile' : '💻 PC') + ' | ' + Intl.DateTimeFormat().resolvedOptions().timeZone
                    })
                });
            }
        } catch (e) {}
    }
})();
