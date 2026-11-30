let ctx = null;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
  const c = ac();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, c.currentTime + delay);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + delay + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + delay);
  o.stop(c.currentTime + delay + dur + 0.05);
}

function noise(dur, vol = 0.1, delay = 0) {
  const c = ac();
  if (!c) return;
  const len = c.sampleRate * dur;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  const g = c.createGain();
  g.gain.value = vol;
  src.buffer = buf;
  src.connect(g).connect(c.destination);
  src.start(c.currentTime + delay);
}

export function sfx(name) {
  switch (name) {
    case 'buy': tone(520, 0.12, 'triangle'); tone(780, 0.15, 'triangle', 0.1, 0.06); break;
    case 'sell': tone(420, 0.1, 'triangle'); tone(300, 0.14, 'triangle', 0.1, 0.05); break;
    case 'coin': tone(880, 0.08, 'square', 0.07); tone(1320, 0.1, 'square', 0.06, 0.05); break;
    case 'reroll': noise(0.15, 0.06); tone(600, 0.1, 'sine', 0.08); break;
    case 'upgrade': tone(392, 0.15, 'triangle'); tone(523, 0.15, 'triangle', 0.1, 0.1); tone(659, 0.2, 'triangle', 0.1, 0.2); break;
    case 'attack': noise(0.08, 0.14); tone(180, 0.1, 'sawtooth', 0.1); break;
    case 'death': tone(220, 0.2, 'sawtooth', 0.1); tone(140, 0.3, 'sawtooth', 0.08, 0.08); break;
    case 'spell': tone(700, 0.1, 'sine'); tone(1000, 0.12, 'sine', 0.1, 0.07); tone(1400, 0.15, 'sine', 0.08, 0.14); break;
    case 'heroDmg': tone(110, 0.35, 'sawtooth', 0.16); noise(0.2, 0.12); break;
    case 'win': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, i * 0.13)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'triangle', 0.12, i * 0.16)); break;
    case 'click': tone(600, 0.05, 'sine', 0.06); break;
    case 'golden': [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.2, 'sine', 0.1, i * 0.09)); break;
    default: break;
  }
}
