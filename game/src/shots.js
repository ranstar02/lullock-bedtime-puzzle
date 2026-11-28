// Lullock — pementasan deterministik untuk screenshot: dari keadaan segar,
// majukan simulasi sejumlah langkah tetap dengan seed tetap, untuk tiga
// adegan bernama start, play, dan end. Game membaca parameter query shot
// dan seed dari URL dan menampilkan adegan itu.
import { CONFIG } from './config.js';
import { angleDiff, createWorld, petalAngle, starAngle, stepWorld } from './world.js';

// Satu langkah simulasi berdurasi tetap, supaya hasil pentas selalu sama.
const STEP = 1 / 60;

function settlePetal(world, index) {
  // Putar cincin pelan-pelan sampai kelopak index tepat di bintangnya,
  // lalu biarkan stepWorld menguncinya. Maksimal 40 detik simulasi.
  for (let step = 0; step < 2400; step++) {
    const diff = angleDiff(starAngle(index), petalAngle(world, index));
    if (Math.abs(diff) < 0.001) break;
    const move = Math.max(-0.01, Math.min(0.01, diff));
    world.targetAngle += move;
    stepWorld(world, STEP);
    if (world.locked[index]) break;
  }
  // Biarkan kilau dan redup mereda ke keadaan tenang.
  for (let step = 0; step < 240; step++) stepWorld(world, STEP);
}

export function stageShot(world, shot) {
  if (shot === 'start') {
    // Layar pembuka setelah beberapa detik: langit tenang, cincin utuh.
    world.phase = 'title';
    for (let step = 0; step < 180; step++) stepWorld(world, STEP);
    return;
  }
  if (shot === 'play') {
    // Tengah sesi: empat kelopak sudah mengunci, suasana sudah meredup.
    world.phase = 'playing';
    for (let i = 0; i < 4; i++) settlePetal(world, i * 2);
    return;
  }
  if (shot === 'end') {
    // Isyarat napas penutup pada suasana paling redup: semua mengunci,
    // lalu napas pertama berjalan setengah jalan.
    world.phase = 'playing';
    for (let i = 0; i < CONFIG.petalCount; i++) settlePetal(world, i);
    // Pastikan fase napas tercapai walau satu kelopak bandel.
    world.phase = 'breathing';
    world.breathIndex = 0;
    world.breathPhase = 'in';
    world.breathTime = CONFIG.breathInSeconds * 0.5;
    world.dim = CONFIG.maxDim;
    world.quiet = 1;
    for (let step = 0; step < 30; step++) stepWorld(world, STEP);
    world.breathTime = CONFIG.breathInSeconds * 0.5;
    return;
  }
}

// Membaca ?shot= dan ?seed= dari URL. Mengembalikan null bila bukan pentas.
export function readShotParams() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot !== 'start' && shot !== 'play' && shot !== 'end') return null;
  const seed = Number(params.get('seed') || '1') || 1;
  return { shot, seed };
}

// Dunia segar yang sudah dipentaskan untuk adegan yang diminta.
export function stagedWorld(shot, seed) {
  const world = createWorld(seed);
  stageShot(world, shot);
  return world;
}
