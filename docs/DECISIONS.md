# Keputusan

- CSS 3D menjadi renderer versi review. Ini memungkinkan interaksi stiker, panah, rotasi kamera, dan penguncian animasi melalui model kepingan sendiri. Spike awal TwistyPlayer berhasil merender di Chromium, dengan setup berlabel eksperimental dan getter alg yang menolak pembacaan langsung. [TwistyPlayer](https://js.cubing.net/cubing/twisty/)
- Klasik memakai urutan cross putih, sudut putih, tengah, cross kuning, muka kuning, posisi sudut, lalu posisi rusuk. CFOP versi review memakai OLL dan PLL dua tahap.
- Mode fisik memakai konfirmasi eksplisit pada setiap gerakan. Autoplay tersedia di mode layar. UI menjaga posisi fisik yang dikonfirmasi terpisah dari permainan layar.
- Kubus fisik acuan memakai warna standar dengan kuning di atas serta hijau di depan. Dengan frame itu, pusat oranye berada di kanan. [Skema standar](https://standards.cubing.net/draft/1/fundamental-cube-terms/)
- Vite 8.4 dan TypeScript menjadi toolchain pengembangan, dengan Node.js 24 untuk tes. File review mengemas build, worker, font dan ikon secara lokal. [Vite](https://vite.dev/guide/)
