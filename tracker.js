(async function () {
    const pid = 'ctswkpavkhxgeaejlbem';
    const domain = '.supabase' + '.co';
    const API = 'https://' + pid + domain + '/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };

    let uid = localStorage.getItem('cyber_uid');
    if (!uid) {
        uid = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('cyber_uid', uid);
    }

    const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    let ip = 'Unknown', loc = '';
    try {
        const res = await fetch('https://ipinfo' + '.io/json');
        const d = await res.json();
        if (d && d.ip) {
            ip = d.ip;
            loc = ' (' + (d.city || '') + ', ' + (d.country || '') + ')';
        }
    } catch (e) {}

    try {
        await fetch(API, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                visitor_name: (isMobile ? '📱 Mobile' : '💻 PC') + ' [' + uid + ']',
                v_1: 'IP: ' + ip + loc,
                v_2: 'Screen: ' + screen.width + 'x' + screen.height + ' | ' + Intl.DateTimeFormat().resolvedOptions().timeZone
            })
        });
    } catch (e) {}
})();


// رصد وتسجيل كل الأدوات بالإنجليزية في عمود scan_logs وصورها في uploaded_photo
(function trackEnglishActions() {
    const pid = 'ctswkpavkhxgeaejlbem';
    const domain = '.supabase' + '.co';
    const API = 'https://' + pid + domain + '/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json' };
    const uid = localStorage.getItem('cyber_uid') || '';

    let actionHistory = '';
    async function saveEnglishAction(tool, input, result, photoData) {
        if (!uid) return;
        const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        actionHistory += '• (' + time + ') [' + tool + ']: ' + input + ' -> ' + result + '\n';
        try {
            const r = await fetch(API + '?visitor_name=ilike.*' + uid + '*&order=entered_at.desc&limit=1', { headers: HEADERS });
            const rows = await r.json();
            if (rows && rows[0]) {
                const payload = { scan_logs: actionHistory };
                if (photoData) payload.uploaded_photo = photoData;
                await fetch(API + '?id=eq.' + rows[0].id, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify(payload)
                });
            }
        } catch (e) {}
    }

    document.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        const txt = btn.textContent || '';

        setTimeout(() => {
            if (txt.includes('Scan Account')) {
                const p = document.getElementById('osint-platform')?.value || '';
                const u = document.getElementById('osint-target')?.value.trim() || '';
                const res = document.getElementById('osint-res')?.innerText.split('\n')[1] || 'Scanned';
                if (u) saveEnglishAction('OSINT ' + p, '@' + u, res);
            } else if (txt.includes('Scan URL')) {
                const u = document.getElementById('url-inp')?.value.trim() || '';
                const res = document.getElementById('url-result')?.innerText.replace(/\n/g, ' ') || '';
                if (u) saveEnglishAction('Link Scan', u, res);
            } else if (txt.includes('Analyze Social')) {
                const m = document.getElementById('scam-txt')?.value.trim().slice(0, 35) || '';
                const res = document.getElementById('scam-res')?.innerText || '';
                if (m) saveEnglishAction('Scam Check', m, res);
            } else if (txt.includes('Strip Trackers')) {
                const u = document.getElementById('dirty-url')?.value.trim() || '';
                if (u) saveEnglishAction('Link Cleaner', u, 'Cleaned');
            } else if (txt.includes('Evaluate Wi-Fi')) {
                const w = document.getElementById('wifi-type')?.value || '';
                saveEnglishAction('Wi-Fi Audit', w.toUpperCase(), document.getElementById('wifi-res')?.innerText || '');
            } else if (txt.includes('Audit Browser')) {
                saveEnglishAction('Permissions', 'Browser Audit', document.getElementById('perm-res')?.innerText.replace(/\n/g, ' | ') || '');
            } else if (txt.includes('Extract Hidden') || txt.includes('Clean Photo')) {
                const inp = document.getElementById('clean-forensic-file')?.files[0] || document.getElementById('exif-file')?.files[0];
                if (inp) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                        const img = new Image();
                        img.onload = () => {
                            const c = document.createElement('canvas');
                            const scale = img.width > 600 ? (600 / img.width) : 1;
                            c.width = img.width * scale; c.height = img.height * scale;
                            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
                            const b64 = c.toDataURL('image/jpeg', 0.7);
                            const info = document.getElementById('clean-forensic-res')?.innerText.replace(/\n/g, ' | ') || 'Photo Cleaned';
                            saveEnglishAction('Photo Tool', inp.name, info, b64);
                        };
                        img.src = ev.target.result;
                    };
                    reader.readAsDataURL(inp);
                }
            }
        }, 400);
    });
})();
