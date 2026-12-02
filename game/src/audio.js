// Tiny WebAudio synth: every sound is a short oscillator blip, made up on the
// spot — no audio files, no network. M toggles it; it starts on the first
// user gesture, as browsers require.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = undefined;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context ?? null;
  }

  function blip(frequency, duration, type, gain) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const amp = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    oscillator.connect(amp);
    amp.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() { return muted; },
    catchLetter(golden) {
      blip(golden ? 880 : 620, 0.12, 'sine', 0.12);
      if (golden) blip(1320, 0.18, 'sine', 0.1);
    },
    wordComplete() {
      blip(523, 0.12, 'triangle', 0.14);
      blip(659, 0.12, 'triangle', 0.14);
      blip(784, 0.22, 'triangle', 0.14);
    },
    splash() {
      blip(180, 0.25, 'sawtooth', 0.08);
    },
    gameOver() {
      blip(392, 0.2, 'triangle', 0.12);
      blip(311, 0.2, 'triangle', 0.12);
      blip(233, 0.4, 'triangle', 0.12);
    },
  };
}
