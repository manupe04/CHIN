/** Efectos de sonido generados por código, sin archivos de audio. */
let ctx: AudioContext | null = null;
let volume = 0.7;

export function setVolume(v: number) {
  volume = v;
}

function audio(): AudioContext | null {
  if (volume <= 0) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(freq: number, at: number, dur: number, type: OscillatorType = 'sine', gain = 0.2, slide = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain * volume, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(at: number, dur: number, gain = 0.25, freq = 2400) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + at;
  const buf = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const src = ac.createBufferSource();
  src.buffer = buf;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain * volume;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t0);
}

export type Sfx = 'card' | 'rival' | 'draw' | 'reject' | 'chin' | 'bad' | 'flip' | 'power' | 'tick' | 'go' | 'win' | 'lose' | 'click';

export function sfx(name: Sfx) {
  switch (name) {
    case 'card':
      noise(0, 0.07, 0.35, 2600);
      tone(220, 0, 0.06, 'triangle', 0.12);
      break;
    case 'rival':
      noise(0, 0.07, 0.22, 1700);
      break;
    case 'draw':
      noise(0, 0.05, 0.16, 3600);
      break;
    case 'flip':
      noise(0, 0.09, 0.3, 1900);
      noise(0.07, 0.09, 0.3, 2300);
      break;
    case 'reject':
      tone(150, 0, 0.14, 'sawtooth', 0.12, -50);
      break;
    case 'chin':
      [660, 880, 1320].forEach((f, i) => tone(f, i * 0.05, 0.5, 'triangle', 0.2));
      break;
    case 'bad':
      tone(300, 0, 0.3, 'sawtooth', 0.14, -140);
      tone(220, 0.12, 0.4, 'sawtooth', 0.12, -120);
      break;
    case 'power':
      tone(520, 0, 0.12, 'square', 0.07, 380);
      tone(1040, 0.09, 0.25, 'triangle', 0.14);
      break;
    case 'tick':
      tone(700, 0, 0.07, 'square', 0.07);
      break;
    case 'go':
      tone(1050, 0, 0.22, 'square', 0.09);
      break;
    case 'win':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.12, 0.45, 'triangle', 0.2));
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.5, 'triangle', 0.18));
      break;
    case 'click':
      tone(900, 0, 0.04, 'triangle', 0.08);
      break;
  }
}
