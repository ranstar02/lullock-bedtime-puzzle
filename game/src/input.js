// Lullock — seretan pointer dan tombol keyboard. Satu-satunya cara memutar
// cincin: seret perlahan, atau tahan panah kiri/kanan. Tidak ada aksi cepat.
import { CONFIG } from './config.js';

// Menghubungkan canvas ke dunia. onFirstGesture dipanggil sekali, saat
// gestur pertama pengguna — di situlah suara boleh mulai (aturan autoplay).
export function attachInput(canvas, world, onFirstGesture) {
  let dragging = false;
  let lastPointerAngle = 0;
  let gestureStarted = false;
  let leftHeld = false;
  let rightHeld = false;

  function center() {
    const rect = canvas.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }

  function pointerAngle(event) {
    const c = center();
    return Math.atan2(event.clientY - c.y, event.clientX - c.x);
  }

  function firstGesture() {
    if (gestureStarted) return;
    gestureStarted = true;
    onFirstGesture?.();
  }

  canvas.addEventListener('pointerdown', (event) => {
    firstGesture();
    if (world.phase !== 'playing') return;
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging || world.phase !== 'playing') return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    // Seretan cepat tetap jadi target yang pelan: cincin mengejarnya
    // dengan kecepatan maksimum yang rendah (lihat stepWorld).
    world.targetAngle += delta * CONFIG.dragGain;
    lastPointerAngle = angle;
  });

  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      firstGesture();
      if (event.key === 'ArrowLeft') leftHeld = true;
      else rightHeld = true;
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') leftHeld = false;
    if (event.key === 'ArrowRight') rightHeld = false;
  });

  // Dipanggil tiap frame dari loop utama: panah yang ditahan menggeser
  // target sedikit demi sedikit, selalu pelan.
  return {
    update(dt) {
      if (world.phase !== 'playing') return;
      if (leftHeld) world.targetAngle -= CONFIG.keyTurnSpeed * dt;
      if (rightHeld) world.targetAngle += CONFIG.keyTurnSpeed * dt;
    },
  };
}
