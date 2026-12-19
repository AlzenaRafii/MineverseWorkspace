(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views, S = () => MV.S;
  const tagS = (s) => `<span class="tag ${s === 'publish' || s === 'selesai' ? 'ok' : s === 'ditolak' ? 'red' : s === 'dikirim' || s === 'menunggu' ? 'warn' : ''}">${MV.statusLabel[s] || s[0].toUpperCase() + s.slice(1)}</span>`;
  const link = (u) => u ? `<span class="row"><a class="sm" href="${esc(u)}" target="_blank" rel="noopener">Buka</a><button class="btn sm" data-act="copy" data-v="${esc(u)}">Salin</button></span>` : '<span class="mu sm">-</span>';
  MV.tagS = tagS; MV.link = link;
  const needsRoom = (id) => MV.ROOMS.find((r) => r.id === id).name;

  V.room = (id) => {
    let st = MV.staffBy(id);
    if (!st) st = MV.roomStaff().find((x) => x.room === id);
    if (!st || !st.room) return '<div class="empty">Ruang tidak ada.</div>';
    const r = MV.ROOMS.find((x) => x.id === st.room);
    if (!MV.isOwner() && MV.me().id !== st.id) return `<div class="stack"><h1>${r.name}</h1><div class="empty">Ini bukan ruangmu. Kamu hanya bisa masuk ke ruangmu sendiri.</div><a class="btn" href="#/workspace">Kembali</a></div>`;
    MV.viewId = st.id;
    const body = { creative: creativeRoom, producer: creativeRoom, narrator: taskRoom, editor: taskRoom, management: mgmtRoom, hr: hrRoom }[st.room](st.room);
    const edit = MV.isOwner() ? '<span class="tag warn">Owner: perubahan dicatat sebagai "diedit oleh Owner"</span>' : '';
    return `<div class="stack"><div class="row"><h1>${r.name}</h1>${MV.isOwner() ? `<span class="tag">${esc(st.nick)}</span>` : ''}<span class="sp"></span>${edit}</div>${body}</div>`;
  };

  /* Creative dan Producer */
  function creativeRoom(id) {
    const m = MV.me(), owner = MV.isOwner();
    const who = [MV.viewId];
    const mine = S().contents.filter((c) => who.includes(c.by));
    const ideas = S().ideas.filter((i) => who.includes(i.by));
    const t = MV.tabCur('cr', 'konten');
    const nw = owner ? '' : '<button class="btn pri" data-act="c-new">Konten baru</button>';
    let h = MV.tabBar('cr', [['konten', 'Konten'], ['ide', 'Ide', ideas.filter((i) => !i.done).length || '']]);
    if (t === 'konten') h += `<div class="row">${nw}</div>${mine.length ? `<div class="grid w2">${mine.map((c) => `<article class="card"><div class="row"><h3>${esc(c.title)}</h3><span class="sp"></span>${tagS(c.status)}</div><div class="row sm mu" style="margin:.4rem 0"><span class="tag">Tier ${c.tier}</span>${owner ? esc(MV.nick(c.by)) : ''}</div><p class="sm">${esc(c.summary || 'Tanpa ringkasan.')}</p><div class="row" style="margin:.5rem 0">Naskah: ${link(c.drive)}</div>${c.publishPlan ? `<div class="sm mu">Target publish ${MV.fd(c.publishPlan)}</div>` : ''}<div class="row" style="margin-top:.6rem">${!owner && c.status === 'draf' ? `<button class="btn sm" data-act="c-edit" data-id="${c.id}">Ubah</button><button class="btn sm pri" data-act="c-send" data-id="${c.id}">Kirim ke Management</button><button class="btn sm" data-act="c-del" data-id="${c.id}">Hapus</button>` : ''}${!owner && c.status === 'dikirim' ? `<button class="btn sm" data-act="c-cancel" data-id="${c.id}">Batalkan pengiriman</button>` : ''}</div></article>`).join('')}</div>` : '<div class="empty">Belum ada konten. Mulai dari Konten baru.</div>'}`;
    else h += `<div class="row">${owner ? '' : '<button class="btn pri" data-act="i-new">Ide baru</button>'}</div>${ideas.length ? `<div class="stack">${ideas.map((i) => `<div class="card row"><div style="flex:1;min-width:200px"><strong ${i.done ? 'style="text-decoration:line-through;color:var(--mu)"' : ''}>${esc(i.title)}</strong><div class="sm mu">${esc(i.desc)}</div></div>${!owner && !i.done ? `<button class="btn sm" data-act="i-make" data-id="${i.id}">Jadikan konten</button><button class="btn sm" data-act="i-done" data-id="${i.id}">Tandai selesai</button>` : ''}</div>`).join('')}</div>` : '<div class="empty">Belum ada ide.</div>'}`;
    return h;
  }
  const contentForm = (c = {}) => MV.field('Judul', 'title', { req: 1, val: c.title }) + MV.field('Tier (patokan produksi dan pasca produksi)', 'tier', { type: 'select', val: c.tier || 'C', opts: [['S', 'S, sekitar 6 bulan'], ['A', 'A, sekitar 1 bulan'], ['B', 'B, sekitar 2 minggu'], ['C', 'C, sekitar 1 minggu']] }) + MV.field('Link naskah (Drive)', 'drive', { type: 'url', val: c.drive, ph: 'https://drive.google.com/...' }) + '<div><button type="button" class="btn sm" data-act="paste">Tempel dari clipboard</button></div>' + MV.field('Ringkasan singkat (opsional)', 'summary', { type: 'area', val: c.summary }) + MV.field('Catatan untuk Management (opsional)', 'note', { type: 'area', val: c.note }) + '<p class="sm mu">Platform: YouTube.</p>';
  MV.acts.paste = async (el) => { try { const t = await navigator.clipboard.readText(); const i = el.closest('form').querySelector('[name=drive]'); i.value = t; } catch (e) { MV.toast('Tidak bisa membaca clipboard, tempel manual'); } };
  async function saveContent(c, f, send) {
    c.title = f.get('title'); c.tier = f.get('tier'); c.drive = f.get('drive'); c.summary = f.get('summary'); c.note = f.get('note');
    if (send) { if (!c.drive) { MV.toast('Link naskah wajib untuk dikirim'); return false; } c.status = 'dikirim'; }
    return true;
  }
  MV.acts['c-new'] = async () => {
    const f = await MV.dlg('Konten baru', contentForm(), 'Simpan sebagai draf');
    if (!f) return; const c = { id: MV.uid('c'), by: MV.me().id, status: 'draf', needs: [], createdAt: MV.today(), prodStart: null, prodEnd: null, postEnd: null, publishPlan: null, publishDate: null };
    await saveContent(c, f, false); S().contents.unshift(c); MV.commit('Draf disimpan');
  };
  MV.acts['c-edit'] = async (el) => { const c = S().contents.find((x) => x.id === el.dataset.id); const f = await MV.dlg('Ubah konten', contentForm(c)); if (!f) return; await saveContent(c, f, false); MV.commit('Disimpan'); };
  MV.acts['c-send'] = async (el) => {
    const c = S().contents.find((x) => x.id === el.dataset.id);
    if (!c.drive) return MV.toast('Isi link naskah dulu lewat Ubah');
    if (await MV.ask('Kirim ke Management', `"${c.title}" dikirim untuk dijadwalkan. Kamu masih bisa membatalkan selama statusnya Dikirim.`, 'Kirim')) { c.status = 'dikirim'; MV.commit('Terkirim ke Management'); }
  };
  MV.acts['c-cancel'] = async (el) => { const c = S().contents.find((x) => x.id === el.dataset.id); if (await MV.ask('Batalkan pengiriman', 'Konten kembali jadi draf.', 'Batalkan pengiriman', true)) { c.status = 'draf'; MV.commit('Kembali jadi draf'); } };
  MV.acts['c-del'] = async (el) => { if (await MV.ask('Hapus draf', 'Draf ini dihapus permanen.', 'Hapus', true)) { S().contents = S().contents.filter((x) => x.id !== el.dataset.id); MV.commit('Dihapus'); } };
  MV.acts['i-new'] = async () => { const f = await MV.dlg('Ide baru', MV.field('Judul ide', 'title', { req: 1 }) + MV.field('Catatan', 'desc', { type: 'area' })); if (!f) return; S().ideas.unshift({ id: MV.uid('i'), by: MV.me().id, title: f.get('title'), desc: f.get('desc'), done: false }); MV.commit('Ide disimpan'); };
  MV.acts['i-done'] = (el) => { S().ideas.find((x) => x.id === el.dataset.id).done = true; MV.commit('Ditandai selesai'); };
  MV.acts['i-make'] = async (el) => {
    const i = S().ideas.find((x) => x.id === el.dataset.id);
    const f = await MV.dlg('Jadikan konten', contentForm({ title: i.title, summary: i.desc }), 'Simpan sebagai draf'); if (!f) return;
    const c = { id: MV.uid('c'), by: MV.me().id, status: 'draf', needs: [], createdAt: MV.today(), prodStart: null, prodEnd: null, postEnd: null, publishPlan: null, publishDate: null };
    await saveContent(c, f, false); S().contents.unshift(c); i.done = true; MV.tabs.cr = 'konten'; MV.commit('Jadi draf konten');
  };

  /* Narrator dan Editor */
  function taskRoom(id) {
    const m = MV.me(), owner = MV.isOwner();
    const who = [MV.viewId];
    const ts = S().tasks.filter((t) => who.includes(t.to));
    const me = MV.staffBy(MV.viewId);
    const av = me ? `<div class="card row">Status: ${me.avail.on ? '<span class="tag ok">Available</span>' : `<span class="tag warn">Tidak available sampai ${MV.fd(me.avail.until)}</span>`}<span class="sm mu">Hanya HR dan Owner yang mengubah status ini.</span></div>` : '';
    return av + (ts.length ? `<div class="grid w2">${ts.map((t) => { const c = S().contents.find((x) => x.id === t.contentId); return `<article class="card"><div class="row"><h3>${esc(t.type)}: ${esc(c.title)}</h3><span class="sp"></span>${tagS(t.status)}</div><div class="sm mu" style="margin:.4rem 0">Creator ${esc(MV.nick(c.by))}${owner ? ' · untuk ' + esc(MV.nick(t.to)) : ''}<br>${MV.fd(t.start)} sampai ${MV.fd(t.deadline)}</div><div class="row sm">Naskah: ${link(c.drive)}</div>${t.submit ? `<div class="row sm">Hasil: ${link(t.submit)}</div>` : ''}${t.reason ? `<p class="sm mu">Alasan tolak: ${esc(t.reason)}</p>` : ''}<div class="row" style="margin-top:.6rem">${!owner && t.status === 'menunggu' ? `<button class="btn sm pri" data-act="t-ok" data-id="${t.id}">Terima</button><button class="btn sm" data-act="t-no" data-id="${t.id}">Tolak</button>` : ''}${!owner && t.status === 'diterima' ? `<button class="btn sm pri" data-act="t-done" data-id="${t.id}">Kumpulkan dan selesai</button>` : ''}</div></article>`; }).join('')}</div>` : '<div class="empty">Belum ada tugas untukmu.</div>');
  }
  MV.acts['t-ok'] = (el) => { S().tasks.find((x) => x.id === el.dataset.id).status = 'diterima'; MV.commit('Tugas diterima'); };
  MV.acts['t-no'] = async (el) => { const f = await MV.dlg('Tolak tugas', MV.field('Alasan singkat', 'r', { req: 1 }), 'Tolak', { danger: 1 }); if (!f) return; const t = S().tasks.find((x) => x.id === el.dataset.id); t.status = 'ditolak'; t.reason = f.get('r'); MV.commit('Dikembalikan ke HR'); };
  MV.acts['t-done'] = async (el) => {
    const f = await MV.dlg('Kumpulkan hasil', MV.field('Link hasil', 'u', { type: 'url', req: 1, ph: 'https://drive.google.com/...' }) + '<label class="chk"><input type="checkbox" name="ck" required> Hasil sudah benar dan siap dikumpulkan</label>', 'Selesai'); if (!f) return;
    const t = S().tasks.find((x) => x.id === el.dataset.id); t.status = 'selesai'; t.submit = f.get('u'); MV.commit('Tugas selesai');
  };

  /* Management */
  function mgmtRoom() {
    const cs = S().contents, t = MV.tabCur('mg', 'masuk'), owner = MV.isOwner();
    const q = cs.filter((c) => c.status === 'dikirim');
    let h = MV.tabBar('mg', [['masuk', 'Masuk', q.length || ''], ['jadwal', 'Terjadwal dan produksi'], ['publish', 'Publish']]);
    const card = (c, acts) => `<article class="card"><div class="row"><h3>${esc(c.title)}</h3><span class="sp"></span>${tagS(c.status)}</div><div class="sm mu" style="margin:.3rem 0">Tier ${c.tier} · ${esc(MV.nick(c.by))}</div><p class="sm">${esc(c.summary)}</p>${c.note ? `<p class="sm"><span class="mu">Catatan creator:</span> ${esc(c.note)}</p>` : ''}<div class="row sm" style="margin:.4rem 0">Naskah: ${link(c.drive)}</div>${c.prodStart ? `<div class="sm mu">Produksi ${MV.fd(c.prodStart)} sampai ${MV.fd(c.prodEnd)} · pasca sampai ${MV.fd(c.postEnd)} · target ${MV.fd(c.publishPlan)}</div>` : ''}${c.status === 'produksi' || c.status === 'terjadwal' ? `<div class="sm mu">Tugas: ${S().tasks.filter((x) => x.contentId === c.id).map((x) => x.type + ' ' + x.status).join(', ') || 'belum ada'}${siap(c) ? ' <span class="tag ok">Siap tayang</span>' : ''}</div>` : ''}<div class="row" style="margin-top:.6rem">${acts}</div></article>`;
    if (t === 'masuk') h += q.length ? `<div class="grid w2">${q.map((c) => card(c, `<button class="btn sm pri" data-act="m-sched" data-id="${c.id}">Jadwalkan</button>`)).join('')}</div>` : '<div class="empty">Tidak ada konten baru.</div>';
    if (t === 'jadwal') { const l = cs.filter((c) => c.status === 'terjadwal' || c.status === 'produksi'); h += l.length ? `<div class="grid w2">${l.map((c) => card(c, `${c.status === 'terjadwal' ? `<button class="btn sm" data-act="m-start" data-id="${c.id}">Mulai produksi</button>` : `<button class="btn sm pri" data-act="m-pub" data-id="${c.id}">Tandai publish</button>`}<button class="btn sm" data-act="m-sched" data-id="${c.id}">Ubah jadwal</button>`)).join('')}</div>` : '<div class="empty">Belum ada.</div>'; }
    if (t === 'publish') { const l = cs.filter((c) => c.status === 'publish'); h += `<div class="tbl"><table class="cards"><thead><tr><th>Judul</th><th>Target</th><th>Tayang</th><th>Label</th></tr></thead><tbody>${l.map((c) => `<tr><td data-l="Judul">${esc(c.title)}</td><td data-l="Target">${MV.fd(c.publishPlan)}</td><td data-l="Tayang">${MV.fd(c.publishDate)} <button class="btn sm" data-act="m-pubdate" data-id="${c.id}">Ubah</button></td><td data-l="Label"><span class="tag ${MV.pubLabel(c) === 'Molor' ? 'warn' : 'ok'}">${MV.pubLabel(c)}</span></td></tr>`).join('')}</tbody></table></div>`; }
    return h;
  }
  const siap = (c) => { const ts = S().tasks.filter((x) => x.contentId === c.id && x.status !== 'ditolak'); return ts.length && ts.every((x) => x.status === 'selesai'); };
  MV.acts['m-sched'] = async (el) => {
    const c = S().contents.find((x) => x.id === el.dataset.id), tp = { S: 180, A: 30, B: 14, C: 7 }[c.tier], b = MV.addDays(MV.today(), 2);
    const f = await MV.dlg('Jadwalkan: ' + c.title, `<p class="sm mu">Patokan tier ${c.tier}: sekitar ${tp} hari produksi dan pasca produksi.</p>` + MV.field('Mulai produksi', 'ps', { type: 'date', req: 1, val: c.prodStart || b }) + MV.field('Selesai produksi', 'pe', { type: 'date', req: 1, val: c.prodEnd || MV.addDays(b, Math.round(tp / 3)) }) + MV.field('Selesai pasca produksi', 'po', { type: 'date', req: 1, val: c.postEnd || MV.addDays(b, tp) }) + MV.field('Target publish', 'pl', { type: 'date', req: 1, val: c.publishPlan || MV.addDays(b, tp + 2) }) + '<fieldset class="row" style="border:0;padding:0"><label class="chk"><input type="checkbox" name="n1" checked> Butuh Narrator</label><label class="chk"><input type="checkbox" name="n2" checked> Butuh Editor</label></fieldset><p class="sm mu">Management tidak menunjuk staff. Penugasan lewat HR.</p>', 'Simpan jadwal');
    if (!f) return; if (f.get('pe') < f.get('ps') || f.get('po') < f.get('pe')) return MV.toast('Urutan tanggal tidak masuk akal');
    c.prodStart = f.get('ps'); c.prodEnd = f.get('pe'); c.postEnd = f.get('po'); c.publishPlan = f.get('pl'); c.needs = [f.get('n1') && 'narrator', f.get('n2') && 'editor'].filter(Boolean); if (c.status === 'dikirim') c.status = 'terjadwal';
    MV.log('Menjadwalkan ' + c.title); MV.commit('Terjadwal. HR akan membuat tugas');
  };
  MV.acts['m-start'] = (el) => { S().contents.find((x) => x.id === el.dataset.id).status = 'produksi'; MV.commit('Masuk produksi'); };
  MV.acts['m-pub'] = async (el) => { const c = S().contents.find((x) => x.id === el.dataset.id); const f = await MV.dlg('Tandai publish', MV.field('Tanggal tayang', 'd', { type: 'date', req: 1, val: MV.today() }), 'Tandai publish'); if (!f) return; c.status = 'publish'; c.publishDate = f.get('d'); MV.log('Menandai publish ' + c.title); MV.commit('Publish: ' + MV.pubLabel(c)); };
  MV.acts['m-pubdate'] = async (el) => { const c = S().contents.find((x) => x.id === el.dataset.id); const f = await MV.dlg('Ubah tanggal tayang', MV.field('Tanggal tayang', 'd', { type: 'date', req: 1, val: c.publishDate }), 'Simpan'); if (!f) return; c.publishDate = f.get('d'); MV.log('Mengubah tanggal tayang ' + c.title); MV.commit('Disimpan'); };

  /* HR */
  function hrRoom() {
    const subs = S().subs.filter((s) => s.cat === 'hiatus' || s.cat === 'poin');
    const t = MV.tabCur('hr', 'tugas'), re = S().tasks.filter((x) => x.status === 'ditolak');
    let h = MV.tabBar('hr', [['tugas', 'Tugas', re.length || ''], ['db', 'Database staff'], ['poin', 'Poin'], ['inbox', 'Inbox HR', subs.filter((s) => s.status === 'belum').length || '']]);
    if (t === 'tugas') {
      const cs = S().contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi');
      h += `<h3>Konten yang butuh tugas</h3>${cs.length ? `<div class="grid w2">${cs.map((c) => `<article class="card"><div class="row"><h3>${esc(c.title)}</h3><span class="sp"></span>${tagS(c.status)}</div><div class="sm mu" style="margin:.3rem 0">Butuh: ${c.needs.map(needsRoom).join(', ') || '-'} · deadline pasca ${MV.fd(c.postEnd)}</div>${S().tasks.filter((x) => x.contentId === c.id).map((x) => `<div class="sm">${esc(x.type)}: ${esc(MV.nick(x.to))} ${tagS(x.status)}</div>`).join('')}${siap(c) ? '<span class="tag ok">Siap tayang</span>' : ''}<div style="margin-top:.6rem"><button class="btn sm pri" data-act="h-task" data-id="${c.id}">Buat tugas</button></div></article>`).join('')}</div>` : '<div class="empty">Belum ada konten terjadwal.</div>'}
${re.length ? `<h3>Perlu dicari ulang</h3><div class="grid w2">${re.map((x) => { const c = S().contents.find((y) => y.id === x.contentId); return `<article class="card"><strong>${esc(x.type)}: ${esc(c.title)}</strong><p class="sm mu">${esc(MV.nick(x.to))} menolak: ${esc(x.reason)}</p><button class="btn sm pri" data-act="h-re" data-id="${x.id}">Pilih staff lain</button></article>`; }).join('')}</div>` : ''}`;
    }
    if (t === 'db') {
      const sub = MV.tabCur('hrdb', 'aktif'), l = S().staff.filter((s) => (sub === 'aktif') === s.active);
      h += `<div class="row"><div class="tabs" style="flex:1">${[['aktif', 'Aktif'], ['non', 'Nonaktif']].map((x) => `<button role="tab" aria-selected="${sub === x[0]}" data-act="tab" data-g="hrdb" data-t="${x[0]}">${x[1]}</button>`).join('')}</div><button class="btn pri sm" data-act="s-add">Tambah staff</button></div>
<div class="tbl"><table class="cards"><thead><tr><th>Panggilan</th><th>Nama lengkap</th><th>Lahir</th><th>ID</th><th>Divisi</th><th>Jenis</th><th>Status</th><th>Bergabung</th><th>Poin</th><th></th></tr></thead><tbody>${l.map((s) => `<tr><td data-l="Panggilan"><strong>${esc(s.nick)}</strong></td><td data-l="Lengkap">${esc(s.full)}</td><td data-l="Lahir">${esc(s.birth)}</td><td data-l="ID">${esc(s.code)}</td><td data-l="Divisi">${esc(s.div.join(', '))}</td><td data-l="Jenis">${s.room ? s.cat + ', ' + needsRoom(s.room) : 'Tanpa ruang'}</td><td data-l="Status">${s.room && s.active ? (s.avail.on ? '<span class="tag ok">Available</span>' : `<span class="tag warn">Sampai ${MV.fd(s.avail.until)}</span>`) : '-'}</td><td data-l="Bergabung">${MV.fd(s.periods[s.periods.length - 1].from)}${s.active ? '' : ' - ' + MV.fd(s.periods[s.periods.length - 1].to)}</td><td data-l="Poin">${s.pts}</td><td>${s.active ? `${s.room ? `<button class="btn sm" data-act="s-av" data-id="${s.id}">Status</button>` : ''}<button class="btn sm" data-act="s-off" data-id="${s.id}">Nonaktifkan</button>` : `<button class="btn sm" data-act="s-on" data-id="${s.id}">Aktifkan lagi</button>`}</td></tr>`).join('')}</tbody></table></div>`;
    }
    if (t === 'poin') h += pointsPanel();
    if (t === 'inbox') h += inbox(['hiatus', 'poin']);
    return h;
  }
  MV.acts['h-task'] = async (el) => {
    const c = S().contents.find((x) => x.id === el.dataset.id);
    const roles = c.needs.length ? c.needs : ['narrator', 'editor'];
    const f = await MV.dlg('Buat tugas: ' + c.title, MV.field('Judul tugas', 'type', { type: 'select', opts: [['Narasi', 'Narasi'], ['Editing', 'Editing']] }) + `<label class="f">Staff (hanya yang available)<select class="in" name="to" required>${S().staff.filter((s) => s.active && s.avail.on && roles.includes(s.room) && (s.room === 'narrator' || s.room === 'editor')).map((s) => `<option value="${s.id}">${esc(s.nick)} (${needsRoom(s.room)})</option>`).join('')}</select></label>` + MV.field('Mulai', 'st', { type: 'date', req: 1, val: c.prodStart || MV.today() }) + MV.field('Deadline', 'dl', { type: 'date', req: 1, val: c.postEnd }) + '<p class="sm mu">Link naskah dan nama creator terisi otomatis dari konten.</p>', 'Kirim tugas');
    if (!f) return; const to = MV.staffBy(f.get('to'));
    S().tasks.push({ id: MV.uid('t'), contentId: c.id, type: f.get('type'), role: to.room, to: to.id, status: 'menunggu', submit: '', start: f.get('st'), deadline: f.get('dl'), reason: '' }); MV.log('Membuat tugas untuk ' + to.nick); MV.commit('Tugas terkirim ke ' + to.nick);
  };
  MV.acts['h-re'] = async (el) => {
    const x = S().tasks.find((y) => y.id === el.dataset.id);
    const f = await MV.dlg('Pilih staff lain', `<label class="f">Staff available<select class="in" name="to" required>${S().staff.filter((s) => s.active && s.avail.on && s.id !== x.to && (s.room === 'narrator' || s.room === 'editor')).map((s) => `<option value="${s.id}">${esc(s.nick)} (${needsRoom(s.room)})</option>`).join('')}</select></label>`, 'Kirim ulang');
    if (!f) return; x.to = f.get('to'); x.status = 'menunggu'; x.reason = ''; MV.commit('Tugas dikirim ulang');
  };
  MV.acts['s-add'] = async () => {
    const f = await MV.dlg('Tambah staff', MV.field('Nama panggilan atau panggung', 'nick', { req: 1 }) + MV.field('Nama lengkap', 'full') + MV.field('Divisi (pisahkan koma)', 'div') + MV.field('Ruang', 'room', { type: 'select', opts: [['', 'Tanpa ruang (hanya data)']].concat(MV.ROOMS.filter((r) => r.id !== 'management' && r.id !== 'hr').map((r) => [r.id, r.name])) }) + MV.field('Tanggal bergabung', 'jn', { type: 'date', val: MV.today() }) + '<label class="chk"><input type="checkbox" name="acc"> Butuh akun (muncul di daftar urgent Owner)</label>', 'Tambah');
    if (!f) return; const n = S().staff.length + 1;
    S().staff.push({ id: MV.uid('s'), code: 'DEMO' + String(n).padStart(3, '0'), nick: f.get('nick'), full: f.get('full'), birth: '', div: (f.get('div') || '').split(',').map((x) => x.trim()).filter(Boolean), room: f.get('room') || null, cat: 'Staff', active: true, pts: 100, avail: { on: true, from: null, until: null }, periods: [{ from: f.get('jn') || MV.today(), to: null }] });
    if (f.get('acc')) S().subs.unshift({ id: MV.uid('p'), cat: 'feedback', by: MV.me().id, text: 'Staff baru ' + f.get('nick') + ' butuh akun.', status: 'belum', date: MV.today() });
    MV.commit('Staff ditambah, mulai 100 poin');
  };
  MV.acts['s-off'] = async (el) => { const s = MV.staffBy(el.dataset.id); if (await MV.ask('Nonaktifkan ' + s.nick, 'Data tetap disimpan. ID tidak dipakai ulang.', 'Nonaktifkan', true)) { s.active = false; s.periods[s.periods.length - 1].to = MV.today(); MV.log('Menonaktifkan ' + s.nick); MV.commit('Dinonaktifkan'); } };
  MV.acts['s-on'] = async (el) => { const s = MV.staffBy(el.dataset.id); if (await MV.ask('Aktifkan ' + s.nick, 'Poin dimulai lagi dari 100. Riwayat bergabung dan keluar tetap tersimpan.', 'Aktifkan')) { s.active = true; s.pts = 100; s.periods.push({ from: MV.today(), to: null }); MV.commit('Diaktifkan, 100 poin'); } };
  MV.acts['s-av'] = async (el) => {
    const s = MV.staffBy(el.dataset.id);
    if (s.avail.on) {
      if (S().tasks.some((t) => t.to === s.id && (t.status === 'diterima' || t.status === 'menunggu'))) return MV.toast('Masih ada tugas berjalan. Selesaikan dulu.');
      const f = await MV.dlg('Tidak available: ' + s.nick, MV.field('Sampai tanggal', 'u', { type: 'date', req: 1, val: MV.addDays(MV.today(), 7) }) + '<p class="sm mu">Otomatis kembali available di tanggal itu.</p>', 'Simpan'); if (!f) return;
      s.avail = { on: false, from: MV.today(), until: f.get('u') }; MV.commit('Status diubah');
    } else if (await MV.ask('Available lagi', s.nick + ' kembali available.', 'Ya')) { s.avail = { on: true, from: null, until: null }; MV.commit('Available'); }
  };

  function pointsPanel() {
    const m = MV.me(), l = S().staff.filter((s) => s.active && s.cat !== 'Owner').sort((a, b) => a.pts - b.pts);
    return `<div class="row"><button class="btn pri sm" data-act="p-cut">Potong poin</button><a class="btn sm" href="#/poin">Halaman publik</a></div>
<div class="grid w2"><div class="card"><h3>Poin staff aktif</h3><table class="cards"><tbody>${l.map((s) => `<tr><td data-l="Nama">${esc(s.nick)}</td><td data-l="Poin">${s.pts}<div class="bar"><i style="width:${s.pts}%"></i></div></td></tr>`).join('')}</tbody></table></div>
<div class="card"><h3>Riwayat potongan</h3>${S().plog.length ? S().plog.map((p) => `<div class="row" style="padding:.4rem 0;border-bottom:1px solid var(--line)"><div style="flex:1;min-width:180px"><strong>${esc(MV.nick(p.staff))}</strong> -${p.amount}<div class="sm mu">${esc(S().rules.find((r) => r.id === p.rule).title)} · ${MV.fd(p.date)} oleh ${esc(MV.nick(p.by))}${p.cancelled ? ' · dibatalkan: ' + esc(p.cancelReason) : ''}</div></div>${p.cancelled ? '<span class="tag">Dibatalkan</span>' : `<button class="btn sm" data-act="p-cancel" data-id="${p.id}">Batalkan</button>`}</div>`).join('') : '<p class="mu">Belum ada.</p>'}</div></div>`;
  }
  MV.acts['p-cut'] = async () => {
    const m = MV.me(), own = m.id;
    const f = await MV.dlg('Potong poin', `<label class="f">Staff<select class="in" name="s" required>${S().staff.filter((s) => s.active && s.cat !== 'Owner' && !(s.id === own && !MV.isOwner())).map((s) => `<option value="${s.id}">${esc(s.nick)} (${s.pts})</option>`).join('')}</select></label><label class="f">Aturan yang dilanggar<select class="in" name="r" required>${S().rules.map((r) => `<option value="${r.id}">${esc(r.title)} (-${r.pts})</option>`).join('')}</select></label><p class="sm mu">Jumlah potongan otomatis dari aturan. Satu kejadian memakai satu aturan. HR tidak bisa memotong poinnya sendiri.</p>`, 'Potong poin', { danger: 1 });
    if (!f) return; const s = MV.staffBy(f.get('s')), r = S().rules.find((x) => x.id === f.get('r'));
    s.pts = Math.max(0, s.pts - r.pts); S().plog.unshift({ id: MV.uid('l'), staff: s.id, rule: r.id, amount: r.pts, by: m.id || 's2', date: MV.today(), cancelled: false, cancelReason: '' });
    MV.log(`Memotong ${r.pts} poin ${s.nick}`);
    if (s.pts === 0) { s.active = false; s.periods[s.periods.length - 1].to = MV.today(); MV.commit(s.nick + ' kehabisan poin, otomatis nonaktif'); } else MV.commit('Poin dipotong');
  };
  MV.acts['p-cancel'] = async (el) => {
    const p = S().plog.find((x) => x.id === el.dataset.id), m = MV.me();
    if (!MV.isOwner() && p.staff === m.id) return MV.toast('Poinmu sendiri hanya bisa dibatalkan Owner');
    const f = await MV.dlg('Batalkan potongan', MV.field('Alasan (wajib)', 'r', { req: 1 }), 'Batalkan potongan', { danger: 1 }); if (!f) return;
    p.cancelled = true; p.cancelReason = f.get('r'); const s = MV.staffBy(p.staff); s.pts = Math.min(100, s.pts + p.amount); MV.log('Membatalkan potongan ' + s.nick); MV.commit('Potongan dibatalkan');
  };

  function inbox(cats) {
    const l = S().subs.filter((s) => cats.includes(s.cat));
    return l.length ? `<div class="grid w2">${l.map((s) => `<article class="card"><div class="row"><strong>${esc(s.title || MV.CATS[s.cat])}</strong><span class="sp"></span><span class="tag ${s.status === 'diproses' ? 'ok' : s.status === 'dibaca' ? 'warn' : 'red'}">${s.status === 'belum' ? 'Belum dibaca' : s.status === 'dibaca' ? 'Dibaca' : 'Diproses'}</span></div><div class="sm mu">${s.title ? MV.CATS[s.cat] + ' · ' : ''}${esc(MV.nick(s.by))} · ${MV.fd(s.date)}</div><p class="sm" style="margin:.4rem 0">${esc(s.text)}</p>${s.from ? `<div class="sm mu">Hiatus ${MV.fd(s.from)} sampai ${MV.fd(s.to)}</div>` : ''}<div class="row" style="margin-top:.5rem">${s.status === 'belum' ? `<button class="btn sm" data-act="sub-next" data-id="${s.id}">Tandai dibaca</button>` : ''}${s.status === 'dibaca' ? `<button class="btn sm pri" data-act="sub-next" data-id="${s.id}">Tandai diproses</button>` : ''}${s.cat === 'hiatus' && s.status !== 'diproses' ? `<button class="btn sm" data-act="sub-hiatus" data-id="${s.id}">Terima dan atur available</button>` : ''}</div></article>`).join('')}</div>` : '<div class="empty">Inbox kosong.</div>';
  }
  MV.inbox = inbox;
  MV.acts['sub-next'] = (el) => { const s = S().subs.find((x) => x.id === el.dataset.id); s.status = s.status === 'belum' ? 'dibaca' : 'diproses'; MV.commit('Status diperbarui'); };
  MV.acts['sub-hiatus'] = (el) => { const s = S().subs.find((x) => x.id === el.dataset.id), st = MV.staffBy(s.by); if (st && s.from) st.avail = { on: false, from: s.from, until: s.to }; s.status = 'diproses'; MV.log('Menerima hiatus ' + MV.nick(s.by)); MV.commit('Hiatus diterima, status available diatur'); };
})();