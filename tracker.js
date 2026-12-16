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
