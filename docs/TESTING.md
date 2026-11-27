# Pengujian

Gunakan Node.js 24. Jalankan `npm ci`, `npm run typecheck`, `npm test`, dan `npm run review`. Buka `Buka_Rubik_Lab.html` untuk menguji cara unduhan berjalan tanpa server. Gunakan `npm run preview` untuk versi aset terpisah.

## Cakupan otomatis

- Parser notasi, arah gerakan, inverse, paritas, pembacaan net, dan riwayat.
- 150 acakan deterministik untuk identitas dengan invers serta validasi.
- Masing-masing solver pada 100 acakan dan 100 susunan legal yang dibangkitkan langsung sebagai kepingan, ditambah pemeriksaan invariant tahap.
- 288 permutasi lapisan terakhir, 8 pola orientasi rusuk, 27 orientasi sudut dan kasus H/Z.
- Peragaan, komit, mundur, penguncian masukan ganda, jeda pada batas animasi, dan pembandingan dari snapshot yang sama.

## Skenario review

| Skenario | Pemeriksaan |
|---|---|
| Main di layar | Seret, tap kepingan, undo/redo, reset. Tes R dan Shift+R. Kamera bergerak tanpa mengubah warna. |
| Acakan | Mulai acakan, jeda, maju, ulangi langkah, mundur. Selesaikan urutan lalu ulang acakan, cek susunan sama. |
| Solusi | Putar satu sisi setelah acakan. Selesaikan dengan Klasik, bandingkan dengan CFOP, lalu putar alternatif dari snapshot yang dicatat. |
| Rubik fisik | Peragakan berulang, cek indikator langkah tetap. Cek enam sisi sebelum/sesudah, konfirmasi, lalu balik langkah pertama dan konfirmasi lagi. |
| Motion | Periksa Pelan, Normal, Cepat, Kurangi gerakan, ganti tahap dan kembali ke sudut pandang awal. |
| Tampilan sempit | Pada 320–430 px, periksa kontrol, kubus penuh terlihat dan halaman tidak melebar mendatar. |

## Hasil aktual

- `npm ci`, `npm run typecheck`, 15 tes Vitest di 5 berkas, dan `npm run review` lulus dengan Node 24.22.3.
- Chromium headless desktop 1440×980 dan emulasi touch 390×844 membuka HTML langsung. Kedua alur lulus, termasuk pause, invers, pengulangan acakan, solver offline dari putaran manual, autoplay sampai selesai dan perbandingan snapshot. Lebar 320 px tidak meluap ke samping.
- Pemeriksaan otomatis axe-core pada tampilan awal, langkah fisik dan dialog cek posisi tidak melaporkan pelanggaran untuk aturan WCAG 2/2.1 A/AA yang dijalankan. Pemeriksaan ini belum mencakup penilaian aksesibilitas manual.
- Safari, Firefox, dan perangkat sentuh fisik belum diuji.
