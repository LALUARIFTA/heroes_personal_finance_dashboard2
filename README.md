# Heroes — Personal Finance Dashboard

Dibuat oleh [Lalu Arif Trasna Ashari](https://github.com/LALUARIFTA) · [Portofolio](https://porto.laluarif.site/)

Template dashboard keuangan pribadi yang responsif dan dapat dijalankan tanpa login, backend, atau API key.

**[Buka demo di GitHub Pages](https://laluarifta.github.io/heroes_personal_finance_dashboard2/)**

## Preview desain

![Dashboard Heroes dengan saldo, reward, grafik pengeluaran, dan transaksi](docs/images/dashboard-preview.png)

## Fitur

- **Overview:** saldo, reward, grafik pengeluaran dan arus kas, serta pengelolaan transaksi.
- **Wealth:** grafik portofolio dan pengelolaan aset investasi.
- **Cards:** kartu simulasi dengan batas pengeluaran dan status kartu.
- **Tools:** konversi USD/IDR/MYR, proyeksi bunga majemuk, dan target tabungan.

Data awal bersifat ilustratif. Perubahan hanya disimpan di browser melalui `localStorage`. Transfer, kartu, dan kurs adalah simulasi, bukan layanan keuangan. Gunakan **Settings → Reset Data Default** untuk mengembalikan data contoh.

## Menjalankan secara lokal

Prasyarat: Node.js 22+ dan npm.

```sh
npm ci
npm run check
npm run build
npm run preview
```

Buka <http://localhost:4173>. Jalankan ulang `npm run build` setelah mengubah sumber. Aplikasi, CSS, dan pustaka JavaScript disajikan dari hasil build; font dan foto dekoratif dimuat dari Google Fonts dan Unsplash.

## Struktur proyek

```text
.github/workflows/       Deployment ke GitHub Pages
scripts/                 Build statis dan pemeriksaan sintaks
src/
  index.html             Struktur halaman dan navigasi
  assets/                Aset antarmuka
  styles/                Tailwind CSS dan gaya dashboard
  scripts/
    demo-data.js         Data awal dan kurs simulasi
    dashboard.js         State, navigasi, dan UI bersama
    actions.js           Formulir dan aksi dashboard
    pages/               Overview, Wealth, Cards, dan Tools
docs/images/             Gambar preview README
dist/                    Hasil build (tidak dilacak Git)
```

## Pakai sebagai template

1. Pilih **Use this template** di GitHub untuk membuat repo sendiri.
2. Ubah data contoh di `src/scripts/demo-data.js`, lalu sesuaikan HTML dan CSS di `src/`.
3. Di repo baru, buka **Settings → Pages**, pilih **GitHub Actions** sebagai sumber, lalu jalankan workflow **Deploy to GitHub Pages**. Ubah tautan demo di README agar menunjuk ke repo baru.

Folder `dist/` juga bisa diterbitkan ke hosting statis lain tanpa mengubah konfigurasi aplikasi.
