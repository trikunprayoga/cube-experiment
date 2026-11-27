# Status proyek

**0.2.0 · Paket review lokal**

- Kubus CSS 3D 26 keping dengan rotasi kamera independen, putar lewat tap/click dan notasi, undo/redo dan reset di mode layar.
- Scramble tersimpan sepanjang sesi. Urutan bisa diputar otomatis, diikuti langkah demi langkah, atau diulang dari kubus tersusun.
- Panduan fisik dimulai dari posisi acuan. Peragaan dapat diulang. Pengguna mengonfirmasi langkah, mengecek enam sisi, dan membalik gerakan melalui instruksi invers.
- Solver Klasik dan CFOP 2-look memakai snapshot yang sama. Panel memperlihatkan tahap, kepingan sasaran, pola/rumus yang dipakai, serta perbandingan jumlah gerakan.
- Build statis standar dan satu HTML untuk dibuka tanpa instalasi. Struktur sumber Vite/TypeScript siap dibuka di VS Code.

Versi ini berfokus pada kubus warna standar. Pengisian susunan warna untuk Rubik fisik yang sudah telanjur acak, CFOP satu-look penuh, dan pustaka rumus mandiri berada di luar paket review. Uji browser mencakup Chromium desktop dan emulasi sentuh. Dukungan perangkat fisik, Safari dan Firefox masih perlu dicek. [Rincian uji](docs/TESTING.md)
