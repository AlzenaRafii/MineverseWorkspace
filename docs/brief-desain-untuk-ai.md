# Brief desain: Workspace Mineverse (demo)

Dokumen ini untuk AI atau desainer yang diminta memperbaiki **tampilan** demo ini. Baca semuanya sebelum mengubah apa pun.

## 1. Apa ini

Workspace Mineverse adalah dashboard internal untuk staff komunitas Minecraft Indonesia "Mineverse". Fungsinya mengurus produksi konten YouTube dan administrasi staff. Pemilik proyek: Alzena (Owner). Bahasa antarmuka: **Indonesia santai**, kalimat singkat, huruf kecil di awal kata kecuali judul.

Repo ini **demo statis** (HTML, CSS, JS biasa, tanpa build) untuk GitHub Pages. Tujuannya memperlihatkan tampilan dan alur. Login, database, dan server belum ada; itu dikerjakan nanti di versi hosting.

Cara jalanin: buka `index.html` langsung di browser, atau lewat GitHub Pages. Data tersimpan di localStorage browser.

## 2. Aturan keras (jangan dilanggar)

1. **Repo ini publik. Jangan masukkan data asli**: nama staff asli, ID asli (MINE###), poin asli, password, konfigurasi hosting atau FTP, file CSV. Semua data di `assets/js/data.js` fiktif (DEMO001 dst). Tambah data contoh boleh, tapi harus fiktif.
2. **Jangan ubah logika dan alur**: file `core.js`, `data.js`, dan fungsi `MV.acts[...]` di `views-*.js` tidak boleh diubah perilakunya.
3. **Jangan hapus atau ganti nama atribut `data-act`, `data-id`, `data-k`, `data-g`, `data-t`, `data-l`, `data-v`, `data-l`** pada elemen. Semua tombol bergantung pada atribut ini.
4. **Jangan tambah framework atau langkah build** (React, Tailwind CDN, npm, bundler). Tetap vanilla, satu klik buka `index.html`. Script tetap klasik (bukan `type=module`) supaya jalan lewat `file://`.
5. **Jangan hapus fitur**: dialog, popover notifikasi dan profil, menu "Lihat sebagai", drawer di HP, kalender berlapis.
6. **Jangan pakai font atau aset dari CDN.** Font Montserrat sudah ada di `assets/fonts/montserrat.woff`. Font lain boleh asal ditaruh lokal di `assets/fonts/`.
7. Aksesibilitas wajib tetap: fokus keyboard terlihat, target sentuh minimal 44px di HP, kontras teks cukup, hormati `prefers-reduced-motion`.

## 3. Yang boleh diubah

- **`assets/css/app.css`**: boleh ditulis ulang sepenuhnya. Ini tempat utama mengubah desain.
- **Warna, jarak, radius, bayangan, ukuran huruf, ikon** lewat CSS atau path SVG di `MV.ico` (`core.js`, hanya objek ikonnya).
- **Teks HTML di dalam string template** pada `views-*.js` dan `core.js` (susunan elemen, class tambahan, pembungkus `<div>`), asalkan atribut pada nomor 3 tetap ada dan fungsi tidak berubah.
- Tambah class baru boleh. Mengganti nama class lama boleh **hanya jika** diganti konsisten di CSS dan semua file JS (cari dengan grep).
- Teks copy (judul, label) boleh dirapikan, tetap bahasa Indonesia santai.

## 4. Arah desain yang diinginkan

**Mode terang. Hanya tiga warna: putih, hitam, merah.** Abu-abu muda boleh sebagai latar atau pemisah (turunan dari putih/hitam). Tidak ada biru, hijau, atau oranye sebagai warna utama. Status kecil boleh pakai tint lembut, tapi tetap minimal.

Acuan: tampilan dashboard modern seperti **Finexy/Toko** (kartu putih sudut bulat, ruang kosong lega, tombol berbentuk pil, tipografi bersih) dan **Cloudflare dashboard** untuk sidebar.

Prinsip:
- **Satu sorotan per area.** Merah dipakai hemat: tombol aksi utama, badge angka, penanda hari ini. Jangan banyak elemen yang saling berebut perhatian.
- **Ruang kosong banyak** antar kartu dan antar bagian. Tidak boleh rapat.
- **Fungsi dulu.** Boleh flat, tidak perlu efek berlebihan. Gerak animasi hanya sebagai respons aksi pengguna, bukan hiasan.
- **Layout rapi dan sejajar**: judul kiri, tombol aksi kanan di baris yang sama; kartu sejenis lebarnya sama; footer kartu sejajar di bawah.
- **Nyaman di HP** (prioritas): satu kolom, tombol besar, bar navigasi bawah berbentuk pil, tabel berubah jadi daftar kartu.

### Sidebar (gaya Cloudflare)
- Menempel penuh ke tepi kiri layar dan setinggi layar, putih, garis tipis di kanan.
- Tulisan kecil (sekitar 13px). **Setiap item punya ikon.**
- Kategori punya panah buka-tutup (General, Workspace). Isi kategori **menjorok ke kanan dengan garis vertikal di kirinya**.
- Ada tombol **kecilkan menu** di bawah: sidebar jadi rail ikon saja.
- Di HP sidebar jadi drawer dari kiri.

### Struktur menu
- **General** (satu halaman panjang): Home (sapaan "Selamat Pagi/Siang/Sore/Malam, nama"), Bulletin, Schedule (kalender berlapis), Statistic, Propose.
- **Workspace**: kartu ruang (Creative, Narrator, Editor, Producer, Management, Human Resource). Tiap ruang isinya berbeda.
- **Owner**, **Aturan dan poin**, **Website** (kosong), **Account** (kosong).
- Halaman `#/poin` adalah halaman publik terpisah tanpa sidebar.

## 5. Peta file

| File | Isi |
|---|---|
| `index.html` | Pembuka, memuat CSS dan semua script |
| `assets/css/app.css` | Seluruh gaya |
| `assets/js/data.js` | Data contoh fiktif (jangan diisi data asli) |
| `assets/js/core.js` | State, router, kerangka (sidebar, bar atas, hotbar, drawer), dialog, toast |
| `assets/js/views-general.js` | Home, Bulletin, Schedule, Statistic, Propose, Aturan, halaman poin publik |
| `assets/js/views-work.js` | Ruang Creative, Producer, Narrator, Editor, Management, HR |
| `assets/js/views-owner.js` | Ruang Owner |

Markup halaman dibuat dari string template JavaScript. Karena itu mengubah susunan elemen berarti mengedit string di file `views-*.js` dan `core.js`.

## 6. Class dan elemen yang dipakai JS (jangan hilang)

Class: `.card`, `.grid` (`.w2`, `.g4`), `.btn` (`.pri`, `.bad`, `.sm`), `.tag` (`.red`, `.ok`, `.warn`), `.tabs`, `.badge`, `.row`, `.sp`, `.stack`, `.mu`, `.sm`, `.in`, `.f`, `.chk`, `.num`, `.bar`, `.tbl`, `table.cards` (dengan `data-l` di `td` untuk label di HP), `.empty`, `.pin`, `.room`, `.cal` (`.c`, `.h`, `.ev`, `.span`, `.inn`, `.dn`, `.today`, `.out`), `.layers`, `.nav`, `.kids`, `.gh`, `.chev`, `.colbtn`, `.lbl`, `.side`, `.desk`, `.top`, `.hotbar`, `.col-card`, `.foot`, `.pub`.

ID: `#root`, `#app` (class `col` = sidebar kecil), `#main`, `#q` (pencarian), `#bell` dan `#prof` (popover), `#drawer` (dialog), `#toast` (`role=status`), `#subform`, `#rt`, `#hi`.

Elemen native yang dipakai sengaja: `<dialog>` (dibuat lewat `MV.dlg` dan `MV.ask`), atribut `popover`, `popovertarget`, `closedby="any"`.

Nilai `data-act` yang ada: `b-add b-del b-pin c-cancel c-del c-edit c-new c-send cal-next cal-prev collapse copy drawer ev-add grp h-re h-task i-done i-make i-new layer m-pub m-pubdate m-sched m-start o-acc o-exp o-lock o-out o-reset o-ro o-room o-rule o-view p-cancel p-cut paste persona reset s-add s-av s-off s-on sub-hiatus sub-next t-done t-no t-ok tab`.

## 7. Cara memeriksa hasil

1. Buka `index.html`. Tidak boleh ada error di console browser.
2. Klik menu profil (kanan atas): coba **Lihat sebagai** Owner, Management, HR, Creative, Producer, Narrator, Editor. Setiap halaman harus tampil.
3. Uji alur: Creative buka ruangnya, isi link naskah, kirim konten; Management jadwalkan; HR buat tugas; Narrator terima atau tolak. Dialog harus terbuka dan tertutup.
4. Uji lebar **1440px** dan **390px**: tidak boleh ada scroll horizontal, tombol tetap bisa ditekan, drawer dan bar bawah jalan.
5. Uji tombol **kecilkan menu** dan panah buka-tutup kategori di sidebar.
6. Pastikan tidak ada data asli yang masuk ke file mana pun.

## 8. Yang belum dikerjakan (jangan dibuat-buat)

Halaman Website dan Account masih kosong. Login, password, dan database belum ada. Itu dikerjakan setelah tampilan beres, oleh Claude, di versi hosting.
