(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views;
  let calM = null; const layersOn = { tayang: true, rapat: true, produksi: true, deadline: true };

  const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Selamat Pagi' : h < 15 ? 'Selamat Siang' : h < 18 ? 'Selamat Sore' : 'Selamat Malam'; };

  function bulletin() {
    const m = MV.me(), canAdd = m.room === 'management' || m.cat === 'Owner';
    const list = MV.S.bulletin.slice().sort((a, b) => (b.pin - a.pin) || (a.date < b.date ? 1 : -1));
    return `<section id="sec-bulletin"><div class="bul"><div class="bul-head"><div><h2>Bulletin</h2><p class="sm mu">${list.length} pengumuman${list.some((x) => x.pin) ? ', 1 disematkan' : ''}</p></div><span class="sp"></span>${canAdd ? `<button class="btn sm add" data-act="b-add">${MV.ico('plus')}Pengumuman baru</button>` : ''}</div>
<div class="bul-row">${list.map((b, i) => `<article class="bc ${b.pin ? 'on' : ''}"><div class="row"><span class="bc-n">0${i + 1}</span><span class="sp"></span>${b.pin ? '<span class="bc-pin">Disematkan</span>' : ''}</div><h3>${esc(b.title)}</h3><p class="sm">${esc(b.text)}</p>${b.link ? `<a class="sm" href="${esc(b.link)}" target="_blank" rel="noopener">Buka tautan</a>` : ''}<div class="bc-foot sm">${MV.fd(b.date)}<span class="sp"></span>${canAdd ? `<button class="btn sm" data-act="b-pin" data-id="${b.id}">${b.pin ? 'Lepas' : 'Sematkan'}</button><button class="btn sm" data-act="b-del" data-id="${b.id}">Hapus</button>` : ''}</div></article>`).join('')}</div></div></section>`;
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
  MV.BLNF = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const mkey = () => `${calM.y}-${String(calM.m + 1).padStart(2, '0')}`;
  function dayItems(ds) {
    const S = MV.S, out = [];
    S.contents.filter((c) => c.status === 'publish' && c.publishDate === ds).forEach((c) => out.push({ k: 'tayang', t: 'Tayang: ' + c.title, d: 'Konten tayang ' + MV.fd(c.publishDate) + '.' }));
    S.contents.filter((c) => c.prodStart && ds >= c.prodStart && ds <= c.postEnd).forEach((c) => out.push({ k: 'produksi', t: c.title, d: `${ds <= c.prodEnd ? 'Produksi' : 'Pasca produksi'}, ${MV.fd(c.prodStart)} sampai ${MV.fd(c.postEnd)}. Creator ${MV.nick(c.by)}, tier ${c.tier}.` }));
    S.tasks.filter((x) => x.deadline === ds && x.status !== 'ditolak').forEach((x) => { const c = S.contents.find((y) => y.id === x.contentId); out.push({ k: 'deadline', t: `Deadline ${x.type}: ${c.title}`, d: `Untuk ${MV.nick(x.to)}, status ${x.status}.` }); });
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
    if (!selD) selD = today;
    /* jalur per proyek: proyek yang berjalan bersamaan dapat baris sendiri, tidak saling menimpa */
    const projs = layersOn.produksi ? S.contents.filter((c) => c.prodStart && c.postEnd).slice().sort((x, y) => (x.prodStart < y.prodStart ? -1 : x.prodStart > y.prodStart ? 1 : x.id < y.id ? -1 : 1)) : [];
    const lane = {};
    projs.forEach((c) => { let l = 0; while (projs.some((o) => o !== c && lane[o.id] === l && o.prodStart <= c.postEnd && o.postEnd >= c.prodStart)) l++; lane[c.id] = l; });
    const win = projs.filter((c) => c.prodStart <= days[41] && c.postEnd >= days[0]);
    const nl = Math.min(4, Math.max(1, ...win.map((c) => lane[c.id] + 1)));
    const cells = days.map((ds) => {
      let bars = '', dl = 0, ra = 0, ty = 0;
      win.filter((c) => ds >= c.prodStart && ds <= c.postEnd && lane[c.id] < 4).forEach((c) => {
        bars += `<i class="ln ${ds === c.prodStart ? 's' : ''} ${ds === c.postEnd ? 'e' : ''} ${ds <= c.prodEnd ? 'pr' : 'po'}" style="--l:${lane[c.id]}"></i>`;
      });
      if (layersOn.tayang && S.contents.some((c) => c.status === 'publish' && c.publishDate === ds)) ty = 1;
      if (layersOn.deadline && S.tasks.some((x) => x.deadline === ds && x.status !== 'ditolak')) dl = 1;
      if (layersOn.rapat && S.events.some((e) => e.date === ds)) ra = 1;
      const inM = new Date(ds + 'T12:00:00').getMonth() === calM.m;
      const marker = `${ty ? '<i class="d-ty" aria-label="Tayang"></i>' : ''}${ra ? '<i class="d-ra" aria-label="Rapat"></i>' : ''}${dl ? '<i class="d-dl" aria-label="Deadline"></i>' : ''}`;
      return `<button type="button" class="c ${inM ? '' : 'out'} ${ds === today ? 'today' : ''}" data-act="day" data-d="${ds}" aria-pressed="${ds === selD}" aria-label="${MV.fd(ds)}"><span class="dn">${+ds.slice(8)}</span><span class="dots">${marker}</span>${bars}</button>`;
    }).join('');
    const opts = []; for (let i = -5; i <= 2; i++) { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); opts.push([`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, `${MV.BLN[d.getMonth()]} ${d.getFullYear()}`]); }
    const det = selD ? (() => { const it = dayItems(selD); return `<div class="det"><h3>${MV.fd(selD)}</h3>${it.length ? it.map((x) => `<div class="di"><span class="ev ${x.k}">${x.k[0].toUpperCase() + x.k.slice(1)}</span><div><strong>${esc(x.t)}</strong><div class="sm mu">${esc(x.d)}</div></div></div>`).join('') : '<p class="mu sm">Tidak ada kegiatan di tanggal ini.</p>'}</div>`; })() : '<p class="mu sm det">Klik tanggal di kalender untuk melihat kegiatan dan deskripsinya.</p>';
    return `<section class="ss"><h2 class="sr">Statistic dan schedule</h2>
<div class="ss-l">
<div class="grid g3" id="sec-statistic"><div class="card"><div class="mu sm">Konten dipublish</div><div class="num" style="margin-top:.8rem">${pubs.length}</div></div>
<div class="card"><div class="mu sm">Ketepatan waktu</div><div class="num" style="margin-top:.8rem">${pubs.length ? Math.round((good / pubs.length) * 100) + '%' : '-'}</div><div class="bar" style="margin-top:.6rem"><i style="width:${pubs.length ? (good / pubs.length) * 100 : 0}%"></i></div></div>
<div class="card"><div class="mu sm">Sedang berjalan</div><div class="num" style="margin-top:.8rem">${run.length}</div></div></div>
<div class="card stack" id="sec-schedule" style="gap:1.2rem"><div class="calendar-heading"><h2>Kalender</h2><span class="calendar-heading-line"></span>${canAdd ? '<button class="btn sm pri calendar-add-btn" data-act="ev-add">+ Agenda</button>' : ''}</div>
<div class="calwrap"><div class="calbox"><div class="calhead"><strong>${MV.BLNF[calM.m]} ${calM.y}</strong><span class="sp"></span><button class="btn sm ar" data-act="cal-prev" aria-label="Bulan sebelumnya">${MV.ico('chev')}</button><button class="btn sm ar dn2" data-act="cal-next" aria-label="Bulan berikutnya">${MV.ico('chev')}</button></div>
<div class="cal mini" role="grid" aria-label="Kalender" style="--nl:${nl}">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div class="h">${x}</div>`).join('')}${cells}</div>
<div class="layers">${[['tayang', 'Tayang'], ['rapat', 'Rapat'], ['produksi', 'Produksi'], ['deadline', 'Deadline']].map((l) => `<label class="layer-${l[0]}"><input type="checkbox" data-act="layer" data-l="${l[0]}" ${layersOn[l[0]] ? 'checked' : ''}>${l[1]}</label>`).join('')}</div></div>
<div class="detbox">${det}</div></div></div></div>
<div class="ss-r"><div class="card ss-list"><div class="row"><h3>Konten dipublish</h3><span class="sp"></span><label class="sr" for="period">Periode</label><select id="period" class="in" data-act="period" style="width:auto;min-height:40px">${opts.map((o) => `<option value="${o[0]}" ${o[0] === key ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
<div class="ss-scroll">${pubs.length ? pubs.map((c) => `<div class="pi"><div class="row"><strong style="flex:1;min-width:0">${esc(c.title)}</strong><span class="tag ${MV.pubLabel(c) === 'Molor' ? 'warn' : 'ok'}">${MV.pubLabel(c)}</span></div><div class="sm mu">Creator ${esc(MV.nick(c.by))} · tier ${c.tier}</div><div class="sm mu">Tayang ${MV.fd(c.publishDate)}, target ${MV.fd(c.publishPlan)}</div></div>`).join('') : '<p class="mu sm">Belum ada konten yang tayang di bulan ini.</p>'}</div></div></div></section>`;
  }
  MV.acts.day = (el) => { selD = el.dataset.d; MV.render(); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'period') { const [y, m] = e.target.value.split('-'); calM = { y: +y, m: +m - 1 }; selD = null; MV.render(); } });
  MV.acts['cal-prev'] = () => { calM.m--; if (calM.m < 0) { calM.m = 11; calM.y--; } MV.render(); };
  MV.acts['cal-next'] = () => { calM.m++; if (calM.m > 11) { calM.m = 0; calM.y++; } MV.render(); };
  MV.acts.layer = (el) => { layersOn[el.dataset.l] = el.checked; MV.render(); };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'layer') MV.acts.layer(e.target); });
  MV.acts['ev-add'] = async () => {
    const f = await MV.dlg('Tambah agenda', MV.field('Judul', 'title', { req: 1 }) + MV.field('Tanggal', 'date', { type: 'date', req: 1, val: MV.today() }) + MV.field('Jenis', 'type', { type: 'select', opts: [['rapat', 'Rapat']] }), 'Tambah');
    if (!f) return; MV.S.events.push({ id: MV.uid('e'), date: f.get('date'), title: f.get('title'), type: 'rapat' }); MV.commit('Agenda ditambah');
  };

  /* propose */
  const CATS = { feedback: 'Feedback atau kritik', projek: 'Ajukan projek', hiatus: 'Hiatus', poin: 'Keberatan poin' };
  const ROUTE = { feedback: 'Dikirim ke Owner', projek: 'Dikirim ke Owner', hiatus: 'Dikirim ke Owner dan HR', poin: 'Dikirim ke Owner dan HR' };
  const PH = { feedback: 'Contoh: Saran format rapat', projek: 'Contoh: Projek series baru', hiatus: 'Contoh: Hiatus dua minggu', poin: 'Contoh: Keberatan potongan poin' };
  MV.CATS = CATS;
  function propose() {
    const m = MV.me(); const mine = MV.S.subs.filter((x) => x.by === m.id);
    const st = (x) => (x === 'belum' ? 'Belum dibaca' : x === 'dibaca' ? 'Dibaca' : 'Diproses');
    const form = m.id ? `<form class="card stack" id="subform" style="gap:1.2rem"><div><h2>Pengajuan</h2></div>
<div class="proposal-fields"><div class="proposal-title-field">${MV.field('Judul pengajuan', 'title', { req: 1, ph: PH.feedback })}</div><label class="f proposal-quick-field"><span>Setup cepat</span><select class="in" name="cat" aria-label="Setup cepat">${Object.entries(CATS).map(([k, v], i) => `<option value="${k}" ${i === 0 ? 'selected' : ''}>${v}</option>`).join('')}</select></label></div>
${MV.field('Isi pesan', 'text', { type: 'area', req: 1, ph: 'Tulis di sini' })}
<div class="stack" style="gap:.6rem"><label class="tgl"><input type="checkbox" name="usedate"><span class="trk"></span><span>Pakai tanggal (opsional)</span></label>
<div id="hi" class="row" style="display:none;align-items:stretch"><label class="f" style="flex:1;min-width:150px">Mulai tanggal<input class="in" type="date" name="from"></label><label class="f" style="flex:1;min-width:150px">Sampai tanggal<input class="in" type="date" name="to"></label></div></div>
<div class="row"><span class="sp"></span><button class="btn pri" type="submit">Kirim</button></div></form>` : '<div class="card"><h2>Pengajuan</h2><p class="sm mu" style="margin-top:.4rem">Owner tidak mengirim pengajuan. Ganti ke akun staff lewat menu profil untuk mencoba.</p></div>';
    return `<section id="sec-propose" class="ss"><h2 class="sr">Propose</h2><div class="ss-l">${form}</div>
<div class="ss-r"><div class="card ss-list"><div class="row"><h3>Pengajuanmu</h3><span class="sp"></span><span class="mu sm">${mine.length}</span></div><div class="ss-scroll">${mine.length ? mine.map((x) => `<div class="pi"><div class="row"><strong style="flex:1;min-width:0">${esc(x.title || CATS[x.cat])}</strong><span class="tag ${x.status === 'diproses' ? 'ok' : x.status === 'dibaca' ? 'warn' : ''}">${st(x.status)}</span></div>${x.title ? `<div class="sm mu">${CATS[x.cat]}</div>` : ''}<p class="sm" style="margin:.2rem 0">${esc(x.text)}</p>${x.from ? `<div class="sm mu">Tanggal ${MV.fd(x.from)} sampai ${MV.fd(x.to)}</div>` : ''}<div class="sm mu">${MV.fd(x.date)}</div></div>`).join('') : '<p class="mu sm">Belum ada pengajuan.</p>'}</div></div></div></section>`;
  }
  const setDate = (F) => { const on = F.elements.usedate.checked; document.getElementById('hi').style.display = on ? '' : 'none'; F.elements.from.required = on; F.elements.to.required = on; };
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'subform') return; e.preventDefault();
    const f = new FormData(e.target), cat = f.get('cat'), d = !!f.get('usedate');
    const from = d ? f.get('from') || null : null, to = d ? f.get('to') || null : null;
    if (from && to && to < from) { MV.toast('Tanggal sampai harus sama atau setelah tanggal mulai'); return; }
    MV.S.subs.unshift({ id: MV.uid('p'), cat, by: MV.me().id, title: (f.get('title') || '').trim(), text: f.get('text'), from, to, status: 'belum', date: MV.today() });
    MV.commit('Terkirim. ' + ROUTE[cat]);
  });
  document.addEventListener('change', (e) => {
    const t = e.target; if (!t.form || t.form.id !== 'subform') return;
    const F = t.form;
    if (t.name === 'cat') {
      F.elements.title.placeholder = PH[t.value];
      F.elements.usedate.checked = t.value === 'hiatus'; setDate(F);
    }
    if (t.name === 'usedate') setDate(F);
  });
  V.general = () => {
    const m = MV.me(), S = MV.S;
    const act = m.room === 'creative' || m.room === 'producer' ? `${S.contents.filter((c) => c.by === m.id && c.status === 'draf').length} draf menunggu dikirim` : m.room === 'narrator' || m.room === 'editor' ? `${S.tasks.filter((t) => t.to === m.id && t.status === 'menunggu').length} tugas menunggu jawabanmu` : m.room === 'management' ? `${S.contents.filter((c) => c.status === 'dikirim').length} konten menunggu dijadwalkan` : m.room === 'hr' ? `${S.subs.filter((s) => (s.cat === 'hiatus' || s.cat === 'poin') && s.status === 'belum').length} pesan baru di Inbox HR` : `${S.subs.filter((s) => s.status === 'belum').length} pengajuan belum dibaca`;
    return `<div class="stack page"><section id="sec-home" class="stack"><div class="row head"><div><div class="greet">${greet()}, ${esc(m.nick)} 👋</div><p class="mu">Berikut ringkasan terbaru aktivitas Mineverse.</p></div><span class="sp"></span><a class="btn pri" href="#/workspace">Ke Workspace</a></div>
</section>
${bulletin()}${schedule()}${propose()}</div>`;
  };

  V.workspace = () => { const rs = MV.roomStaff(); return `<div class="stack workspace-page"><header class="workspace-intro"><div><span class="eyebrow">MINEVERSE / DIVISIONS</span><h1>Workspace</h1><p class="mu">${MV.isOwner() ? 'Satu ruang untuk setiap staff. Kamu bisa membuka semuanya.' : 'Ruang kerjamu.'}</p></div><span class="workspace-count">${rs.length} <small>ruang tersedia</small></span></header><div class="workspace-bento">${rs.map((x, i) => {
    const r = MV.ROOMS.find((q) => q.id === x.room);
    return `<article class="workspace-tile "><div class="workspace-tile-top"><span class="workspace-index">0${i + 1}</span><span class="tag ${x.avail.on ? 'ok' : 'warn'}">${x.avail.on ? 'Available' : 'Tidak available'}</span></div><div class="workspace-tile-main"><div class="workspace-symbol">${MV.ico(r.id)}</div><h2>${esc(r.name)}</h2><p class="sm">${esc(x.nick)}</p><p class="sm mu">${r.desc}</p></div><div class="workspace-tile-foot"><span class="sm mu">${esc(x.nick)}, ${x.cat === 'Admin' ? 'Admin' : 'Staff'}</span><a class="workspace-enter" href="#/room/${x.id}" aria-label="Masuk ke ${esc(r.name)} milik ${esc(x.nick)}">Buka workspace ${MV.ico('chev')}</a></div></article>`;
  }).join('')}</div></div>`; };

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