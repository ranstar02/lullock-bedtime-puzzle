[![Lullock bounty](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ranstar02/lullock-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Lullock reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ranstar02/lullock-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — cincin lentera bulan

Lullock adalah puzzle tidur yang pelan: satu sesi, satu cincin berisi delapan
kelopak lentera amber yang mengelilingi bulan kecil yang redup. Pemain memutar
cincin dengan menyeret pakai mouse/sentuh, atau menahan panah kiri/kanan — selalu
pelan, tanpa lompatan. Saat sebuah kelopak tepat bertemu tanda bintangnya,
kelopak itu mengunci dengan lembut: cahayanya menguat sesaat dan terdengar
denting lonceng yang sangat pelan.

Setiap kelopak yang mengunci membuat suasana makin meredup dan makin hening:
lapisan gelap menutupi layar sedikit demi sedikit dan volume suara menurun
sedikit demi sedikit. Tidak ada skor, tidak ada timer, tidak ada kondisi gagal,
tidak ada aksi cepat. Setelah kedelapan kelopak mengunci, puzzle memudar dan
muncul isyarat napas penutup — lingkaran yang membesar dan mengecil perlahan
dengan kata "tarik napas" lalu "hembuskan", tiga napas lambat — lalu satu baris
penutup "selamat tidur" dan tombol "mulai lagi".

Semua suara disintesis di kode dengan WebAudio (drone rendah yang lembut,
denting lonceng, desah napas), tanpa file audio. Semua gambar digambar di
canvas 2D. Tidak ada jaringan sama sekali.

## Cara menjalankan

Layani folder `game/` dengan server statis apa pun, lalu buka `index.html`.
Contoh dengan server bawaan repo ini:

```sh
node serve.ts
# buka http://localhost:8080
```

## Struktur

- `game/index.html` — halaman yang memuat game.
- `game/src/main.js` — bootstrap: memulai game, loop animasi, menghubungkan modul.
- `game/src/config.js` — semua angka yang bisa diatur (kelopak, kecepatan, redup, napas).
- `game/src/world.js` — keadaan puzzle: posisi cincin, kelopak yang mengunci, progres.
- `game/src/input.js` — seretan pointer dan tombol keyboard.
- `game/src/render.js` — semua gambar di canvas.
- `game/src/audio.js` — semua suara sintetis WebAudio.
- `game/src/shots.js` — pementasan deterministik untuk screenshot (`?shot=start|play|end&seed=1`).
- `main.ts` — program penyerahan: menyalin `game/` dan `screenshots/` ke output
  dan menulis `dossier.json`.
- `vendor/makefun-game.ts` — pustaka dossier dari kit make.fun (tidak diubah).
- `shots.json` — daftar tiga screenshot beserta query-nya.

## Lisensi

MIT — lihat `LICENSE`.
