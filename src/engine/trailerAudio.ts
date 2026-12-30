import type { TrailerAudioSpec } from '../types';

const SCALES: Record<TrailerAudioSpec['scale'], number[]> = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class TrailerAudioEngine {
  private ctx: AudioContext | null = null;

  public start(spec: TrailerAudioSpec, durationSec: number) {
    this.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.45, ctx.currentTime);
    master.connect(ctx.destination);

    const now = ctx.currentTime;
    const scaleNotes = SCALES[spec.scale] ?? SCALES.minor;
    const beatSec = 60 / spec.bpm;

    // 1. Deep cinematic chord pad across 4 sections
    const sectionDur = durationSec / spec.chordProgression.length;
    spec.chordProgression.forEach((degree, idx) => {
      const start = now + idx * sectionDur;
      const rootOffset = scaleNotes[degree % scaleNotes.length];
      const thirdOffset = scaleNotes[(degree + 2) % scaleNotes.length];
      const fifthOffset = scaleNotes[(degree + 4) % scaleNotes.length];

      [spec.rootMidi + rootOffset, spec.rootMidi + 12 + thirdOffset, spec.rootMidi + 12 + fifthOffset].forEach(
        (midi, voiceIdx) => {
          const osc = ctx.createOscillator();
          const filter = ctx.createBiquadFilter();
          const gain = ctx.createGain();

          osc.type = voiceIdx === 0 ? 'sawtooth' : 'triangle';
          osc.frequency.setValueAtTime(midiToFreq(midi), start);

          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(voiceIdx === 0 ? 320 : 680, start);

          gain.gain.setValueAtTime(0.001, start);
          gain.gain.linearRampToValueAtTime(voiceIdx === 0 ? 0.18 : 0.09, start + 0.25);
          gain.gain.setValueAtTime(voiceIdx === 0 ? 0.18 : 0.09, start + sectionDur - 0.15);
          gain.gain.exponentialRampToValueAtTime(0.001, start + sectionDur);

          osc.connect(filter);
          filter.connect(gain);
          gain.connect(master);

          osc.start(start);
          osc.stop(start + sectionDur + 0.05);
        },
      );
    });

    // 2. Rhythmic bass / drum pulse
    const totalBeats = Math.floor(durationSec / beatSec);
    for (let b = 0; b < totalBeats; b++) {
      const t = now + b * beatSec;
      const sectionIdx = Math.min(
        spec.chordProgression.length - 1,
        Math.floor((b * beatSec) / sectionDur),
      );
      const degree = spec.chordProgression[sectionIdx];
      const bassMidi = spec.rootMidi + scaleNotes[degree % scaleNotes.length];

      // Bass pulse on every beat
      if (spec.drumStyle !== 'ambient-swell' || b % 2 === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = spec.drumStyle === 'synthwave' ? 'sawtooth' : 'sine';
        osc.frequency.setValueAtTime(midiToFreq(bassMidi), t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + beatSec * 0.75);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + beatSec * 0.8);
      }

      // Kick drum on downbeats
      if (b % 2 === 0 || spec.drumStyle === 'epic-taiko') {
        this.triggerKick(ctx, master, t);
      }
    }

    // 3. Tension riser leading into Title Reveal (~5.35s)
    if (spec.hasRiser) {
      const riserStart = now + 3.4;
      const riserEnd = now + 5.35;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, riserStart);
      osc.frequency.exponentialRampToValueAtTime(660, riserEnd);
      g.gain.setValueAtTime(0.001, riserStart);
      g.gain.linearRampToValueAtTime(0.14, riserEnd - 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, riserEnd + 0.05);
      osc.connect(g);
      g.connect(master);
      osc.start(riserStart);
      osc.stop(riserEnd + 0.08);
    }

    // 4. Thunder & blast impacts on scene cuts
    spec.impactTimes.forEach((sec, idx) => {
      const t = now + sec;
      this.triggerImpact(ctx, master, t, spec.hasThunder && idx === spec.impactTimes.length - 1);
    });

    // Fade out at very end
    master.gain.setValueAtTime(0.45, now + durationSec - 0.6);
    master.gain.linearRampToValueAtTime(0.001, now + durationSec);
  }

  private triggerKick(ctx: AudioContext, dest: AudioNode, time: number) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(36, time + 0.14);
    g.gain.setValueAtTime(0.35, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private triggerImpact(ctx: AudioContext, dest: AudioNode, time: number, heavyThunder: boolean) {
    // Sub boom
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavyThunder ? 150 : 110, time);
    osc.frequency.exponentialRampToValueAtTime(28, time + (heavyThunder ? 1.1 : 0.45));
    g.gain.setValueAtTime(heavyThunder ? 0.55 : 0.35, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + (heavyThunder ? 1.2 : 0.5));
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + 1.25);

    // Filtered noise burst (blast / thunder crackle)
    const bufferSize = Math.floor(ctx.sampleRate * (heavyThunder ? 1.3 : 0.4));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * (heavyThunder ? 0.38 : 0.12)));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(heavyThunder ? 900 : 600, time);
    filter.frequency.exponentialRampToValueAtTime(140, time + (heavyThunder ? 1.1 : 0.35));

    const ng = ctx.createGain();
    ng.gain.setValueAtTime(heavyThunder ? 0.45 : 0.25, time);
    ng.gain.exponentialRampToValueAtTime(0.001, time + (heavyThunder ? 1.25 : 0.4));

    noise.connect(filter);
    filter.connect(ng);
    ng.connect(dest);
    noise.start(time);
  }

  public stop() {
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
  }
}
