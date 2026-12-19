(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views;
  let calM = null; const layersOn = { produksi: true, deadline: true, hiatus: true, rapat: true };

  const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam'; };

  function bulletin() {
    const m = MV.me(), canAdd = m.room === 'management' || m.cat === 'Owner';
    const list = MV.S.bulletin.slice().sort((a, b) => (b.pin - a.pin) || (a.date < b.date ? 1 : -1));
    return `<section id="sec-bulletin" class="stack"><div class="row"><h2>Bulletin</h2><span class="sp"></span>${canAdd ? '<button class="btn sm pri" data-act="b-add">Pengumuman baru</button>' : ''}</div>
<div class="grid w2">${list.map((b) => `<article class="card col-card ${b.pin ? 'pin' : ''}"><div class="row"><h3>${esc(b.title)}</h3><span class="sp"></span>${b.pin ? '<span class="tag red">Disematkan</span>' : ''}</div><p class="sm" style="margin:.4rem 0">${esc(b.text)}</p>${b.link ? `<a class="sm" href="${esc(b.link)}" target="_blank" rel="noopener">Buka tautan</a>` : ''}<div class="row sm mu foot">${MV.fd(b.date)}<span class="sp"></span>${canAdd ? `<button class="btn sm" data-act="b-pin" data-id="${b.id}">${b.pin ? 'Lepas' : 'Sematkan'}</button><button class="btn sm" data-act="b-del" data-id="${b.id}">Hapus</button>` : ''}</div></article>`).join('')}</div></section>`;
  }
  MV.acts['b-add'] = async () => {
    const f = await MV.dlg('Pengumuman baru', MV.field('Judul', 'title', { req: 1 }) + MV.field('Isi', 'text', { type: 'area', req: 1 }) + MV.field('Tautan (opsional)', 'link', { type: 'url' }) + '<label class="chk"><input type="checkbox" name="pin"> Sematkan</label>', 'Terbitkan');
    if (!f) return;
    if (f.get('pin')) MV.S.bulletin.forEach((b) => (b.pin = false));
    MV.S.bulletin.unshift({ id: MV.uid('b'), title: f.get('title'), text: f.get('text'), link: f.get('link') || '', pin: !!f.get('pin'), date: MV.today() });
    MV.log('Menerbitkan pengumuman: ' + f.get('title')); MV.commit('Pengumuman terbit');
  };
  MV.acts['b-pin'] = (el) => { const b = MV.S.bulletin.find((x) => x.id === el.dataset.id); const on = !b.pin; MV.S.bulletin.forEach((x) => (x.pin = false)); b.pin = on; MV.commit('Disimpan'); };
  MV.acts['b-del'] = async (el) => { if (await MV.ask('Hapus pengumuman', 'Pengumuman ini dihapus dari Bulletin.', 'Hapus', true)) { MV.S.bulletin = MV.S.bulletin.filter((x) => x.id !== el.dataset.id); MV.commit('Dihapus'); } };

  /* kalender berlapis */
  let selD = null;
  const mkey = () => `${calM.y}-${String(calM.m + 1).padStart(2, '0')}`;
  function dayItems(ds) {
    const S = MV.S, out = [];
    S.contents.filter((c) => c.prodStart && ds >= c.prodStart && ds <= c.postEnd).forEach((c) => out.push({ k: 'produksi', t: c.title, d: `${ds <= c.prodEnd ? 'Produksi' : 'Pasca produksi'}, ${MV.fd(c.prodStart)} sampai ${MV.fd(c.postEnd)}. Creator ${MV.nick(c.by)}, tier ${c.tier}.` }));
    S.contents.filter((c) => c.publishPlan === ds).forEach((c) => out.push({ k: 'deadline', t: 'Target publish: ' + c.title, d: c.status === 'publish' ? 'Sudah tayang ' + MV.fd(c.publishDate) + '.' : 'Belum tayang.' }));
    S.tasks.filter((x) => x.deadline === ds && x.status !== 'ditolak').forEach((x) => { const c = S.contents.find((y) => y.id === x.contentId); out.push({ k: 'deadline', t: `Deadline ${x.type}: ${c.title}`, d: `Untuk ${MV.nick(x.to)}, status ${x.status}.` }); });
    S.staff.filter((s) => !s.avail.on && s.avail.from === ds).forEach((s) => out.push({ k: 'hiatus', t: s.nick + ' hiatus', d: 'Sampai ' + MV.fd(s.avail.until) + '.' }));
    S.events.filter((e) => e.date === ds).forEach((e) => out.push({ k: 'rapat', t: e.title, d: 'Agenda tim.' }));
    return out;
  }
  function schedule() {
    const t = new Date(); if (!calM) calM = { y: t.getFullYear(), m: t.getMonth() };
    const m = MV.me(), canAdd = m.room === 'management' || m.cat === 'Owner';
    const S = MV.S, today = MV.today(), key = mkey();
    /* statistik bulan terpilih */
    const pubs = S.contents.filter((c) => c.status === 'publish' && c.publishDate.slice(0, 7) === key).sort((a, b) => (a.publishDate < b.publishDate ? 1 : -1));
    const good = pubs.filter((c) => MV.pubLabel(c) !== 'Molor').length;
    const run = S.contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi');
    const next = run.map((c) => c.publishPlan).filter((d) => d && d >= today).sort()[0];
    const first = new Date(calM.y, calM.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const days = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); days.push(d.toISOString().slice(0, 10)); }
    const cells = days.map((ds) => {
      let spans = '', evs = '';
      if (layersOn.produksi) S.contents.filter((c) => c.prodStart).forEach((c) => {
        if (ds >= c.prodStart && ds <= c.postEnd) { spans += `<i class="span"></i>`; if (ds <= c.prodEnd) spans += `<i class="span inn"></i>`; if (ds === c.prodStart) evs += `<span class="ev produksi" title="${esc(c.title)}">${esc(c.title)}</span>`; }
      });
      if (layersOn.deadline) { S.contents.filter((c) => c.publishPlan === ds).forEach((c) => (evs += `<span class="ev deadline">Target: ${esc(c.title)}</span>`)); S.tasks.filter((x) => x.deadline === ds && x.status !== 'ditolak').forEach((x) => (evs += `<span class="ev deadline">Deadline ${esc(x.type)}</span>`)); }
      if (layersOn.hiatus) S.staff.filter((s) => !s.avail.on && s.avail.from === ds).forEach((s) => (evs += `<span class="ev hiatus">${esc(s.nick)} hiatus</span>`));
      if (layersOn.rapat) S.events.filter((e) => e.date === ds).forEach((e) => (evs += `<span class="ev rapat">${esc(e.title)}</span>`));
      const inM = new Date(ds + 'T12:00:00').getMonth() === calM.m;
      return `<button type="button" class="c ${inM ? '' : 'out'} ${ds === today ? 'today' : ''}" data-act="day" data-d="${ds}" aria-pressed="${ds === selD}" aria-label="${MV.fd(ds)}">${spans}<span class="dn">${+ds.slice(8)}</span>${evs}</button>`;
    }).join('');
    const opts = []; for (let i = -5; i <= 2; i++) { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); opts.push([`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, `${MV.BLN[d.getMonth()]} ${d.getFullYear()}`]); }
    const det = selD ? (() => { const it = dayItems(selD); return `<div class="det"><h3>${MV.fd(selD)}</h3>${it.length ? it.map((x) => `<div class="di"><span class="ev ${x.k}">${x.k[0].toUpperCase() + x.k.slice(1)}</span><div><strong>${esc(x.t)}</strong><div class="sm mu">${esc(x.d)}</div></div></div>`).join('') : '<p class="mu sm">Tidak ada kegiatan di tanggal ini.</p>'}</div>`; })() : '<p class="mu sm det">Klik tanggal di kalender untuk melihat kegiatan dan deskripsinya.</p>';
    return `<section id="sec-schedule" class="ss"><span id="sec-statistic"></span><h2 class="sr">Statistic dan schedule</h2>
<div class="ss-l">
<div class="grid g3"><div class="card"><div class="mu sm">Konten dipublish</div><div class="num" style="margin-top:.8rem">${pubs.length}</div><div class="mu sm" style="margin-top:.4rem">${MV.BLN[calM.m]} ${calM.y}</div></div>
<div class="card"><div class="mu sm">Ketepatan waktu</div><div class="num" style="margin-top:.8rem">${pubs.length ? Math.round((good / pubs.length) * 100) + '%' : '-'}</div><div class="bar" style="margin-top:.6rem"><i style="width:${pubs.length ? (good / pubs.length) * 100 : 0}%"></i></div><div class="mu sm" style="margin-top:.4rem">${good} dari ${pubs.length} konten</div></div>
<div class="card"><div class="mu sm">Sedang berjalan</div><div class="num" style="margin-top:.8rem">${run.length}</div><div class="mu sm" style="margin-top:.4rem">${next ? 'Terdekat tayang ' + MV.fd(next) : 'Belum ada target'}</div></div></div>
<div class="card stack" style="gap:1rem"><div class="row"><strong>Kalender</strong><span class="sp"></span><span class="layers">${['produksi', 'deadline', 'hiatus', 'rapat'].map((l) => `<label><input type="checkbox" data-act="layer" data-l="${l}" ${layersOn[l] ? 'checked' : ''}> ${l[0].toUpperCase() + l.slice(1)}</label>`).join('')}</span>${canAdd ? '<button class="btn sm pri" data-act="ev-add">Tambah agenda</button>' : ''}</div>
<div class="cal" role="grid" aria-label="Kalender">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div class="h">${x}</div>`).join('')}${cells}</div>
<p class="sm mu">Bar tebal: produksi dan pasca produksi. Bar tipis: produksi saja. Pra produksi tidak dijadwalkan.</p>${det}</div></div>
<div class="ss-r"><div class="card ss-list"><div class="row"><h3>Konten dipublish</h3><span class="sp"></span><label class="sr" for="period">Periode</label><select id="period" class="in" data-act="period" style="width:auto;min-height:40px">${opts.map((o) => `<option value="${o[0]}" ${o[0] === key ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
<div class="ss-scroll">${pubs.length ? pubs.map((c) => `<div class="pi"><div class="row"><strong style="flex:1;min-width:0">${esc(c.title)}</strong><span class="tag ${MV.pubLabel(c) === 'Molor' ? 'warn' : 'ok'}">${MV.pubLabel(c)}</span></div><div class="sm mu">Creator ${esc(MV.nick(c.by))} · tier ${c.tier}</div><div class="sm mu">Tayang ${MV.fd(c.publishDate)}, target ${MV.fd(c.publishPlan)}</div></div>`).join('') : '<p class="mu sm">Belum ada konten yang tayang di bulan ini.</p>'}</div></div></div></section>`;
  }
  MV.acts.day = (el) => { selD = selD === el.dataset.d ? null : el.dataset.d; MV.pendingScroll = 'sec-schedule'; MV.render(); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'period') { const [y, m] = e.target.value.split('-'); calM = { y: +y, m: +m - 1 }; selD = null; MV.pendingScroll = 'sec-schedule'; MV.render(); } });
  MV.acts['cal-prev'] = () => { calM.m--; if (calM.m < 0) { calM.m = 11; calM.y--; } MV.pendingScroll = 'sec-schedule'; MV.render(); };
  MV.acts['cal-next'] = () => { calM.m++; if (calM.m > 11) { calM.m = 0; calM.y++; } MV.pendingScroll = 'sec-schedule'; MV.render(); };
  MV.acts.layer = (el) => { layersOn[el.dataset.l] = el.checked; MV.pendingScroll = 'sec-schedule'; MV.render(); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'layer') MV.acts.layer(e.target); });
  MV.acts['ev-add'] = async () => {
    const f = await MV.dlg('Tambah agenda', MV.field('Judul', 'title', { req: 1 }) + MV.field('Tanggal', 'date', { type: 'date', req: 1, val: MV.today() }) + MV.field('Jenis', 'type', { type: 'select', opts: [['rapat', 'Rapat']] }), 'Tambah');
    if (!f) return; MV.S.events.push({ id: MV.uid('e'), date: f.get('date'), title: f.get('title'), type: 'rapat' }); MV.commit('Agenda ditambah');
  };

  /* propose */
  const CATS = { feedback: 'Feedback atau kritik', projek: 'Ajukan projek', hiatus: 'Hiatus', poin: 'Keberatan poin' };
  const ROUTE = { feedback: 'Dikirim ke Owner', projek: 'Dikirim ke Owner', hiatus: 'Dikirim ke Owner dan HR', poin: 'Dikirim ke Owner dan HR' };
  MV.CATS = CATS;
  function propose() {
    const m = MV.me(); const mine = MV.S.subs.filter((s) => s.by === m.id);
    return `<section id="sec-propose" class="stack"><h2>Propose</h2>
${m.id ? `<form class="card stack" data-act="sub-form" id="subform" style="max-width:560px">
${MV.field('Kategori', 'cat', { type: 'select', opts: Object.entries(CATS) })}
${MV.field('Isi pesan', 'text', { type: 'area', req: 1 })}
<div id="hi" class="row"><label class="f">Hiatus dari<input class="in" type="date" name="from"></label><label class="f">Sampai<input class="in" type="date" name="to"></label></div>
<p class="sm mu" id="rt">${ROUTE.feedback}. Nama pengirim tercatat, tidak ada anonim.</p>
<div><button class="btn pri" type="submit">Kirim</button></div></form>` : '<div class="empty">Owner tidak mengirim pengajuan. Ganti ke akun staff lewat menu profil untuk mencoba.</div>'}
<h3>Pengajuanmu</h3>${mine.length ? `<div class="grid w2">${mine.map((s) => `<div class="card"><div class="row"><strong>${CATS[s.cat]}</strong><span class="sp"></span><span class="tag ${s.status === 'diproses' ? 'ok' : s.status === 'dibaca' ? 'warn' : ''}">${s.status === 'belum' ? 'Belum dibaca' : s.status === 'dibaca' ? 'Dibaca' : 'Diproses'}</span></div><p class="sm" style="margin-top:.4rem">${esc(s.text)}</p><div class="sm mu">${MV.fd(s.date)}</div></div>`).join('')}</div>` : '<div class="empty">Belum ada pengajuan.</div>'}</section>`;
  }
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'subform') return; e.preventDefault();
    const f = new FormData(e.target), cat = f.get('cat');
    MV.S.subs.unshift({ id: MV.uid('p'), cat, by: MV.me().id, text: f.get('text'), from: f.get('from') || null, to: f.get('to') || null, status: 'belum', date: MV.today() });
    MV.pendingScroll = 'sec-propose'; MV.commit('Terkirim. ' + ROUTE[cat]);
  });
  document.addEventListener('change', (e) => { if (e.target.name === 'cat' && e.target.form && e.target.form.id === 'subform') { document.getElementById('rt').textContent = ROUTE[e.target.value] + '. Nama pengirim tercatat, tidak ada anonim.'; document.getElementById('hi').style.display = e.target.value === 'hiatus' ? '' : 'none'; } });

  V.general = () => {
    const m = MV.me(), S = MV.S;
    const act = m.room === 'creative' || m.room === 'producer' ? `${S.contents.filter((c) => c.by === m.id && c.status === 'draf').length} draf menunggu dikirim` : m.room === 'narrator' || m.room === 'editor' ? `${S.tasks.filter((t) => t.to === m.id && t.status === 'menunggu').length} tugas menunggu jawabanmu` : m.room === 'management' ? `${S.contents.filter((c) => c.status === 'dikirim').length} konten menunggu dijadwalkan` : m.room === 'hr' ? `${S.subs.filter((s) => (s.cat === 'hiatus' || s.cat === 'poin') && s.status === 'belum').length} pesan baru di Inbox HR` : `${S.subs.filter((s) => s.status === 'belum').length} pengajuan belum dibaca`;
    return `<div class="stack page"><section id="sec-home" class="stack"><div class="row head"><div><div class="greet">${greet()}, ${esc(m.nick)} 👋</div><p class="mu">Berikut ringkasan terbaru aktivitas Mineverse.</p></div><span class="sp"></span><div class="row"><a class="btn" href="#/general/propose">Kirim pengajuan</a><a class="btn pri" href="#/workspace">Ke Workspace</a></div></div>
<div class="grid g4"><div class="card"><div class="mu sm">Konten berjalan</div><div class="num">${S.contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi').length}</div></div><div class="card"><div class="mu sm">Sudah publish</div><div class="num">${S.contents.filter((c) => c.status === 'publish').length}</div></div><div class="card"><div class="mu sm">${m.s ? 'Poinmu' : 'Staff aktif'}</div><div class="num">${m.s ? m.s.pts : S.staff.filter((x) => x.active).length}</div></div></div></section>
${bulletin()}${schedule()}${propose()}</div>`;
  };

  V.workspace = () => `<div class="stack workspace-page"><header class="workspace-intro"><div><span class="eyebrow">MINEVERSE / DIVISIONS</span><h1>Workspace</h1><p class="mu">Semua ruang kerja Mineverse dalam satu tempat.</p></div><span class="workspace-count">${MV.ROOMS.filter((r) => MV.can(r.id)).length} <small>ruang tersedia</small></span></header><div class="workspace-bento">${MV.ROOMS.map((r, i) => {
    const ok = MV.can(r.id), st = MV.S.staff.filter((s) => s.room === r.id && s.active);
    const av = st.filter((s) => s.avail.on).length;
    return `<article class="workspace-tile ${i === 0 ? 'workspace-tile-featured' : ''}"><div class="workspace-tile-top"><span class="workspace-index">0${i + 1}</span><span class="tag ${av ? 'ok' : 'warn'}">${av ? 'Available' : 'Tidak available'}</span></div><div class="workspace-tile-main"><div class="workspace-symbol">${MV.ico(r.id)}</div><h2>${esc(r.name)}</h2><p class="sm mu">${r.desc}</p></div><div class="workspace-tile-foot"><span class="sm mu">${st.length} staff aktif</span>${ok ? `<a class="workspace-enter" href="#/room/${r.id}" aria-label="Masuk ke ${esc(r.name)}">Buka workspace ${MV.ico('chev')}</a>` : '<span class="workspace-locked">Akses terbatas</span>'}</div></article>`;
  }).join('')}</div></div>`;

  V.rules = () => `<div class="stack"><h1>Aturan dan poin</h1><p>Setiap staff mulai dari 100 poin. Poin hanya berkurang. Kalau poin mencapai 0, staff keluar dari Mineverse. Owner tidak kena poin.</p><p class="sm mu">Isi aturan di demo ini ringkasan contoh. Aturan asli ada di versi internal.</p>
<div class="tbl"><table class="cards"><thead><tr><th>No</th><th>Aturan</th><th>Keterangan</th><th>Potongan</th></tr></thead><tbody>${MV.S.rules.map((r, i) => `<tr><td data-l="No">${i + 1}</td><td data-l="Aturan"><strong>${esc(r.title)}</strong></td><td data-l="Ket">${esc(r.text)}</td><td data-l="Potongan">-${r.pts}</td></tr>`).join('')}</tbody></table></div>
<p><a href="#/poin">Lihat halaman poin publik</a></p></div>`;

  V.poinPublic = () => {
    const l = MV.S.staff.filter((s) => s.active && s.cat !== 'Owner').sort((a, b) => b.pts - a.pts || a.nick.localeCompare(b.nick));
    return `<div class="pub stack"><h1>Poin staff Mineverse</h1><p class="mu">Halaman lihat saja, tanpa login. Data di demo ini fiktif.</p><div class="tbl"><table><thead><tr><th>Nama</th><th>Poin</th></tr></thead><tbody>${l.map((s) => `<tr><td>${esc(s.nick)}</td><td>${s.pts}</td></tr>`).join('')}</tbody></table></div><a class="btn" href="#/general">Kembali ke demo</a></div>`;
  };
  V.website = () => `<div class="stack"><h1>Website</h1><div class="empty">Pengelolaan konten website publik. Belum dikerjakan di demo ini.</div></div>`;
  V.account = () => { const m = MV.me(); return `<div class="stack"><h1>Account</h1><div class="card" style="max-width:480px"><div class="row"><strong>${esc(m.nick)}</strong><span class="tag">${m.cat}</span></div>${m.s ? `<p class="sm mu">ID ${esc(m.s.code)} · peran ${MV.ROOMS.find((r) => r.id === m.room).name}</p><p class="sm mu">Poin: ${m.s.pts}</p>` : ''}</div><div class="empty">Ganti username dan password belum dikerjakan di demo ini.</div></div>`; };
})();
