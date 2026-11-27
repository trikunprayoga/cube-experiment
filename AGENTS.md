# Panduan kerja Rubik Lab

- Baca README, PROJECT_STATUS, REQUIREMENTS, ARCHITECTURE, ROADMAP, dan DECISIONS sebelum mengubah perilaku.
- Pertahankan satu sumber keadaan kubus. Orbit kamera, peragaan, dan transisi otomatis tidak boleh menggeser indeks langkah pengguna tanpa komit.
- Jaga orientasi logis yang dijelaskan di ARCHITECTURE. Uji hubungan warna sisi pada mode fisik jika skema warna berubah.
- Pisahkan solver dari antarmuka dan riwayat acakan. Setiap solver menerima snapshot legal dan mengembalikan tahapan. Uji invariant tahap dan hasil akhir.
- Pertahankan aplikasi browser-only tanpa layanan server, sensor, AI runtime, atau koneksi eksternal.
- Pin dependensi dan perbarui lockfile. Dokumentasikan perubahan dependensi atau kontrak yang berdampak pada pengguna.
- Jalankan typecheck, tes dan build review. Uji alur terkait di browser dan laporkan perintah serta batas verifikasi aktual.
- Pertahankan pekerjaan pengguna di luar lingkup. Lakukan publikasi hanya bila diminta.
