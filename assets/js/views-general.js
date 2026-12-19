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
  function schedule() {
    const t = new Date(); if (!calM) calM = { y: t.getFullYear(), m: t.getMonth() };
    const m = MV.me(), canAdd = m.room === 'management' || m.cat === 'Owner';
    const first = new Date(calM.y, calM.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const days = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); days.push(d.toISOString().slice(0, 10)); }
    const S = MV.S, today = MV.today();
    const cells = days.map((ds) => {
      let spans = '', evs = '';
      if (layersOn.produksi) S.contents.filter((c) => c.prodStart && c.status !== 'publish' || c.status === 'publish' && c.prodStart).forEach((c) => {
        if (ds >= c.prodStart && ds <= c.postEnd) { spans += `<i class="span"></i>`; if (ds <= c.prodEnd) spans += `<i class="span inn"></i>`; if (ds === c.prodStart) evs += `<span class="ev produksi" title="${esc(c.title)}">${esc(c.title)}</span>`; }
      });
      if (layersOn.deadline) { S.contents.filter((c) => c.publishPlan === ds).forEach((c) => (evs += `<span class="ev deadline">Target: ${esc(c.title)}</span>`)); S.tasks.filter((x) => x.deadline === ds && x.status !== 'ditolak').forEach((x) => (evs += `<span class="ev deadline">Deadline ${esc(x.type)}</span>`)); }
      if (layersOn.hiatus) S.staff.filter((s) => !s.avail.on && s.avail.from === ds).forEach((s) => (evs += `<span class="ev hiatus">${esc(s.nick)} hiatus</span>`));
      if (layersOn.rapat) S.events.filter((e) => e.date === ds).forEach((e) => (evs += `<span class="ev rapat">${esc(e.title)}</span>`));
      const inM = new Date(ds + 'T12:00:00').getMonth() === calM.m;
      return `<div class="c ${inM ? '' : 'out'} ${ds === today ? 'today' : ''}">${spans}<span class="dn">${+ds.slice(8)}</span>${evs}</div>`;
    }).join('');
    return `<section id="sec-schedule" class="stack"><div class="row"><h2>Schedule</h2><span class="sp"></span>${canAdd ? '<button class="btn sm pri" data-act="ev-add">Tambah agenda</button>' : ''}</div>
<div class="card stack" style="gap:1rem"><div class="row"><button class="btn sm" data-act="cal-prev" aria-label="Bulan sebelumnya">&lt;</button><strong style="min-width:8rem;text-align:center">${MV.BLN[calM.m]} ${calM.y}</strong><button class="btn sm" data-act="cal-next" aria-label="Bulan berikutnya">&gt;</button>
<span class="layers">${['produksi', 'deadline', 'hiatus', 'rapat'].map((l) => `<label><input type="checkbox" data-act="layer" data-l="${l}" ${layersOn[l] ? 'checked' : ''}> ${l[0].toUpperCase() + l.slice(1)}</label>`).join('')}</span></div>
<div class="cal" role="grid" aria-label="Kalender">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div class="h">${x}</div>`).join('')}${cells}</div>
<p class="sm mu">Bar tebal: produksi dan pasca produksi. Bar tipis: produksi saja. Pra produksi tidak dijadwalkan.</p></div></section>`;
  }
  MV.acts['cal-prev'] = () => { calM.m--; if (calM.m < 0) { calM.m = 11; calM.y--; } MV.pendingScroll = 'sec-schedule'; MV.render(); };
  MV.acts['cal-next'] = () => { calM.m++; if (calM.m > 11) { calM.m = 0; calM.y++; } MV.pendingScroll = 'sec-schedule'; MV.render(); };
  MV.acts.layer = (el) => { layersOn[el.dataset.l] = el.checked; MV.pendingScroll = 'sec-schedule'; MV.render(); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'layer') MV.acts.layer(e.target); });
  MV.acts['ev-add'] = async () => {
    const f = await MV.dlg('Tambah agenda', MV.field('Judul', 'title', { req: 1 }) + MV.field('Tanggal', 'date', { type: 'date', req: 1, val: MV.today() }) + MV.field('Jenis', 'type', { type: 'select', opts: [['rapat', 'Rapat']] }), 'Tambah');
    if (!f) return; MV.S.events.push({ id: MV.uid('e'), date: f.get('date'), title: f.get('title'), type: 'rapat' }); MV.commit('Agenda ditambah');
  };

  /* statistik dari status publish */
  function statistic() {
    const pubs = MV.S.contents.filter((c) => c.status === 'publish');
    const by = {}; pubs.forEach((c) => { const k = c.publishDate.slice(0, 7); (by[k] = by[k] || []).push(c); });
    const cnt = { 'Lebih awal': 0, 'Tepat waktu': 0, Molor: 0 }; pubs.forEach((c) => cnt[MV.pubLabel(c)]++);
    const st = Object.keys(MV.statusLabel).map((s) => [MV.statusLabel[s], MV.S.contents.filter((c) => c.status === s).length]);
    const mx = Math.max(1, ...Object.values(cnt));
    return `<section id="sec-statistic" class="stack"><h2>Statistic</h2><div class="grid">
<div class="card"><div class="num">${pubs.length}</div><div class="mu sm">Konten sudah publish</div></div>
${Object.entries(cnt).map(([k, v]) => `<div class="card"><div class="num">${v}</div><div class="mu sm">${k}</div><div class="bar" style="margin-top:.6rem"><i style="width:${(v / mx) * 100}%"></i></div></div>`).join('')}</div>
<div class="grid w2"><div class="card"><h3>Per bulan</h3><table><tbody>${Object.keys(by).sort().reverse().map((k) => `<tr><td>${MV.BLN[+k.slice(5) - 1]} ${k.slice(0, 4)}</td><td>${by[k].length} konten</td></tr>`).join('') || '<tr><td class="mu">Belum ada.</td></tr>'}</tbody></table></div>
<div class="card"><h3>Per status</h3><table><tbody>${st.map((x) => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table></div></div></section>`;
  }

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
    return `<div class="stack page"><section id="sec-home" class="stack"><div class="page-crumb"><span>${MV.ico('home')}</span><span>Overview</span><i>/</i><strong>Dashboard</strong></div><div class="row head"><div><div class="greet">${greet()}, ${esc(m.nick)} 👋</div><p class="mu">Berikut ringkasan terbaru aktivitas Mineverse.</p></div><span class="sp"></span><div class="row"><a class="btn" href="#/general/propose">Kirim pengajuan</a><a class="btn pri" href="#/workspace">Ke Workspace</a></div></div>
<div class="grid g4"><div class="card"><div class="mu sm">Konten berjalan</div><div class="num">${S.contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi').length}</div></div><div class="card"><div class="mu sm">Sudah publish</div><div class="num">${S.contents.filter((c) => c.status === 'publish').length}</div></div><div class="card"><div class="mu sm">${m.s ? 'Poinmu' : 'Staff aktif'}</div><div class="num">${m.s ? m.s.pts : S.staff.filter((x) => x.active).length}</div></div></div></section>
${bulletin()}${schedule()}${statistic()}${propose()}</div>`;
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
