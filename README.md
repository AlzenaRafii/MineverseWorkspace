# Workspace Mineverse (demo)

Demo tampilan dan alur Workspace Mineverse. Murni statis (HTML, CSS, JS), tanpa build.

**Semua data di sini fiktif.** Nama staff, ID (DEMO001 dst), poin, konten, dan isi aturan hanyalah contoh. Repo ini publik, jadi data asli (staff, password, konfigurasi hosting, CSV) tidak boleh masuk. File `.gitignore` sudah menolak `*.csv`, `.env`, dan sejenisnya.

## Menyalakan di GitHub Pages
1. Buka Settings, lalu Pages.
2. Source: Deploy from a branch. Branch: `main`, folder `/ (root)`. Simpan.
3. Tunggu satu sampai dua menit. Alamatnya `https://alzenarafii.github.io/MineverseWorkspace/`.

## Cara pakai demo
- Menu profil (kanan atas) berisi **Lihat sebagai**: Owner, Management, HR, Creative, Producer, Narrator, Editor.
- Coba alur: Creative kirim konten, Management jadwalkan, HR buat tugas, Narrator terima atau tolak.
- Perubahan tersimpan di browser saja. **Reset demo** mengembalikan data awal.
- Login, database, dan password belum ada. Itu dikerjakan di versi hosting berbayar.

## Struktur
Dokumen konsep: [docs/rancangan-workspace.md](docs/rancangan-workspace.md).

`index.html`, `assets/css/app.css`, `assets/js/` (`data.js` data contoh, `core.js` inti, `views-*.js` halaman).
