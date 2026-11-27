# Arsitektur

```mermaid
flowchart TD
  I["Pointer, notasi, konfirmasi"] --> C["Pengendali sesi"]
  C --> H["CubeHistory"]
  C --> P["Panduan dan peragaan"]
  H --> V["CubeViewer"]
  H --> S["Solver dari snapshot"]
  S --> P
  P --> V
```

`src/main.ts` menghubungkan mode, aksi pengguna, solver, renderer dan UI. Masing-masing mode memiliki riwayat keadaan sendiri. `src/core` memodelkan kepingan berdasarkan posisi dan orientasi. Di setiap orbit, indeks menunjuk kepingan identitas. Nilai `slot × arity + orientation` menunjuk posisi dan orientasinya. Pusat tetap dan setiap sudut memakai urutan siklik yang konsisten. Transisi putaran dibangun dari vektor sumbu untuk keenam sisi.

Sumbu +X = kanan, +Y = bawah, +Z = depan. Pada skema Rubik standar, versi ini memulai dengan **F hijau, U kuning, R oranye**, maka **B biru, D putih, L merah**. Putaran searah dipandang langsung dari sisi yang ditunjuk. Kamera bebas mengorbit dan selalu dapat kembali ke acuan. [Konvensi warna](https://standards.cubing.net/draft/1/fundamental-cube-terms/) dan [notasi WCA](https://www.worldcubeassociation.org/regulations/#article-12-notation)

`Playback` menyiapkan pasangan snapshot sebelum dan sesudah untuk setiap langkah. Peragaan menampilkan snapshot sesudah tanpa mengubah riwayat atau cursor. Komit maju menggunakan gerakan yang sama dan masuk ke riwayat. Mundur membalik putaran secara visual lalu memundurkan cursor dan riwayat. Autoplay menunggu selesainya komit sebelum menjadwalkan langkah berikutnya.

`CubeViewer` membangun 26 keping dari muka CSS 3D dan memperoleh warna stikernya dari state. `animateTurn` memutar pivot keping di lapisan aktif, lalu viewer menggambar ulang warna dari snapshot. Kamera dan animasi lapisan menggunakan elemen yang berbeda.

`solution-manager` menerima snapshot dan metode, memvalidasi paritas/orientasi lalu menghasilkan rencana bertahap. Worker tertanam melayani perhitungan. Jika worker tidak dapat dijalankan, solver yang sama dipakai lokal. Kalkulasi hanya satu per satu. `ui/` mengelola panel, riwayat notasi, net warna dan preferensi.
