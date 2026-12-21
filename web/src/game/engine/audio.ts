import type { GameEvent } from '../core/events';

const MASTER_VOLUME = 0.22;

export interface GameAudio {
  /** Browsers only allow sound after a tap or key press. Call this from input handlers. */
  unlock(): void;
  play(event: GameEvent): void;
  setMuted(muted: boolean): void;
}

/** Every sound is synthesised, so there are no audio files to load. */
export function createAudio(): GameAudio {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let muted = false;

  function beep(
    freq: number,
    seconds: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
    delay = 0,
  ): void {
    if (!context || !master || muted) return;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(freq, start);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + seconds);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    oscillator.connect(gain).connect(master);
    oscillator.start(start);
    oscillator.stop(start + seconds + 0.03);
  }

  function melody(freqs: readonly number[], seconds: number, type: OscillatorType, volume: number, gap: number): void {
    freqs.forEach((freq, i) => beep(freq, seconds, type, volume, undefined, i * gap));
  }

  function thump(seconds: number, volume: number, cutoff: number): void {
    if (!context || !master || muted) return;
    const length = Math.floor(context.sampleRate * seconds);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(master);
    source.start();
  }

  const sounds: Record<GameEvent['type'], (event: GameEvent) => void> = {
    channelChanged: () => beep(880, 0.05, 'square', 0.3, 620),
    footstep: () => {
      thump(0.1, 0.3, 420);
      beep(70, 0.09, 'sine', 0.35, 52);
    },
    doorOpened: () => {
      thump(0.22, 0.3, 320);
      beep(120, 0.17, 'sine', 0.25, 60);
    },
    caught: () => {
      beep(300, 0.1, 'sawtooth', 0.5, 150);
      beep(190, 0.3, 'sawtooth', 0.45, 80, 0.11);
    },
    nearMiss: () => melody([1180, 1570], 0.09, 'triangle', 0.38, 0.07),
    praised: () => melody([660, 990], 0.1, 'triangle', 0.3, 0.07),
    comboUp: (event) => {
      const high = event.type === 'comboUp' && event.multiplier === 3;
      melody(high ? [1047, 1568] : [784, 1175], 0.1, 'triangle', 0.32, 0.065);
    },
    hotSceneSoon: () => beep(988, 0.05, 'triangle', 0.2),
    hotSceneStarted: () => melody([659, 880, 1175], 0.1, 'square', 0.22, 0.07),
    nightCleared: () => melody([523, 659, 784, 1046], 0.17, 'triangle', 0.4, 0.105),
    gameOver: () => melody([392, 330, 262, 196], 0.24, 'sawtooth', 0.4, 0.145),
  };

  return {
    unlock() {
      if (!context) {
        context = new AudioContext();
        master = context.createGain();
        master.gain.value = MASTER_VOLUME;
        master.connect(context.destination);
      }
      if (context.state === 'suspended') void context.resume();
    },
    play: (event) => sounds[event.type](event),
    setMuted(value) {
      muted = value;
    },
  };
}
