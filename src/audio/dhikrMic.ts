// 100% offline local vocal-band burst counter for Zikr e Jahri
// Analyzes 180 Hz – 3.2 kHz formant energy in memory only; zero recording or network access.

export interface DhikrMicSnapshot {
  active: boolean;
  calibrating: boolean;
  voiceLevel: number;
  threshold: number;
  noiseFloor: number;
  speaking: boolean;
  error: string | null;
}

export class DhikrMicDetector {
  private ctx: AudioContext | null = null;
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private bins: Uint8Array<ArrayBuffer> | null = null;
  private rafId: number | null = null;

  private active = false;
  private calibrating = false;
  private calEndMs = 0;
  private calSamples: number[] = [];

  private sensitivity = 62;
  private minGapMs = 680;
  private noiseFloor = 0.055;
  private smoothed = 0;
  private speaking = false;
  private speechStartMs = 0;
  private silenceStartMs = 0;
  private lastTriggerMs = 0;

  private onCount: () => void;
  private onSnapshot: (snap: DhikrMicSnapshot) => void;

  constructor(onCount: () => void, onSnapshot: (snap: DhikrMicSnapshot) => void) {
    this.onCount = onCount;
    this.onSnapshot = onSnapshot;
  }

  public setSensitivity(val: number) {
    this.sensitivity = Math.max(10, Math.min(96, val));
  }

  public setMinGapMs(ms: number) {
    this.minGapMs = Math.max(300, Math.min(2200, ms));
  }

  public calibrateRoom(durationMs = 1600) {
    if (!this.active) return;
    this.calibrating = true;
    this.calSamples = [];
    this.calEndMs = performance.now() + durationMs;
  }

  public async start(): Promise<boolean> {
    if (this.active) return true;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      this.onSnapshot({
        active: false,
        calibrating: false,
        voiceLevel: 0,
        threshold: 0.25,
        noiseFloor: this.noiseFloor,
        speaking: false,
        error: "Microphone API unavailable in this browser.",
      });
      return false;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
        video: false,
      });

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      if (ctx.state === "suspended") await ctx.resume();

      const src = ctx.createMediaStreamSource(stream);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 180;

      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 3200;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.45;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(analyser);

      this.ctx = ctx;
      this.stream = stream;
      this.analyser = analyser;
      this.bins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      this.active = true;
      this.speaking = false;
      this.smoothed = 0;
      this.lastTriggerMs = 0;

      this.calibrateRoom(1200);
      this.loop();
      return true;
    } catch (err) {
      this.onSnapshot({
        active: false,
        calibrating: false,
        voiceLevel: 0,
        threshold: 0.25,
        noiseFloor: this.noiseFloor,
        speaking: false,
        error: err instanceof Error ? err.message : "Microphone access denied.",
      });
      return false;
    }
  }

  public stop() {
    this.active = false;
    this.calibrating = false;
    this.speaking = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.analyser = null;
    this.bins = null;
    this.onSnapshot({
      active: false,
      calibrating: false,
      voiceLevel: 0,
      threshold: this.computeThreshold(),
      noiseFloor: this.noiseFloor,
      speaking: false,
      error: null,
    });
  }

  private computeThreshold(): number {
    const margin = 0.045 + ((100 - this.sensitivity) / 100) * 0.34;
    return Math.min(0.88, Math.max(0.08, this.noiseFloor + margin));
  }

  private loop = () => {
    if (!this.active || !this.analyser || !this.bins || !this.ctx) return;

    this.analyser.getByteFrequencyData(this.bins);
    const binHz = this.ctx.sampleRate / this.analyser.fftSize;
    const minB = Math.max(1, Math.floor(180 / binHz));
    const maxB = Math.min(this.bins.length - 1, Math.ceil(3200 / binHz));

    let sum = 0;
    let cnt = 0;
    for (let i = minB; i <= maxB; i++) {
      const v = this.bins[i] / 255;
      sum += v * v;
      cnt++;
    }
    const rms = cnt > 0 ? Math.sqrt(sum / cnt) : 0;
    const alpha = rms > this.smoothed ? 0.42 : 0.16;
    this.smoothed = this.smoothed * (1 - alpha) + rms * alpha;

    const now = performance.now();
    if (this.calibrating) {
      this.calSamples.push(this.smoothed);
      if (now >= this.calEndMs) {
        this.calibrating = false;
        if (this.calSamples.length > 0) {
          const sorted = [...this.calSamples].sort((a, b) => a - b);
          const p75 = sorted[Math.floor(sorted.length * 0.75)] ?? 0.05;
          this.noiseFloor = Math.min(0.32, Math.max(0.025, p75 * 1.15));
        }
      }
    } else {
      const threshold = this.computeThreshold();
      const release = threshold * 0.68;

      if (!this.speaking && this.smoothed < threshold * 0.8) {
        this.noiseFloor = this.noiseFloor * 0.992 + this.smoothed * 0.008;
      }

      if (!this.speaking) {
        if (this.smoothed >= threshold) {
          this.speaking = true;
          this.speechStartMs = now;
          this.silenceStartMs = 0;
        }
      } else {
        if (this.smoothed < release) {
          if (this.silenceStartMs === 0) {
            this.silenceStartMs = now;
          } else if (now - this.silenceStartMs >= 110) {
            const dur = this.silenceStartMs - this.speechStartMs;
            this.speaking = false;
            this.silenceStartMs = 0;
            if (dur >= 110 && now - this.lastTriggerMs >= this.minGapMs) {
              this.lastTriggerMs = now;
              this.onCount();
            }
          }
        } else {
          this.silenceStartMs = 0;
        }
      }
    }

    this.onSnapshot({
      active: true,
      calibrating: this.calibrating,
      voiceLevel: Math.min(1, this.smoothed * 1.6),
      threshold: Math.min(1, this.computeThreshold() * 1.6),
      noiseFloor: Math.min(1, this.noiseFloor * 1.6),
      speaking: this.speaking,
      error: null,
    });

    this.rafId = requestAnimationFrame(this.loop);
  };
}
