// Lullock — bootstrap: memulai game, loop animasi, menghubungkan semua modul.
// Satu sesi = satu puzzle berputar yang lambat, makin redup dan makin hening,
// ditutup isyarat napas. Tanpa skor, tanpa timer, tanpa kondisi gagal.
import { CONFIG } from './config.js';
import { attachInput } from './input.js';
import { drawScene } from './render.js';
import { createAudio } from './audio.js';
import { createWorld, resetWorld, stepWorld } from './world.js';
import { readShotParams, stagedWorld } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const titleOverlay = document.getElementById('title');
const startButton = document.getElementById('start-button');
const restartButton = document.getElementById('restart-button');
const muteButton = document.getElementById('mute-button');
const hint = document.getElementById('hint');

const shot = readShotParams();
let world = shot ? stagedWorld(shot.shot, shot.seed) : createWorld(1);
const audio = createAudio();

let lastLocked = 0;
world.onLock = () => {
  audio.chime();
};
world.onComplete = () => {
  audio.breath();
};

// Menyesuaikan ukuran canvas dengan jendela, tetap tajam di layar retina.
function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * ratio);
  canvas.height = Math.floor(window.innerHeight * ratio);
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const input = attachInput(canvas, world, () => audio.start());

function showTitle(show) {
  titleOverlay.classList.toggle('hidden', !show);
}

function showRestart(show) {
  restartButton.classList.toggle('hidden', !show);
}

startButton.addEventListener('click', () => {
  audio.start();
  world.phase = 'playing';
  showTitle(false);
  hint.classList.remove('hidden');
});

restartButton.addEventListener('click', () => {
  audio.start();
  resetWorld(world);
  world.onLock = () => audio.chime();
  world.onComplete = () => audio.breath();
  lastLocked = 0;
  showRestart(false);
  hint.classList.remove('hidden');
});

muteButton.addEventListener('click', () => {
  const muted = audio.toggleMute();
  muteButton.textContent = muted ? 'suara: mati' : 'suara: hidup';
  muteButton.setAttribute('aria-pressed', String(muted));
});

// Loop animasi: langkah simulasi dibatasi supaya tab yang lama diam
// tidak melompat; gambar selalu mengikuti keadaan dunia.
let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  input.update(dt);
  stepWorld(world, dt);
  if (world.lockedCount !== lastLocked) {
    lastLocked = world.lockedCount;
  }
  audio.setQuiet(world.quiet);
  drawScene(ctx, world, window.innerWidth, window.innerHeight);
  if (world.phase === 'done') {
    showRestart(true);
    hint.classList.add('hidden');
  }
  requestAnimationFrame(frame);
}

// Pentas screenshot: layar pembuka tetap terlihat, tombol mulai tetap ada.
if (shot) {
  showTitle(shot.shot === 'start');
  showRestart(false);
  hint.classList.add('hidden');
  if (shot.shot !== 'start') {
    // Adegan tengah dan akhir: judul sudah lewat.
    showTitle(false);
  }
}

requestAnimationFrame(frame);
