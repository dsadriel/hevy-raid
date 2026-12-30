"use client";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === "closed") {
      sharedCtx = new AudioCtx();
    }
    if (sharedCtx.state === "suspended") {
      void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

function playTone(params: {
  ctx: AudioContext;
  type: OscillatorType;
  startFreq: number;
  endFreq?: number;
  startTime: number;
  duration: number;
  volume?: number;
}) {
  const {
    ctx,
    type,
    startFreq,
    endFreq,
    startTime,
    duration,
    volume = 0.08,
  } = params;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(20, endFreq),
      startTime + duration
    );
  }

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playNoiseBurst(ctx: AudioContext, startTime: number, duration: number, volume = 0.06) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(950, startTime);
  filter.frequency.exponentialRampToValueAtTime(220, startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, startTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + duration + 0.02);
}

/** Crisp punchy hit + swoop for standard workout attacks. */
export function playAttackSfx(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone({ ctx, type: "sawtooth", startFreq: 340, endFreq: 85, startTime: now, duration: 0.14, volume: 0.075 });
    playTone({ ctx, type: "square", startFreq: 165, endFreq: 55, startTime: now + 0.03, duration: 0.12, volume: 0.065 });
    playNoiseBurst(ctx, now + 0.02, 0.09, 0.055);
  } catch {
    // ignore audio failures
  }
}

/** Exciting 3-note ascending square-wave fanfare for PR critical hits. */
export function playCritSfx(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playNoiseBurst(ctx, now, 0.08, 0.06);
    playTone({ ctx, type: "square", startFreq: 523.25, startTime: now, duration: 0.09, volume: 0.08 }); // C5
    playTone({ ctx, type: "square", startFreq: 659.25, startTime: now + 0.08, duration: 0.09, volume: 0.085 }); // E5
    playTone({ ctx, type: "square", startFreq: 1046.5, endFreq: 987.77, startTime: now + 0.16, duration: 0.22, volume: 0.09 }); // C6
    playTone({ ctx, type: "triangle", startFreq: 261.63, endFreq: 130.81, startTime: now, duration: 0.2, volume: 0.07 });
  } catch {
    // ignore audio failures
  }
}

/** Eerie descending debuff arpeggio for Leg Day Curse / boss heal. */
export function playCurseSfx(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [440, 392, 311.13, 233.08]; // A4, G4, Eb4, Bb3
    notes.forEach((freq, i) => {
      playTone({
        ctx,
        type: "sawtooth",
        startFreq: freq,
        endFreq: freq * 0.92,
        startTime: now + i * 0.085,
        duration: 0.16,
        volume: 0.055,
      });
    });
  } catch {
    // ignore audio failures
  }
}

/** Classic 5-note JRPG victory fanfare. */
export function playVictorySfx(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const melody = [
      { freq: 523.25, start: 0.0, dur: 0.11 }, // C5
      { freq: 523.25, start: 0.12, dur: 0.11 }, // C5
      { freq: 523.25, start: 0.24, dur: 0.11 }, // C5
      { freq: 659.25, start: 0.36, dur: 0.22 }, // E5
      { freq: 783.99, start: 0.59, dur: 0.45 }, // G5
    ];
    for (const n of melody) {
      playTone({ ctx, type: "square", startFreq: n.freq, startTime: now + n.start, duration: n.dur, volume: 0.085 });
      playTone({ ctx, type: "triangle", startFreq: n.freq / 2, startTime: now + n.start, duration: n.dur, volume: 0.06 });
    }
  } catch {
    // ignore audio failures
  }
}

/** Subtle retro menu tick. */
export function playClickSfx(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    playTone({ ctx, type: "square", startFreq: 880, endFreq: 660, startTime: now, duration: 0.04, volume: 0.04 });
  } catch {
    // ignore audio failures
  }
}
