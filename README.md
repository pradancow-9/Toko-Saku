# Toko Saku

Bagikan katalog, catat pesanan, dan pantau uang usaha dari HP.

Demo web statis berbahasa Indonesia untuk UMKM. Dapur Rara adalah toko brownies
rumahan fiktif. Foto produk dibuat sebagai ilustrasi demo dan testimoni diberi
label contoh.

## Struktur proyek

```text
index.html          Beranda, contoh produk, dan artikel terbit
catalog.html        Katalog pelanggan dan pemesanan lewat WhatsApp
admin.html          Dashboard pemilik dengan akses demo
css/style.css       Tampilan responsif ketiga halaman
js/core.js          Data contoh, penyimpanan, dan ringkasan kas
js/public.js        Interaksi beranda dan katalog
js/admin.js         Formulir dan laporan dashboard
js/motion.js        Dekorasi beranda opsional
assets/             Foto produk WebP lokal
vercel.json         URL bersih di Vercel
netlify.toml        Direktori publikasi dan header Netlify
.nojekyll           Publikasi statis langsung di GitHub Pages
```

## Menjalankan secara lokal

1. Ekstrak ZIP dan buka terminal di folder yang berisi `index.html`.
2. Jalankan perintah berikut dengan Python 3.

   ```sh
   python -m http.server 8000
   ```

3. Kunjungi `http://localhost:8000/`. Gunakan alamat dan port yang sama untuk
   semua halaman. Katalog dan beranda dapat dibuka langsung dari berkas HTML,
   tetapi penyimpanan lintas halaman pada URL `file://` bergantung pada browser.
4. Pilih **Coba Dashboard**, lalu **Masuk sebagai pemilik demo**. Formulir
   demo tidak meminta kata sandi atau data akun.

## Cara kerja demo

- Data contoh disalin ke localStorage saat kunjungan pertama. Perubahan
  dashboard hanya berlaku pada profil browser dan origin yang sama
  (protokol, domain, dan port). Pengunjung lain mendapat contoh bawaan.
- Akses demo bertahan dalam tab melalui sessionStorage dan dapat ditutup
  dengan **Keluar**. Mekanisme ini hanya untuk demonstrasi.
- Pemilik mencatat pesanan setelah WhatsApp dikonfirmasi. Tautan WhatsApp
  hanya menyiapkan pesan. Jika nomor toko kosong, katalog menampilkan
  pratinjau pesan.
- Pesanan baru berstatus **Belum Dibayar**. Nama dan harga setiap item
  disimpan bersama pesanan. Pembayaran penuh disimpan sekali dalam pesanan
  itu sendiri, sehingga membuka ulang halaman atau menyimpan tanggal yang
  sama tidak menggandakan pemasukan.
- Pemasukan mengikuti tanggal uang diterima dan pengeluaran mengikuti
  tanggal transaksi. Filter bersifat inklusif. Minggu dimulai Senin.
  Jumlah pesanan belum dibayar mengikuti tanggal pesanan. Tanggal mengikuti
  kalender lokal browser dan semua nilai uang dihitung dalam rupiah bulat.
- Three.js dimuat dari CDN untuk dekorasi beranda. Gerakan mengikuti gulir
  saat area dekorasi terlihat. Mode pengurangan gerakan dan gangguan CDN
  memakai dekorasi CSS. Inter dan Playfair Display memiliki font cadangan.
- Publikasi perubahan ke perangkat lain memerlukan backend dan penyimpanan
  bersama. Pembayaran online, checkout, dan langganan berada di luar cakupan.
- Untuk memulai dari data contoh lagi, hapus penyimpanan situs demo di
  pengaturan browser. Langkah tersebut menghapus seluruh perubahan lokal.

## Deploy

### Vercel

Impor repositori melalui **Add New → Project**. Pilih preset **Other**,
biarkan **Root Directory** di root repositori, dan kosongkan perintah build.
Biarkan direktori keluaran memakai pengaturan statis bawaan. Pilih **Deploy**.
`vercel.json` mengaktifkan URL bersih.

### Netlify

Gunakan **Add new project → Import an existing project** dan pilih repositori.
Kosongkan build command. `netlify.toml` menetapkan publish directory ke root
dan menyertakan header keamanan. Pilihan lain adalah mengunggah folder
hasil ekstrak melalui Netlify Drop.

### GitHub Pages

1. Unggah isi ZIP langsung ke root repositori pada branch `main`.
2. Buka **Settings → Pages → Deploy from a branch**.
3. Pilih branch `main` dan folder `/(root)`, lalu klik **Save**.
4. Buka URL Pages yang diberikan. Semua tautan aset dan halaman memakai
   jalur relatif agar berfungsi di bawah `/<repo>/`.

## Checklist pengujian

- [ ] Buka beranda, katalog, dan dashboard pada origin yang sama.
- [ ] Masuk demo, edit nama atau harga produk, lalu cek katalog di tab lain.
- [ ] Cari produk, ganti kategori, dan pastikan produk habis tidak bisa dipesan.
- [ ] Pilih jumlah dan buka pratinjau WhatsApp. Periksa nama produk, jumlah,
  dan pastikan daftar pesanan tidak berubah.
- [ ] Konfigurasi nomor WhatsApp milik toko untuk memeriksa tautan berpesan.
- [ ] Catat pesanan terkonfirmasi. Periksa bahwa pesanan yang belum dibayar
  tidak menambah pemasukan.
- [ ] Tandai lunas dan cek ringkasan. Simpan lagi atau muat ulang halaman
  dan pastikan nilai pembayaran tetap dihitung satu kali.
- [ ] Koreksi tanggal pembayaran atau ubah status kembali ke belum dibayar.
  Pastikan ringkasan berubah sesuai status dan periode.
- [ ] Edit harga katalog dan pastikan total pesanan lama tetap sama.
- [ ] Tambah, edit, lalu hapus pengeluaran. Periksa rincian kategori dan
  selisih kas pada periode hari ini, minggu ini, bulan ini, serta rentang khusus.
- [ ] Terbitkan artikel, periksa beranda, lalu ubah kembali ke draf.
- [ ] Periksa pengoperasian pada layar sempit, dengan keyboard, dan saat
  preferensi pengurangan gerakan aktif.
- [ ] Keluar dari dashboard dan periksa bahwa data masih ada saat masuk lagi.
