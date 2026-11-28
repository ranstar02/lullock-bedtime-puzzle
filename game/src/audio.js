// Lullock — semua suara disintesis dengan WebAudio, tanpa file audio.
// Drone rendah yang lembut, denting lonceng tiap kelopak mengunci, dan
// desah napas yang sangat pelan. Suara baru mulai setelah gestur pertama
// pengguna, dan volumenya turun sedikit demi sedikit seiring sesi meredup.
import { CONFIG } from './config.js';

export function createAudio() {
  let ctx = null;
  let master = null;
  let droneGain = null;
  let muted = false;
  let started = false;

  function ensureContext() {
    if (ctx) return true;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return false;
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    return true;
  }

  // Drone: dua nada sinus yang sedikit berbeda frekuensinya, plus getaran
  // volume yang sangat lambat — hangat dan nyaris tak terasa bergerak.
  function startDrone() {
    droneGain = ctx.createGain();
    droneGain.gain.value = 0;
    droneGain.connect(master);
    const freqs = [110, 110.7, 164.8];
    for (const freq of freqs) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = freq < 120 ? 0.5 : 0.22;
      osc.connect(gain);
      gain.connect(droneGain);
      osc.start();
    }
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.25;
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);
    lfo.start();
    droneGain.gain.linearRampToValueAtTime(CONFIG.droneVolume, ctx.currentTime + 3);
  }

  return {
    // Dipanggil sekali dari gestur pertama pengguna.
    start() {
      if (started) return;
      if (!ensureContext()) return;
      if (ctx.state === 'suspended') void ctx.resume();
      started = true;
      startDrone();
    },
    // Volume mengikuti tingkat hening: makin banyak kelopak mengunci,
    // makin pelan suaranya — halus, tanpa lompatan.
    setQuiet(quiet) {
      if (!ctx || !droneGain) return;
      const target =
        CONFIG.droneVolume * (1 - quiet * CONFIG.quietVolumeDrop);
      droneGain.gain.setTargetAtTime(target, ctx.currentTime, 1.2);
    },
    // Denting lonceng yang sangat pelan: satu nada tinggi dengan
    // harmoniknya, memudar perlahan.
    chime() {
      if (!ctx || !started) return;
      const now = ctx.currentTime;
      const notes = [880, 1318.5];
      for (const freq of notes) {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.05, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);
        osc.connect(gain);
        gain.connect(master);
        osc.start(now);
        osc.stop(now + 2.6);
      }
    },
    // Desah napas yang sangat pelan: derau putih yang disaring lembut.
    breath() {
      if (!ctx || !started) return;
      const now = ctx.currentTime;
      const length = Math.floor(ctx.sampleRate * 1.8);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.02, now + 0.9);
      gain.gain.linearRampToValueAtTime(0, now + 1.8);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
    },
    toggleMute() {
      muted = !muted;
      if (master && ctx) {
        master.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.3);
      }
      return muted;
    },
    isMuted() {
      return muted;
    },
  };
}
