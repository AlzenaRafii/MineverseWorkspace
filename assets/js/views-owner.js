(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views, S = () => MV.S;

  V.owner = () => {
    if (!MV.isOwner()) return '<div class="stack"><h1>Owner</h1><div class="empty">Ruang ini hanya untuk Owner.</div></div>';
    const unread = S().subs.filter((s) => s.status === 'belum').length;
    const t = MV.tabCur('ow', 'ring');
    let h = `<div class="stack"><h1>Owner</h1><div class="row"><button class="btn pri sm" data-act="b-add">+ Pengumuman</button><button class="btn pri sm" data-act="ev-add">+ Schedule</button><button class="btn pri sm" data-act="o-acc">+ Akun</button><button class="btn sm" data-act="o-view">Lihat sebagai staff</button></div>`;
    h += MV.tabBar('ow', [['ring', 'Ringkasan'], ['inbox', 'Inbox', unread || ''], ['orang', 'Orang'], ['konten', 'Konten dan pengumuman'], ['sys', 'Aturan dan sistem']]);
    if (t === 'ring') h += ringkas();
    if (t === 'inbox') h += MV.inbox(['feedback', 'projek', 'hiatus', 'poin']);
    if (t === 'orang') h += orang();
    if (t === 'konten') h += kontenTab();
    if (t === 'sys') h += sys();
    return h + '</div>';
  };

  function ringkas() {
    const urgent = [];
    S().subs.filter((s) => s.status === 'belum').forEach((s) => urgent.push(`${MV.CATS[s.cat]} dari ${MV.nick(s.by)}`));
    S().contents.filter((c) => c.status === 'dikirim').forEach((c) => urgent.push(`Konten menunggu jadwal: ${c.title}`));
    S().tasks.filter((x) => x.status === 'ditolak').forEach(() => urgent.push('Tugas ditolak, HR perlu mencari staff lain'));
    S().staff.filter((s) => s.active && s.pts <= 50 && s.cat !== 'Owner').forEach((s) => urgent.push(`${s.nick} poin tinggal ${s.pts}`));
    const ac = S().staff.filter((s) => s.active);
    return `<div class="grid"><div class="card"><div class="num">${ac.length}</div><div class="sm mu">Staff aktif</div></div><div class="card"><div class="num">${S().contents.filter((c) => c.status === 'produksi' || c.status === 'terjadwal').length}</div><div class="sm mu">Konten berjalan</div></div><div class="card"><div class="num">${ac.filter((s) => !s.avail.on).length}</div><div class="sm mu">Sedang tidak available</div></div><div class="card"><div class="num">${S().subs.filter((s) => s.status === 'belum').length}</div><div class="sm mu">Pengajuan belum dibaca</div></div></div>
<div class="card"><h3>Perlu perhatian</h3>${urgent.length ? `<ul style="padding-left:1.1rem;margin-top:.5rem;display:grid;gap:.3rem">${urgent.map((u) => `<li>${esc(u)}</li>`).join('')}</ul>` : '<p class="mu">Tidak ada yang mendesak.</p>'}</div>`;
  }
  function orang() {
    const sub = MV.tabCur('oo', 'akun');
    let h = `<div class="tabs">${[['akun', 'Akun'], ['profil', 'Profil 360'], ['login', 'Riwayat login'], ['log', 'Log perubahan']].map((x) => `<button role="tab" aria-selected="${sub === x[0]}" data-act="tab" data-g="oo" data-t="${x[0]}">${x[1]}</button>`).join('')}</div>`;
    if (sub === 'akun') h += `<div class="tbl"><table class="cards"><thead><tr><th>Nama</th><th>ID</th><th>Kategori</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>${S().staff.filter((s) => s.room).map((s) => `<tr><td data-l="Nama">${esc(s.nick)}</td><td data-l="ID">${esc(s.code)}</td><td data-l="Kategori">${s.cat}</td><td data-l="Peran">${MV.ROOMS.find((r) => r.id === s.room).name}</td><td data-l="Status">${MV.S.locked.includes(s.id) ? '<span class="tag red">Dikunci</span>' : s.active ? 'Aktif' : 'Nonaktif'}</td><td><button class="btn sm" data-act="o-reset" data-id="${s.id}">Reset password</button><button class="btn sm" data-act="o-lock" data-id="${s.id}">${MV.S.locked.includes(s.id) ? 'Buka kunci' : 'Kunci'}</button></td></tr>`).join('')}</tbody></table></div><p class="sm mu">Satu akun, satu kategori, satu peran. Hanya Owner yang membuat akun dan mengubah kategori atau peran. Password disimpan ter-hash, jadi tidak pernah ditampilkan; yang ada hanya reset.</p>`;
    if (sub === 'profil') {
      const id = MV.tabs.prof || 's3', s = MV.staffBy(id), pl = S().plog.filter((p) => p.staff === id), cs = S().contents.filter((c) => c.by === id), ts = S().tasks.filter((t) => t.to === id);
      h += `<label class="f" style="max-width:320px">Pilih staff<select class="in" data-act="prof-pick">${S().staff.map((x) => `<option value="${x.id}" ${x.id === id ? 'selected' : ''}>${esc(x.nick)}</option>`).join('')}</select></label><div class="card stack"><div class="row"><h3>${esc(s.nick)}</h3><span class="tag">${esc(s.code)}</span><span class="tag ${s.active ? 'ok' : ''}">${s.active ? 'Aktif' : 'Nonaktif'}</span></div><div class="sm">${esc(s.full)} · ${esc(s.birth)}<br>Divisi: ${esc(s.div.join(', '))}<br>Poin: ${s.pts}<br>Riwayat: ${s.periods.map((p) => MV.fd(p.from) + ' - ' + (p.to ? MV.fd(p.to) : 'sekarang')).join('; ')}</div><div class="sm mu">${cs.length} konten, ${ts.length} tugas, ${pl.length} potongan poin</div></div>`;
    }
    if (sub === 'login') h += `<p class="sm mu">Riwayat login disimpan 90 hari. Data di bawah fiktif.</p><div class="tbl"><table class="cards"><thead><tr><th>Siapa</th><th>Waktu</th><th>Perangkat</th><th>Hasil</th></tr></thead><tbody>${S().logins.map((l) => `<tr><td data-l="Siapa">${esc(l.who)}</td><td data-l="Waktu">${esc(l.when)}</td><td data-l="Perangkat">${esc(l.dev)}</td><td data-l="Hasil">${l.ok ? 'Berhasil' : '<span class="tag red">Gagal</span>'}</td></tr>`).join('')}</tbody></table></div>`;
    if (sub === 'log') h += S().audit.map((a) => `<div class="card sm"><span class="mu">${MV.fd(a.date)}</span> · ${esc(a.who)}: ${esc(a.what)}</div>`).join('') || '<div class="empty">Belum ada perubahan.</div>';
    return h;
  }
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'prof-pick') { MV.tabs.prof = e.target.value; MV.render(); } });
  MV.acts['o-acc'] = async () => {
    const f = await MV.dlg('Akun baru', `<label class="f">Staff<select class="in" name="s" required>${S().staff.filter((s) => s.active).map((s) => `<option value="${s.id}">${esc(s.nick)} (${esc(s.code)})</option>`).join('')}</select></label>` + MV.field('Kategori', 'cat', { type: 'select', opts: [['Staff', 'Staff'], ['Admin', 'Admin']] }) + MV.field('Peran', 'room', { type: 'select', opts: MV.ROOMS.map((r) => [r.id, r.name]) }) + '<p class="sm mu">Di demo ini tidak ada login sungguhan. Versi asli membuat password sementara yang tampil sekali.</p>', 'Buat akun');
    if (!f) return; const s = MV.staffBy(f.get('s')); s.cat = f.get('cat'); s.room = f.get('room'); MV.log('Membuat akun ' + s.nick); MV.commit('Akun dibuat (simulasi)');
  };
  MV.acts['o-reset'] = async (el) => { const s = MV.staffBy(el.dataset.id); if (await MV.ask('Reset password ' + s.nick, 'Password sementara baru dibuat dan tampil satu kali. (Simulasi di demo ini.)', 'Reset')) { MV.log('Reset password ' + s.nick); MV.commit('Password sementara: demo-' + Math.random().toString(36).slice(2, 8)); } };
  MV.acts['o-lock'] = (el) => { const l = MV.S.locked, i = l.indexOf(el.dataset.id); if (i < 0) l.push(el.dataset.id); else l.splice(i, 1); MV.commit('Diubah'); };
  MV.acts['o-view'] = () => { MV.tabs.ow = 'ring'; MV.S.persona = 's3'; MV.commit('Melihat sebagai Luma (hanya lihat). Ganti lagi lewat menu profil.'); };

  function kontenTab() {
    return `<div class="stack"><h3>Bulletin</h3><div class="grid">${S().bulletin.map((b) => `<div class="card"><strong>${esc(b.title)}</strong><div class="row" style="margin-top:.5rem"><button class="btn sm" data-act="b-pin" data-id="${b.id}">${b.pin ? 'Lepas sematan' : 'Sematkan'}</button><button class="btn sm" data-act="b-del" data-id="${b.id}">Hapus</button></div></div>`).join('')}</div>
<h3>Agenda</h3>${S().events.map((e) => `<div class="card sm">${MV.fd(e.date)} · ${esc(e.title)}</div>`).join('') || '<div class="empty">Belum ada.</div>'}
<h3>Manajemen ruang</h3><p class="sm mu">Owner dapat menambah ruang baru. Di demo ini ruang tambahan dicatat sebagai daftar saja.</p><div class="row"><button class="btn sm" data-act="o-room">Tambah ruang</button>${S().customRooms.map((r) => `<span class="tag">${esc(r)}</span>`).join('')}</div></div>`;
  }
  MV.acts['o-room'] = async () => { const f = await MV.dlg('Tambah ruang', MV.field('Nama ruang', 'n', { req: 1 }), 'Tambah'); if (!f) return; S().customRooms.push(f.get('n')); MV.commit('Ruang dicatat'); };

  function sys() {
    return `<div class="stack"><h3>Aturan</h3><div class="tbl"><table class="cards"><thead><tr><th>Aturan</th><th>Potongan</th><th></th></tr></thead><tbody>${S().rules.map((r) => `<tr><td data-l="Aturan">${esc(r.title)}</td><td data-l="Potongan">-${r.pts}</td><td><button class="btn sm" data-act="o-rule" data-id="${r.id}">Ubah</button></td></tr>`).join('')}</tbody></table></div><p class="sm mu">Mengubah poin aturan hanya berlaku untuk potongan berikutnya. Catatan lama tetap memakai jumlah lamanya.</p>
<h3>Poin</h3><p class="sm">Pembatalan potongan lewat ruang HR, tab Poin.</p>
<h3>Tombol darurat</h3><div class="row"><button class="btn bad" data-act="o-out">Keluarkan semua sesi</button><button class="btn bad" data-act="o-ro">${S().readonly ? 'Matikan mode baca saja' : 'Mode baca saja'}</button></div>${S().readonly ? '<div class="tag warn">Mode baca saja aktif (simulasi)</div>' : ''}
<h3>Impor dan ekspor</h3><div class="row"><button class="btn" data-act="o-exp">Ekspor poin (CSV)</button></div><p class="sm mu">Ekspor demo hanya berisi data contoh.</p></div>`;
  }
  MV.acts['o-rule'] = async (el) => { const r = S().rules.find((x) => x.id === el.dataset.id); const f = await MV.dlg('Ubah aturan', MV.field('Judul', 't', { req: 1, val: r.title }) + MV.field('Keterangan', 'x', { type: 'area', val: r.text }) + MV.field('Potongan poin', 'p', { type: 'number', req: 1, val: r.pts }), 'Simpan'); if (!f) return; r.title = f.get('t'); r.text = f.get('x'); r.pts = +f.get('p'); MV.log('Mengubah aturan ' + r.title); MV.commit('Aturan disimpan'); };
  MV.acts['o-out'] = async () => { if (await MV.ask('Keluarkan semua sesi', 'Semua staff harus login ulang. (Simulasi di demo ini.)', 'Keluarkan semua', true)) MV.toast('Semua sesi dikeluarkan (simulasi)'); };
  MV.acts['o-ro'] = async () => { if (await MV.ask('Mode baca saja', S().readonly ? 'Staff bisa mengubah data lagi.' : 'Semua perubahan oleh staff dikunci sementara. (Simulasi.)', 'Ya', true)) { S().readonly = !S().readonly; MV.commit('Diubah'); } };
  MV.acts['o-exp'] = () => {
    const csv = 'id,nama,poin\n' + S().staff.filter((s) => s.active).map((s) => `${s.code},${s.nick},${s.pts}`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'poin-demo.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
})();
