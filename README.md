# Toko Saku (demo statis)
Katalog + pencatatan kas untuk UMKM. HTML/CSS/JS murni, tanpa build.
## Struktur
index.html, catalog.html, admin.html, style.css, store.js, admin.js, fx.js (semua di root), vercel.json, netlify.toml, .nojekyll
## Jalankan lokal
`python3 -m http.server 8000` lalu buka http://localhost:8000
## Deploy
- **Vercel**: impor repo, Framework "Other", tanpa build command.
- **Netlify**: impor repo; publish directory `.`, tanpa build command.
- **GitHub Pages**: Settings → Pages → Deploy from a branch → `main` / root. Path relatif, jalan di `username.github.io/<repo>/`.
## Catatan
Login hanya demonstrasi. Data tersimpan di localStorage browser/origin ini saja; tidak disinkronkan antar perangkat. Mengubah katalog untuk semua pengunjung butuh backend.
## Checklist uji
1. Ubah produk di Dashboard → muncul di katalog (browser & origin sama).
2. Klik WhatsApp di katalog → tidak membuat pesanan.
3. Pesanan "Belum Dibayar" tidak masuk Pemasukan; "Tandai Lunas" menghitung sekali (klik berulang/reload tidak menggandakan).
4. Tambah pengeluaran & ganti filter tanggal → ringkasan berubah.
5. Uji di layar HP dan dengan reduced-motion aktif.
