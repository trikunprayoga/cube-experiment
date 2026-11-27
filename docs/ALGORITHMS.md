# Algoritma

Kedua metode memakai model kepingan yang sama. Metrik HTM menghitung putaran 90° dan 180° sebagai satu gerakan untuk setiap sisi. Mesin menerima R, L, U, D, F, B, beserta prime dan double. Scramble memilih 20 gerakan tanpa menggunakan sumbu yang sama berturut-turut. Perbandingan memakai snapshot awal yang disimpan di rencana solusi.

| Metode | Tahap | Cara memilih putaran |
|---|---|---|
| Klasik | Cross putih | Tempatkan rusuk putih satu per satu sembari memulihkan rusuk yang sudah cocok pada akhir setiap bagian. |
| Klasik | Sudut putih | Uji rangkaian pendek dan penyesuaian U untuk memasukkan sudut sambil menjaga cross dan sudut yang sudah cocok. |
| Klasik | Lapisan tengah | Pilih sisipan kanan atau kiri, varian rotasi notasi dan setup U. Keluarkan rusuk terjebak bila diperlukan. |
| Klasik | Cross kuning → sisi kuning | Kenali pola rusuk. Gunakan varian pemutar rusuk dan Sune untuk orientasi sudut. |
| Klasik | Sudut kuning → rusuk terakhir | Pakai T-perm dan siklus rusuk agar setiap warna samping cocok dengan pusat. |
| CFOP 2-look | Cross → F2L | Cari cross bersama dengan tabel jarak. Cari sisipan dari posisi aktual sudut dan rusuk. Dahulukan pasangan yang dapat dipasang dengan putaran lebih sedikit dalam pilihan yang diuji. |
| CFOP 2-look | OLL dua tahap | Kenali rusuk kuning, lalu cocokkan salah satu dari tujuh pola sudut serta penyesuaian posisi. |
| CFOP 2-look | PLL dua tahap | Cocokkan sudut menggunakan T/Y, lalu rusuk memakai siklus tiga rusuk, H atau Z. |

Tabel cross adalah BFS mundur dari target dalam proyeksi satu sampai empat rusuk. Untuk sasaran lain, pencarian berbiaya per jumlah putaran memakai proyeksi kepingan yang relevan dan makro tahap. Markah sisi dilihat dari frame tetap. Varian notasi dihasilkan melalui pemetaan muka sekitar sumbu vertikal, tanpa meminta pengguna memutar seluruh kubus. Rangkaian F2L disederhanakan hanya di dalam bagian yang sama. Invariant tahap diuji di batas rangkaian. Hasil solver divalidasi kembali dengan mesin sebelum ditampilkan.

Penanda shortcut menjelaskan kasus yang benar-benar terpilih. Angka penghematan F2L membandingkan penanganan pasangan saat itu dengan pasangan pertama dalam urutan tetap. Angka ini tidak menyatakan optimalitas untuk seluruh solusi. Tahap yang sudah sesuai mendapat rangkaian kosong.

Rujukan teknik dan kasus. [Layer by Layer](https://jperm.net/3x3), [CFOP 2-look](https://jperm.net/3x3/cfop/ll), [H-perm](https://www.speedsolving.com/wiki/index.php?title=User%3AStux%2FCFOP_PLL_Sheet), dan [Z-perm](https://cubeathon.com/learn/academy?node=pll-z)
