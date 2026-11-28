// Lullock — semua angka yang bisa diatur, di satu tempat.
// Nada permainan: pelan, hangat, tanpa kejutan. Ubah angka di sini saja
// bila ingin sesi terasa lebih lambat atau lebih redup.
export const CONFIG = {
  // Jumlah kelopak lentera pada cincin.
  petalCount: 8,
  // Putaran: kecepatan sudut maksimum cincin, radian per detik.
  // Sengaja kecil — seretan cepat pun hanya jadi putaran pelan.
  maxTurnSpeed: 0.28,
  // Seberapa cepat cincin mengejar sudut target (peredaman).
  turnEase: 2.2,
  // Seretan pointer diterjemahkan ke sudut target dengan pengali ini.
  dragGain: 0.45,
  // Tombol panah: sudut target bergeser sekian radian per detik saat ditahan.
  keyTurnSpeed: 0.22,
  // Toleransi penguncian: kelopak mengunci bila dalam sekian radian dari bintangnya.
  lockTolerance: 0.055,
  // Cincin harus bergerak lebih pelan dari ini (rad/detik) agar kelopak bisa mengunci.
  lockMaxSpeed: 0.12,
  // Peredupan: lapisan gelap maksimum di akhir sesi (0..1).
  maxDim: 0.62,
  // Volume: drone mulai di sini, lalu turun sejauh ini saat semua mengunci.
  droneVolume: 0.05,
  quietVolumeDrop: 0.6,
  // Napas penutup: durasi sekali tarik dan sekali hembus, dalam detik.
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathCount: 3,
  // Ukuran, relatif terhadap sisi pendek layar.
  moonRadius: 0.085,
  ringRadius: 0.30,
  petalLength: 0.075,
  petalWidth: 0.042,
  // Warna.
  skyTop: '#141a3a',
  skyBottom: '#232c52',
  amber: '#f2b25c',
  amberSoft: '#e8c88f',
  moonColor: '#f5eeda',
  starColor: '#cfd6f2',
};
