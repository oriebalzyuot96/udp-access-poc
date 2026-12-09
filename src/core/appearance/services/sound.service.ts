import { SoundCue } from '../enums/sound-cue.enum';

const TONES: Record<SoundCue, { from: number; to: number; duration: number; gain: number }> = {
  [SoundCue.Tick]: { from: 880, to: 660, duration: 0.05, gain: 0.04 },
  [SoundCue.Success]: { from: 660, to: 990, duration: 0.18, gain: 0.05 },
  [SoundCue.Error]: { from: 300, to: 180, duration: 0.22, gain: 0.06 },
};

let context: AudioContext | null = null;

/** Short generated tones; nothing is downloaded. Silent when the browser blocks audio. */
export function playCue(cue: SoundCue): void {
  try {
    context ??= new AudioContext();
    const tone = TONES[cue];
    const now = context.currentTime;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(tone.from, now);
    osc.frequency.exponentialRampToValueAtTime(tone.to, now + tone.duration);
    gain.gain.setValueAtTime(tone.gain, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + tone.duration);
    osc.connect(gain).connect(context.destination);
    osc.start(now);
    osc.stop(now + tone.duration);
  } catch {
    /* audio unavailable */
  }
}
