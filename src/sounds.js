let audioContext = null;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioContext) {
    audioContext = new AudioContextClass();
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }

  return audioContext;
}

export function playBellSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const frequencies = [880, 1320, 1760];

  frequencies.forEach((frequency, index) => {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, now + index * 0.035);

    gain.gain.setValueAtTime(0.0001, now + index * 0.035);
    gain.gain.exponentialRampToValueAtTime(0.32, now + index * 0.035 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.035 + 1.05);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(now + index * 0.035);
    oscillator.stop(now + index * 0.035 + 1.1);
  });
}

function playDrumHit(ctx) {
  const bufferSize = Math.floor(ctx.sampleRate * 0.08);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }

  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  filter.type = 'bandpass';
  filter.frequency.value = 130;
  filter.Q.value = 1.4;

  gain.gain.setValueAtTime(0.42, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.09);

  source.buffer = buffer;
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start();
}

export function startDrumrollSound() {
  const ctx = getAudioContext();
  if (!ctx) return () => {};

  let speed = 100;
  let active = true;
  let timeoutId = null;

  const loop = () => {
    if (!active) return;
    playDrumHit(ctx);
    speed = Math.max(48, speed - 2);
    timeoutId = window.setTimeout(loop, speed);
  };

  loop();

  return () => {
    active = false;
    if (timeoutId) {
      window.clearTimeout(timeoutId);
    }
  };
}
