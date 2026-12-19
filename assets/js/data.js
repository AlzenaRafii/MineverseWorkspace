/* Data contoh untuk demo. Semua nama dan angka di sini fiktif. */
(function () {
  const MV = (window.MV = window.MV || {});
  MV.SEEDV = 2;

  const T = new Date();
  T.setHours(12, 0, 0, 0);
  const d = (n) => {
    const x = new Date(T);
    x.setDate(x.getDate() + n);
    return x.toISOString().slice(0, 10);
  };

  MV.seed = function () {
    const av = () => ({ on: true, from: null, until: null });
    const per = (from) => [{ from, to: null }];
    const staff = [
      { id: 's1', code: 'DEMO001', nick: 'Zora', full: 'Zora Contoh Satu', birth: 'Kota Demo, 3 Mar 1999', div: ['Studio'], room: 'management', cat: 'Admin', active: true, pts: 100, avail: av(), periods: per('2025-03-01'), user: 'zora' },
      { id: 's2', code: 'DEMO002', nick: 'Kenzo', full: 'Kenzo Contoh Dua', birth: 'Kota Demo, 18 Jul 1998', div: ['Studio', 'Server'], room: 'hr', cat: 'Admin', active: true, pts: 100, avail: av(), periods: per('2025-03-01'), user: 'kenzo' },
      { id: 's3', code: 'DEMO003', nick: 'Luma', full: 'Luma Contoh Tiga', birth: 'Kota Demo, 9 Nov 2001', div: ['Creative'], room: 'creative', cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-05-10'), user: 'luma' },
      { id: 's4', code: 'DEMO004', nick: 'Orion', full: 'Orion Contoh Empat', birth: 'Kota Demo, 21 Jan 2000', div: ['Creative'], room: 'producer', cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-05-10'), user: 'orion' },
      { id: 's5', code: 'DEMO005', nick: 'Nara', full: 'Nara Contoh Lima', birth: 'Kota Demo, 2 Feb 2002', div: ['Narrator'], room: 'narrator', cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-06-01'), user: 'nara' },
      { id: 's6', code: 'DEMO006', nick: 'Edo', full: 'Edo Contoh Enam', birth: 'Kota Demo, 30 Sep 2000', div: ['Editor'], room: 'editor', cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-06-01'), user: 'edo' },
      { id: 's7', code: 'DEMO007', nick: 'Sela', full: 'Sela Contoh Tujuh', birth: 'Kota Demo, 14 Apr 2003', div: ['Narrator'], room: 'narrator', cat: 'Staff', active: true, pts: 85, avail: { on: false, from: d(-1), until: d(6) }, periods: per('2025-07-15'), user: 'sela' },
      { id: 's8', code: 'DEMO008', nick: 'Bram', full: 'Bram Contoh Delapan', birth: 'Kota Demo, 5 Aug 1999', div: ['Editor', 'Clipper'], room: 'editor', cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-07-15'), user: 'bram' },
      { id: 's9', code: 'DEMO009', nick: 'Kira', full: 'Kira Contoh Sembilan', birth: 'Kota Demo, 27 Dec 2001', div: ['Creative'], room: 'creative', cat: 'Staff', active: true, pts: 50, avail: av(), periods: per('2025-08-20'), user: 'kira' },
      { id: 's10', code: 'DEMO010', nick: 'Tano', full: 'Tano Contoh Sepuluh', birth: 'Kota Demo, 11 Jun 2000', div: ['Server'], room: null, cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-04-02') },
      { id: 's11', code: 'DEMO011', nick: 'Vero', full: 'Vero Contoh Sebelas', birth: 'Kota Demo, 8 May 2002', div: ['Studio'], room: null, cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-04-02') },
      { id: 's12', code: 'DEMO012', nick: 'Pip', full: 'Pip Contoh Dua Belas', birth: 'Kota Demo, 19 Oct 2003', div: ['Store'], room: null, cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-09-01') },
      { id: 's13', code: 'DEMO013', nick: 'Juno', full: 'Juno Contoh Tiga Belas', birth: 'Kota Demo, 1 Jan 2001', div: ['Clipper'], room: null, cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-09-01') },
      { id: 's14', code: 'DEMO014', nick: 'Rio', full: 'Rio Contoh Empat Belas', birth: 'Kota Demo, 23 Mar 2000', div: ['Social Media'], room: null, cat: 'Staff', active: true, pts: 100, avail: av(), periods: per('2025-10-12') },
      { id: 's15', code: 'DEMO015', nick: 'Mox', full: 'Mox Contoh Lima Belas', birth: 'Kota Demo, 6 Jun 1999', div: ['Creative'], room: null, cat: 'Staff', active: false, pts: 0, avail: av(), periods: [{ from: '2025-02-01', to: '2025-11-30' }] },
      { id: 's16', code: 'DEMO016', nick: 'Lio', full: 'Lio Contoh Enam Belas', birth: 'Kota Demo, 12 Sep 2002', div: ['Store'], room: null, cat: 'Staff', active: false, pts: 0, avail: av(), periods: [{ from: '2025-03-01', to: '2025-10-15' }] },
    ];

    const contents = [
      { id: 'c1', title: 'Seri bertahan hidup, hari pertama', tier: 'B', by: 's3', drive: 'https://drive.example/naskah-bertahan-hidup', summary: 'Hari pertama di dunia baru, dari pukul 0 sampai rumah pertama.', note: '', status: 'publish', prodStart: d(-40), prodEnd: d(-33), postEnd: d(-27), publishPlan: d(-25), publishDate: d(-25), needs: ['narrator', 'editor'], createdAt: d(-60) },
      { id: 'c6', title: 'Update server musim baru', tier: 'C', by: 's4', drive: 'https://drive.example/naskah-update-server', summary: 'Ringkasan fitur server di musim baru.', note: '', status: 'publish', prodStart: d(-20), prodEnd: d(-17), postEnd: d(-14), publishPlan: d(-12), publishDate: d(-9), needs: ['editor'], createdAt: d(-35) },
      { id: 'c7', title: 'Tips PvP untuk pemula', tier: 'C', by: 's9', drive: 'https://drive.example/naskah-pvp', summary: 'Lima kebiasaan yang bikin menang duel.', note: '', status: 'publish', prodStart: d(-16), prodEnd: d(-13), postEnd: d(-9), publishPlan: d(-6), publishDate: d(-8), needs: ['editor'], createdAt: d(-30) },
      { id: 'c2', title: 'Tur kota bawah tanah', tier: 'A', by: 's3', drive: 'https://drive.example/naskah-kota-bawah-tanah', summary: 'Menjelajah kota yang dibangun komunitas, lantai demi lantai.', note: 'Butuh narasi santai, bukan formal.', status: 'produksi', prodStart: d(-8), prodEnd: d(4), postEnd: d(14), publishPlan: d(16), publishDate: null, needs: ['narrator', 'editor'], createdAt: d(-20) },
      { id: 'c3', title: 'Panduan redstone pemula', tier: 'C', by: 's4', drive: 'https://drive.example/naskah-redstone', summary: 'Pintu otomatis dalam sepuluh menit.', note: '', status: 'terjadwal', prodStart: d(2), prodEnd: d(5), postEnd: d(9), publishPlan: d(11), publishDate: null, needs: ['narrator', 'editor'], createdAt: d(-6) },
      { id: 'c4', title: 'Build battle komunitas', tier: 'S', by: 's9', drive: 'https://drive.example/naskah-build-battle', summary: 'Format lomba bangun dengan tema kejutan.', note: 'Perlu jadwal panjang, banyak peserta.', status: 'dikirim', prodStart: null, prodEnd: null, postEnd: null, publishPlan: null, publishDate: null, needs: [], createdAt: d(-2) },
      { id: 'c5', title: 'Di balik layar produksi', tier: 'B', by: 's3', drive: '', summary: '', note: '', status: 'draf', prodStart: null, prodEnd: null, postEnd: null, publishPlan: null, publishDate: null, needs: [], createdAt: d(-1) },
    ];

    const tasks = [
      { id: 't1', contentId: 'c2', type: 'Narasi', role: 'narrator', to: 's5', status: 'diterima', submit: '', start: d(-5), deadline: d(5), reason: '' },
      { id: 't2', contentId: 'c2', type: 'Editing', role: 'editor', to: 's6', status: 'menunggu', submit: '', start: d(5), deadline: d(14), reason: '' },
      { id: 't3', contentId: 'c3', type: 'Narasi', role: 'narrator', to: 's7', status: 'ditolak', submit: '', start: d(2), deadline: d(6), reason: 'Sedang ujian sampai minggu depan.' },
      { id: 't4', contentId: 'c1', type: 'Narasi', role: 'narrator', to: 's5', status: 'selesai', submit: 'https://drive.example/narasi-hari-1', start: d(-38), deadline: d(-33), reason: '' },
      { id: 't5', contentId: 'c1', type: 'Editing', role: 'editor', to: 's6', status: 'selesai', submit: 'https://drive.example/edit-hari-1', start: d(-33), deadline: d(-27), reason: '' },
    ];

    const ideas = [
      { id: 'i1', by: 's3', title: 'Lomba bangun rumah pohon', desc: 'Tiap tim dapat satu jam dan satu biome.', done: false },
      { id: 'i2', by: 's3', title: 'Sejarah server dalam lima menit', desc: '', done: false },
      { id: 'i3', by: 's3', title: 'Tur kota bawah tanah', desc: 'Sudah jadi projek.', done: true },
      { id: 'i4', by: 's4', title: 'Tanya jawab bareng penonton', desc: 'Acara bulanan, format santai.', done: false },
      { id: 'i5', by: 's9', title: 'Uji coba mod baru', desc: '', done: false },
    ];

    const subs = [
      { id: 'p1', cat: 'hiatus', by: 's7', text: 'Ujian sampai tanggal berikut, mohon ditahan dulu dari tugas baru.', from: d(-1), to: d(6), status: 'belum', date: d(-1) },
      { id: 'p2', cat: 'poin', by: 's9', text: 'Potongan 50 poin kemarin menurut saya belum tepat, mohon dicek ulang.', status: 'dibaca', date: d(-3) },
      { id: 'p3', cat: 'projek', by: 's4', text: 'Mau mengajukan seri tanya jawab bulanan bareng penonton.', status: 'belum', date: d(-2) },
      { id: 'p4', cat: 'feedback', by: 's3', text: 'Daftar tugas sebaiknya diurutkan dari deadline terdekat.', status: 'dibaca', date: d(-5) },
    ];

    const bulletin = [
      { id: 'b1', title: 'Rapat bulanan minggu ini', text: 'Hadir lewat Discord. Bawa laporan singkat tiap divisi.', link: '', pin: true, date: d(-1) },
      { id: 'b2', title: 'Aturan nama berkas naskah', text: 'Pakai format judul-tanggal supaya mudah dicari.', link: '', pin: false, date: d(-6) },
      { id: 'b3', title: 'Folder aset baru', text: 'Semua musik latar sekarang ada di folder bersama.', link: 'https://drive.example/aset', pin: false, date: d(-10) },
    ];

    const events = [
      { id: 'e1', date: d(3), title: 'Rapat bulanan', note: 'Lewat Discord, bawa laporan singkat.', remind: 'h1' },
      { id: 'e2', date: d(7), title: 'Latihan rekaman naskah', note: '', remind: '' },
      { id: 'e3', date: d(12), title: 'Rapat evaluasi', note: '', remind: 'h0' },
      { id: 'e4', date: d(25), title: 'Evaluasi akhir tahun', note: 'Semua divisi hadir.', remind: 'h3' },
      { id: 'e5', date: d(-4), title: 'Pengumpulan laporan', note: '', remind: '' },
    ];

    const rules = [
      { id: 'r1', title: 'Memaksakan kepercayaan', text: 'Saling menghargai kepercayaan masing-masing.', pts: 100 },
      { id: 'r2', title: 'Merasa lebih tinggi (senioritas)', text: 'Semua staff berkedudukan sama.', pts: 35 },
      { id: 'r3', title: 'Menghina atau membully', text: 'Dilarang merendahkan ras, suku, atau agama.', pts: 35 },
      { id: 'r4', title: 'Bersikap buruk pada audience', text: 'Wajib bersikap baik pada audience.', pts: 50 },
      { id: 'r5', title: 'Membocorkan informasi pribadi', text: 'Informasi pribadi tidak boleh disebar.', pts: 100 },
      { id: 'r6', title: 'Tidak menjalankan tanggung jawab', text: 'Tanpa alasan yang jelas.', pts: 25 },
      { id: 'r7', title: 'Platform untuk kepentingan pribadi', text: 'Platform hanya untuk hal yang berhubungan dengan Mineverse.', pts: 30 },
      { id: 'r8', title: 'Keputusan tanpa musyawarah', text: 'Keputusan harus dimusyawarahkan.', pts: 25 },
      { id: 'r9', title: 'Tidak hadir rapat tanpa kabar', text: 'Tanpa izin dan tanpa kabar.', pts: 5 },
      { id: 'r10', title: 'Membawa masalah pribadi ke Mineverse', text: 'Urusan pribadi tidak dibawa ke komunitas.', pts: 15 },
      { id: 'r11', title: 'Keributan yang mengancam nama baik', text: 'Keributan yang membahayakan nama baik.', pts: 50 },
      { id: 'r12', title: 'Mengganggu konsentrasi rapat', text: 'Kegiatan tambahan saat rapat.', pts: 5 },
    ];

    const plog = [
      { id: 'l1', staff: 's9', rule: 'r6', amount: 25, by: 's2', date: d(-20), cancelled: false, cancelReason: '' },
      { id: 'l2', staff: 's9', rule: 'r4', amount: 25, by: 's2', date: d(-12), cancelled: false, cancelReason: '' },
      { id: 'l3', staff: 's7', rule: 'r10', amount: 15, by: 's2', date: d(-9), cancelled: false, cancelReason: '' },
    ];

    const audit = [
      { id: 'a1', date: d(-12), who: 'Owner', what: 'Mengubah peran Edo dari Clipper ke Editor' },
      { id: 'a2', date: d(-9), who: 'Kenzo', what: 'Memotong 15 poin Sela (Membawa masalah pribadi ke Mineverse)' },
    ];

    const logins = [
      { who: 'Luma', when: d(0) + ' 09:12', dev: 'HP, Chrome', ok: true },
      { who: 'Edo', when: d(0) + ' 10:40', dev: 'Laptop, Firefox', ok: true },
      { who: 'Nara', when: d(-1) + ' 21:05', dev: 'HP, Chrome', ok: true },
      { who: 'Sela', when: d(-1) + ' 23:55', dev: 'Perangkat tidak dikenal', ok: false },
      { who: 'Orion', when: d(-2) + ' 14:20', dev: 'Laptop, Chrome', ok: true },
      { who: 'Zora', when: d(-3) + ' 08:31', dev: 'HP, Safari', ok: true },
    ];

    return { v: MV.SEEDV, persona: 'owner', staff, contents, tasks, ideas, subs, bulletin, events, rules, plog, audit, logins, customRooms: [], readonly: false, locked: [] };
  };
})();
