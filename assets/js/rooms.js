/* Workspace: kartu room ala profil, halaman room ala Notion, dashboard Atur room, tema warna, sticker */
(function () {
  const MV = window.MV, esc = MV.esc, V = MV.views;
  const HEX = /^#[0-9a-fA-F]{6}$/, IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const TK = ['bg', 'card', 'tx', 'btn'];
  const PAL = [['Mint', '#dff3ea', '#ffffff', '#12332a', '#1f9d6b'], ['Permen', '#fde4ee', '#fff7fa', '#4a1230', '#e0508a'], ['Langit', '#dcebfb', '#f7fbff', '#0f2a47', '#2f7cf6'], ['Matahari', '#fff1cc', '#fffaf0', '#3a2a05', '#f59e0b'], ['Malam', '#14141a', '#1f1f28', '#f2f2f5', '#a78bfa'], ['Hutan', '#16241c', '#1e3126', '#e6f2ea', '#4ade80']];
  const SW = ['#e5252a', '#f97316', '#eab308', '#22a45d', '#0ea5e9', '#8b5cf6', '#ec4899', '#111111'];
  const BN = ['#e5252a', '#f97316', '#fbbf24', '#22a45d', '#14b8a6', '#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#64748b', '#1f2937', '#111111'];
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
  /* hanya warna yang dipilih user yang ditulis. Sisanya ikut mode terang atau gelap. */
  MV.themeStyle = (t) => {
    const p = [];
    if (t.bg) p.push(`--bg:${t.bg}`);
    if (t.card) p.push(`--card:${t.card}`);
    if (t.tx) p.push(`--tx:${t.tx}`);
    if (t.btn) p.push(`--rbtn:${t.btn}`, `--rbtn-tx:${ink(t.btn)}`);
    if (t.tx || t.card) p.push('--mu:color-mix(in srgb,var(--tx) 62%,var(--card))', '--soft:color-mix(in srgb,var(--tx) 8%,var(--card))', '--line:color-mix(in srgb,var(--tx) 15%,var(--card))');
    return p.join(';');
  };
  MV.rm = (st) => {
    const base = MV.ROOMS.find((x) => x.id === st.room) || {}, r = st.rm || {}, t = r.theme || {}, th = {};
    TK.forEach((k) => { if (HEX.test(t[k] || '')) th[k] = t[k]; });
    const banner = IMG.test(r.banner || '') ? r.banner : '';
    return {
      name: String(r.name || base.name || 'Room').slice(0, 32),
      desc: String(typeof r.desc === 'string' ? r.desc : base.desc || '').slice(0, 150),
      avatar: IMG.test(r.avatar || '') ? r.avatar : '', banner, bannerColor: !banner && HEX.test(r.bannerColor || '') ? r.bannerColor : '',
      theme: th,
      stickers: (r.stickers || []).filter((s) => s && MV.SHAPES[s.s] && HEX.test(s.c || '')).slice(0, 2),
    };
  };
  const stkOne = (s, i) => `<span class="stk s${i}" style="--sc:${s.c}" title="${esc(MV.SHAPES[s.s][0])}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${MV.SHAPES[s.s][1]}"/></svg></span>`;
  const stk = (rm) => rm.stickers.map(stkOne).join('');
  const avatar = (st, rm) => rm.avatar ? `<span class="im" style="background-image:url(&quot;${rm.avatar}&quot;)"></span>` : `<span class="im">${esc(st.nick.slice(0, 1).toUpperCase())}</span>`;
  const status = (st) => { const on = !!(st.avail && st.avail.on); return `<i class="st ${on ? 'on' : 'off'}" role="img" aria-label="${on ? 'Available' : 'Tidak available'}" title="${on ? 'Available' : 'Tidak available'}"></i>`; };
  const banStyle = (rm) => (rm.banner ? ` style="background-image:url(&quot;${rm.banner}&quot;)"` : rm.bannerColor ? ` style="background:${rm.bannerColor}"` : '');

  /* kartu di daftar Workspace */
  MV.rcHtml = (st, rm) => `<article class="rc" style="${MV.themeStyle(rm.theme)}"><div class="rc-in"><div class="rc-banner"${banStyle(rm)}></div><div class="rc-body"><h3>${esc(rm.name)}</h3><p>${esc(rm.desc)}</p></div><div class="rc-foot"><span class="rc-owner">${esc(st.nick)} room</span><a class="rc-btn" href="#/room/${st.id}" aria-label="Masuk ke ${esc(rm.name)} milik ${esc(st.nick)}">Masuk</a></div></div><div class="rc-av">${avatar(st, rm)}${status(st)}</div>${stk(rm)}</article>`;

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

  /* halaman room: banner penuh, foto profil, judul besar */
  const can = (st) => MV.isOwner() || MV.me().id === st.id;
  MV.roomHead = (st, rm, canEdit) => {
    const g = MV.ROOMS.find((x) => x.id === st.room) || {};
    return `<header class="rm-head"><div class="rm-banner"${banStyle(rm)}>${canEdit ? `<div class="rm-ban-act"><button type="button" class="btn sm" data-act="rm-edit" data-id="${st.id}" data-tab="banner">Ubah banner</button><button type="button" class="btn sm" data-act="rm-edit" data-id="${st.id}" data-tab="profil">Atur room</button></div>` : ''}${rm.stickers[0] ? stkOne(rm.stickers[0], 0) : ''}</div>
<div class="rm-id"><div class="rm-av">${avatar(st, rm)}${status(st)}</div><h1>${esc(rm.name)}</h1>${rm.desc ? `<p class="rm-desc">${esc(rm.desc)}</p>` : ''}<p class="rm-owner">${esc(st.nick)} room · ${esc(g.name || '')}</p></div><div class="rm-div"></div>${rm.stickers[1] ? stkOne(rm.stickers[1], 1) : ''}</header>`;
  };
  MV.roomPage = (st, r, body, edit) => `<div class="rm-page">${MV.roomHead(st, MV.rm(st), can(st))}<div class="stack rm-body">${edit ? `<div class="row">${edit}</div>` : ''}${body}</div></div>`;

  /* warna room dipasang di kolom kanan (termasuk bar atas) supaya merata */
  const curRoom = () => { const r = MV.route(); if (r.p !== 'room') return null; const st = MV.staffBy(r.a) || MV.roomStaff().find((x) => x.room === r.a); return st && st.room && can(st) ? st : null; };
  const setWrap = (th) => {
    const w = document.querySelector('.wrap'); if (!w) return;
    w.style.cssText = ''; if (!curRoom()) return;
    w.style.cssText = MV.themeStyle(th) + (th.bg ? ';background:var(--bg)' : '');
    w.style.setProperty('--wpad', getComputedStyle(w).paddingLeft);
  };
  const render0 = MV.render;
  MV.render = function () {
    render0.apply(this, arguments);
    const st = curRoom(); if (st) setWrap(MV.rm(st).theme); else setWrap({});
    const f = document.querySelector('#rm-form'); if (f) apply(f);
  };
  window.addEventListener('resize', () => { const w = document.querySelector('.wrap'); if (w && curRoom()) w.style.setProperty('--wpad', getComputedStyle(w).paddingLeft); });

  /* ---------- dashboard Atur room ---------- */
  const fit = (file, w, h) => new Promise((ok, no) => {
    const fr = new FileReader(); fr.onerror = no;
    fr.onload = () => { const im = new Image(); im.onerror = no; im.onload = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), k = Math.max(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; x.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); ok(c.toDataURL('image/jpeg', 0.86)); }; im.src = fr.result; };
    fr.readAsDataURL(file);
  });
  const modeColors = () => {
    const cs = getComputedStyle(document.documentElement), hex = (v, d) => { v = (v || '').trim(); if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + [...v.slice(1)].map((c) => c + c).join(''); return HEX.test(v) ? v : d; };
    return { bg: hex(cs.getPropertyValue('--bg'), '#f5f5f5'), card: hex(cs.getPropertyValue('--card'), '#ffffff'), tx: hex(cs.getPropertyValue('--tx'), '#111111'), btn: hex(cs.getPropertyValue('--red'), '#e5252a') };
  };
  const read = (get, st) => {
    const base = MV.ROOMS.find((x) => x.id === st.room), th = {}, stickers = [], banner = IMG.test(get('banner')) ? get('banner') : '';
    if (get('theme_on') === '1') TK.forEach((k) => { if (HEX.test(get('t_' + k))) th[k] = get('t_' + k); });
    [0, 1].forEach((i) => { const s = get('s' + i); if (MV.SHAPES[s]) stickers.push({ s, c: HEX.test(get('c' + i)) ? get('c' + i) : '#111111' }); });
    return { name: (get('name').trim() || base.name).slice(0, 32), desc: get('desc').slice(0, 150), avatar: IMG.test(get('avatar')) ? get('avatar') : '', banner, bannerColor: !banner && HEX.test(get('bcol')) ? get('bcol') : '', theme: th, stickers };
  };
  function apply(f) {
    const st = MV.staffBy(f.elements.sid.value); if (!st) return;
    const d = read((n) => String(f.elements[n].value || ''), st), h = document.querySelector('.rm-head');
    if (h) h.outerHTML = MV.roomHead(st, d, true);
    setWrap(d.theme);
    f.querySelectorAll('.rm-hex-input').forEach((input) => {
      const valid = HEX.test(input.value.trim());
      input.setAttribute('aria-invalid', valid ? 'false' : 'true');
      const preview = f.querySelector('[data-preview-for="' + input.name + '"]');
      if (preview && valid) preview.style.background = input.value.trim();
      const native = f.querySelector('[data-hex-target="' + input.name + '"]');
      if (native && valid) native.value = input.value.trim().toLowerCase();
    });
    const c = f.querySelector('#rm-cnt'); if (c) c.textContent = f.elements.desc.value.length + '/150';
  }
  const hexField = (name, value, label) => `<details class="rm-hex-picker"><summary aria-label="Pilih warna ${label}"><span class="rm-color-preview" data-preview-for="${name}" style="background:${value}"></span><span class="rm-hex-caret" aria-hidden="true">⌄</span></summary><div class="rm-hex-pop"><label class="rm-native-color-wrap">Pilih warna<input class="rm-native-color" type="color" data-hex-target="${name}" value="${value}" aria-label="Pilih warna ${label}"></label><label class="rm-hex-label">Kode warna HEX<input class="in rm-hex-input" type="text" name="${name}" value="${value}" maxlength="7" minlength="7" pattern="#[0-9a-fA-F]{6}" placeholder="#RRGGBB" spellcheck="false" autocomplete="off" aria-label="Kode HEX ${label}" aria-describedby="${name}-hint"><small id="${name}-hint">Gunakan format #RRGGBB</small></label><div class="rm-hex-presets" aria-label="Warna preset">${SW.map((c) => `<button type="button" class="sw" data-act="rm-sw" data-t="${name}" data-c="${c}" style="background:${c}" aria-label="Pilih ${c}"></button>`).join('')}</div></div></details>`;
  const shapeBox = (i, cur, title) => `<fieldset class="rm-stk"><legend>${title}</legend><div class="shp-row"><label class="shp" title="Tanpa sticker"><input type="radio" name="s${i}" value="" ${cur ? '' : 'checked'}><span aria-hidden="true">✕</span><span class="sr">Tanpa sticker</span></label>${Object.entries(MV.SHAPES).map(([k, v]) => `<label class="shp" title="${v[0]}"><input type="radio" name="s${i}" value="${k}" ${cur && cur.s === k ? 'checked' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${v[1]}"/></svg><span class="sr">${v[0]}</span></label>`).join('')}</div><div class="rm-color-line">${hexField('c' + i, cur ? cur.c : SW[i * 4], 'sticker ' + (i + 1))}</div></fieldset>`;
  const upBox = (key, label, v) => `<div class="f rm-img"><span>${label}</span><div class="row"><label class="btn sm">Unggah<input type="file" accept="image/*" data-img="${key}" hidden></label><button type="button" class="btn sm" data-act="rm-img-clear" data-t="${key}">Hapus</button></div><input type="hidden" name="${key}" value="${esc(v)}"></div>`;
  const colBox = (k, label, v) => `<label class="f rm-col">${label}${hexField('t_' + k, v, label)}</label>`;
  const closeDash = (restore) => { const a = document.getElementById('rm-dash'); if (!a) return; a.remove(); if (restore) MV.render(); };
  const tab = (f, t) => { f.querySelectorAll('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== t)); f.querySelectorAll('[data-act=rm-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.t === t)); };

  MV.acts['rm-edit'] = (el) => {
    const st = MV.staffBy(el.dataset.id); if (!st || !can(st)) return;
    closeDash(false);
    const rm = MV.rm(st), md = modeColors(), th = Object.assign({}, md, rm.theme), on = Object.keys(rm.theme).length > 0;
    const a = document.createElement('aside'); a.id = 'rm-dash'; a.className = 'rm-dash'; a.setAttribute('aria-label', 'Atur room');
    a.innerHTML = `<form id="rm-form" autocomplete="off"><input type="hidden" name="sid" value="${st.id}"><input type="hidden" name="theme_on" value="${on ? 1 : ''}"><input type="hidden" name="bcol" value="${esc(rm.bannerColor)}">
<div class="rm-dh"><h2>Atur room</h2><button type="button" class="btn sm" data-act="rm-cancel" aria-label="Tutup tanpa simpan">Tutup</button></div>
<div class="rm-tabs" role="tablist"><button type="button" role="tab" data-act="rm-tab" data-t="profil">Profil</button><button type="button" role="tab" data-act="rm-tab" data-t="banner">Banner dan warna</button><button type="button" role="tab" data-act="rm-tab" data-t="stk">Sticker</button></div>
<div class="rm-panes">
<div class="rm-pane" data-pane="profil"><label class="f">Nama room<input class="in" name="name" maxlength="32" required value="${esc(rm.name)}"></label>
<label class="f">Deskripsi, maksimal 150 huruf<textarea class="in" name="desc" maxlength="150" rows="4">${esc(rm.desc)}</textarea><small class="mu" id="rm-cnt">${rm.desc.length}/150</small></label>${upBox('avatar', 'Foto profil', rm.avatar)}</div>
<div class="rm-pane" data-pane="banner" hidden><div class="f"><span>Banner, galeri warna polos</span><div class="bn-grid">${BN.map((c) => `<button type="button" class="bn" data-act="rm-bn" data-c="${c}" style="background:${c}" aria-label="Banner warna ${c}"></button>`).join('')}</div></div>${upBox('banner', 'Atau unggah gambar banner', rm.banner)}
<fieldset class="rm-stk"><legend>Warna halaman, polos tanpa gradasi</legend><div class="pal-row"><button type="button" class="pal" data-act="rm-pal-off">Ikut mode</button>${PAL.map((p, i) => `<button type="button" class="pal" data-act="rm-pal" data-i="${i}" style="--a:${p[1]};--b:${p[2]};--c:${p[4]}">${p[0]}</button>`).join('')}</div><div class="rm-cols">${colBox('bg', 'Latar', th.bg)}${colBox('card', 'Kartu', th.card)}${colBox('tx', 'Teks', th.tx)}${colBox('btn', 'Tombol', th.btn)}</div></fieldset></div>
<div class="rm-pane" data-pane="stk" hidden>${shapeBox(0, rm.stickers[0], 'Sticker 1, kanan atas')}${shapeBox(1, rm.stickers[1], 'Sticker 2, kiri bawah')}</div></div>
<div class="rm-df"><button type="button" class="btn" data-act="rm-cancel">Batal</button><button type="button" class="btn pri" data-act="rm-save">Simpan</button></div></form>`;
    document.body.appendChild(a);
    const f = a.querySelector('form'); f.addEventListener('submit', (e) => e.preventDefault());
    a.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeDash(true); });
    tab(f, el.dataset.tab || 'profil'); f.dataset.md = JSON.stringify(md);
    const t = f.querySelector('[data-act=rm-tab][aria-selected=true]'); if (t) t.focus();
  };
  MV.acts['rm-tab'] = (el) => tab(el.closest('form'), el.dataset.t);
  MV.acts['rm-cancel'] = () => closeDash(true);
  MV.acts['rm-save'] = () => {
    const f = document.getElementById('rm-form'); if (!f) return;
    const st = MV.staffBy(f.elements.sid.value); if (!st || !can(st)) return;
    const invalid = [...f.querySelectorAll('.rm-hex-input')].find((input) => !HEX.test(input.value.trim()));
    if (invalid) { invalid.focus(); MV.toast('Gunakan kode HEX dengan format #RRGGBB'); return; }
    f.querySelectorAll('.rm-hex-input').forEach((input) => { input.value = input.value.trim().toUpperCase(); });
    st.rm = read((n) => String(f.elements[n].value || ''), st);
    closeDash(false); MV.log('Mengubah tampilan room'); MV.commit('Room disimpan');
  };
  MV.acts['rm-sw'] = (el) => { const f = el.closest('form'); f.elements[el.dataset.t].value = el.dataset.c.toUpperCase(); apply(f); const pop = el.closest('details'); if (pop) pop.open = false; };
  MV.acts['rm-bn'] = (el) => { const f = el.closest('form'); f.elements.bcol.value = el.dataset.c; f.elements.banner.value = ''; apply(f); };
  MV.acts['rm-pal'] = (el) => { const f = el.closest('form'), p = PAL[+el.dataset.i]; f.elements.theme_on.value = '1'; TK.forEach((k, j) => (f.elements['t_' + k].value = p[j + 1])); apply(f); };
  MV.acts['rm-pal-off'] = (el) => { const f = el.closest('form'), md = JSON.parse(f.dataset.md); f.elements.theme_on.value = ''; TK.forEach((k) => (f.elements['t_' + k].value = md[k])); apply(f); };
  MV.acts['rm-img-clear'] = (el) => { const f = el.closest('form'); f.elements[el.dataset.t].value = ''; if (el.dataset.t === 'banner') f.elements.bcol.value = ''; apply(f); };
  document.addEventListener('input', (e) => {
    const f = e.target.closest && e.target.closest('#rm-form'); if (!f) return;
    if (e.target.name && e.target.name.startsWith('t_')) f.elements.theme_on.value = '1';
    if (e.target.classList.contains('rm-native-color')) {
      const hex = f.elements[e.target.dataset.hexTarget];
      if (hex) hex.value = e.target.value.toUpperCase();
    }
    apply(f);
  });
  document.addEventListener('change', async (e) => {
    const t = e.target; if (!t || !t.dataset || !t.dataset.img || !t.files || !t.files[0]) return;
    const f = t.closest('form'), av = t.dataset.img === 'avatar';
    try { f.elements[t.dataset.img].value = await fit(t.files[0], av ? 192 : 1280, av ? 192 : 360); if (!av) f.elements.bcol.value = ''; apply(f); } catch (x) { MV.toast('Gambar gagal dibaca'); }
  });
  window.addEventListener('hashchange', () => closeDash(false));
})();