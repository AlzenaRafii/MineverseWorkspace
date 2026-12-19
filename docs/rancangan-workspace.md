# Rancangan Workspace Mineverse (draf 1)
Disusun 17 sampai 18 Des 2026 dari catatan Alzena ("admineverse_workspace") dan diskusi. Diperbarui dua kali pada 18 Des 2026, yang terakhir setelah pembahasan Owner room, database staff, poin, dan Rules. Dokumen ini hanya membahas workspace, terpisah dari web publik.

Tanda yang dipakai:
- Tanpa tanda = sudah diputuskan Alzena.
- **(usulan)** = usulan Claude, belum dikonfirmasi.
- **(belum diputuskan)** = masih terbuka.
- **(ditunda)** = sengaja dibahas nanti.

## 1. Gambaran
- Workspace internal untuk staff Mineverse: produksi konten (YouTube) dan administrasi staff.
- Bukan sekadar tempat mengubah isi web.
- Tujuan: supaya semua teratur dan mudah bagi staff.
- Pemakai dengan akun: sekitar 15 staff yang memegang Creative, Narrator, atau Editor, ditambah Admin dan Owner. Staff lain tercatat sebagai data tanpa akun. Memakai hosting berbayar.
- Tampilan: dashboard (sidebar, card, panel detail), mengacu tiga gambar contoh Alzena, dibuat versi Mineverse sendiri. **Warna dominan merah**, bukan biru. Pembahasan tampilan nanti saat demo. Tampilan awal boleh flat, fungsi dulu. Harus nyaman di HP.
- Dibangun bertahap.
- Status: masih konsep. Belum ada kode. Paket kode PHP sebelumnya tidak dipakai.
- Dokumen ini hanya diperbarui kalau Alzena menyuruh.

## 2. Struktur menu
- **Quick Search**: bar pencarian di atas.
- **General** (satu halaman, di-scroll):
  - Home: sapaan "Selamat Pagi/Siang/Sore/Malam (nama), kali ini mau ngapain?", lalu ringkasan pribadi sesuai peran (tugas aktif, tenggat terdekat, poin saya, pengumuman terbaru).
  - Bulletin: card papan pengumuman (gambar, judul, teks, link), satu card bisa disematkan di atas. Diisi dari Owner room.
  - Schedule: kalender bulanan, penanda berjudul dan berwarna per jenis, bisa dilihat semua, ditambah Management dan Owner. Berupa **kalender berlapis**: lapisan produksi, deadline, hiatus, dan rapat.
  - Statistic (lihat 4.7).
  - Propose: formulir pengajuan untuk semua user (lihat 4.8).
- **Workspace**: section dan room. Tiap section menampilkan jumlah room tersedia, lalu card room (gambar, status, nama room, tombol Masuk). Room: Creative, Narrator, Editor, Producer, Management, Human Resource.
- **Owner**: Owner room (lihat 4.6).
- **Website**: kategori menu sendiri, sejajar General, Workspace, dan Owner. Untuk mengubah isi web publik (Blog, About, Branch, Admineverse). **(ditunda)** sampai web publik selesai. Siapa yang boleh masuk **(belum diputuskan)**, usulan: Owner saja.
- **Account**: halaman akun sendiri. **(ditunda)** bersama urusan login.
- Profil: tiap user bisa mengganti nama tampilan, foto profil, dan banner, berlaku di semua room.
- Quick Search dan notifikasi lewat lonceng di web.

## 3. Akun dan hak akses
### 3.1 Dua lapis
- **Kategori akun**: Staff, Admin, Owner.
- **Staff**: peran Creative, Narrator, Editor, Producer. Hanya mengakses room dan data sendiri (kebanyakan mengonten sendiri).
- **Admin**: Management dan Human Resource. Belum ada orangnya, nanti ditambahkan sendiri lewat web.
- **Owner**: melihat dan boleh mengedit semuanya. Edit oleh Owner di room orang lain tercatat "diedit oleh Owner".
- Satu akun hanya satu kategori dan satu peran.
- "Manager" di data lama bukan peran Management.
- Akun Owner cadangan dan jalur pemulihan disetujui.
- Membuat akun baru **hanya Owner**.
- Mengubah kategori atau peran akun: **hanya Owner**. ID, nama, dan poin tetap. Data di room lama tersimpan dan terlihat Owner, room baru dimulai kosong. Perubahan tercatat di riwayat.

### 3.2 Staff yang tidak punya room
- Tercatat sebagai data di database HR (divisi seperti Server, Studio, Store, Clipper, Social Media).
- Tidak punya akun login, tetapi ikut sistem poin.
- Tidak bisa diberi tugas lewat sistem.

### 3.3 Aktif dan Available (dua hal berbeda)
- **Aktif**: ada di database HR. Aktif = masih staff. Tidak aktif = sudah keluar. Akun tidak bisa login, datanya tersimpan, ID tidak dipakai ulang.
- **Available**: status di room, menandakan apakah bisa diberi tugas. Hanya untuk staff yang punya room.
  - Hanya HR dan Owner yang bisa mengubah.
  - Setiap dimatikan wajib ada tanggal selesai, lalu otomatis menyala lagi.
  - Staff tidak available tampil abu-abu dan tidak bisa dipilih HR.
  - Kalau staff masih punya tugas berjalan, tugas itu selesai dulu, baru available bisa dimatikan.

### 3.4 Data pribadi
- Nama lengkap dan tempat dan tanggal lahir hanya terlihat HR dan Owner. Staff tidak melihat datanya sendiri. Koreksi data lewat chat ke HR, tidak lewat sistem.

## 4. Isi tiap room
### 4.1 Creative
- Profil, banner, dan nama.
- **List ide konten**: to-do list dengan deskripsi dan kotak centang. Dua bar: organized dan unorganized. Yang dicentang pindah ke organized. Tombol **"Jadikan konten"** menyalin ide jadi projek baru.
- **Dashboard konten**: buat projek baru, status Draf. Isian:
  - Judul
  - Tier atau kategori (S/A/B/C), ditentukan Creative sendiri
  - Nama creative (otomatis)
  - Link Drive naskah (wajib), dengan tombol **Salin** dan **Tempel** di sampingnya
  - Ringkasan singkat (opsional)
  - Catatan untuk Management (opsional)
- Platform hanya YouTube, jadi tidak ada isian platform atau jenis konten.
- Tombol **Send** mengirim ke Management, dengan konfirmasi "Kirim sekarang?" **(usulan)**.
- Creative melihat status konten yang dikirim (Dikirim, lalu Terjadwal) dan bisa **membatalkan** pengiriman. Pembatalan hanya selama status masih Dikirim, setelah itu lewat Management. **(usulan)**

### 4.2 Producer
- Pemilik atau pembawa acara di YouTube Mineverse.
- Sama seperti Creative: to-do list dan dashboard konten sendiri.

### 4.3 Narrator dan Editor
- Profil, banner, dan nama seperti room lain.
- Dashboard tugas: belum kelar dan sudah kelar. Hanya tugas sendiri.
- Tugas berisi: judul tugas, nama creative (otomatis, penanda konten milik siapa), link naskah (otomatis dari projek, ada tombol Salin), link pengumpulan, tanggal mulai, dan deadline.
- Staff bisa **menerima atau menolak**. Kalau menolak, tugas kembali ke HR dengan label "perlu dicari ulang" (alasan singkat, usulan).
- Setelah selesai, staff mengisi link pengumpulan dan mencentang tugas.

### 4.4 Management
- Bagian atas: kalender produksi dan upload konten.
- Di bawahnya dashboard konten yang dikirim Creative dan Producer.
- Mengatur tanggal mulai dan selesai production plus post-pro, tanggal upload (publish), dan kebutuhan staff. Kategori sudah ditentukan Creative.
- Setelah konten ditandai organized, muncul di kalender dan terlihat HR.
- Melihat semua konten. Creative dan Producer hanya melihat konten buatan sendiri.
- Tanggal publish hanya bisa diisi dan diubah Management dan Owner.
- Menandai konten Publish setelah tayang.
- Management tidak menugaskan staff. Semua tugas lewat HR, termasuk konten kategori C.

### 4.5 Human Resource
- Bagian atas: kalender produksi yang sama.
- **Dashboard tugas**: dari konten terjadwal yang perlu staff, HR membuat tugas (judul, konten terkait, link naskah, link pengumpulan, mulai, deadline), memilih staff yang available, lalu tugas masuk ke room staff itu. Bisa banyak tugas sekaligus. Kalau semua tugas satu konten Selesai, konten ditandai "siap tayang" di Management. **(usulan)**
- **Database staff** dengan dua tab terpisah: **Aktif** dan **Nonaktif**.
  - **Panel tambah staff baru** dan **panel ubah status** (ubah data, aktif atau nonaktif, available beserta tanggal selesai).
  - Kolom: nama panggilan atau nama panggung, nama lengkap, tempat dan tanggal lahir, ID (`MINE###`, otomatis), poin, divisi (boleh lebih dari satu), jenis staff (punya room atau tidak, beserta perannya), status aktif atau nonaktif, tanggal bergabung, tanggal keluar. Tanggal boleh kosong untuk staff lama. Tidak ada kolom alasan keluar dan kontak.
  - Semua periode bergabung dan keluar disimpan sebagai riwayat. Staff nonaktif bisa diaktifkan lagi, poin mulai dari 100 (urusan internal, tidak dijabarkan di web).
  - Kalau staff baru butuh akun, HR mencentang "butuh akun", lalu muncul di daftar urgent Owner untuk dibuatkan. **(usulan)**
  - Chief dan Manager untuk sementara tetap di kolom Divisi seperti data lama. Kolom Jabatan terpisah bisa ditambah nanti.
- **Dashboard poin**: lihat bagian 7.
- **Inbox HR**: menerima pengajuan hiatus dan keberatan poin (lihat 4.8).
- HR tidak bisa memotong atau membatalkan poinnya sendiri. Untuk akun HR hanya Owner.

### 4.6 Owner room
Terbagi empat tab dan satu baris tombol cepat di atasnya:
- **Baris tombol cepat** (selalu terlihat): **+ Pengumuman**, **+ Schedule**, **+ Akun**.
- **Ringkasan**: angka penting dan daftar urgent. Daftar urgent menyatukan "perlu tindakan" dengan pengajuan yang perlu cepat dibaca, dan satu klik membuka item-nya.
- **Inbox** (tab sendiri, dengan angka notifikasi): lihat 4.8. Tab lain yang punya antrean juga diberi angka.
- **Orang**: kelola akun (daftar, buat akun, ubah kategori atau peran, nonaktifkan, reset password), riwayat login (**disimpan 90 hari**), riwayat perubahan, dan profil 360° per staff.
- **Konten dan pengumuman**: Bulletin, Schedule, dan Room (tambah room di Workspace dan ubah card room).
- **Aturan dan sistem**: Rules poin, pembatalan poin, pengaturan (patokan S/A/B/C, alamat halaman poin), tombol darurat, impor dan ekspor data.
- **Lihat sebagai staff** di menu profil Owner: memilih peran, tampilan workspace seperti yang dilihat peran itu, dengan pita "Anda melihat sebagai ..." dan tombol Keluar. Hanya melihat.
- Fitur yang dipilih untuk Owner room:
  1. **Tombol darurat:** keluarkan semua sesi login, kunci satu akun, mode "hanya baca" sementara. Tercatat di riwayat.
  2. **Impor dan ekspor data:** memindahkan data awal lewat CSV dan mengunduh data kapan pun.
  4. **Kalender berlapis** (lihat Schedule).
  5. **Profil 360° per staff:** poin, tugas selesai, ketepatan, riwayat hiatus, login terakhir. Hanya Owner dan HR.

### 4.7 Statistic
- Ada di General. Semua orang di workspace bisa melihat.
- Otomatis dari status konten, tidak ada laporan manual. Begitu konten berstatus Publish, angka bertambah.
- Hanya menampilkan yang penting. Usulan isi: jumlah konten terbit bulan ini, tepat waktu atau molor, jumlah konten per status. **(usulan)**
- Label ketepatan: **Lebih awal**, **Tepat waktu**, **Molor** (disertai berapa hari). Hanya informasi tentang konten, bukan hukuman.
- Tanggal target pertama dikunci supaya molor tidak bisa disembunyikan. **(usulan)**

### 4.8 Pengajuan dan Inbox
Formulir di Propose. Empat kategori, nanti bisa ditambah (jadi pengaturan Owner):

| Pengajuan | Inbox Owner | Inbox HR |
|---|---|---|
| Feedback atau kritik (**wajib pakai nama**, tidak anonim) | ✓ | |
| Ajukan projek | ✓ | |
| Hiatus | ✓ | ✓ |
| Keberatan poin | ✓ | ✓ |

- Kategori Izin dan Koreksi data tidak ada. Izin rapat dan koreksi data lewat chat.
- Satu pengajuan yang muncul di dua Inbox memakai **satu status bersama**: Belum dibaca, Dibaca, Diproses. Tanpa teks balasan.
- Inbox menampilkan yang belum dibaca dan urgent di atas, dengan filter per kategori.
- Jalan pintas **(usulan)**: tombol "Terima dan atur available" pada hiatus (tanggal terisi dari pengajuan), dan pembatalan potongan langsung dari keberatan poin.
- Halaman poin juga bisa dibuka dari dalam Owner room dan HR room.

## 5. Alur konten
Status konten, hanya lima:
1. **Draf**: Creative atau Producer membuat projek.
2. **Dikirim**: dikirim ke Management.
3. **Terjadwal**: Management mengatur tanggal dan kebutuhan staff.
4. **Produksi**: dikerjakan Narrator dan Editor. HR membuat tugas dan menunjuk staff.
5. **Publish**: Management menandai tayang.

Alur singkat: Creative atau Producer membuat projek, Send, Management menjadwalkan, HR membuat tugas dan menunjuk staff available, staff menerima atau menolak lalu mengumpulkan link, Management memantau di kalender sampai Publish. File besar tidak disimpan di sistem, cukup link Drive (wajib).

### 5.1 Kalender produksi
- Bar panjang di belakang angka tanggal menunjukkan rentang produksi, dan di dalamnya ada bar kedua.
- Tiga fase: pre-pro (menulis, oleh Creative), production (rekaman video atau suara), post-pro (editing).
- Hanya production dan post-pro yang dijadwalkan dan tampil. Pre-pro tidak.
- Kategori sebagai patokan lama production plus post-pro: **S** 6 bulan, **A** 1 bulan, **B** 2 minggu, **C** 1 minggu. Hanya patokan, bisa diganti per konten.

## 6. Notifikasi
- Lonceng di web. Pengingat tenggat muncul di lonceng. Discord tidak dipakai.

## 7. Sistem poin
- Staff mulai dari **100**. Poin hanya turun. Poin 0 berarti keluar (status otomatis nonaktif).
- **Owner tidak ikut sistem poin.** **Admin tetap kena poin.**
- **Halaman Rules** bisa dibaca semua, hanya Owner yang mengedit (tambah, hapus, ubah angka).
- HR dan Owner memotong poin dengan **memilih pelanggaran dari daftar Rules**. Angka otomatis, tidak bisa diubah HR.
- HR dan Owner bisa **membatalkan** potongan, wajib dengan alasan dan tercatat siapa. HR tidak bisa mengubah poinnya sendiri.
- Kalau Owner mengubah angka di Rules, pelanggaran yang sudah tercatat tetap memakai angka lama.
- Telat mengonten tidak dipotong otomatis. Telat dengan alasan wajar diwajarkan.
- **Staff nonaktif langsung hilang dari tampilan poin** (halaman poin dan dashboard poin). Datanya disimpan di arsip HR. **(usulan penyesuaian: disembunyikan, bukan dihapus)**
- Data poin awal: sebagian besar 100. Beberapa staff punya poin awal lebih rendah (50 dan 85). Riwayat pelanggaran lama tidak ada, jadi poin itu masuk sebagai poin awal.

### 7.1 Halaman poin
- Halaman biasa, hanya bisa dilihat, tanpa login. Menampilkan nama panggilan atau nama panggung dan poin staff aktif (kecuali Owner). Nama lengkap tidak tampil.
- Terbuka untuk umum tapi tidak ditautkan atau diumumkan, dan tidak muncul di mesin pencari. Hanya staff yang tahu alamatnya. Semua staff boleh melihat poin semua orang.
- Alamat dan namanya **(ditunda)** sampai halamannya jadi, misalnya `/point-mv`.

### 7.2 Daftar Rules (12 aturan, tiap kejadian hanya memakai satu aturan)
Halaman Rules menampilkan: setiap staff mulai dari 100 poin, poin 0 berarti keluar.

| No | Judul singkat | Isi aturan | Poin |
|---|---|---|---|
| 1 | Memaksakan kepercayaan | Admineverse saling menghargai kepercayaan masing-masing. Memaksa admin lain menganut kepercayaan tertentu dilarang. | −100 |
| 2 | Merasa lebih tinggi (senioritas) | Semua Admineverse berkedudukan sama, tanpa status sosial atau senioritas. Merasa lebih tinggi lalu merendahkan admin yang lebih "muda" dilarang. | −35 |
| 3 | Menghina atau membully (ras, suku, agama) | Dilarang menghina, membully, atau merendahkan ras, suku, dan agama sesama Admineverse. Berlaku bila ada dampak negatif bagi yang dibully. | −35 |
| 4 | Bersikap buruk pada audience | Admineverse wajib bersikap baik pada audience di semua platform Mineverse. Bersikap buruk atau berkata kasar pada member dilarang. | −50 |
| 5 | Membocorkan informasi pribadi | Dilarang membocorkan informasi pribadi Mineverse, para Admin-nya, dan komunitas di bawah naungannya. | −100 |
| 6 | Tidak menjalankan tanggung jawab | Admineverse wajib menjalankan tanggung jawab dan tugasnya serta ikut serta dalam kegiatan Mineverse. Melalaikannya tanpa alasan yang jelas dilarang. | −25 |
| 7 | Platform untuk kepentingan pribadi | Platform informasi Mineverse hanya untuk hal yang berhubungan dengan Mineverse. Memakainya untuk kepentingan pribadi dilarang. | −30 |
| 8 | Keputusan tanpa musyawarah | Hal yang akan diterapkan harus dimusyawarahkan sampai mufakat. Mengesahkan keputusan tanpa musyawarah (tidak diketahui admin lain sama sekali) dilarang. | −25 |
| 9 | Tidak hadir rapat tanpa kabar | Tidak hadir rapat Admineverse tanpa izin dan tanpa kabar. | −5 |
| 10 | Membawa masalah pribadi ke Mineverse | Dilarang membawa persoalan pribadi dengan orang lain ke Mineverse. | −15 |
| 11 | Keributan yang mengancam nama baik | Membuat keributan atau kerusuhan yang mengancam nama baik atau keberadaan Mineverse dilarang. | −50 |
| 12 | Mengganggu konsentrasi rapat | Melakukan kegiatan tambahan yang mengganggu konsentrasi saat rapat dilarang. | −5 |

Dua aturan dari daftar asli dihapus: "menjaga hubungan baik" (−25) dan "bersikap buruk pada sesama admin" (−15). Akibatnya, bersikap kasar kepada sesama admin dalam bentuk biasa tidak punya aturan sendiri.

## 8. Data awal (untuk impor)
- **Daftar staff** (CSV dari Notion): 85 baris, 33 aktif dan 52 nonaktif. Kolom: NAME, CODE NAME (ID), Division (boleh banyak), STATUS (Available = Aktif).
- **Perbaikan ID:** satu staff tercatat ganda dengan ID berbeda, yang ganda dihapus. 17 ID di bawahnya naik satu. Total jadi **84 staff**.
- **Dua staff sudah keluar**, jadi nonaktif. Setelah itu staff aktif **33** dan nonaktif **51**.
- **Data poin** (CSV): sama dengan daftar staff (ID dan nama cocok). Dengan satu staff nonaktif dan Owner tidak ikut poin, poin aktif berlaku untuk 32 staff.
- **Rules:** 14 baris asli, jadi 12 aturan setelah dirumuskan ulang.
- Belum ada: nama lengkap, tempat dan tanggal lahir, dan tanggal bergabung atau keluar. Boleh kosong atau diisi nanti.
- CSV gabungan siap impor belum dibuat.

## 9. Login (ditunda, bahan pembahasan)
- Akun dibuat Owner di Owner room dengan penanda nama, ID, dan password sementara. Staff login pertama dengan ID dan password sementara itu, memilih username sendiri, dan mengganti password. Username boleh diganti sendiri.
- Staff bisa mengganti password sendiri (memasukkan password lama). Kalau lupa, Owner mereset.
- Pengaman usulan: password sementara sekali pakai dan kedaluwarsa, kunci login sementara setelah beberapa kali salah, keluar otomatis kalau lama tidak dipakai, HTTPS. Tidak memakai email untuk sekarang.
- **(belum diputuskan)** Alzena ingin password terlihat di Owner room. Saran Claude: jangan, diganti tombol Reset password yang menampilkan password sementara sekali. Diputuskan saat membahas login.

## 10. Keputusan yang sengaja diambil
- Dua lapis akun, satu akun satu kategori dan satu peran.
- Lima status konten, tanpa tahap Review.
- Notifikasi lewat lonceng web, bukan Discord.
- Poin pindah ke database workspace, bukan Notion.
- Hosting berbayar. Dibangun bertahap. Warna merah. Fungsi dulu.
- Statistic di General. Website kategori menu sendiri.
- Semua tugas lewat HR. Management hanya mengatur jadwal.
- Perubahan isi web publik dari workspace ditunda.

## 11. Belum diputuskan atau ditunda
1. Urusan login dan Account (ditunda).
2. Alamat halaman poin (ditunda).
3. Siapa yang boleh masuk kategori Website (ditunda).
4. Kolom Jabatan terpisah dari Divisi (sementara menyatu).
5. Cara pencadangan dan ekspor data (usulan: cadangan otomatis hosting, salinan database harian 14 hari, tombol ekspor di Owner room).
6. Urutan membangun (usulan: akun dan list staff, lalu alur konten, lalu poin, lalu General, lalu Website).
7. Fitur Owner room yang tidak dipilih untuk sekarang: peringatan dini staff, pusat panduan, rapat, ringkasan mingguan, Owner pengganti sementara.
8. Konfirmasi dialog Send dan aturan pembatalan projek (usulan).

## 12. Tahap berikutnya
1. CSV gabungan untuk impor, bila diminta.
2. Desain tampilan dashboard (merah, saat demo).
3. Menentukan hosting dan urutan membangun.
4. Membangun bertahap.
