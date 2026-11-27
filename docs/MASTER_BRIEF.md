# Rubik Lab — Instruksi Proyek untuk ChatGPT Work

**Status:** Brief awal / v1.0  
**Jenis proyek:** Aplikasi web interaktif untuk Rubik 3×3×3  
**Nama sementara:** Rubik Lab  
**Target pengembangan:** Windows, Visual Studio Code, browser desktop dan mobile  
**Tujuan dokumen:** Menjadi instruksi utama bagi ChatGPT Work untuk merancang proyek dan mempersiapkan handoff yang dapat digunakan Codex atau agen pemrograman lain.


## Catatan implementasi 0.2

Bagian di bawah menyimpan brief awal. Keputusan review sudah dicatat di UI-UX, ALGORITHMS, dan PROJECT_STATUS. Versi ini memakai CSS 3D, palet kopi, susunan acuan kuning di atas dan hijau di depan, dua solver yang membaca snapshot, serta panduan Rubik fisik yang maju lewat konfirmasi. Peninjauan TwistyPlayer awal disimpan di DECISIONS.

---

## 1. Peran dan mandat Work

Bertindak sebagai perancang produk, arsitek perangkat lunak, dan peneliti teknis. Bantu pemilik proyek mengubah konsep Rubik Lab menjadi spesifikasi yang jelas, realistis, dapat diuji, dan siap diimplementasikan dalam repositori lokal.

Pemilik proyek adalah pengambil keputusan akhir. Jangan menganggap usulan desain, teknologi, atau fitur tambahan sebagai keputusan final tanpa membedakan statusnya. Bedakan secara eksplisit:

- **Persyaratan:** kebutuhan yang sudah ditetapkan dalam brief ini.
- **Usulan:** pilihan desain atau teknologi yang masih dapat diubah.
- **Belum terverifikasi:** klaim teknis yang memerlukan dokumentasi, prototipe, atau pengujian.
- **Di luar cakupan:** fitur yang tidak perlu dikembangkan pada versi pertama.

Work boleh membuat prototipe teknis kecil untuk mengurangi risiko apabila lingkungan yang tersedia mendukungnya. Fokus utamanya adalah menghasilkan rancangan dan paket handoff, bukan mengklaim bahwa aplikasi lengkap sudah selesai. Jika tidak dapat menjalankan pengujian, tuliskan prosedur verifikasi yang dapat dilakukan Codex di lingkungan lokal.

## 2. Konsep produk

Rubik Lab merupakan simulator Rubik 3×3×3 interaktif sekaligus tutor penyelesaian. Pengguna dapat mengacak Rubik virtual, melihat konfigurasi dari berbagai sudut, memutar lapisan secara manual, dan meminta bantuan menyelesaikan konfigurasi tersebut.

Produk harus memiliki dua pilihan metode penyelesaian yang berbeda:

1. **Beginner:** metode klasik Layer by Layer (LBL) yang mudah dipahami pemula, dengan tahapan dan penjelasan rumus.
2. **Speedcubing:** metode yang digunakan speedcuber, dengan CFOP sebagai kandidat utama, pengenalan kasus, dan pemilihan algoritma yang efisien untuk kondisi tertentu.

Kedua metode harus dapat dimulai dari konfigurasi legal yang sama, termasuk konfigurasi yang diubah pengguna setelah scramble. Jangan hanya membalik rangkaian scramble dan menyebutnya sebagai penyelesaian Beginner atau CFOP.

Tujuan utama bukan mencari solusi terpendek secara matematis, melainkan membantu pengguna memahami perbedaan cara penyelesaian dan mempraktikkan algoritma yang sesuai. Solusi optimal atau solver umum dapat dipertimbangkan kemudian sebagai fitur tersendiri.

## 3. Batasan proyek

- Hanya Rubik standar 3×3×3 pada versi awal.
- Aplikasi berjalan di browser desktop dan mobile.
- Tidak ada integrasi perangkat keras, smart cube, Bluetooth, kamera, atau sensor eksternal.
- Tidak ada ketergantungan runtime pada AI, LLM, API AI, atau layanan komputasi berbayar.
- Mesin Rubik menggunakan aturan matematis, pencarian deterministik dan/atau tabel algoritma; randomness untuk scramble diperbolehkan.
- Tidak memerlukan backend, akun pengguna, atau database server pada versi awal.
- Tidak memerlukan Blender, Maya, model `.obj`, `.fbx`, atau `.glb` yang dibuat manual oleh pemilik proyek.
- Prioritaskan perangkat lunak dan library gratis/open source yang lisensinya sesuai dengan kebutuhan proyek. Catat kewajiban atribusi dan lisensi dependensi atau dataset.
- Pemilik proyek menggunakan VS Code pada Windows. Node.js LTS dan npm dapat menjadi perangkat pendukung lokal; jangan menganggap keduanya telah terinstal sebelum diperiksa.
- Produk akhir harus dapat dibangun menjadi aset web statis. Dukungan offline penuh bukan syarat versi awal.
- Jangan menambahkan teknologi atau fitur besar tanpa menjelaskan kebutuhan, biaya, risiko, dan dampaknya terhadap ruang lingkup.

AI boleh membantu merancang, menulis dan menguji kode selama pengembangan. Aplikasi yang dihasilkan tetap harus dapat beroperasi tanpa AI.

## 4. Pengalaman pengguna

### 4.1 Rubik 3D

Rubik virtual merupakan fokus visual halaman. Pengguna harus dapat:

- Mengamati keenam sisi dengan memutar sudut pandang.
- Memutar lapisan Rubik secara legal melalui kontrol interaktif.
- Menggunakan tombol notasi sebagai alternatif interaksi langsung.
- Mengacak Rubik melalui tombol Scramble dan melihat notasi scramble.
- Mereset ke keadaan solved; sediakan aksi terpisah apabila pengguna ingin kembali ke konfigurasi scramble awal.
- Melakukan undo dan redo untuk perubahan yang didukung oleh riwayat gerakan.
- Melihat gerakan penyelesaian dengan animasi 90° atau 180° yang jelas.
- Mengatur kecepatan animasi dan memeriksa gerakan sebelum/sesudahnya.

Bedakan rotasi kamera dengan rotasi lapisan atau rotasi seluruh puzzle secara logis. Mengubah sudut pandang tidak boleh diam-diam mengubah keadaan matematis atau referensi notasi.

### 4.2 Kontrol desktop dan mobile

Rancang interaksi responsif dan konsisten. Skema berikut merupakan baseline usulan yang perlu diuji:

| Aksi | Desktop | Mobile |
|---|---|---|
| Orbit kamera | Drag area yang sesuai | Swipe area yang sesuai |
| Pilih atau putar lapisan | Klik/drag pada kepingan | Tap dan/atau gesture pada kepingan |
| Putar dengan notasi | Tombol UI atau R/L/U/D/F/B | Tombol UI |
| Gerakan invers | Shift + tombol notasi | Tombol notasi prime |
| Play/pause solusi | Space atau klik tombol | Tap tombol |
| Langkah berikutnya | Enter, panah kanan, atau klik | Tap Next |
| Langkah sebelumnya | Panah kiri atau klik | Tap Previous |
| Zoom | Scroll, jika tidak mengganggu halaman | Pinch, jika didukung |
| Undo/redo | Tombol UI; shortcut opsional | Tap tombol |

Pemetaan keyboard bersifat usulan, bukan keputusan final. Jangan memicu shortcut global ketika pengguna sedang mengetik, mengoperasikan input form, atau ketika fokus tombol sudah memiliki perilaku bawaan yang relevan. Hindari satu event menghasilkan dua gerakan. Gunakan mekanisme input mouse/touch yang konsisten, misalnya Pointer Events jika renderer mengizinkannya.

Pastikan kontrol dasar tetap dapat digunakan tanpa gesture yang rumit. Tentukan bagaimana orbit kamera dibedakan dari perputaran lapisan, serta bagaimana aplikasi menangani input selama animasi berlangsung. Gunakan antrean gerakan atau penguncian yang jelas; jangan mengizinkan keadaan logis dan visual berbeda tanpa mekanisme sinkronisasi.

### 4.3 Mode penggunaan

Tiga mode interaksi, tetapi tetap hanya dua pilihan metode solver:

- **Manual:** pengguna bebas memainkan Rubik virtual.
- **Guided:** aplikasi memberi target, rumus, atau langkah berikutnya; pengguna menjalankan gerakan sendiri melalui kontrol.
- **Automatic:** aplikasi menjalankan solusi melalui animasi, dengan kontrol play/pause dan navigasi langkah.

Ketika pengguna mengubah keadaan Rubik secara manual setelah solusi dihitung, tandai rencana lama tidak berlaku dan hitung ulang dari keadaan aktual ketika bantuan diminta. Pada Guided, gerakan pengguna yang berbeda namun tetap legal harus ditangani tanpa merusak puzzle atau salah menampilkan progres.

### 4.4 Antarmuka

Rancang satu halaman utama, bukan situs dengan banyak navigasi yang belum diperlukan.

Desktop: area Rubik 3D besar, panel metode dan solusi di samping, toolbar manipulasi dan kontrol playback di area yang mudah dijangkau.

Mobile: Rubik 3D menjadi fokus bagian atas; panel metode, solusi, dan kontrol berada di bawah atau pada tata letak adaptif yang mudah dijangkau dengan sentuhan.

Panel bantuan idealnya memuat:

- Metode yang dipilih dan mode interaksi.
- Tahap penyelesaian saat ini.
- Target kepingan atau pola yang relevan.
- Nama kasus jika kasus benar-benar dikenali.
- Notasi algoritma dan penanda gerakan aktif.
- Penjelasan singkat fungsi algoritma.
- Jumlah gerakan dan progres penyelesaian.
- Pesan bila konfigurasi tidak valid, tidak dapat diproses, atau solver belum mendukung suatu kasus.

Pertimbangkan sorotan kepingan, legend warna, label notasi, kontras yang baik, fokus keyboard, target sentuh yang memadai, dan opsi pengurangan gerak animasi. Jangan mengandalkan warna saja untuk menyampaikan status. Desain visual dan nama produk final belum ditetapkan. Bahasa antarmuka juga belum ditetapkan; dokumentasi handoff diutamakan dalam bahasa Indonesia dengan istilah teknis yang lazim, dan UI sebaiknya mudah dilokalkan.

## 5. Spesifikasi mesin Rubik

### 5.1 Keadaan matematis

Rubik 3×3×3 memiliki 8 sudut, 12 rusuk, dan 6 pusat yang menetapkan referensi sisi dalam keadaan standar. Jumlah konfigurasi legal dengan pusat tetap adalah 43.252.003.274.489.856.000.

Gunakan representasi keadaan yang mendukung posisi serta orientasi kepingan, misalnya cubie representation atau representasi yang disediakan library yang telah diverifikasi. Tidak perlu menyimpan seluruh ruang kemungkinan sebagai database.

Tetapkan konvensi sumbu, orientasi awal, skema warna, notasi, serialisasi, dan konversi keadaan agar renderer, solver, dan pengujian memakai definisi yang sama. Jangan mengasumsikan skema warna tertentu tanpa mendokumentasikannya.

Aturan dasar:

- Dukung R, L, U, D, F, B, prime (`'`), dan double (`2`).
- Untuk algoritma speedcubing yang menggunakan wide move, slice move, atau rotasi x/y/z, tetapkan cara mendukungnya atau pilih algoritma alternatif yang kompatibel. Jangan membuang notasi yang tidak dikenali secara diam-diam.
- Keadaan puzzle logis adalah sumber kebenaran. Jika library mengelola keadaan tersebut, gunakan adapter yang jelas, bukan duplikasi state yang tidak tersinkronisasi.
- Validasi gerakan dan algoritma sebelum eksekusi.
- Pastikan riwayat, scramble, solusi, reset, dan tampilan selalu konsisten.

Untuk input susunan warna manual (fitur lanjutan), rencanakan validasi jumlah warna, identitas kepingan unik, total twist sudut, total flip rusuk, dan kesesuaian paritas permutasi. Jangan menerima konfigurasi yang tampak wajar tetapi mustahil dicapai oleh perputaran legal.

### 5.2 Scramble

Scramble harus selalu menghasilkan konfigurasi legal. Untuk versi awal, urutan gerakan acak valid sudah cukup; hindari pengulangan atau pembatalan yang jelas bila relevan.

Jangan menyebut scramble tersebut uniform random-state atau standar kompetisi WCA kecuali benar-benar memakai generator yang sesuai dan telah diverifikasi. Jika library menyediakan random-state scramble yang cocok, evaluasi sebagai alternatif. Simpan konfigurasi awal dan notasi scramble untuk reproduksi serta perbandingan metode.

### 5.3 Solver Beginner (LBL)

Rancang satu varian metode klasik yang konsisten dan lengkap. Tahapan kandidat:

1. Cross sisi pertama.
2. Sudut lapisan pertama.
3. Rusuk lapisan tengah.
4. Cross lapisan terakhir.
5. Orientasi dan/atau penempatan kepingan lapisan terakhir sesuai urutan metode yang dipilih.
6. Penyelesaian seluruh puzzle.

Work perlu menetapkan urutan detail yang benar-benar kompatibel dengan algoritma yang dipilih; metode pemula memiliki variasi, jadi jangan menggabungkan urutan dan rumus dari varian berbeda tanpa verifikasi.

Untuk setiap tahap, dokumentasikan kondisi awal, target, cara memilih kepingan, penyesuaian posisi, rumus, efek rumus, dan kondisi keberhasilan. Sertakan penanganan kepingan yang salah posisi/orientasi serta bukti atau pengujian bahwa langkah berikutnya tidak merusak tahap sebelumnya.

Gunakan pendekatan algoritmik yang dapat menyelesaikan konfigurasi legal arbitrer dari awal, bukan sekadar demonstrasi satu kasus yang telah ditentukan. Jika prototipe hanya menangani subset kasus, nyatakan batas tersebut secara terbuka dan jangan labeli sebagai solver lengkap.

### 5.4 Solver Speedcubing (CFOP)

CFOP merupakan kandidat utama metode kedua:

- **Cross:** membentuk cross sisi pertama dengan posisi rusuk yang benar dan gerakan efisien.
- **F2L:** menyelesaikan pasangan sudut-rusuk pada dua lapisan pertama, dengan pengenalan kondisi serta penyesuaian slot.
- **OLL:** mengorientasikan lapisan terakhir. CFOP penuh memiliki 57 kasus OLL nontrivial.
- **PLL:** menempatkan kepingan lapisan terakhir. CFOP penuh memiliki 21 kasus PLL nontrivial, ditambah penyesuaian U akhir bila perlu.

Pertimbangkan 2-look OLL/PLL sebagai implementasi antara sebelum cakupan penuh. Jika dipakai, beri label yang jujur dan jelaskan perbedaan terhadap CFOP penuh. Tangani kasus solved/skip dan rotasi atau penyesuaian lapisan atas.

Sediakan pengenalan pola berbasis posisi dan orientasi kepingan. Contoh kandidat algoritma dan teknik: Sexy Move, Sledgehammer, Sune, Anti-Sune, T-perm, J-perm. Jangan menganggap satu trigger sebagai solusi universal. Setiap algoritma harus memiliki prasyarat, efek, dan konteks penggunaan yang benar.

Teknik lanjutan seperti Keyhole, Winter Variation, COLL, dan ZBLL boleh direncanakan untuk fase berikutnya, bukan kewajiban MVP. Jangan menambahkan ratusan kasus tanpa kebutuhan yang jelas dan pengujian.

### 5.5 Shortcut dan efisiensi

Bedakan tiga konsep berikut:

- **Penyederhanaan notasi:** menghapus gerakan yang saling membatalkan atau menggabungkan putaran sisi yang sama. Contoh: `R R R U U' F F` setara dengan `R' F2`.
- **Alternatif algoritma berdasarkan kasus:** memilih rumus yang cocok untuk keadaan puzzle saat ini, dengan mempertimbangkan jumlah gerakan, rotasi puzzle, atau kenyamanan eksekusi manusia.
- **Pencarian solusi matematis:** solver umum seperti Kociemba two-phase atau pencarian terbatas, yang tidak otomatis memberikan tahapan belajar LBL/CFOP dan tidak selalu menghasilkan solusi optimal absolut.

Untuk fitur shortcut, prioritaskan alternatif yang mempertahankan keadaan akhir atau memenuhi target tahap yang dinyatakan. Verifikasi kandidat dengan mesin Rubik. Jangan mengganti urutan tahap edukatif dengan solver umum tanpa label yang jelas. Hindari klaim bahwa gerakan paling sedikit pasti paling cepat dalam kompetisi.

Tetapkan metrik penghitungan, misalnya HTM (putaran 90° dan 180° pada satu sisi masing-masing satu gerakan), serta cara menghitung wide/slice/rotation jika didukung. Gunakan metrik yang sama saat membandingkan metode; jangan mengarang angka hasil performa.

## 6. Rekomendasi arsitektur dan evaluasi teknologi

### 6.1 Stack kandidat

| Teknologi | Fungsi | Status |
|---|---|---|
| HTML/CSS | Struktur dan UI responsif | Dasar |
| TypeScript | Logika dan tipe data | Rekomendasi |
| Vite vanilla-ts | Dev server dan build | Rekomendasi |
| cubing.js (`cubing` di npm) | Viewer, algoritma, model puzzle, utilitas | Kandidat utama, wajib diverifikasi |
| Three.js (`three`) | Renderer prosedural alternatif | Cadangan jika viewer tidak memenuhi kebutuhan |
| Vitest | Unit/integration test logika | Rekomendasi |
| Lucide (pilih package vanilla yang resmi setelah verifikasi dokumentasi, misalnya `lucide-static` bila sesuai) | Ikon | Opsional |
| Web Workers | Solver berat tanpa memblokir UI | Bila dibutuhkan |
| LocalStorage | Preferensi lokal | Opsional |
| Git | Version control lokal | Disarankan |

Jangan menambah React, framework UI, backend, database, atau library lain sebelum kebutuhan konkret terbukti. Jangan menginstal Three.js secara terpisah apabila viewer bawaan sudah cukup. Gunakan versi library yang kompatibel dan catat versi yang diuji beserta lockfile ketika implementasi dibuat.

### 6.2 Spike teknis wajib: viewer 3D

Teliti dokumentasi resmi cubing.js dan API TwistyPlayer yang relevan. Periksa versi serta status API dan lisensi. Lakukan atau rancang prototipe minimum yang membuktikan:

- Viewer 3×3×3 tampil pada browser desktop dan mobile.
- Orbit kamera dan manipulasi lapisan memenuhi kebutuhan input atau dapat dipetakan dengan adapter yang stabil.
- Gerakan pengguna dapat diamati/dibaca melalui API yang layak dipakai, dan keadaan puzzle dapat disinkronkan.
- Scramble/setup awal, gerakan manual, dan urutan solusi dapat diatur tanpa kehilangan konfigurasi awal.
- Playback, navigasi langkah, reset, dan perubahan kecepatan dapat dikendalikan sesuai kebutuhan atau melalui adapter.
- Peristiwa input dan animasi tidak menghasilkan double-apply, drift, atau state yang berbeda.
- Fitur penting tidak bergantung pada API privat/eksperimental tanpa analisis risiko.

Jangan berasumsi TwistyPlayer adalah simulator manipulasi bebas hanya karena menyediakan visualisasi 3D dan playback algoritma. Jika fitur interaktif penting tidak tersedia secara stabil, pertimbangkan renderer Three.js yang dibangun melalui kode: 26 cubie terlihat, geometri box, material per sisi, rotasi lapisan, raycasting, orbit kamera, dan snap ke posisi/orientasi grid. Tidak perlu membuat aset 3D eksternal.

Hasil spike harus mencakup bukti, batasan, keputusan lanjut atau fallback, dan dampak terhadap arsitektur. Bila tidak dapat diuji di Work, jadikan ini tugas implementasi pertama Codex dengan kriteria lulus/gagal yang eksplisit.

### 6.3 Pemisahan modul

Rancang modul berdasarkan tanggung jawab berikut; struktur fisik file dapat disederhanakan pada MVP:

```text
rubik-lab/
├── AGENTS.md
├── README.md
├── docs/
│   ├── REQUIREMENTS.md
│   ├── ARCHITECTURE.md
│   ├── UI-UX.md
│   ├── ALGORITHMS.md
│   ├── TESTING.md
│   ├── ROADMAP.md
│   ├── DECISIONS.md
│   └── HANDOFF.md
├── src/
│   ├── core/           # state, moves, notation, scramble, validation, history
│   ├── solver/         # LBL, CFOP, pattern matching, optimizer
│   ├── algorithms/     # data kasus dan algoritma
│   ├── viewer/         # adapter renderer dan animasi
│   ├── controls/       # keyboard, pointer, playback
│   ├── ui/             # panel, toolbar, pengaturan
│   ├── workers/        # opsional jika pencarian berat
│   ├── main.ts
│   └── style.css
├── tests/
├── index.html
├── package.json
└── tsconfig.json
```

Tetapkan kontrak antar-modul, termasuk representasi state, gerakan, tahap, kasus, instruksi, solution plan, status playback, invalidasi solusi, error, dan metrik. Solver idealnya dapat diuji tanpa DOM atau renderer.

Jangan membuat folder atau abstraksi kosong hanya untuk memenuhi diagram. Gunakan struktur minimum yang tetap mendukung perluasan secara bertahap.

## 7. Tahapan implementasi

| Fase | Fokus | Kriteria selesai |
|---|---|---|
| 0 | Verifikasi lingkungan, dependensi, spike viewer | Stack dipilih berdasarkan bukti; fallback terdokumentasi. |
| 1 | State/moves dan viewer interaktif | Puzzle dapat dimainkan; kamera, tombol notasi, input dasar, scramble dan reset bekerja. State tetap sinkron. |
| 2 | Riwayat dan playback | Undo/redo, animasi, navigasi langkah, pengaturan kecepatan, serta invalidasi rencana bekerja. |
| 3 | Beginner Solver | Metode klasik menyelesaikan konfigurasi legal dari awal; tahapan dan instruksi dapat diperiksa; kasus diuji. |
| 4 | Speedcubing Solver | CFOP atau varian awal yang dilabeli dengan tepat berjalan dari konfigurasi legal; pengenalan pola dan pengujian tersedia. |
| 5 | Shortcut dan perbandingan | Alternatif algoritma diverifikasi; kedua metode dapat dibandingkan dari keadaan awal identik dengan metrik konsisten. |
| 6 | Penyempurnaan dan rilis | UI responsif, aksesibilitas dasar, pengujian regresi, build statis, dan dokumentasi penggunaan. |

**MVP awal (prototipe):** fase 0–2. **Target produk inti:** fase 0–4. Fase 5 menambahkan diferensiasi shortcut dan perbandingan; fitur shortcut berbasis kasus dasar dapat masuk fase 4. Jangan menyebut prototipe viewer sebagai produk lengkap.

Fitur lanjutan yang boleh ditunda: input manual susunan Rubik fisik, perpustakaan algoritma lengkap, mode latihan khusus, timer, teknik kompetisi lanjutan, solver matematis terpisah, dan dukungan offline.

## 8. Pengujian dan definisi selesai

Work harus merancang pengujian dengan hasil yang dapat diulang dan kriteria lulus/gagal. Gunakan konfigurasi known-case serta scramble dengan seed atau fixture yang dapat direproduksi bila memungkinkan.

### Pengujian mesin inti

- `R R R R` menghasilkan keadaan awal.
- `R R'` menghasilkan keadaan awal.
- `U2 U2` menghasilkan keadaan awal.
- `(R U R' U')` enam kali menghasilkan keadaan awal.
- Setiap gerakan dasar dan inversnya diuji, termasuk orientasi yang benar; identitas saja tidak cukup untuk membuktikan arah gerakan benar.
- Scramble + invers scramble menghasilkan solved. Ini menguji mesin gerakan, bukan kualitas solver metode.
- Scramble + solusi yang dihitung menghasilkan solved tanpa mengandalkan riwayat scramble sebagai jalan pintas.
- Uji beberapa representasi dari state yang sama, misalnya dari urutan berbeda, untuk memastikan solver bergantung pada state.
- Setiap tahap LBL/CFOP memenuhi invariant target dan tidak merusak tahap yang wajib dipertahankan.
- Setiap algoritma kasus diuji pada kondisi yang sesuai, termasuk penyesuaian dan kasus skip.
- Penyederhanaan atau alternatif gerakan yang diklaim ekuivalen menghasilkan state akhir yang sama.
- Konfigurasi ilegal ditolak bila fitur input manual tersedia.
- Solver menangani solved state, kondisi sebagian selesai, serta batas waktu atau kegagalan pencarian tanpa hang atau memberi solusi palsu.

### Pengujian interaksi dan UI

- Keyboard, klik mouse, dan tap dapat menjalankan fungsi yang sesuai tanpa duplikasi event.
- Orbit/zoom tidak mengubah state puzzle; rotasi logis mengikuti konvensi yang ditetapkan.
- Input cepat, pause/resume, reset di tengah animasi, undo/redo, dan perpindahan tahap tidak menimbulkan desinkronisasi.
- Solusi lama dibatalkan ketika state berubah di luar rencana.
- Layout tidak terpotong pada viewport desktop dan mobile; tombol tetap dapat diakses.
- Ukur responsivitas selama pencarian dan animasi; pindahkan pekerjaan berat ke worker jika diperlukan.
- Build produksi berhasil dan dapat disajikan sebagai situs statis tanpa backend/AI.

Tentukan matriks browser dan viewport yang diuji. Pengujian emulasi mobile tidak boleh dilaporkan sebagai pengujian perangkat fisik. Jangan mengklaim dukungan browser atau performa tertentu tanpa bukti.

Gunakan jumlah fixture dan pengujian random-state yang realistis, serta laporkan jumlah uji aktual dan keterbatasannya. Tidak perlu menguji seluruh 43 kuintiliun konfigurasi; gunakan invariant, cakupan kasus, dan pengujian berbasis properti bila cocok.

## 9. Paket handoff yang harus dibuat Work

Hasilkan dokumen Markdown yang dapat disimpan dalam satu folder proyek lokal dan dibaca Codex. Jangan bergantung pada riwayat chat untuk spesifikasi penting.

| Berkas | Isi minimum |
|---|---|
| `README.md` | Tujuan, ruang lingkup, stack, cara setup Windows, cara run/build/test dan status proyek. |
| `docs/REQUIREMENTS.md` | Persyaratan fungsional dan nonfungsional, prioritas, acceptance criteria, fitur di luar cakupan. |
| `docs/ARCHITECTURE.md` | Diagram aliran data, state model, kontrak modul, pilihan viewer dan fallback. |
| `docs/UI-UX.md` | Wireframe desktop/mobile, interaksi, keyboard/touch, state UI, error, aksesibilitas. |
| `docs/ALGORITHMS.md` | Definisi metode LBL/CFOP, invariant tahap, skema data kasus, pengenalan pola, notasi, shortcut, sumber dan lisensi. |
| `docs/TESTING.md` | Strategi uji, fixture, matriks browser, kriteria verifikasi, prosedur run. |
| `docs/ROADMAP.md` | Milestone, dependensi, prioritas, definisi selesai setiap fase. |
| `docs/DECISIONS.md` | Keputusan arsitektur, alasan, alternatif, risiko, status verifikasi dan pertanyaan terbuka. |
| `docs/HANDOFF.md` | Instruksi pembukaan proyek lokal, tugas pertama Codex, urutan pekerjaan dan checklist serah terima. |
| `AGENTS.md` | Aturan kerja agen pemrograman di root repositori, ringkas dan operasional. |

Bila satu dokumen sudah memadai untuk fase awal, boleh menyederhanakan jumlah file dengan menjaga isi tetap lengkap dan memperbarui referensi antarfile. Namun, `AGENTS.md` dan panduan handoff harus tetap mudah ditemukan. Jangan membuat laporan berulang yang tidak membantu implementasi.

Sertakan daftar sumber teknis yang dapat diperiksa, terutama dokumentasi resmi Vite, Node.js, cubing.js, Three.js jika dipilih, dan referensi algoritma. Catat tanggal pemeriksaan, versi relevan, serta mana yang merupakan hasil pengujian versus informasi dokumentasi. Jangan mengarang nama API, package, versi, atau hasil tes.

## 10. Instruksi minimum untuk AGENTS.md

Masukkan prinsip berikut dalam file root `AGENTS.md` yang nantinya digunakan Codex. Sesuaikan perintah dan path dengan repositori sebenarnya:

1. Baca README, REQUIREMENTS, ARCHITECTURE, ROADMAP, dan keputusan teknis yang relevan sebelum mengubah kode.
2. Mulai dari milestone yang ditetapkan dalam HANDOFF. Kerjakan perubahan kecil yang dapat diuji, bukan seluruh produk sekaligus.
3. Pertahankan aplikasi browser-only tanpa integrasi perangkat keras atau API AI runtime.
4. Jangan menambahkan backend atau dependensi besar tanpa alasan yang terdokumentasi dan persetujuan untuk perubahan ruang lingkup.
5. Pertahankan satu sumber kebenaran state puzzle dan pisahkan logika solver dari renderer.
6. Jangan menggunakan invers scramble atau solver umum sebagai pengganti solver edukatif yang dilabeli LBL/CFOP.
7. Verifikasi algoritma, notasi, kasus dan transisi dengan pengujian; jangan mengarang hasil atau mengabaikan kegagalan tes.
8. Gunakan versi dependensi yang kompatibel dan lockfile; hindari API internal yang tidak stabil tanpa keputusan terdokumentasi.
9. Jalankan pengujian, typecheck dan build yang relevan setelah perubahan; catat perintah serta hasil aktual. Jangan mengklaim telah menjalankan perintah jika belum.
10. Laporkan perubahan file, batasan, keputusan, regresi, dan pekerjaan tersisa. Jangan menghapus atau menimpa pekerjaan pengguna yang tidak berkaitan.
11. Jangan melakukan publikasi, pembelian, atau tindakan eksternal tanpa permintaan eksplisit pemilik proyek.
12. Dokumentasikan perubahan arsitektur yang disetujui dan perbarui spesifikasi yang terdampak.

## 11. Penyiapan lokal untuk Codex (kandidat)

Work perlu menyiapkan panduan yang cocok untuk pemilik proyek dengan pengalaman teknis terbatas. Jelaskan langkah Windows secara singkat dan sediakan pemecahan masalah dasar jika npm atau Node belum ditemukan.

Contoh perintah awal, yang harus diperiksa terhadap dokumentasi dan lingkungan aktual sebelum dipakai:

```powershell
node -v
npm -v
npm create vite@latest rubik-lab -- --template vanilla-ts
cd rubik-lab
npm install
npm install cubing
npm install -D vitest
npm run dev
```

Jangan menjalankan generator proyek di atas folder yang sudah berisi dokumen atau kode tanpa memeriksa potensi overwrite. Jika folder sudah tersedia, pilih prosedur inisialisasi yang mempertahankan isi; misalnya buat scaffold terlebih dahulu kemudian masukkan dokumen handoff. Tetapkan script `test` dan `typecheck` pada `package.json` apabila diperlukan. Periksa kebutuhan versi Node sesuai Vite/cubing.js yang dipilih. Tidak perlu instalasi Git atau library ikon sebagai syarat awal jika belum diperlukan.

Aplikasi produksi harus dapat dibangun dengan perintah build yang didokumentasikan (umumnya `npm run build` pada Vite). Pengguna akhir hanya memerlukan browser; Node.js diperlukan untuk workflow pengembangan yang dipilih, bukan runtime pengguna.

## 12. Keluaran akhir yang diharapkan dari Work

Selesaikan pekerjaan dengan paket dokumen Markdown yang siap dipindahkan ke VS Code, idealnya berkas terpisah atau arsip ZIP apabila didukung. Sertakan ringkasan:

- Ruang lingkup produk yang disepakati dan fitur yang ditunda.
- Rekomendasi teknologi serta risiko 3D yang sudah/belum terverifikasi.
- Keputusan yang perlu diambil pemilik proyek sebelum implementasi terkait.
- Instruksi pertama untuk Codex, milestone berikutnya, dan cara memeriksa keberhasilan.
- Daftar berkas yang benar-benar dihasilkan, sumber rujukan, keterbatasan, serta apa yang belum dikerjakan.

Jangan berhenti pada deskripsi konseptual; hasil harus berupa spesifikasi yang operasional. Jangan menunggu seluruh keputusan kosmetik untuk merancang bagian teknis yang tidak terpengaruh. Untuk informasi yang belum tersedia, gunakan asumsi berlabel atau alternatif, dan tanyakan hanya keputusan yang benar-benar menghalangi kemajuan.

---

## Pesan awal yang dapat digunakan setelah mengunggah brief ke Work

> Gunakan `Rubik_Lab_Work_Instructions.md` sebagai brief utama proyek. Siapkan rancangan produk dan paket handoff Markdown untuk Codex di VS Code. Mulai dengan verifikasi kelayakan viewer cubing.js/TwistyPlayer, arsitektur state dan interaksi desktop/mobile, lalu spesifikasi dua metode penyelesaian (LBL dan CFOP). Jangan menganggap API yang belum diuji tersedia. Jika perlu, rancang spike teknis sebagai milestone pertama Codex. Pertahankan batasan browser-only, tanpa backend, tanpa perangkat keras, tanpa aset 3D manual, dan tanpa AI saat runtime. Bedakan keputusan final, usulan, dan ketidakpastian teknis. Hasilkan dokumen yang dapat aku unduh dan masukkan ke folder proyek lokal.
