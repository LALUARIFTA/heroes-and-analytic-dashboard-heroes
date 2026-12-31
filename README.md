# Heroes Commerce & Analytics Dashboard

Dibuat oleh [Lalu Arif Trasna Ashari](https://github.com/LALUARIFTA) · [Portofolio](https://porto.laluarif.site/)

Template frontend dashboard toko yang responsif. Bisa dijalankan sebagai website statis tanpa backend, login, atau API key.

[**Buka demo**](https://laluarifta.github.io/heroes-and-analytic-dashboard-heroes/) · [Gunakan template](https://github.com/LALUARIFTA/heroes-and-analytic-dashboard-heroes/generate)

![Preview dashboard Heroes: ringkasan penjualan, grafik per kanal, dan tabel pesanan](docs/preview/dashboard.png)

## Fitur

- Ringkasan penjualan, pesanan, laba, dan pengunjung, dengan grafik Chart.js dan filter kanal penjualan.
- Kelola pesanan, produk, faktur, transaksi, dan pelanggan, dengan pencarian, sortir, dan pagination.
- Notifikasi dan pengaturan profil demo. Perubahan tersimpan di browser yang sama, tidak dikirim ke server. Gunakan **Reset Default Data** untuk kembali ke data awal.

Angka, profil, dan pesanan bawaan adalah data contoh. Template tidak memproses pembayaran atau menyimpan data bersama antar pengguna. Jangan masukkan data pelanggan sungguhan ke demo publik.

## Jalankan lokal

Gunakan Node.js 24 LTS dan npm. Setelah clone atau membuat repo dari template:

```sh
npm ci
npm run dev
```

Untuk memeriksa build produksi:

```sh
npm run build
npm run preview
```

## Struktur

```text
.github/workflows/pages.yml  # Build dan deploy GitHub Pages
index.html                  # Kerangka aplikasi
src/
  assets/                   # Logo dan favicon
  data/                     # Data contoh dan penyimpanan browser
  features/                 # Grafik dan tabel pengelolaan data
  lib/                      # Format angka dan teks
  styles/                   # Gaya khusus dashboard
  main.js                   # Navigasi, halaman, dan aksi dashboard
docs/preview/               # Gambar preview README
```

Ubah data awal di `src/data/demo.js`, palet dan tipografi di `tailwind.config.js`, atau logo di `src/assets/logo.svg`. Jika browser sudah menyimpan data lama, pilih **Reset Default Data** agar perubahan data awal terlihat.

## Deploy repo sendiri

Dari repo baru, buka **Settings → Pages** dan pilih **GitHub Actions** sebagai sumber. Workflow akan memublikasikan `dist/` saat `main` di-push berikutnya. Untuk menjalankannya tanpa push lagi, buka **Actions → Deploy to GitHub Pages → Run workflow**. Aset build memakai path relatif, sehingga template juga bisa dipasang di subfolder host statis lain.

Foto contoh diambil dari [Unsplash](https://unsplash.com/). Font, CSS, ikon, dan kode grafik dibundel bersama build.
