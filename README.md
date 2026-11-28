# Rubik Lab 0.3

Aplikasi web progresif (Web App) satu halaman untuk memainkan Rubik 3×3 interaktif di mobile maupun desktop dan belajar menyelesaikannya dengan metode **Klasik (7 Tahap)** atau **CFOP 2-Look**. Dilengkapi tata letak adaptif ala aplikasi mobile/desktop (`100dvh`), kubus 3D bertekstur dengan cubit-zoom, efek suara mekanik speedcube berbasis Web Audio, timer latihan otomatis, mode terang/gelap, radar jaring 6 sisi langsung, putar otomatis, panduan langkah demi langkah, serta pembandingan jumlah gerakan dari snapshot yang sama.

## Unggah ke GitHub Pages (Siap Pakai)

Proyek ini sudah dikonfigurasi agar berjalan langsung di **GitHub Pages** tanpa error path atau build:

1. Buat repositori baru di GitHub (misalnya `rubik-lab`).
2. Unggah seluruh isi folder ini ke repositori tersebut (pastikan `index.html`, folder `assets/`, `favicon.svg`, `manifest.webmanifest`, dan `.nojekyll` ikut terunggah di root repositori).
3. Buka menu **Settings → Pages** di repositori GitHub:
   - **Cara paling praktis:** Pilih **Source: Deploy from a branch** → pilih branch `main` dan folder `/ (root)` → klik **Save**.
   - **Alternatif GitHub Actions:** Pilih **Source: GitHub Actions** (workflow `.github/workflows/deploy.yml` sudah tersedia otomatis).
4. Tunggu sekitar 30–60 detik, halaman siap dibuka di `https://username.github.io/nama-repo/`!

## Buka Lokal Tanpa Server

Klik dua kali **Buka_Rubik_Lab.html** (atau **index.html**) langsung dari folder hasil ekstraksi di Chrome, Edge, Firefox, atau Safari. Semua aset, font, dan solver berjalan 100% offline.

## Pengembangan di VS Code

Jika ingin mengubah kode sumber TypeScript/CSS, gunakan Node.js 22.12+ atau Node.js 24 LTS:

```bash
npm ci
npm run dev
```

| Perintah | Hasil |
|---|---|
| `npm run typecheck` | Validasi TypeScript |
| `npm test` | Menjalankan tes core, solver, dan playback |
| `npm run build` | Membangun `dist/`, menyinkronkan aset GitHub Pages di root, dan memperbarui `Buka_Rubik_Lab.html` |
| `npm run preview` | Menyajikan hasil build secara lokal |

Lihat [status proyek](PROJECT_STATUS.md), [arsitektur](docs/ARCHITECTURE.md), [cara solver bekerja](docs/ALGORITHMS.md), dan [hasil pengujian](docs/TESTING.md). Font DM Sans disertakan bersama [lisensi OFL](public/licenses/dm-sans-OFL.txt).
