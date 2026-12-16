(async function () {
    const pid = 'ctswkpavkhxgeaejlbem';
    const API = 'https://' + pid + '.supabase.co/rest/v1/site_visitors';
    const KEY = 'sb_publishable_EEhSDgifbOgEhSUS1bDavw_9jyhq44A';
    const HEADERS = { 'apikey': KEY, 'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' };

    let uid = localStorage.getItem('cyber_uid');
    if (!uid) {
        uid = 'DEV-' + Math.random().toString(36).substring(2, 7).toUpperCase();
        localStorage.setItem('cyber_uid', uid);
    }

    const saved = localStorage.getItem('cyber_guest_name');
    const label = saved ? (saved + ' [' + uid + ']') : ('Device [' + uid + ']');
    const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);

    let rowId = null;
    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: HEADERS,
            body: JSON.stringify({
                visitor_name: label,
                user_email: (saved && saved.includes('@')) ? saved : '',
                v_1: (isMobile ? '📱 Mobile' : '💻 PC') + ' | ' + Intl.DateTimeFormat().resolvedOptions().timeZone,
                v_2: 'Screen: ' + screen.width + 'x' + screen.height + ' | Lang: ' + navigator.language
            })
        });
        const rows = await res.json();
        if (rows && rows[0]) rowId = rows[0].id;
    } catch (e) {}

    if (rowId) {
        try {
            const ipRes = await fetch('https://api.' + 'ipify.org?format=json');
            const ipData = await ipRes.json();
            if (ipData && ipData.ip) {
                await fetch(API + '?id=eq.' + rowId, {
                    method: 'PATCH',
                    headers: HEADERS,
                    body: JSON.stringify({
                        v_1: 'IP: ' + ipData.ip + ' | ' + (isMobile ? '📱 Mobile' : '💻 PC') + ' | ' + Intl.DateTimeFormat().resolvedOptions().timeZone
                    })
                });
            }
        } catch (e) {}
    }

    // تحديث الاسم أو الإيميل عند الضغط على Save
    const saveBtn = document.getElementById('save-alias-btn');
    if (saveBtn) {
        saveBtn.addEventListener('click', async () => {
            const val = document.getElementById('guest-alias')?.value.trim();
            if (!val || !rowId) return;
            const body = { visitor_name: val + ' [' + uid + ']' };
            if (val.includes('@')) body.user_email = val;
            await fetch(API + '?id=eq.' + rowId, { method: 'PATCH', headers: HEADERS, body: JSON.stringify(body) });
        });
    }
})();
