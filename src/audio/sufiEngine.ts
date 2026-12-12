import {
  type CustomEqBands,
  type MaqamId,
  type NatureBedId,
  type StemLevels,
  getMaqamById,
} from "@/data/khalwahData";

export interface SufiEngineConfig {
  maqam: MaqamId;
  bpm: number;
  modHz: number; // Subtle theta/alpha amplitude breath (4.5 - 14 Hz)
  stems: StemLevels;
  natureLevels: Record<NatureBedId, number>;
  customEq: CustomEqBands;
  hrvSwellEnabled: boolean;
  breathCycleSec: number;
  spatialEnabled: boolean;
  warmth: number; // 0..100
  volume: number; // 0..1
  muted: boolean;
  silentStillness: boolean; // True Sukun tail: dissolves smoothly into pure silence
  variationSeed: number;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createHallReverb(ctx: AudioContext, seconds = 3.8, decay = 2.7): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const env = Math.pow(1 - t, decay) * Math.min(1, i / (sr * 0.03));
      const w = Math.random() * 2 - 1;
      lp = lp * 0.68 + w * 0.32;
      out[i] = lp * env * 0.42;
    }
  }
  return buf;
}

function createNatureBuffer(
  ctx: AudioContext,
  kind: NatureBedId,
  seconds = 7
): AudioBuffer {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const fade = Math.floor(sr * 0.4);
  const buf = ctx.createBuffer(2, len, sr);

  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    const raw = new Float32Array(len + fade);

    if (kind === "stream" || kind === "hearth") {
      let last = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = Math.random() * 2 - 1;
        last = (last + (kind === "hearth" ? 0.018 : 0.025) * w) / 1.022;
        raw[i] = last * 2.8;
      }
      if (kind === "hearth") {
        for (let c = 0; c < 48; c++) {
          const pos = Math.floor(Math.random() * (len - 1200));
          const clen = 90 + Math.floor(Math.random() * 320);
          const amp = 0.03 + Math.random() * 0.07;
          for (let k = 0; k < clen && pos + k < raw.length; k++) {
            raw[pos + k] += (Math.random() * 2 - 1) * Math.exp(-k / 42) * amp;
          }
        }
      }
    } else {
      // Pink 1/f base for Courtyard Rain & Desert Night Wind
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < raw.length; i++) {
        const w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179;
        b1 = 0.99332 * b1 + w * 0.0750759;
        b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856;
        b4 = 0.55 * b4 + w * 0.5329522;
        b5 = -0.7616 * b5 - w * 0.016898;
        raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.05;
        b6 = w * 0.115926;
      }
      if (kind === "courtyard-rain") {
        for (let d = 0; d < 40; d++) {
          const start = Math.floor(Math.random() * (len - 3600));
          const freq = 900 + Math.random() * 1300;
          const amp = 0.02 + Math.random() * 0.03;
          for (let k = 0; k < 1600 && start + k < raw.length; k++) {
            raw[start + k] +=
              Math.sin((2 * Math.PI * freq * k) / sr) * Math.exp(-k / 240) * amp;
          }
        }
      }
    }

    for (let i = 0; i < len; i++) {
      if (i < fade) {
        const a = i / fade;
        out[i] = raw[i] * a + raw[len + i] * (1 - a);
      } else {
        out[i] = raw[i];
      }
    }
  }
  return buf;
}

function makeLoopSeamless(ctx: AudioContext, src: AudioBuffer): AudioBuffer {
  const sr = src.sampleRate;
  const fade = Math.min(Math.floor(sr * 1.1), Math.floor(src.length * 0.15));
  if (fade < 128 || src.length <= fade * 2) return src;
  const newLen = src.length - fade;
  const out = ctx.createBuffer(src.numberOfChannels, newLen, sr);
  for (let ch = 0; ch < src.numberOfChannels; ch++) {
    const inp = src.getChannelData(ch);
    const outp = out.getChannelData(ch);
    for (let i = 0; i < newLen; i++) {
      if (i < fade) {
        const t = i / fade;
        outp[i] =
          inp[i] * Math.sin(t * Math.PI * 0.5) +
          inp[newLen + i] * Math.cos(t * Math.PI * 0.5);
      } else {
        outp[i] = inp[i];
      }
    }
  }
  return out;
}

export class SufiAudioEngine {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private config: SufiEngineConfig;

  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private reverb: ConvolverNode | null = null;
  private warmthFilter: BiquadFilterNode | null = null;

  // Breath-synced Vagal / HRV Swell + Subtle Entrainment Gate
  private hrvLfo: OscillatorNode | null = null;
  private hrvDepth: GainNode | null = null;
  private hrvBus: GainNode | null = null;

  private amLfo: OscillatorNode | null = null;
  private amDepth: GainNode | null = null;
  private amGate: GainNode | null = null;

  private spatialDepth: GainNode | null = null;

  // 4 Live Sama' Stems
  private droneBus: GainNode | null = null;
  private neyBus: GainNode | null = null;
  private oudBus: GainNode | null = null;
  private dafBus: GainNode | null = null;

  // Continuous Tanpura & Airy Ney Drone Oscillators (retune cleanly to any Maqam)
  private oscSub: OscillatorNode | null = null;
  private oscRoot: OscillatorNode | null = null;
  private oscFifth: OscillatorNode | null = null;
  private oscOctave: OscillatorNode | null = null;
  private neyAirFilter: BiquadFilterNode | null = null;

  // Offline Nature Sanctuary Beds
  private natureGains: Partial<Record<NatureBedId, GainNode>> = {};
  private natureStarted = new Set<NatureBedId>();

  // Custom Local Audio 3-Band Isolator
  private customBuf: AudioBuffer | null = null;
  private customSrc: AudioBufferSourceNode | null = null;
  private customMaster: GainNode | null = null;
  private customLow: GainNode | null = null;
  private customMid: GainNode | null = null;
  private customHigh: GainNode | null = null;

  private timerId: number | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private activeNodes = new Set<AudioScheduledSourceNode>();

  constructor(initial: SufiEngineConfig) {
    this.config = { ...initial };
  }

  private initGraph() {
    if (this.ctx) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -15;
    comp.knee.value = 20;
    comp.ratio.value = 3.2;

    const master = ctx.createGain();
    master.gain.value = 0.0001;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.85;

    comp.connect(master);
    master.connect(analyser);
    analyser.connect(ctx.destination);

    this.compressor = comp;
    this.masterGain = master;
    this.analyser = analyser;

    // Warm stone-khanqah hall reverb
    const reverb = ctx.createConvolver();
    reverb.buffer = createHallReverb(ctx, 3.9, 2.6);
    const reverbWet = ctx.createGain();
    reverbWet.gain.value = 0.44;
    reverb.connect(reverbWet);
    reverbWet.connect(comp);
    this.reverb = reverb;

    // Gentle Warmth low-pass & Breath Swell bus
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = "lowpass";
    warmthFilter.Q.value = 0.65;
    warmthFilter.frequency.value = this.computeCutoff();

    const amGate = ctx.createGain();
    amGate.gain.value = 0.9;
    const amLfo = ctx.createOscillator();
    amLfo.type = "sine";
    amLfo.frequency.value = Math.max(0.5, this.config.modHz);
    const amDepth = ctx.createGain();
    amDepth.gain.value = 0.1;
    amLfo.connect(amDepth);
    amDepth.connect(amGate.gain);
    amLfo.start();

    const hrvBus = ctx.createGain();
    hrvBus.gain.value = 1.0;
    const hrvLfo = ctx.createOscillator();
    hrvLfo.type = "sine";
    hrvLfo.frequency.value = 1 / Math.max(5, this.config.breathCycleSec);
    const hrvDepth = ctx.createGain();
    hrvDepth.gain.value = 0;
    hrvLfo.connect(hrvDepth);
    hrvDepth.connect(hrvBus.gain);
    hrvLfo.start();

    const panner = ctx.createStereoPanner();
    const spatialOsc = ctx.createOscillator();
    spatialOsc.type = "sine";
    spatialOsc.frequency.value = 0.055;
    const spatialDepth = ctx.createGain();
    spatialDepth.gain.value = this.config.spatialEnabled ? 0.22 : 0;
    spatialOsc.connect(spatialDepth);
    spatialDepth.connect(panner.pan);
    spatialOsc.start();

    warmthFilter.connect(amGate);
    amGate.connect(hrvBus);
    hrvBus.connect(panner);
    panner.connect(comp);
    hrvBus.connect(reverb);

    this.warmthFilter = warmthFilter;
    this.amGate = amGate;
    this.amLfo = amLfo;
    this.amDepth = amDepth;
    this.hrvBus = hrvBus;
    this.hrvLfo = hrvLfo;
    this.hrvDepth = hrvDepth;
    this.spatialDepth = spatialDepth;

    // 4 Sama' Stem Buses
    const droneBus = ctx.createGain();
    droneBus.gain.value = this.config.stems.drone;
    droneBus.connect(hrvBus); // Sub-drone stays pure & warm without harsh AM chopping

    const neyBus = ctx.createGain();
    neyBus.gain.value = this.config.stems.ney;
    neyBus.connect(warmthFilter);

    const oudBus = ctx.createGain();
    oudBus.gain.value = this.config.stems.oud;
    oudBus.connect(warmthFilter);

    const dafBus = ctx.createGain();
    dafBus.gain.value = this.config.stems.daf;
    dafBus.connect(comp);
    dafBus.connect(reverb);

    this.droneBus = droneBus;
    this.neyBus = neyBus;
    this.oudBus = oudBus;
    this.dafBus = dafBus;

    // Continuous Tanpura Drone (Sub + Root + Pure Fifth + Soft Octave)
    const m = getMaqamById(this.config.maqam);
    const rootHz = midiToFreq(m.rootMidi);

    const droneLp = ctx.createBiquadFilter();
    droneLp.type = "lowpass";
    droneLp.frequency.value = 540;
    droneLp.connect(droneBus);

    const makeVoice = (freq: number, type: OscillatorType, gainVal: number) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gainVal;
      osc.connect(g);
      g.connect(droneLp);
      osc.start();
      return osc;
    };

    this.oscSub = makeVoice(rootHz * 0.5, "sine", 0.24);
    this.oscRoot = makeVoice(rootHz, "triangle", 0.14);
    this.oscFifth = makeVoice(rootHz * 1.4983, "sine", 0.13);
    this.oscOctave = makeVoice(rootHz * 2.0, "sine", 0.04);

    // Subtle Continuous Airy Ney Breath Bed (band-passed pink air pitched to Maqam octave)
    const airBuf = createNatureBuffer(ctx, "desert-wind", 6);
    const airSrc = ctx.createBufferSource();
    airSrc.buffer = airBuf;
    airSrc.loop = true;
    const neyAirFilter = ctx.createBiquadFilter();
    neyAirFilter.type = "bandpass";
    neyAirFilter.frequency.value = rootHz * 2.0;
    neyAirFilter.Q.value = 7.5;
    const airGain = ctx.createGain();
    airGain.gain.value = 0.14;
    airSrc.connect(neyAirFilter);
    neyAirFilter.connect(airGain);
    airGain.connect(neyBus);
    airSrc.start();
    this.neyAirFilter = neyAirFilter;

    // Nature Sanctuary Gains
    const natureKinds: NatureBedId[] = [
      "courtyard-rain",
      "desert-wind",
      "stream",
      "hearth",
    ];
    for (const nk of natureKinds) {
      const g = ctx.createGain();
      g.gain.value = 0.0001;
      g.connect(hrvBus);
      this.natureGains[nk] = g;
    }

    // Custom Local Audio 3-Band Stem Processor
    const cMaster = ctx.createGain();
    cMaster.gain.value = this.config.stems.custom;

    const cLowF = ctx.createBiquadFilter();
    cLowF.type = "lowpass";
    cLowF.frequency.value = 250;
    const cLowG = ctx.createGain();
    cLowG.gain.value = this.config.customEq.low;

    const cMidHP = ctx.createBiquadFilter();
    cMidHP.type = "highpass";
    cMidHP.frequency.value = 250;
    const cMidLP = ctx.createBiquadFilter();
    cMidLP.type = "lowpass";
    cMidLP.frequency.value = 2400;
    const cMidG = ctx.createGain();
    cMidG.gain.value = this.config.customEq.mid;

    const cHighF = ctx.createBiquadFilter();
    cHighF.type = "highpass";
    cHighF.frequency.value = 2400;
    const cHighG = ctx.createGain();
    cHighG.gain.value = this.config.customEq.high;

    cMaster.connect(cLowF);
    cLowF.connect(cLowG);
    cLowG.connect(comp);

    cMaster.connect(cMidHP);
    cMidHP.connect(cMidLP);
    cMidLP.connect(cMidG);
    cMidG.connect(comp);

    cMaster.connect(cHighF);
    cHighF.connect(cHighG);
    cHighG.connect(comp);

    this.customMaster = cMaster;
    this.customLow = cLowG;
    this.customMid = cMidG;
    this.customHigh = cHighG;

    this.applyParameters(true);
  }

  private ensureNatureStarted(kind: NatureBedId) {
    if (!this.ctx || !this.natureGains[kind] || this.natureStarted.has(kind)) return;
    this.natureStarted.add(kind);
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = createNatureBuffer(ctx, kind, 7);
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    if (kind === "courtyard-rain") {
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      filter.Q.value = 0.55;
    } else if (kind === "desert-wind") {
      filter.type = "bandpass";
      filter.frequency.value = 440;
      filter.Q.value = 1.4;
    } else if (kind === "stream") {
      filter.type = "lowpass";
      filter.frequency.value = 620;
    } else {
      filter.type = "lowpass";
      filter.frequency.value = 1600;
    }

    src.connect(filter);
    filter.connect(this.natureGains[kind]!);
    src.start();
  }

  private computeCutoff(): number {
    const w = Math.max(0, Math.min(100, this.config.warmth)) / 100;
    return 480 * Math.pow(3600 / 480, 1 - w);
  }

  public async start() {
    this.initGraph();
    if (!this.ctx || !this.masterGain) return;
    if (this.ctx.state === "suspended") {
      await this.ctx.resume();
    }
    this.isPlaying = true;
    this.applyParameters(false);

    if (this.customBuf && !this.customSrc) {
      this.startCustomLoop();
    }

    if (this.timerId === null) {
      this.nextStepTime = this.ctx.currentTime + 0.06;
      this.timerId = window.setInterval(() => this.scheduleLoop(), 70);
    }
  }

  public pause() {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
    this.stopCustomLoop();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.22);
    }
  }

  public updateConfig(next: SufiEngineConfig) {
    this.config = { ...next };
    if (!this.ctx) return;
    this.applyParameters(false);
  }

  private applyParameters(immediate: boolean) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const tc = immediate ? 0.01 : 0.35;

    if (this.masterGain && this.isPlaying) {
      const target =
        this.config.muted || this.config.silentStillness
          ? 0.0001
          : Math.max(0.0001, this.config.volume);
      // 4.5-second serene dissolve when entering Pure Silence (Sukun)
      const masterTc = this.config.silentStillness ? 4.5 : 0.2;
      this.masterGain.gain.setTargetAtTime(target, now, masterTc);
    }

    // Retune continuous Tanpura & Airy Ney to active Maqam root
    const m = getMaqamById(this.config.maqam);
    const rootHz = midiToFreq(m.rootMidi);
    this.oscSub?.frequency.setTargetAtTime(rootHz * 0.5, now, 0.55);
    this.oscRoot?.frequency.setTargetAtTime(rootHz, now, 0.55);
    this.oscFifth?.frequency.setTargetAtTime(rootHz * 1.4983, now, 0.55);
    this.oscOctave?.frequency.setTargetAtTime(rootHz * 2.0, now, 0.55);
    this.neyAirFilter?.frequency.setTargetAtTime(rootHz * 2.0, now, 0.55);

    // Stem gains
    this.droneBus?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.stems.drone * 0.85),
      now,
      0.16
    );
    this.neyBus?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.stems.ney * 0.9),
      now,
      0.16
    );
    this.oudBus?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.stems.oud * 0.95),
      now,
      0.16
    );
    this.dafBus?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.stems.daf * 0.9),
      now,
      0.16
    );

    // Warmth, subtle theta/alpha AM breath, and breath-synced HRV swell
    this.warmthFilter?.frequency.setTargetAtTime(this.computeCutoff(), now, 0.2);

    if (this.amLfo && this.amGate && this.amDepth) {
      const hz = this.config.modHz;
      if (hz > 0.1) {
        this.amLfo.frequency.setTargetAtTime(hz, now, tc);
        const depth = hz >= 12 ? 0.14 : 0.08;
        this.amGate.gain.setTargetAtTime(1 - depth, now, tc);
        this.amDepth.gain.setTargetAtTime(depth, now, tc);
      } else {
        this.amGate.gain.setTargetAtTime(1.0, now, tc);
        this.amDepth.gain.setTargetAtTime(0, now, tc);
      }
    }

    if (this.hrvLfo && this.hrvBus && this.hrvDepth) {
      const cycle = Math.max(5, Math.min(25, this.config.breathCycleSec || 10));
      this.hrvLfo.frequency.setTargetAtTime(1 / cycle, now, 0.4);
      if (this.config.hrvSwellEnabled) {
        this.hrvBus.gain.setTargetAtTime(0.84, now, 0.4);
        this.hrvDepth.gain.setTargetAtTime(0.16, now, 0.4);
      } else {
        this.hrvBus.gain.setTargetAtTime(1.0, now, 0.4);
        this.hrvDepth.gain.setTargetAtTime(0, now, 0.4);
      }
    }

    this.spatialDepth?.gain.setTargetAtTime(
      this.config.spatialEnabled ? 0.22 : 0,
      now,
      0.35
    );

    // Nature Sanctuary beds
    (Object.keys(this.natureGains) as NatureBedId[]).forEach((nk) => {
      const lvl = this.config.natureLevels[nk] ?? 0;
      if (lvl > 0.01) this.ensureNatureStarted(nk);
      this.natureGains[nk]?.gain.setTargetAtTime(
        Math.max(0.0001, lvl * lvl * 0.48),
        now,
        0.2
      );
    });

    // Custom audio 3-band EQ
    this.customMaster?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.stems.custom),
      now,
      0.15
    );
    this.customLow?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.customEq.low * 1.2),
      now,
      0.12
    );
    this.customMid?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.customEq.mid * 1.2),
      now,
      0.12
    );
    this.customHigh?.gain.setTargetAtTime(
      Math.max(0.0001, this.config.customEq.high * 1.2),
      now,
      0.12
    );
  }

  private scheduleLoop() {
    if (!this.ctx || !this.isPlaying) return;
    const lookahead = 0.24;
    while (this.nextStepTime < this.ctx.currentTime + lookahead) {
      this.scheduleStep(this.currentStep, this.nextStepTime);
      const stepSec = 60 / Math.max(40, this.config.bpm) / 2;
      this.nextStepTime += stepSec;
      this.currentStep = (this.currentStep + 1) % 64;
    }
  }

  private scheduleStep(step: number, time: number) {
    if (!this.ctx || this.config.silentStillness) return;
    const m = getMaqamById(this.config.maqam);
    const scale = m.intervals.map((iv) => m.rootMidi + 12 + iv);
    const stepSec = 60 / Math.max(40, this.config.bpm) / 2;
    const stepInBar = step % 16;
    const barIdx = Math.floor(step / 16);
    const seed = Math.abs(this.config.variationSeed * 5 + barIdx * 3);

    // Slow lyrical Ney flute phrase (bar downbeat & mid-bar drift)
    if (this.config.stems.ney > 0.02 && (stepInBar === 0 || stepInBar === 10)) {
      const degOrder = [0, 2, 4, 3, 1, 4, 2, 0];
      const deg = degOrder[(seed + (stepInBar === 10 ? 2 : 0)) % degOrder.length];
      const midi = scale[deg % scale.length];
      this.triggerNeyPhrase(midi, time, stepSec * (stepInBar === 0 ? 7.5 : 5.5), 0.048);
    }

    // Resonant double-course Oud arpeggios & contemplative ornamentation
    if (
      this.config.stems.oud > 0.02 &&
      (stepInBar === 0 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14)
    ) {
      const idx = (seed + Math.floor(stepInBar / 2)) % scale.length;
      const midi = scale[idx] - (stepInBar === 0 ? 12 : 0);
      this.triggerOudPluck(midi, time, stepSec * 4.4, 0.062);
    }

    // Gentle Sufi Daf frame drum (classic 8-beat contemplative Sama' meter: Dum - - Tek - Dum - Tek)
    if (this.config.stems.daf > 0.02) {
      if (stepInBar === 0 || stepInBar === 10) {
        this.triggerDaf(time, 0.14, true);
      } else if (stepInBar === 4 || stepInBar === 12) {
        this.triggerDaf(time, 0.055, false);
      }
    }
  }

  private triggerNeyPhrase(midi: number, time: number, dur: number, amp: number) {
    if (!this.ctx || !this.neyBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 0.992, time);
    osc.frequency.exponentialRampToValueAtTime(freq, time + 0.35);

    // Subtle organic vibrato
    const vib = ctx.createOscillator();
    vib.type = "sine";
    vib.frequency.value = 4.6;
    const vibG = ctx.createGain();
    vibG.gain.value = freq * 0.0055;
    vib.connect(vibG);
    vibG.connect(osc.frequency);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + Math.min(1.4, dur * 0.35));
    g.gain.setValueAtTime(amp * 0.82, time + dur * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    osc.connect(g);
    g.connect(this.neyBus);

    this.track(osc);
    this.track(vib);
    osc.start(time);
    vib.start(time);
    osc.stop(time + dur + 0.08);
    vib.stop(time + dur + 0.08);
  }

  private triggerOudPluck(midi: number, time: number, dur: number, amp: number) {
    if (!this.ctx || !this.oudBus) return;
    const ctx = this.ctx;
    const freq = midiToFreq(midi);

    const a = ctx.createOscillator();
    const b = ctx.createOscillator();
    a.type = "triangle";
    b.type = "sawtooth";
    a.frequency.setValueAtTime(freq, time);
    b.frequency.setValueAtTime(freq, time);
    b.detune.setValueAtTime(4.2, time);

    const bG = ctx.createGain();
    bG.gain.value = 0.24;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 1.8;
    lp.frequency.setValueAtTime(Math.min(2400, freq * 3.8), time);
    lp.frequency.exponentialRampToValueAtTime(
      Math.max(260, freq * 1.1),
      time + dur * 0.75
    );

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, time + dur);

    a.connect(lp);
    b.connect(bG);
    bG.connect(lp);
    lp.connect(g);
    g.connect(this.oudBus);

    this.track(a);
    this.track(b);
    a.start(time);
    b.start(time);
    a.stop(time + dur + 0.08);
    b.stop(time + dur + 0.08);
  }

  private triggerDaf(time: number, amp: number, isDum: boolean) {
    if (!this.ctx || !this.dafBus) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();

    osc.type = isDum ? "sine" : "triangle";
    osc.frequency.setValueAtTime(isDum ? 118 : 295, time);
    osc.frequency.exponentialRampToValueAtTime(
      isDum ? 58 : 152,
      time + (isDum ? 0.16 : 0.06)
    );

    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, time + (isDum ? 0.36 : 0.13));

    osc.connect(g);
    g.connect(this.dafBus);

    this.track(osc);
    osc.start(time);
    osc.stop(time + (isDum ? 0.4 : 0.16));
  }

  // Soft wooden amber tasbih bead click + optional milestone bell
  public playBeadClick(milestone = false) {
    this.initGraph();
    if (!this.ctx || this.config.muted) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.004;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(milestone ? 740 : 590, now);
    osc.frequency.exponentialRampToValueAtTime(milestone ? 370 : 195, now + 0.048);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(milestone ? 0.11 : 0.065, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);

    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.095);

    if (milestone) this.playBellChime("soft");
  }

  // Whisper-soft Maqam breath chime for eyes-closed practice (auto-silenced in Sukun)
  public playBreathCue(phase: "inhale" | "inhale2" | "hold" | "exhale" | "rest") {
    this.initGraph();
    if (!this.ctx || this.config.muted || this.config.silentStillness) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.01;
    const m = getMaqamById(this.config.maqam);
    const rootHz = midiToFreq(m.rootMidi + 12);
    const mult =
      phase === "inhale"
        ? 1.0
        : phase === "inhale2"
          ? 1.25
          : phase === "hold"
            ? 1.5
            : phase === "exhale"
              ? 0.75
              : 0.5;
    const freq = rootHz * mult;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    const dur = phase === "inhale2" ? 0.5 : 1.25;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.048, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(g);
    if (this.reverb) g.connect(this.reverb);
    g.connect(this.compressor ?? ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.08);
  }

  // Closing / stage-transition singing-bowl bell (audible even after Pure Silence)
  public playBellChime(kind: "soft" | "closing" = "soft") {
    this.initGraph();
    if (!this.ctx || this.config.muted) return;
    if (this.ctx.state === "suspended") void this.ctx.resume();
    const ctx = this.ctx;
    const now = ctx.currentTime + 0.02;

    const out = ctx.createGain();
    out.gain.value = Math.max(0.12, this.config.volume * 0.7);
    out.connect(ctx.destination);

    const freqs = kind === "closing" ? [396, 528, 792] : [528, 396];
    freqs.forEach((f, i) => {
      const t0 = now + i * 0.28;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const g = ctx.createGain();
      const og = ctx.createGain();
      osc.type = "sine";
      over.type = "sine";
      osc.frequency.setValueAtTime(f, t0);
      over.frequency.setValueAtTime(f * 2.004, t0);
      og.gain.value = 0.16;

      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.085, t0 + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 3.1);

      osc.connect(g);
      over.connect(og);
      og.connect(g);
      g.connect(out);
      osc.start(t0);
      over.start(t0);
      osc.stop(t0 + 3.2);
      over.stop(t0 + 3.2);
    });
  }

  public async loadCustomAudio(file: File): Promise<{ name: string; duration: number }> {
    this.initGraph();
    if (!this.ctx) throw new Error("Audio engine unavailable");
    const arr = await file.arrayBuffer();
    const decoded = await this.ctx.decodeAudioData(arr);
    const seamless = makeLoopSeamless(this.ctx, decoded);
    this.clearCustomAudio();
    this.customBuf = seamless;
    if (this.isPlaying) this.startCustomLoop();
    return { name: file.name, duration: seamless.duration };
  }

  private startCustomLoop() {
    if (!this.ctx || !this.customBuf || !this.customMaster || this.customSrc) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.customBuf;
    src.loop = true;
    src.connect(this.customMaster);
    src.start();
    this.customSrc = src;
  }

  private stopCustomLoop() {
    if (!this.customSrc) return;
    try {
      this.customSrc.stop();
      this.customSrc.disconnect();
    } catch {
      // ignore
    }
    this.customSrc = null;
  }

  public clearCustomAudio() {
    this.stopCustomLoop();
    this.customBuf = null;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  private track(n: AudioScheduledSourceNode) {
    this.activeNodes.add(n);
    n.onended = () => this.activeNodes.delete(n);
  }

  public dispose() {
    this.pause();
    this.clearCustomAudio();
    this.activeNodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        // ignore
      }
    });
    this.activeNodes.clear();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
