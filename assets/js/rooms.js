/* Workspace: kartu room ala profil, tema warna per room, sticker, dan dialog Atur room */
(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views;
  const HEX = /^#[0-9a-fA-F]{6}$/, IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const DEF = { bg: '#f5f5f5', card: '#ffffff', tx: '#111111', btn: '#e5252a' };
  const PAL = [['Awal', '#f5f5f5', '#ffffff', '#111111', '#e5252a'], ['Mint', '#dff3ea', '#ffffff', '#12332a', '#1f9d6b'], ['Permen', '#fde4ee', '#fff7fa', '#4a1230', '#e0508a'], ['Langit', '#dcebfb', '#f7fbff', '#0f2a47', '#2f7cf6'], ['Matahari', '#fff1cc', '#fffaf0', '#3a2a05', '#f59e0b'], ['Malam', '#14141a', '#1f1f28', '#f2f2f5', '#a78bfa']];
  const SW = ['#e5252a', '#f97316', '#eab308', '#22a45d', '#0ea5e9', '#8b5cf6', '#ec4899', '#111111'];
  MV.SHAPES = {
    leaf: ['Daun', 'M4 20C4 10 9 4 20 4c0 11-6 16-14.5 16H4z'],
    heart: ['Hati', 'M12 20.5S3 15 3 9.2A4.7 4.7 0 0 1 12 7.4a4.7 4.7 0 0 1 9 1.8C21 15 12 20.5 12 20.5z'],
    flame: ['Api', 'M12 2c1 4 5.5 6.2 5.5 11.2a5.5 5.5 0 0 1-11 0c0-2.2 1-3.8 2.3-5 0 2 .9 3.2 2 3.4C10.3 8.6 10.6 5 12 2z'],
    drop: ['Tetes', 'M12 2.5S5 10 5 15a7 7 0 0 0 14 0c0-5-7-12.5-7-12.5z'],
    bolt: ['Petir', 'M13 2 4 14h6l-1 8 9-12h-6z'],
    moon: ['Bulan', 'M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],
    spark: ['Kilau', 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z'],
    crown: ['Mahkota', 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z'],
  };
  const ink = (h) => { const n = parseInt(h.slice(1), 16); return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 150 ? '#111111' : '#ffffff'; };
  MV.themeStyle = (t) => `--rbg:${t.bg};--rcard:${t.card};--rtx:${t.tx};--rbtn:${t.btn};--rbtn-tx:${ink(t.btn)}`;

  /* profil room dengan nilai awal, semua dicek ulang supaya aman */
  MV.rm = (st) => {
    const base = MV.ROOMS.find((x) => x.id === st.room) || {}, r = st.rm || {}, t = r.theme || {}, th = Object.assign({}, DEF);
    Object.keys(DEF).forEach((k) => { if (HEX.test(t[k] || '')) th[k] = t[k]; });
    return {
      name: String(r.name || base.name || 'Room').slice(0, 32),
      desc: String(typeof r.desc === 'string' ? r.desc : base.desc || '').slice(0, 150),
      avatar: IMG.test(r.avatar || '') ? r.avatar : '', banner: IMG.test(r.banner || '') ? r.banner : '',
      theme: th,
      stickers: (r.stickers || []).filter((s) => s && MV.SHAPES[s.s] && HEX.test(s.c || '')).slice(0, 2),
    };
  };

  /* satu bentuk kartu untuk daftar, isi room (hero), dan pratinjau */
  MV.rcHtml = (st, rm, o = {}) => {
    const on = !!(st.avail && st.avail.on), g = MV.ROOMS.find((x) => x.id === st.room) || {}, tag = o.hero ? 'h1' : 'h3';
    const stk = rm.stickers.map((s, i) => `<span class="stk s${i}" style="--sc:${s.c}" title="${esc(MV.SHAPES[s.s][0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MV.SHAPES[s.s][1]}"/></svg></span>`).join('');
    const av = rm.avatar ? `<span class="im" style="background-image:url(&quot;${rm.avatar}&quot;)"></span>` : `<span class="im">${esc(st.nick.slice(0, 1).toUpperCase())}</span>`;
    const act = o.preview ? '<span class="rc-btn">Masuk</span>' : o.hero ? (o.edit ? `<button type="button" class="rc-btn" data-act="rm-edit" data-id="${st.id}">Atur room</button>` : '') : `<a class="rc-btn" href="#/room/${st.id}" aria-label="Masuk ke ${esc(rm.name)} milik ${esc(st.nick)}">Masuk</a>`;
    return `<article class="rc${o.hero ? ' rc-hero' : ''}" style="${MV.themeStyle(rm.theme)}"><div class="rc-in"><div class="rc-banner"${rm.banner ? ` style="background-image:url(&quot;${rm.banner}&quot;)"` : ''}></div><div class="rc-body"><${tag}>${esc(rm.name)}</${tag}><p>${esc(rm.desc)}</p></div><div class="rc-foot"><span class="rc-owner">${esc(st.nick)} room${o.hero ? ' · ' + esc(g.name) : ''}</span>${act}</div></div><div class="rc-av">${av}<i class="st ${on ? 'on' : 'off'}" role="img" aria-label="${on ? 'Available' : 'Tidak available'}" title="${on ? 'Available' : 'Tidak available'}"></i></div>${stk}</article>`;
  };

  MV.wsKids = (r) => {
    const rs = MV.roomStaff(), cur = r.p === 'room' ? (MV.staffBy(r.a) || {}).room : null;
    return MV.ROOMS.filter((g) => rs.some((x) => x.room === g.id)).map((g) => ({ t: g.name, href: '#/workspace/' + g.id, ico: g.id, on: (r.p === 'workspace' && r.a === g.id) || cur === g.id }));
  };

  V.workspace = () => {
    const rs = MV.roomStaff(), on = (x) => !!(x.avail && x.avail.on), ok = rs.filter(on).length;
    const groups = MV.ROOMS.map((g) => ({ g, l: rs.filter((x) => x.room === g.id) })).filter((x) => x.l.length);
    return `<div class="stack workspace-page"><header class="workspace-intro"><div><h1>Workspace</h1><p class="mu">${MV.isOwner() ? 'Semua room staff, dikelompokkan per kategori.' : 'Room kerjamu.'}</p></div><span class="workspace-count">${ok} <small>dari ${rs.length} tersedia</small></span></header>
${groups.map(({ g, l }) => { const n = l.filter(on).length; return `<section class="ws-group" id="ws-${g.id}"><div class="ws-head"><h2>${esc(g.name)}</h2><span class="tag ${n ? 'ok' : 'warn'}">${n} dari ${l.length} tersedia</span></div><div class="ws-grid">${l.map((x) => MV.rcHtml(x, MV.rm(x))).join('')}</div></section>`; }).join('')}</div>`;
  };

  MV.roomPage = (st, r, body, edit) => {
    const rm = MV.rm(st), can = MV.isOwner() || MV.me().id === st.id;
    return `<div class="room-theme" style="${MV.themeStyle(rm.theme)}"><div class="stack">${edit ? `<div class="row">${edit}</div>` : ''}${MV.rcHtml(st, rm, { hero: true, edit: can })}${body}</div></div>`;
  };

  /* ---------- dialog Atur room ---------- */
  const fit = (file, w, h) => new Promise((ok, no) => {
    const fr = new FileReader();
    fr.onerror = no;
    fr.onload = () => {
      const im = new Image(); im.onerror = no;
      im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; x.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); ok(c.toDataURL('image/jpeg', 0.86)); };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
  const read = (get, st) => {
    const base = MV.ROOMS.find((x) => x.id === st.room), th = {}, stickers = [];
    ['bg', 'card', 'tx', 'btn'].forEach((k) => (th[k] = HEX.test(get('t_' + k)) ? get('t_' + k) : DEF[k]));
    [0, 1].forEach((i) => { const s = get('s' + i); if (MV.SHAPES[s]) stickers.push({ s, c: HEX.test(get('c' + i)) ? get('c' + i) : '#111111' }); });
    return { name: (get('name').trim() || base.name).slice(0, 32), desc: get('desc').slice(0, 150), avatar: IMG.test(get('avatar')) ? get('avatar') : '', banner: IMG.test(get('banner')) ? get('banner') : '', theme: th, stickers };
  };
  const prev = (f) => {
    const st = MV.staffBy(f.elements.sid.value), box = f.querySelector('#rm-prev'); if (!st || !box) return;
    box.innerHTML = MV.rcHtml(st, read((n) => String(f.elements[n].value || ''), st), { preview: true });
    const c = f.querySelector('#rm-cnt'); if (c) c.textContent = f.elements.desc.value.length + '/150';
  };
  const stickerBox = (i, cur, title) => `<fieldset class="rm-stk"><legend>${title}</legend><div class="shp-row"><label class="shp" title="Tanpa sticker"><input type="radio" name="s${i}" value="" ${cur ? '' : 'checked'}><span aria-hidden="true">✕</span><span class="sr">Tanpa sticker</span></label>${Object.entries(MV.SHAPES).map(([k, v]) => `<label class="shp" title="${v[0]}"><input type="radio" name="s${i}" value="${k}" ${cur && cur.s === k ? 'checked' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v[1]}"/></svg><span class="sr">${v[0]}</span></label>`).join('')}</div><div class="row"><input type="color" name="c${i}" value="${cur ? cur.c : SW[i * 4]}" aria-label="Warna sticker"><span class="sw-row">${SW.map((c) => `<button type="button" class="sw" data-act="rm-sw" data-t="c${i}" data-c="${c}" style="background:${c}" aria-label="Warna ${c}"></button>`).join('')}</span></div></fieldset>`;
  const imgBox = (key, label, v) => `<div class="f rm-img"><span>${label}</span><div class="row"><label class="btn sm">Pilih gambar<input type="file" accept="image/*" data-img="${key}" hidden></label><button type="button" class="btn sm" data-act="rm-img-clear" data-t="${key}">Hapus</button></div><input type="hidden" name="${key}" value="${esc(v)}"></div>`;
  const colBox = (k, label, v) => `<label class="f rm-col">${label}<input type="color" name="t_${k}" value="${v}"></label>`;

  MV.acts['rm-edit'] = async (el) => {
    const st = MV.staffBy(el.dataset.id); if (!st || !(MV.isOwner() || MV.me().id === st.id)) return;
    const rm = MV.rm(st);
    const body = `<input type="hidden" name="sid" value="${st.id}"><div class="rm-wrap"><div class="rm-side"><div class="rm-prev" id="rm-prev"></div></div><div class="rm-fields">
<label class="f">Nama room<input class="in" name="name" maxlength="32" required value="${esc(rm.name)}"></label>
<label class="f">Deskripsi, maksimal 150 huruf<textarea class="in" name="desc" maxlength="150" rows="3">${esc(rm.desc)}</textarea><small class="mu" id="rm-cnt">${rm.desc.length}/150</small></label>
${imgBox('avatar', 'Foto profil', rm.avatar)}${imgBox('banner', 'Banner', rm.banner)}
<fieldset class="rm-stk"><legend>Warna, satu warna per bagian</legend><div class="pal-row">${PAL.map((p, i) => `<button type="button" class="pal" data-act="rm-pal" data-i="${i}" style="--a:${p[1]};--b:${p[2]};--c:${p[4]}">${p[0]}</button>`).join('')}</div><div class="rm-cols">${colBox('bg', 'Latar', rm.theme.bg)}${colBox('card', 'Kartu', rm.theme.card)}${colBox('tx', 'Teks', rm.theme.tx)}${colBox('btn', 'Tombol', rm.theme.btn)}</div></fieldset>
${stickerBox(0, rm.stickers[0], 'Sticker 1 (kanan atas)')}${stickerBox(1, rm.stickers[1], 'Sticker 2 (kiri bawah)')}</div></div>`;
    const p = MV.dlg('Atur room', body, 'Simpan', { big: true });
    const f = document.querySelector('dialog[open] form'); if (f) prev(f);
    const fd = await p; if (!fd) return;
    st.rm = read((n) => String(fd.get(n) ?? ''), st);
    MV.log('Mengubah tampilan room'); MV.commit('Room disimpan');
  };
  MV.acts['rm-sw'] = (el) => { const f = el.closest('form'); f.elements[el.dataset.t].value = el.dataset.c; prev(f); };
  MV.acts['rm-pal'] = (el) => { const f = el.closest('form'), p = PAL[+el.dataset.i]; ['bg', 'card', 'tx', 'btn'].forEach((k, j) => (f.elements['t_' + k].value = p[j + 1])); prev(f); };
  MV.acts['rm-img-clear'] = (el) => { const f = el.closest('form'); f.elements[el.dataset.t].value = ''; const i = f.querySelector('[data-img="' + el.dataset.t + '"]'); if (i) i.value = ''; prev(f); };
  document.addEventListener('input', (e) => { const f = e.target.closest && e.target.closest('form'); if (f && f.querySelector('#rm-prev')) prev(f); });
  document.addEventListener('change', async (e) => {
    const t = e.target; if (!t || !t.dataset || !t.dataset.img || !t.files || !t.files[0]) return;
    const f = t.closest('form');
    try { f.elements[t.dataset.img].value = await fit(t.files[0], t.dataset.img === 'avatar' ? 192 : 720, t.dataset.img === 'avatar' ? 192 : 240); prev(f); } catch (x) { MV.toast('Gambar gagal dibaca'); }
  });
})();
