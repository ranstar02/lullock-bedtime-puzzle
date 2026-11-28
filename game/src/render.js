// Lullock — semua gambar di canvas: langit malam, bintang, bulan, cincin,
// kelopak lentera, lapisan redup, isyarat napas, dan teks. Palet tenang,
// kontras rendah, tanpa kedipan atau kejutan visual.
import { CONFIG } from './config.js';
import { petalAngle, starAngle } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScene(ctx, world, width, height) {
  const unit = Math.min(width, height);
  const cx = width / 2;
  const cy = height / 2;
  const ringR = unit * CONFIG.ringRadius;
  const moonR = unit * CONFIG.moonRadius;

  // Langit malam: gradasi indigo pekat.
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, CONFIG.skyTop);
  sky.addColorStop(1, CONFIG.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  // Bintang-bintang samar, berkelip sangat pelan.
  for (const star of world.stars) {
    const twinkle = 0.75 + 0.25 * Math.sin(world.time * 0.25 + star.twinkle);
    ctx.globalAlpha = star.alpha * twinkle * (1 - world.dim * 0.55);
    ctx.fillStyle = CONFIG.starColor;
    ctx.beginPath();
    ctx.arc(star.x * width, star.y * height, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Bulan kecil yang redup di tengah.
  const moonGlow = ctx.createRadialGradient(cx, cy, moonR * 0.4, cx, cy, moonR * 3.2);
  moonGlow.addColorStop(0, 'rgba(245, 238, 218, 0.16)');
  moonGlow.addColorStop(1, 'rgba(245, 238, 218, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(cx - moonR * 3.2, cy - moonR * 3.2, moonR * 6.4, moonR * 6.4);
  ctx.fillStyle = CONFIG.moonColor;
  ctx.globalAlpha = 0.92 - world.dim * 0.25;
  ctx.beginPath();
  ctx.arc(cx, cy, moonR, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Cincin luar: garis tipis tempat tanda bintang berada.
  ctx.strokeStyle = 'rgba(207, 214, 242, 0.28)';
  ctx.lineWidth = Math.max(1, unit * 0.002);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR + unit * 0.055, 0, Math.PI * 2);
  ctx.stroke();

  // Tanda bintang: satu untuk tiap kelopak, diam di cincin luar.
  for (let i = 0; i < CONFIG.petalCount; i++) {
    const a = starAngle(i);
    const x = cx + Math.cos(a) * (ringR + unit * 0.055);
    const y = cy + Math.sin(a) * (ringR + unit * 0.055);
    const lit = world.locked[i];
    ctx.globalAlpha = lit ? 0.95 : 0.5;
    ctx.fillStyle = lit ? CONFIG.amber : CONFIG.starColor;
    drawStar(ctx, x, y, unit * 0.011, lit ? unit * 0.02 : unit * 0.013);
    ctx.globalAlpha = 1;
  }

  // Cincin kelopak: garis penghubung yang lembut.
  ctx.strokeStyle = 'rgba(232, 200, 143, 0.35)';
  ctx.lineWidth = Math.max(1, unit * 0.003);
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // Kelopak lentera: yang sudah mengunci tinggal diam di bintangnya,
  // yang belum ikut berputar bersama cincin.
  for (let i = 0; i < CONFIG.petalCount; i++) {
    const locked = world.locked[i];
    const a = locked ? starAngle(i) : petalAngle(world, i);
    const x = cx + Math.cos(a) * ringR;
    const y = cy + Math.sin(a) * ringR;
    const isGlow = world.glowPetal === i && world.glow > 0;
    const alpha = locked ? 0.95 : 0.75;
    const len = unit * CONFIG.petalLength * (locked ? 1.12 : 1);
    const wid = unit * CONFIG.petalWidth;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a + Math.PI / 2);
    if (isGlow) {
      ctx.shadowColor = CONFIG.amber;
      ctx.shadowBlur = unit * 0.05 * world.glow;
    } else if (locked) {
      ctx.shadowColor = CONFIG.amber;
      ctx.shadowBlur = unit * 0.012;
    }
    ctx.globalAlpha = alpha;
    const grad = ctx.createLinearGradient(0, -len / 2, 0, len / 2);
    grad.addColorStop(0, CONFIG.amberSoft);
    grad.addColorStop(1, CONFIG.amber);
    ctx.fillStyle = grad;
    roundRect(ctx, -wid / 2, -len / 2, wid, len, wid / 2);
    ctx.fill();
    // Sumbu kecil di tengah kelopak.
    ctx.globalAlpha = alpha * 0.55;
    ctx.fillStyle = '#7a4d1d';
    ctx.fillRect(-Math.max(1, wid * 0.06), -len * 0.3, Math.max(2, wid * 0.12), len * 0.6);
    ctx.restore();
  }
  ctx.globalAlpha = 1;

  // Lapisan gelap: menutupi layar sedikit demi sedikit seiring progres.
  if (world.dim > 0.005) {
    ctx.fillStyle = `rgba(6, 8, 20, ${world.dim.toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
  }

  // Pinggiran layar yang melembut (vignette).
  const vig = ctx.createRadialGradient(cx, cy, unit * 0.3, cx, cy, unit * 0.75);
  vig.addColorStop(0, 'rgba(6, 8, 20, 0)');
  vig.addColorStop(1, 'rgba(6, 8, 20, 0.45)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, width, height);

  if (world.phase === 'breathing' || world.phase === 'done') {
    drawBreathing(ctx, world, width, height, cx, cy, unit);
  }
}

// Bintang empat sudut yang kecil dan lembut.
function drawStar(ctx, x, y, inner, outer) {
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const r = k % 2 === 0 ? outer : inner;
    const a = (k * Math.PI) / 4 - Math.PI / 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// Isyarat napas penutup: lingkaran yang membesar dan mengecil perlahan.
function drawBreathing(ctx, world, width, height, cx, cy, unit) {
  const inhale = world.breathPhase === 'in';
  const phaseLength =
    inhale ? CONFIG.breathInSeconds : CONFIG.breathOutSeconds;
  const t = Math.min(1, world.breathTime / phaseLength);
  // Easing halus: lingkaran membesar saat tarik, mengecil saat hembus.
  const eased = t * t * (3 - 2 * t);
  const progress = inhale ? eased : 1 - eased;
  const baseR = unit * 0.09;
  const maxR = unit * 0.19;
  const radius = baseR + (maxR - baseR) * progress;

  ctx.strokeStyle = 'rgba(232, 200, 143, 0.85)';
  ctx.lineWidth = Math.max(1.5, unit * 0.003);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(242, 178, 92, 0.12)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f5eeda';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = Math.round(unit * 0.045);
  ctx.font = `300 ${fontSize}px Georgia, 'Times New Roman', serif`;
  if (world.phase === 'breathing') {
    const label = inhale ? 'tarik napas' : 'hembuskan';
    ctx.fillText(label, cx, cy - unit * 0.26);
    const small = Math.round(unit * 0.02);
    ctx.font = `300 ${small}px Georgia, 'Times New Roman', serif`;
    ctx.globalAlpha = 0.7;
    ctx.fillText(`napas ${Math.min(world.breathIndex + 1, CONFIG.breathCount)} dari ${CONFIG.breathCount}`, cx, cy + unit * 0.26);
    ctx.globalAlpha = 1;
  } else {
    ctx.fillText('selamat tidur', cx, cy - unit * 0.26);
  }
}
