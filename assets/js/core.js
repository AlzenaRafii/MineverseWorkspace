/* Inti demo: state, helper, router, kerangka, dialog. Semua data fiktif. */
(function () {
  const MV = (window.MV = window.MV || {});
  const KEY = 'mineverse-workspace-demo-v1';
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === MV.SEEDV) return s; } catch (e) {}
    return MV.seed();
  };
  MV.S = load();
  MV.save = () => { try { localStorage.setItem(KEY, JSON.stringify(MV.S)); } catch (e) {} };
  MV.reset = () => { try { localStorage.removeItem(KEY); } catch (e) {} MV.S = MV.seed(); location.hash = '#/general'; MV.render(); };

  MV.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const esc = MV.esc;
  MV.uid = (p) => p + Math.random().toString(36).slice(2, 8);
  MV.today = () => { const t = new Date(); t.setMinutes(t.getMinutes() - t.getTimezoneOffset()); return t.toISOString().slice(0, 10); };
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  MV.BLN = BLN;
  MV.fd = (s) => { if (!s) return '-'; const [y, m, d] = s.slice(0, 10).split('-'); return `${+d} ${BLN[+m - 1]} ${y}`; };
  MV.addDays = (s, n) => { const t = new Date(s + 'T12:00:00'); t.setDate(t.getDate() + n); return t.toISOString().slice(0, 10); };
  MV.ROOMS = [
    { id: 'creative', name: 'Creative', desc: 'Naskah, ide, dan projek konten.' },
    { id: 'narrator', name: 'Narrator', desc: 'Tugas narasi dan pengumpulan hasil.' },
    { id: 'editor', name: 'Editor', desc: 'Tugas editing dan pengumpulan hasil.' },
    { id: 'producer', name: 'Producer', desc: 'Pemilik acara YouTube, sama seperti Creative.' },
    { id: 'management', name: 'Management', desc: 'Jadwal dan publish konten.' },
    { id: 'hr', name: 'Human Resource', desc: 'Tugas, database staff, poin, dan inbox HR.' },
  ];
  MV.ico = (n) => {
    const p = {
      home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', work: 'M3 7h18v13H3zM8 7V4h8v3', cal: 'M4 5h16v15H4zM4 10h16M9 3v4M15 3v4',
      inbox: 'M3 5h18v14H3zM3 13h5l1 3h6l1-3h5', menu: 'M4 6h16M4 12h16M4 18h16', bell: 'M6 17V11a6 6 0 0112 0v6l2 2H4zM10 21h4',
      owner: 'M12 3l3 6 6 1-4.5 4.5L18 21l-6-3-6 3 1.5-6.5L3 10l6-1z', web: 'M3 4h18v16H3zM3 9h18', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0',
      search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5', rule: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
      chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', plus: 'M12 5v14M5 12h14', mega: 'M3 11v3l12 5V6L3 11zM18 9a4 4 0 010 6', chev: 'M6 9l6 6 6-6', panel: 'M3 4h18v16H3zM9 4v16',
      moon: 'M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
      creative: 'M12 20l8-8-5-5-8 8v5zM14 6l4 4', narrator: 'M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM6 11a6 6 0 0012 0M12 17v4', editor: 'M4 5h16v14H4zM8 5v14M16 5v14',
      producer: 'M5 4l14 8-14 8z', management: 'M3 7h18v13H3zM8 7V4h8v3', hr: 'M9 11a3 3 0 100-6 3 3 0 000 6zM3 20a6 6 0 0112 0M17 8a3 3 0 010 6M21 20a5 5 0 00-4-5',
    }[n] || '';
    return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
  };

  /* persona dan akses */
  MV.staffBy = (id) => MV.S.staff.find((x) => x.id === id);
  MV.nick = (id) => (MV.staffBy(id) || {}).nick || '?';
  MV.me = () => {
    const k = MV.S.persona;
    if (k === 'owner') return { key: 'owner', id: null, nick: 'Alzena Rafi', cat: 'Owner', room: null };
    const s = MV.staffBy(k);
    return { key: k, id: k, nick: s.nick, cat: s.cat, room: s.room, s };
  };
  MV.can = (roomId) => { const m = MV.me(); return m.cat === 'Owner' || m.room === roomId; };
  MV.roomStaff = () => { const o = MV.me().cat === 'Owner', me = MV.me().id; return MV.S.staff.filter((x) => x.room && x.active && (o || x.id === me)); };
  MV.isOwner = () => MV.me().cat === 'Owner';
  MV.personas = () => [{ k: 'owner', t: 'Owner' }].concat(MV.S.staff.filter((x) => x.id <= 's6' && ['s1', 's2', 's3', 's4', 's5', 's6'].includes(x.id)).map((x) => ({ k: x.id, t: `${x.nick} (${x.cat === 'Admin' ? 'Admin ' : ''}${MV.ROOMS.find((r) => r.id === x.room).name})` })));
  MV.statusLabel = { draf: 'Draf', dikirim: 'Dikirim', terjadwal: 'Terjadwal', produksi: 'Produksi', publish: 'Publish' };
  MV.pubLabel = (c) => {
    if (c.status !== 'publish' || !c.publishDate || !c.publishPlan) return '';
    return c.publishDate < c.publishPlan ? 'Lebih awal' : c.publishDate === c.publishPlan ? 'Tepat waktu' : 'Molor';
  };
  MV.log = (what) => { MV.S.audit.unshift({ id: MV.uid('a'), date: MV.today(), who: MV.me().nick, what: what + (MV.isOwner() ? ' (diedit oleh Owner)' : '') }); };

  /* toast */
  let tt;
  MV.toast = (m) => { const t = document.getElementById('toast'); t.textContent = m; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => (t.className = ''), 2600); };

  /* dialog */
  MV.dlg = (title, body, ok = 'Simpan', opts = {}) => new Promise((res) => {
    const d = document.createElement('dialog');
    d.setAttribute('closedby', 'any');
    if (opts.big) d.className = 'big';
    d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2>${body}<menu><button class="btn" value="x" formnovalidate>Batal</button>${ok ? `<button class="btn ${opts.danger ? 'bad' : 'pri'}" value="ok" ${opts.focusOk === false ? '' : 'autofocus'}>${esc(ok)}</button>` : ''}</menu></form>`;
    document.body.appendChild(d);
    d.addEventListener('close', () => { const fd = d.returnValue === 'ok' ? new FormData(d.querySelector('form')) : null; d.remove(); res(fd); });
    d.showModal();
  });
  MV.ask = (title, text, ok = 'Ya', danger) => {
    const d = document.createElement('dialog');
    d.setAttribute('closedby', 'any');
    d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><p>${esc(text)}</p><menu><button class="btn" value="x" ${danger ? 'autofocus' : ''}>Batal</button><button class="btn ${danger ? 'bad' : 'pri'}" value="ok" ${danger ? '' : 'autofocus'}>${esc(ok)}</button></menu></form>`;
    document.body.appendChild(d);
    return new Promise((res) => { d.addEventListener('close', () => { const r = d.returnValue === 'ok'; d.remove(); res(r); }); d.showModal(); });
  };
  MV.field = (label, name, o = {}) => {
    const req = o.req ? 'required' : '';
    if (o.type === 'select') return `<label class="f">${esc(label)}<select class="in" name="${name}" ${req}>${o.opts.map((x) => `<option value="${esc(x[0])}" ${x[0] === o.val ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select></label>`;
    if (o.type === 'area') return `<label class="f">${esc(label)}<textarea class="in" name="${name}" ${req}>${esc(o.val || '')}</textarea></label>`;
    return `<label class="f">${esc(label)}<input class="in" name="${name}" type="${o.type || 'text'}" value="${esc(o.val || '')}" ${req} ${o.ph ? `placeholder="${esc(o.ph)}"` : ''}></label>`;
  };

  /* acts (delegasi klik) */
  MV.acts = {};
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const f = MV.acts[el.dataset.act];
    if (f) { e.preventDefault(); Promise.resolve(f(el, e)).then(() => {}); }
  });
  MV.commit = (msg) => { MV.save(); MV.render(); if (msg) MV.toast(msg); };
  MV.acts.copy = async (el) => { try { await navigator.clipboard.writeText(el.dataset.v || ''); MV.toast('Link disalin'); } catch (e) { MV.toast('Gagal menyalin, salin manual'); } };
  MV.acts.tab = (el) => { MV.tabs[el.dataset.g] = el.dataset.t; MV.render(); };
  MV.tabs = {};
  MV.tabBar = (g, list, def) => {
    const cur = MV.tabs[g] || def || list[0][0];
    return `<div class="tabs" role="tablist">${list.map((t) => `<button role="tab" aria-selected="${t[0] === cur}" data-act="tab" data-g="${g}" data-t="${t[0]}">${esc(t[1])}${t[2] ? `<span class="badge">${t[2]}</span>` : ''}</button>`).join('')}</div>`;
  };
  MV.tabCur = (g, def) => MV.tabs[g] || def;

  /* router */
  MV.route = () => { const h = location.hash.replace(/^#\/?/, '') || 'general'; const [p, a] = h.split('/'); return { p, a }; };
  MV.pendingScroll = null;

  MV.ui = (() => { try { return JSON.parse(localStorage.getItem('mv-ui')) || {}; } catch (e) { return {}; } })();
  MV.ui.open = MV.ui.open || {};
  const saveUi = () => { try { localStorage.setItem('mv-ui', JSON.stringify(MV.ui)); } catch (e) {} };

  /* mode gelap dan terang (tersimpan di browser) */
  MV.applyTheme = () => document.documentElement.setAttribute('data-theme', MV.ui.theme === 'dark' ? 'dark' : 'light');
  MV.applyTheme();
  MV.acts.theme = () => { MV.ui.theme = MV.ui.theme === 'dark' ? 'light' : 'dark'; saveUi(); MV.applyTheme(); MV.render(); };

  const L = (i) => `<a href="${i.href}" ${i.on ? 'aria-current="page"' : ''} title="${esc(i.t)}">${MV.ico(i.ico)}<span class="lbl">${esc(i.t)}</span></a>`;
  function nav(items) {
    return items.map((i) => {
      if (!i.kids) return L(i);
      const open = MV.ui.open[i.k] !== false;
      return `<div class="g"><div class="gh">${L(i)}<button class="chev" data-act="grp" data-k="${i.k}" aria-expanded="${open}" aria-label="Buka atau tutup ${esc(i.t)}">${MV.ico('chev')}</button></div><div class="kids" ${open ? '' : 'hidden'}><div class="kin">${i.kids.map(L).join('')}</div></div></div>`;
    }).join('');
  }
  MV.navItems = () => {
    const r = MV.route(), m = MV.me();
    const it = [
      { k: 'general', t: 'General', href: '#/general', ico: 'home', on: r.p === 'general' && !r.a, kids: [
        { t: 'Bulletin', href: '#/general/bulletin', ico: 'mega', on: r.p === 'general' && r.a === 'bulletin' },
        { t: 'Statistic', href: '#/general/statistic', ico: 'chart', on: r.p === 'general' && r.a === 'statistic' }, { t: 'Schedule', href: '#/general/schedule', ico: 'cal', on: r.p === 'general' && r.a === 'schedule' },
        { t: 'Propose', href: '#/general/propose', ico: 'inbox', on: r.p === 'general' && r.a === 'propose' }] },
      { k: 'workspace', t: 'Workspace', href: '#/workspace', ico: 'work', on: r.p === 'workspace', kids: MV.wsKids(r) },
    ];
    if (m.cat === 'Owner') it.push({ t: 'Owner', href: '#/owner', ico: 'owner', on: r.p === 'owner' });
    it.push({ t: 'Aturan dan poin', href: '#/rules', ico: 'rule', on: r.p === 'rules' });
    it.push({ t: 'Website', href: '#/website', ico: 'web', on: r.p === 'website' });
    it.push({ t: 'Account', href: '#/account', ico: 'user', on: r.p === 'account' });
    return it;
  };
  MV.acts.grp = (el) => { const o = el.getAttribute('aria-expanded') !== 'true'; MV.ui.open[el.dataset.k] = o; saveUi(); document.querySelectorAll('.chev[data-k="' + el.dataset.k + '"]').forEach((c) => { c.setAttribute('aria-expanded', o); c.closest('.g').querySelector('.kids').hidden = !o; }); };
  MV.acts.collapse = () => { MV.ui.col = !MV.ui.col; saveUi(); MV.render(); };
  /* notifikasi: tiap item punya tujuan (halaman, dan tab kalau ada) */
  MV.notifs = () => {
    const m = MV.me(), S = MV.S, n = [], own = m.id ? '#/room/' + m.id : '#/owner';
    const add = (t, d, href, ico, g, tb) => n.push({ t, d, href, ico, g, tb });
    const lab = (s) => s.title || (MV.CATS || {})[s.cat] || 'Pengajuan';
    const ct = (id) => { const c = S.contents.find((x) => x.id === id); return c ? c.title : ''; };
    if (m.cat === 'Owner') S.subs.filter((s) => s.status === 'belum').forEach((s) => add(lab(s), 'Pengajuan baru dari ' + MV.nick(s.by), '#/owner', 'inbox', 'ow', 'inbox'));
    if (m.room === 'hr') S.subs.filter((s) => (s.cat === 'hiatus' || s.cat === 'poin') && s.status === 'belum').forEach((s) => add(lab(s), 'Inbox HR dari ' + MV.nick(s.by), own, 'inbox', 'hr', 'inbox'));
    if (m.room === 'management') S.contents.filter((c) => c.status === 'dikirim').forEach((c) => add('Konten menunggu jadwal', c.title, own, 'cal', 'mg', 'masuk'));
    if (m.room === 'narrator' || m.room === 'editor') S.tasks.filter((t) => t.to === m.id && t.status === 'menunggu').forEach((t) => add('Tugas baru: ' + t.type, ct(t.contentId), own, 'work', null, null));
    if (m.room === 'hr') S.tasks.filter((t) => t.status === 'ditolak').forEach((t) => add('Tugas ditolak', 'Perlu dicari ulang: ' + ct(t.contentId), own, 'work', 'hr', 'tugas'));
    /* pengingat agenda + ulang tahun hari ini */
    const td = MV.today(), dd = { h0: 0, h1: 1, h3: 3 };
    MV.agendaItems(+td.slice(0, 4)).forEach((x) => {
      if (x.bday) { if (x.date === td) add(x.title, 'Hari ini', '#/general/agenda', 'cal', null, null); return; }
      const k = dd[x.remind]; if (k === undefined) return;
      const left = Math.round((new Date(x.date + 'T00:00:00Z') - new Date(td + 'T00:00:00Z')) / 864e5);
      if (left >= 0 && left <= k) add(x.title, left === 0 ? 'Hari ini' : left + ' hari lagi', '#/general/agenda', 'cal', null, null);
    });
    return n;
  };
  MV.unread = () => MV.notifs().map((x) => x.t + (x.d ? ': ' + x.d : ''));
  MV.shell = (inner) => {
    const m = MV.me(), un = MV.notifs(), dk = MV.ui.theme === 'dark';
    const items = nav(MV.navItems());
    const sideHtml = `<div class="brand"><i></i><span class="lbl"><strong>Mineverse</strong><small>WORKSPACE</small></span><button class="side-collapse" data-act="collapse" aria-label="${MV.ui.col ? 'Lebarkan menu' : 'Kecilkan menu'}" title="${MV.ui.col ? 'Lebarkan menu' : 'Kecilkan menu'}">${MV.ico('panel')}</button></div><label class="search-wrap side-search">${MV.ico('search')}<input class="in search" type="search" placeholder="Cari apa saja..." aria-label="Quick search"><div class="sr-list" hidden role="listbox" aria-label="Hasil cari"></div></label><nav class="nav" aria-label="Menu utama">${items}</nav><div class="side-profile"><span class="side-avatar">${esc(m.nick.slice(0,1).toUpperCase())}</span><span class="side-person"><strong>${esc(m.nick)}</strong><small>${esc(m.cat)}${m.room ? " · " + esc(MV.ROOMS.find((x) => x.id === m.room).name) : ""}</small></span><span class="side-status"></span></div>`;
    const r = MV.route();
    const hb = [
      ['#/general', 'home', 'Home', r.p === 'general'], ['#/workspace', 'work', 'Workspace', r.p === 'workspace' || r.p === 'room' || r.p === 'owner'],
      ['#/general/schedule', 'cal', 'Jadwal', false], ['#/general/propose', 'inbox', 'Propose', false],
    ];
    return `<div id="app" class="${MV.ui.col ? 'col' : ''}"><aside class="side desk">${sideHtml}</aside>
<div class="wrap">
<header class="top"><div class="top-left"><button class="btn sm" id="menu-btn" data-act="drawer" aria-label="Buka menu">${MV.ico('menu')}</button><div class="page-crumb top-crumb"><span>${MV.ico('home')}</span><a href="${MV.crumb(r)[1]}">${esc(MV.crumb(r)[0])}</a><i>/</i><strong id="crumb-cur">${esc(MV.crumb(r)[2])}</strong></div></div><div class="top-actions"><button class="top-icon theme-btn" data-act="theme" aria-label="${dk ? 'Pakai mode terang' : 'Pakai mode gelap'}" title="${dk ? 'Mode terang' : 'Mode gelap'}">${MV.ico(dk ? 'sun' : 'moon')}</button><button class="top-icon notify-btn" popovertarget="bell" aria-label="Notifikasi" title="Notifikasi">${MV.ico('bell')}${un.length ? `<span class="badge">${un.length}</span>` : ''}</button><button class="top-account" popovertarget="prof"><span class="top-avatar">${esc(m.nick.slice(0,1).toUpperCase())}</span><span>${esc(m.nick)}</span>${MV.ico('chev')}</button></div></header>
<div id="bell" popover><div class="notif-head"><strong>Notifikasi</strong>${un.length ? `<span class="notif-count">${un.length} baru</span>` : ''}</div><div class="notif-list">${un.length ? un.map((x) => `<a class="notif" href="${x.href}"${x.g ? ` data-g="${x.g}" data-t="${x.tb}"` : ''}><span class="notif-ico">${MV.ico(x.ico)}</span><span class="notif-txt"><strong>${esc(x.t)}</strong><small>${esc(x.d)}</small></span><span class="notif-go">${MV.ico('chev')}</span></a>`).join('') : '<div class="notif-empty">Belum ada notifikasi.</div>'}</div></div>
<div id="prof" popover><div class="pop-menu"><span class="sm mu" style="padding:.3rem .7rem">Lihat sebagai</span>${MV.personas().map((p) => `<button data-act="persona" data-k="${p.k}" ${p.k === MV.S.persona ? 'aria-current="true"' : ''}>${p.k === MV.S.persona ? '• ' : ''}${esc(p.t)}</button>`).join('')}<a href="#/poin">Halaman poin publik</a><button data-act="reset">Reset demo</button></div></div>
<main id="main" tabindex="-1">${inner}<p class="demo-banner" role="note">Demo: data contoh, bukan data asli. Perubahan tersimpan di browser ini saja.</p></main></div></div>
<nav class="hotbar" aria-label="Menu cepat">${hb.map((h) => `<a href="${h[0]}" ${h[3] ? 'aria-current="page"' : ''}>${MV.ico(h[1])}${h[2]}</a>`).join('')}<button data-act="drawer">${MV.ico('menu')}Menu</button></nav>
<dialog id="drawer" closedby="any"><div class="side">${sideHtml}</div></dialog><div id="toast" role="status"></div>`;
  };
  MV.acts.drawer = () => document.getElementById('drawer').showModal();
  MV.acts.persona = (el) => { MV.S.persona = el.dataset.k; MV.save(); location.hash = '#/general'; MV.render(); };
  MV.acts.reset = async () => { if (await MV.ask('Reset demo', 'Semua perubahan di browser ini dikembalikan ke data contoh awal.', 'Reset', true)) MV.reset(); };

  MV.crumb = (r) => {
    const m = { general: ['General', '#/general', 'Home'], workspace: ['Workspace', '#/workspace', 'Semua ruang'], owner: ['Owner', '#/owner', 'Ruang Owner'], rules: ['Aturan', '#/rules', 'Aturan dan poin'], website: ['Website', '#/website', 'Website'], account: ['Account', '#/account', 'Account'] };
    if (r.p === 'room') { const st = MV.staffBy(r.a) || MV.roomStaff().find((x) => x.room === r.a); const ro = st && MV.ROOMS.find((q) => q.id === st.room); return ['Workspace', '#/workspace', ro ? ro.name : 'Ruang']; }
    return m[r.p] || m.general;
  };
  MV.views = {};
  MV.render = () => {
    const root = document.getElementById('root');
    const r = MV.route();
    if (r.p === 'poin') { root.innerHTML = MV.views.poinPublic() + '<div id="toast" role="status"></div>'; return; }
    const v = MV.views[r.p] || MV.views.general;
    const keepScroll = window.scrollY;
    root.innerHTML = MV.shell(v(r.a));
    if (MV.lastHash !== location.hash) { document.getElementById('main').classList.add('enter'); MV.lastHash = location.hash; }
    MV.spy(r);
    const d = document.getElementById('drawer');
    d.addEventListener('click', (e) => { if (e.target.closest('a')) d.close(); });
    if (MV.pendingScroll) { const t = document.getElementById(MV.pendingScroll); MV.pendingScroll = null; if (t) t.scrollIntoView(); } else window.scrollTo(0, keepScroll);
  };
  MV.spy = (r) => {
    if (MV.spyFn) window.removeEventListener('scroll', MV.spyFn);
    MV.spyFn = null;
    if (r.p !== 'general') return;
    const names = [['sec-home', 'Home'], ['sec-bulletin', 'Bulletin'], ['sec-statistic', 'Statistic'], ['sec-schedule', 'Schedule'], ['sec-agenda', 'Agenda'], ['sec-propose', 'Propose']];
    let raf = 0;
    MV.spyFn = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; let cur = 'Home'; names.forEach(([id, n]) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= 140) cur = n; }); const c = document.getElementById('crumb-cur'); if (c && c.textContent !== cur) c.textContent = cur; }); };
    window.addEventListener('scroll', MV.spyFn, { passive: true });
    MV.spyFn();
  };
  /* popover: muncul di bawah tombolnya */
  document.addEventListener('toggle', (e) => {
    const el = e.target; if (!el.matches || !el.matches('[popover]') || e.newState !== 'open' || !el.id) return;
    const b = document.querySelector(`[popovertarget="${el.id}"]`); if (!b) return;
    const rc = b.getBoundingClientRect();
    el.style.top = rc.bottom + 8 + 'px'; el.style.left = 'auto'; el.style.right = Math.max(8, innerWidth - rc.right) + 'px';
  }, true);
  /* klik notifikasi: buka tab tujuan, tutup popover, lalu pindah halaman */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.notif'); if (!a) return;
    if (a.dataset.g) MV.tabs[a.dataset.g] = a.dataset.t;
    const p = document.getElementById('bell'); try { p.hidePopover(); } catch (x) {}
    if (location.hash === a.getAttribute('href')) MV.render();
  });
  MV.find = (q) => {
    q = q.trim().toLowerCase(); if (!q) return [];
    const m = MV.me(), out = [], rs = MV.roomStaff();
    const pages = [['Home', '#/general'], ['Bulletin', '#/general/bulletin'], ['Statistic', '#/general/statistic'], ['Schedule', '#/general/schedule'], ['Propose', '#/general/propose'], ['Workspace', '#/workspace'], ['Aturan dan poin', '#/rules']];
    if (m.cat === 'Owner') pages.push(['Owner', '#/owner']);
    pages.forEach(([t, h]) => { if (t.toLowerCase().includes(q)) out.push({ t, s: 'Halaman', h }); });
    rs.forEach((x) => { const g = MV.ROOMS.find((o) => o.id === x.room), name = MV.rm ? MV.rm(x).name : g.name; if ((name + ' ' + x.nick + ' ' + g.name).toLowerCase().includes(q)) out.push({ t: name, s: 'Room · ' + x.nick + ' · ' + g.name, h: '#/room/' + x.id }); });
    MV.S.contents.filter((c) => c.title.toLowerCase().includes(q)).forEach((c) => out.push({ t: c.title, s: 'Konten · ' + (MV.statusLabel[c.status] || c.status), h: rs.some((x) => x.id === c.by) ? '#/room/' + c.by : '#/general/schedule' }));
    return out.slice(0, 8);
  };
  const srBox = (q) => q.closest('.side-search').querySelector('.sr-list');
  document.addEventListener('input', (e) => {
    const q = e.target.closest && e.target.closest('.side-search input'); if (!q) return;
    const box = srBox(q), res = MV.find(q.value);
    if (!q.value.trim()) { box.hidden = true; return; }
    box.innerHTML = res.length ? res.map((x, i) => `<a class="sr-it ${i === 0 ? 'sel' : ''}" href="${esc(x.h)}" role="option"><strong>${esc(x.t)}</strong><small>${esc(x.s)}</small></a>`).join('') : '<p class="mu sm" style="padding:.6rem .7rem">Tidak ada hasil.</p>';
    box.hidden = false;
  });
  document.addEventListener('keydown', (e) => {
    const q = e.target.closest && e.target.closest('.side-search input'); if (!q) return;
    const box = srBox(q), its = [...box.querySelectorAll('.sr-it')]; let i = its.findIndex((a) => a.classList.contains('sel'));
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!its.length) return; if (its[i]) its[i].classList.remove('sel'); i = (i + (e.key === 'ArrowDown' ? 1 : -1) + its.length) % its.length; its[i].classList.add('sel'); its[i].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); const a = its[Math.max(i, 0)]; if (a) { location.hash = a.getAttribute('href'); q.value = ''; box.hidden = true; q.blur(); } }
    else if (e.key === 'Escape') { q.value = ''; box.hidden = true; }
  });
  document.addEventListener('click', (e) => {
    const hit = e.target.closest('.sr-it');
    document.querySelectorAll('.sr-list').forEach((b) => { if (hit || !b.closest('.side-search').contains(e.target)) b.hidden = true; });
    if (hit) document.querySelectorAll('.side-search input').forEach((i) => (i.value = ''));
  });
  window.addEventListener('hashchange', () => {
    const r = MV.route();
    if (r.p === 'general' && r.a) MV.pendingScroll = 'sec-' + r.a;
    if (r.p === 'workspace' && r.a) MV.pendingScroll = 'ws-' + r.a;
    MV.render();
  });
})();