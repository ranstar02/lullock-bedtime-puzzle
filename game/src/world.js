// Lullock — keadaan puzzle: posisi cincin, kelopak yang sudah mengunci,
// progres sesi, tingkat redup dan tingkat hening. Tidak ada skor, tidak
// ada timer, tidak ada kondisi gagal: hanya putaran yang makin tenang.
import { CONFIG } from './config.js';

// Bilangan acak kecil yang bisa diulang dari seed, supaya screenshot
// deterministik: bintang-bintang di langit selalu di tempat yang sama.
export function seededRandom(seed) {
  let value = seed >>> 0;
  return function next() {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed = 1) {
  const rand = seededRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: rand(),
      y: rand() * 0.85,
      radius: 0.6 + rand() * 1.5,
      twinkle: rand() * Math.PI * 2,
      alpha: 0.25 + rand() * 0.55,
    });
  }
  return {
    phase: 'title', // 'title' | 'playing' | 'breathing' | 'done'
    seed,
    stars,
    // Sudut cincin saat ini dan sudut yang dituju (seretan menggerakkan
    // target; cincin mengejarnya pelan-pelan, tidak pernah melompat).
    ringAngle: Math.PI / 8,
    targetAngle: Math.PI / 8,
    ringSpeed: 0,
    // locked[i] benar bila kelopak i sudah bertemu bintangnya.
    locked: new Array(CONFIG.petalCount).fill(false),
    lockedCount: 0,
    // 0 di awal, 1 saat semua kelopak mengunci. Menggerakkan redup & hening.
    progress: 0,
    dim: 0,
    quiet: 0,
    // Kilau sesaat tiap kelopak mengunci (0..1, memudar sendiri).
    glow: 0,
    glowPetal: -1,
    // Napas penutup.
    breathIndex: 0,
    breathPhase: 'in', // 'in' | 'out'
    breathTime: 0,
    time: 0,
  };
}

// Sudut kelopak i bila cincin berada di sudut ring.
export function petalAngle(world, i) {
  return world.ringAngle + (i * Math.PI * 2) / CONFIG.petalCount;
}

// Bintang penanda kelopak i diam di tempatnya, di cincin luar.
export function starAngle(i) {
  return (i * Math.PI * 2) / CONFIG.petalCount;
}

// Selisih sudut terpendek, selalu di antara -PI dan PI.
export function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

// Satu langkah simulasi. dt dalam detik, dibatasi di pemanggil.
export function stepWorld(world, dt) {
  world.time += dt;
  // Cincin mengejar target dengan kecepatan yang dibatasi: putaran pelan.
  const diff = angleDiff(world.targetAngle, world.ringAngle);
  const wanted = diff * CONFIG.turnEase;
  const capped = Math.max(-CONFIG.maxTurnSpeed, Math.min(CONFIG.maxTurnSpeed, wanted));
  world.ringSpeed = capped;
  world.ringAngle += capped * dt;

  // Kilau penguncian memudar perlahan.
  if (world.glow > 0) world.glow = Math.max(0, world.glow - dt * 0.5);

  if (world.phase === 'playing') {
    // Kelopak mengunci hanya saat cincin bergerak pelan dan tepat bertemu bintangnya.
    for (let i = 0; i < CONFIG.petalCount; i++) {
      if (world.locked[i]) continue;
      if (Math.abs(world.ringSpeed) > CONFIG.lockMaxSpeed) continue;
      if (Math.abs(angleDiff(petalAngle(world, i), starAngle(i))) < CONFIG.lockTolerance) {
        world.locked[i] = true;
        world.lockedCount++;
        world.glow = 1;
        world.glowPetal = i;
        world.onLock?.(i);
      }
    }
    world.progress = world.lockedCount / CONFIG.petalCount;
    // Redup dan hening mengikuti progres, halus tanpa lompatan.
    const targetDim = world.progress * CONFIG.maxDim;
    const targetQuiet = world.progress;
    world.dim += (targetDim - world.dim) * Math.min(1, dt * 0.8);
    world.quiet += (targetQuiet - world.quiet) * Math.min(1, dt * 0.8);
    if (world.lockedCount === CONFIG.petalCount) {
      world.phase = 'breathing';
      world.breathIndex = 0;
      world.breathPhase = 'in';
      world.breathTime = 0;
      world.onComplete?.();
    }
  }

  if (world.phase === 'breathing') {
    world.breathTime += dt;
    const phaseLength =
      world.breathPhase === 'in' ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
    if (world.breathTime >= phaseLength) {
      world.breathTime = 0;
      if (world.breathPhase === 'in') {
        world.breathPhase = 'out';
      } else {
        world.breathPhase = 'in';
        world.breathIndex++;
        if (world.breathIndex >= CONFIG.breathCount) {
          world.phase = 'done';
        }
      }
    }
  }
}

// Mengulang sesi dari awal, cincin kembali ke posisi semula.
export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.stars = world.stars;
  Object.assign(world, fresh);
  world.phase = 'playing';
}
