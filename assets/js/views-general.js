(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views;
  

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

  /* jadwal projek (gantt) + agenda (kalender bulanan) */
  MV.BLNF = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const PAL = ['#2563eb', '#db2777', '#0d9488', '#7c3aed', '#ea580c', '#0891b2', '#65a30d', '#c026d3', '#ca8a04', '#4f46e5'];
  MV.staffColor = (id) => { const i = MV.S.staff.findIndex((x) => x.id === id); const s = MV.S.staff[i]; return (s && s.color) || PAL[(i < 0 ? 0 : i) % PAL.length]; };
  const MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  const iso = (y, m, d) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const dayN = (ds) => Math.round(new Date(ds + 'T00:00:00Z') / 864e5);
  const until = (ds, today) => { const n = dayN(ds) - dayN(today); return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : n > 0 ? n + ' hari lagi' : Math.abs(n) + ' hari lalu'; };
  /* ulang tahun dari data HR (kolom Lahir), muncul di tahun yang diminta */
  const bdays = (y) => MV.S.staff.filter((s) => s.active).map((s) => { const mm = /(\d{1,2})\s+([A-Za-z]{3})/.exec(s.birth || ''); return mm && MON[mm[2]] !== undefined ? { date: iso(y, MON[mm[2]], +mm[1]), title: 'Ulang tahun ' + s.nick, who: s.id, bday: 1 } : null; }).filter(Boolean);
  MV.agendaItems = (y) => MV.S.events.map((e) => ({ id: e.id, date: e.date, title: e.title, note: e.note || '', remind: e.remind || '' })).concat(bdays(y));
  const RANK = ['r0', 'r1', 'r2', 'r3'], RLAB = ['Paling dekat', 'Berikutnya', 'Setelahnya', 'Masih lama'];
  let calM = null, agM = null, agSel = null, gtLeft = null, schView = 'prod', tySel = null;
  const mkey = () => `${calM.y}-${String(calM.m + 1).padStart(2, '0')}`;

  function gantt(key, S, today) {
    const [y, mo] = key.split('-').map(Number), nd = new Date(y, mo, 0).getDate();
    const ms = `${key}-01`, me = `${key}-${String(nd).padStart(2, '0')}`;
    const rows = S.contents.filter((c) => c.prodStart && c.postEnd && c.prodStart <= me && c.postEnd >= ms).sort((a, b) => (a.prodStart < b.prodStart ? -1 : a.prodStart > b.prodStart ? 1 : a.id < b.id ? -1 : 1));
    const clip = (a, b) => { const s = a < ms ? ms : a, e = b > me ? me : b; return { l: ((+s.slice(8) - 1) / nd) * 100, w: ((+e.slice(8) - +s.slice(8) + 1) / nd) * 100 }; };
    const head = Array.from({ length: nd }, (_, i) => `<span class="${key + '-' + String(i + 1).padStart(2, '0') === today ? 'now' : ''}">${i + 1}</span>`).join('');
    const tl = today.slice(0, 7) === key ? `<i class="gt-now" style="--f:${(+today.slice(8) - 0.5) / nd}"></i>` : '';
    const body = rows.length ? rows.map((c) => {
      const col = MV.staffColor(c.by), ok = (s, e) => s <= e && s <= me && e >= ms;
      const pr = ok(c.prodStart, c.prodEnd) ? clip(c.prodStart, c.prodEnd) : null, ps = nextDay(c.prodEnd), po = ok(ps, c.postEnd) ? clip(ps, c.postEnd) : null;
      const bar = (k, b, lab) => `<button type="button" class="gt-bar ${k}" data-act="gt-pick" data-id="${c.id}" style="left:${b.l}%;width:${b.w}%" aria-label="${lab}: ${esc(c.title)}"></button>`;
      return `<div class="gt-row"><div class="gt-track" style="--c:${col}">${pr ? bar('pr', pr, 'Produksi') : ''}${po ? bar('po', po, 'Pasca produksi') : ''}</div></div>`;
    }).join('') : '<p class="mu sm" style="padding:1rem 0">Tidak ada video dalam produksi di bulan ini.</p>';
    const who = [...new Set(rows.map((c) => c.by))];
    return `<div class="gt"><div class="gt-info" id="gt-info" aria-live="polite"><span class="mu sm">Klik batang warna untuk lihat judul video.</span></div><div class="gt-scroll"><div class="gt-in" style="--n:${nd}"><div class="gt-row gt-head"><div class="gt-days">${head}</div></div><div class="gt-body">${tl}${body}</div></div></div>
<div class="gt-leg">${who.map((id) => `<span><i style="background:${MV.staffColor(id)}"></i>${esc(MV.nick(id))}</span>`).join('')}<span class="sp"></span><span><i class="lg-pr"></i>Produksi</span><span><i class="lg-po"></i>Pasca produksi</span></div></div>`;
  }
  const nextDay = (ds) => { const d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };

  const addD = (ds, n) => { const d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const tyDate = (c) => (c.status === 'publish' ? c.publishDate : c.publishPlan);
  const tyAll = () => MV.S.contents.filter((c) => ['publish', 'terjadwal', 'produksi'].includes(c.status) && tyDate(c)).map((c) => ({ c, d: tyDate(c) })).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : 0));
  const tyBad = (all) => { const bad = new Set(); for (let i = 1; i < all.length; i++) { const a = all[i - 1], b = all[i]; if (dayN(b.d) - dayN(a.d) < 2 && !(a.c.status === 'publish' && b.c.status === 'publish')) { bad.add(a.c.id); bad.add(b.c.id); } } return bad; };
  const warn = (m) => (MV.toast ? MV.toast(m) : MV.ask('Tidak bisa', m, 'Oke'));
  function tayang(key, S, today) {
    const all = tyAll(), bad = tyBad(all), [y, mo] = key.split('-').map(Number), m = MV.me();
    const canSet = m.cat === 'Owner' || m.cat === 'Admin';
    const first = new Date(y, mo - 1, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const cells = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(iso(d.getFullYear(), d.getMonth(), d.getDate())); }
    const byDay = (ds) => all.filter((x) => x.d === ds);
    const grid = cells.map((ds) => {
      const it = byDay(ds), inM = ds.slice(0, 7) === key, cf = it.some((x) => bad.has(x.c.id));
      return `<button type="button" class="ac ${inM ? '' : 'out'} ${ds === today ? 'today' : ''} ${cf ? 'cf' : ''}" data-act="ty-day" data-d="${ds}" aria-pressed="${ds === tySel}" aria-label="${MV.fd(ds)}${it.length ? ', ' + it.length + ' video tayang' : ''}"><span class="dn">${+ds.slice(8)}</span><span class="dots">${it.slice(0, 3).map((x) => `<i style="background:${MV.staffColor(x.c.by)}"></i>`).join('')}</span></button>`;
    }).join('');
    const row = (x) => `<div class="ag-it ${bad.has(x.c.id) ? 'r0' : ''}"><i class="ag-dot" style="background:${MV.staffColor(x.c.by)}"></i><div class="ag-tx"><strong>${esc(x.c.title)}</strong><small>${MV.fd(x.d)} · ${x.c.status === 'publish' ? 'Sudah tayang' : 'Rencana tayang'} · ${esc(MV.nick(x.c.by))}</small>${bad.has(x.c.id) ? '<small class="ty-warn">Jaraknya ke video lain kurang dari 2 hari</small>' : ''}</div></div>`;
    const list = all.filter((x) => x.d.slice(0, 7) === key);
    let free = today; for (let i = 0; i < 120; i++) { if (all.every((x) => Math.abs(dayN(x.d) - dayN(free)) >= 2)) break; free = addD(free, 1); }
    const sel = tySel ? `<div class="ag-sel"><h3>${MV.fd(tySel)}</h3>${byDay(tySel).length ? byDay(tySel).map(row).join('') : '<p class="mu sm">Belum ada video tayang di tanggal ini.</p>'}${canSet && tySel >= today ? `<button class="btn sm pri" data-act="ty-set" data-d="${tySel}">Jadwalkan video di sini</button>` : ''}</div>` : '';
    return `<div class="agwrap"><div class="agbox"><p class="ty-note sm mu">Jarak tayang dari satu video ke video lain minimal 2 hari.</p>
<div class="agrid" role="grid" aria-label="Jadwal tayang">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div class="h">${x}</div>`).join('')}${grid}</div></div>
<div class="agside">${sel}<h3>Tayang bulan ini</h3>${list.length ? list.map(row).join('') : '<p class="mu sm">Belum ada jadwal tayang di bulan ini.</p>'}<p class="sm mu" style="margin-top:.4rem">Slot kosong terdekat: <strong>${MV.fd(free)}</strong></p></div></div>`;
  }
  const schHead = (key) => `<div class="calendar-heading"><h2>${schView === 'prod' ? 'Jadwal produksi' : 'Jadwal tayang'}</h2><div class="seg" role="group" aria-label="Jenis jadwal">${[['prod', 'Produksi'], ['tayang', 'Tayang']].map(([v, l]) => `<button type="button" class="${schView === v ? 'on' : ''}" aria-pressed="${schView === v}" data-act="sch-view" data-v="${v}">${l}</button>`).join('')}</div><span class="sp"></span><strong class="sm">${MV.BLNF[calM.m]} ${calM.y}</strong><button class="btn sm ar" data-act="cal-prev" aria-label="Bulan sebelumnya">${MV.ico('chev')}</button><button class="btn sm ar dn2" data-act="cal-next" aria-label="Bulan berikutnya">${MV.ico('chev')}</button></div>`;
  function schedule() {
    const t = new Date(); if (!calM) calM = { y: t.getFullYear(), m: t.getMonth() };
    const S = MV.S, today = MV.today(), key = mkey();
    const pubs = S.contents.filter((c) => c.status === 'publish' && c.publishDate.slice(0, 7) === key).sort((a, b) => (a.publishDate < b.publishDate ? 1 : -1));
    const good = pubs.filter((c) => MV.pubLabel(c) !== 'Molor').length;
    const run = S.contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi');
    const opts = []; for (let i = -5; i <= 2; i++) { const d = new Date(t.getFullYear(), t.getMonth() + i, 1); opts.push([`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, `${MV.BLN[d.getMonth()]} ${d.getFullYear()}`]); }
    return `<section class="ss"><h2 class="sr">Statistic dan schedule</h2>
<div class="ss-l">
<div class="grid g3" id="sec-statistic"><div class="card"><div class="mu sm">Konten dipublish</div><div class="num" style="margin-top:.8rem">${pubs.length}</div></div>
<div class="card"><div class="mu sm">Ketepatan waktu</div><div class="num" style="margin-top:.8rem">${pubs.length ? Math.round((good / pubs.length) * 100) + '%' : '-'}</div><div class="bar" style="margin-top:.6rem"><i style="width:${pubs.length ? (good / pubs.length) * 100 : 0}%"></i></div></div>
<div class="card"><div class="mu sm">Sedang berjalan</div><div class="num" style="margin-top:.8rem">${run.length}</div></div></div>
<div class="card stack" id="sec-schedule" style="gap:1rem">${schHead(key)}
${schView === 'prod' ? gantt(key, S, today) : tayang(key, S, today)}</div></div>
<div class="ss-r"><div class="card ss-list"><div class="row"><h3>Konten dipublish</h3><span class="sp"></span><label class="sr" for="period">Periode</label><select id="period" class="in" data-act="period" style="width:auto;min-height:40px">${opts.map((o) => `<option value="${o[0]}" ${o[0] === key ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>
<div class="ss-scroll">${pubs.length ? pubs.map((c) => `<div class="pi"><div class="row"><strong style="flex:1;min-width:0">${esc(c.title)}</strong><span class="tag ${MV.pubLabel(c) === 'Molor' ? 'warn' : 'ok'}">${MV.pubLabel(c)}</span></div><div class="sm mu">Creator ${esc(MV.nick(c.by))} · tier ${c.tier}</div><div class="sm mu">Tayang ${MV.fd(c.publishDate)}, target ${MV.fd(c.publishPlan)}</div></div>`).join('') : '<p class="mu sm">Belum ada konten yang tayang di bulan ini.</p>'}</div></div></div></section>`;
  }

  function agenda() {
    const t = new Date(), S = MV.S, today = MV.today(), m = MV.me();
    if (!agM) agM = { y: t.getFullYear(), m: t.getMonth() };
    const canAdd = m.cat === 'Owner' || m.cat === 'Admin';
    const all = MV.agendaItems(agM.y).concat(agM.y !== t.getFullYear() ? [] : MV.agendaItems(agM.y + 1).filter((x) => x.bday));
    const up = MV.agendaItems(t.getFullYear()).concat(bdays(t.getFullYear() + 1)).filter((x) => x.date >= today).sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    /* urutan warna: tanggal agenda (bukan ulang tahun) yang paling dekat = merah, lalu oranye, kuning, hijau */
    const dates = [...new Set(up.filter((x) => !x.bday).map((x) => x.date))];
    const cls = (x) => (x.bday ? 'bd' : x.date < today ? 'past' : RANK[Math.min(3, dates.indexOf(x.date))]);
    const first = new Date(agM.y, agM.m, 1), start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));
    const cells = []; for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(iso(d.getFullYear(), d.getMonth(), d.getDate())); }
    const byDay = (ds) => all.filter((x) => x.date === ds);
    const grid = cells.map((ds) => {
      const it = byDay(ds), inM = +ds.slice(5, 7) - 1 === agM.m;
      return `<button type="button" class="ac ${inM ? '' : 'out'} ${ds === today ? 'today' : ''}" data-act="ag-day" data-d="${ds}" aria-pressed="${ds === agSel}" aria-label="${MV.fd(ds)}${it.length ? ', ' + it.length + ' agenda' : ''}"><span class="dn">${+ds.slice(8)}</span><span class="dots">${it.slice(0, 3).map((x) => `<i class="${cls(x)}"></i>`).join('')}</span></button>`;
    }).join('');
    const row = (x, showDate) => `<div class="ag-it ${cls(x)}"><i class="ag-dot"></i><div class="ag-tx"><strong>${esc(x.title)}</strong><small>${showDate ? MV.fd(x.date) + ' · ' : ''}${x.bday ? 'Ulang tahun' : x.date >= today ? until(x.date, today) : 'Sudah lewat'}${x.remind ? ' · ingatkan ' + ({ h0: 'hari-H', h1: 'H-1', h3: 'H-3' }[x.remind] || '') : ''}</small>${x.note ? `<small class="mu">${esc(x.note)}</small>` : ''}</div>${canAdd && x.id ? `<button class="btn sm" data-act="ag-del" data-id="${x.id}" aria-label="Hapus agenda">Hapus</button>` : ''}</div>`;
    const sel = agSel ? `<div class="ag-sel"><h3>${MV.fd(agSel)}</h3>${byDay(agSel).length ? byDay(agSel).map((x) => row(x, false)).join('') : '<p class="mu sm">Tidak ada agenda di tanggal ini.</p>'}</div>` : '';
    const list = up.slice(0, 8);
    return `<section id="sec-agenda"><div class="card stack" style="gap:1rem"><div class="calendar-heading"><h2>Kalender</h2><span class="sp"></span>${canAdd ? '<button class="btn sm pri calendar-add-btn" data-act="ev-add">+ Agenda</button>' : ''}</div>
<div class="agwrap"><div class="agbox"><div class="calhead"><strong>${MV.BLNF[agM.m]} ${agM.y}</strong><span class="sp"></span><button class="btn sm ar" data-act="ag-prev" aria-label="Bulan sebelumnya">${MV.ico('chev')}</button><button class="btn sm ar dn2" data-act="ag-next" aria-label="Bulan berikutnya">${MV.ico('chev')}</button></div>
<div class="agrid" role="grid" aria-label="Agenda">${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div class="h">${x}</div>`).join('')}${grid}</div>
</div>
<div class="agside">${sel}<h3>Akan datang</h3>${list.length ? list.map((x) => row(x, true)).join('') : '<p class="mu sm">Belum ada agenda.</p>'}</div></div></div></section>`;
  }
  MV.acts['sch-view'] = (el) => { schView = el.dataset.v; MV.render(); };
  MV.acts['ty-day'] = (el) => { tySel = tySel === el.dataset.d ? null : el.dataset.d; MV.render(); };
  MV.acts['gt-pick'] = (el) => {
    const c = MV.S.contents.find((x) => x.id === el.dataset.id); if (!c) return;
    document.querySelectorAll('.gt-bar.sel').forEach((b) => b.classList.remove('sel'));
    document.querySelectorAll('.gt-bar[data-id="' + c.id + '"]').forEach((b) => b.classList.add('sel'));
    const ps = nextDay(c.prodEnd);
    const box = document.getElementById('gt-info'), col = el.parentElement.style.getPropertyValue('--c');
    box.style.setProperty('--c', col); box.classList.add('tint');
    box.innerHTML = `<strong>${esc(c.title)}</strong><span class="sm mu">${esc(MV.nick(c.by))} · Produksi ${MV.fd(c.prodStart)} - ${MV.fd(c.prodEnd)} · Pasca produksi ${MV.fd(ps)} - ${MV.fd(c.postEnd)}</span>`;
  };
  MV.acts['ty-set'] = async (el) => {
    const d = el.dataset.d, opts = MV.S.contents.filter((c) => c.status === 'terjadwal' || c.status === 'produksi').map((c) => [c.id, c.title]);
    if (!opts.length) { warn('Belum ada video yang bisa dijadwalkan.'); return; }
    const f = await MV.dlg('Jadwalkan tayang: ' + MV.fd(d), '<p class="sm mu">Jarak tayang dari satu video ke video lain minimal 2 hari.</p>' + MV.field('Video', 'id', { type: 'select', opts }), 'Simpan');
    if (!f) return;
    const c = MV.S.contents.find((x) => x.id === f.get('id')), clash = tyAll().find((x) => x.c.id !== c.id && Math.abs(dayN(x.d) - dayN(d)) < 2);
    if (c.postEnd && d <= c.postEnd) { warn('Tayang harus setelah pasca produksi selesai (' + MV.fd(c.postEnd) + ').'); return; }
    if (clash) { warn('Terlalu dekat dengan "' + clash.c.title + '" (' + MV.fd(clash.d) + '). Beri jarak minimal 2 hari.'); return; }
    c.publishPlan = d; MV.log('Menjadwalkan tayang ' + c.title); MV.commit('Jadwal tayang disimpan');
  };
  /* gantt: ingat posisi geser, awalnya pusatkan ke hari ini */
  document.addEventListener('scroll', (e) => { if (e.target.classList && e.target.classList.contains('gt-scroll')) gtLeft = e.target.scrollLeft; }, true);
  const render0 = MV.render;
  MV.render = function () {
    render0.apply(this, arguments);
    const sc = document.querySelector('.gt-scroll'); if (!sc) return;
    const now = sc.querySelector('.gt-now');
    if (gtLeft !== null) sc.scrollLeft = gtLeft; else if (now) sc.scrollLeft = Math.max(0, now.offsetLeft - sc.clientWidth / 2);
  };
  MV.acts['ag-day'] = (el) => { agSel = agSel === el.dataset.d ? null : el.dataset.d; MV.render(); };
  MV.acts['ag-prev'] = () => { agM.m--; if (agM.m < 0) { agM.m = 11; agM.y--; } MV.render(); };
  MV.acts['ag-next'] = () => { agM.m++; if (agM.m > 11) { agM.m = 0; agM.y++; } MV.render(); };
  MV.acts['ag-del'] = async (el) => { if (await MV.ask('Hapus agenda', 'Agenda ini dihapus dari kalender.', 'Hapus', true)) { MV.S.events = MV.S.events.filter((x) => x.id !== el.dataset.id); MV.commit('Agenda dihapus'); } };
  document.addEventListener('change', (e) => { if (e.target.dataset && e.target.dataset.act === 'period') { const [y, m] = e.target.value.split('-'); gtLeft = null; calM = { y: +y, m: +m - 1 }; MV.render(); } });
  MV.acts['cal-prev'] = () => { gtLeft = null; calM.m--; if (calM.m < 0) { calM.m = 11; calM.y--; } MV.render(); };
  MV.acts['cal-next'] = () => { gtLeft = null; calM.m++; if (calM.m > 11) { calM.m = 0; calM.y++; } MV.render(); };
  MV.acts['ev-add'] = async () => {
    const f = await MV.dlg('Tambah agenda', MV.field('Nama agenda', 'title', { req: 1 }) + MV.field('Tanggal', 'date', { type: 'date', req: 1, val: MV.today() }) + MV.field('Catatan (opsional)', 'note', { type: 'area' }) + MV.field('Pengingat', 'remind', { type: 'select', opts: [['', 'Tanpa pengingat'], ['h0', 'Di hari-H'], ['h1', 'H-1'], ['h3', 'H-3']] }), 'Tambah');
    if (!f) return; MV.S.events.push({ id: MV.uid('e'), date: f.get('date'), title: f.get('title'), note: f.get('note') || '', remind: f.get('remind') || '' }); MV.log('Menambah agenda: ' + f.get('title')); MV.commit('Agenda ditambah');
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
${bulletin()}${schedule()}${agenda()}${propose()}</div>`;
  };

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