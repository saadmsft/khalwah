import React, { useEffect, useRef } from "react";
import type { SufiAudioEngine } from "@/audio/sufiEngine";
import type { BreathProtocol } from "@/data/khalwahData";
import type { Locale, Strings } from "@/i18n/strings";

export type CanvasViewMode = "breath" | "tasbih" | "sama";
export type BreathPhaseKind = "inhale" | "inhale2" | "hold" | "exhale" | "rest";

interface AstrolabeCanvasProps {
  engine: SufiAudioEngine;
  isPlaying: boolean;
  viewMode: CanvasViewMode;
  activeBreath: BreathProtocol;
  dhikrArabic: string;
  dhikrCount: number;
  dhikrTarget: number;
  progressPct: number;
  silentStillness: boolean;
  latifaQalbActive?: boolean;
  theme: "khanqah" | "parchment";
  candleMode: boolean;
  locale: Locale;
  strings: Strings;
  onViewModeChange: (m: CanvasViewMode) => void;
  onCenterTap: () => void;
  onBreathPhaseChange?: (p: BreathPhaseKind) => void;
  onBreathCycleComplete?: () => void;
}

export const AstrolabeCanvas: React.FC<AstrolabeCanvasProps> = ({
  engine,
  isPlaying,
  viewMode,
  activeBreath,
  dhikrArabic,
  dhikrCount,
  dhikrTarget,
  progressPct,
  silentStillness,
  latifaQalbActive = false,
  theme,
  candleMode,
  locale,
  strings,
  onViewModeChange,
  onCenterTap,
  onBreathPhaseChange,
  onBreathCycleComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const lastPhaseRef = useRef<BreathPhaseKind | null>(null);
  const lastCycleRef = useRef<number>(-1);
  const rippleRef = useRef<number>(0);

  const propsRef = useRef({
    isPlaying,
    viewMode,
    activeBreath,
    dhikrArabic,
    dhikrCount,
    dhikrTarget,
    progressPct,
    silentStillness,
    latifaQalbActive,
    theme,
    candleMode,
    locale,
    strings,
    onBreathPhaseChange,
    onBreathCycleComplete,
  });

  useEffect(() => {
    propsRef.current = {
      isPlaying,
      viewMode,
      activeBreath,
      dhikrArabic,
      dhikrCount,
      dhikrTarget,
      progressPct,
      silentStillness,
      latifaQalbActive,
      theme,
      candleMode,
      locale,
      strings,
      onBreathPhaseChange,
      onBreathCycleComplete,
    };
  }, [
    isPlaying,
    viewMode,
    activeBreath,
    dhikrArabic,
    dhikrCount,
    dhikrTarget,
    progressPct,
    silentStillness,
    latifaQalbActive,
    theme,
    candleMode,
    locale,
    strings,
    onBreathPhaseChange,
    onBreathCycleComplete,
  ]);

  useEffect(() => {
    if (dhikrCount > 0) {
      rippleRef.current = 1;
    }
  }, [dhikrCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = host.clientWidth;
    let h = host.clientHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      const pw = Math.max(1, Math.floor(w * dpr));
      const ph = Math.max(1, Math.floor(h * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const timeData = new Uint8Array(512);

    const drawRubElHizb = (
      cx: number,
      cy: number,
      side: number,
      rot: number,
      stroke: string,
      fill: string,
      lw = 1.4
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lw;

      ctx.beginPath();
      ctx.rect(-side / 2, -side / 2, side, side);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(Math.PI / 4);
      ctx.beginPath();
      ctx.rect(-side / 2, -side / 2, side, side);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    const render = (nowMs: number) => {
      const p = propsRef.current;
      const t = nowMs / 1000;
      ctx.clearRect(0, 0, w, h);

      const isLight = p.theme === "parchment" && !p.candleMode;
      // Radiant golden-yellow (Anwar-e-Zard) when Latifa-e-Qalb Muraqabah is active
      const goldRGB = p.latifaQalbActive
        ? isLight
          ? "184, 130, 18"
          : "242, 193, 78"
        : isLight
          ? "154, 108, 34"
          : "217, 168, 91";
      const jadeRGB = p.latifaQalbActive
        ? isLight
          ? "166, 118, 22"
          : "235, 184, 58"
        : isLight
          ? "27, 107, 92"
          : "59, 156, 138";
      const inkMain = isLight ? "#1F170F" : "#F5ECD8";
      const inkSub = isLight ? "rgba(74, 60, 44, 0.85)" : "rgba(203, 189, 163, 0.85)";

      const cx = w / 2;
      const cy = h / 2;
      const R = Math.min(w, h) * 0.42;

      // Read live audio RMS for subtle organic breathing
      const analyser = engine.getAnalyser();
      let rms = 0;
      if (analyser && p.isPlaying && !p.silentStillness) {
        analyser.getByteTimeDomainData(timeData);
        let sum = 0;
        for (let i = 0; i < timeData.length; i++) {
          const v = (timeData[i] - 128) / 128;
          sum += v * v;
        }
        rms = Math.sqrt(sum / timeData.length);
      }

      // Compute breath phase & progress (always live for Breath Mandala)
      const bp = p.activeBreath;
      const in2 = bp.inhale2Sec ?? 0;
      const cycle = Math.max(1, bp.inhaleSec + in2 + bp.holdSec + bp.exhaleSec + bp.restSec);
      const cycleIdx = Math.floor(t / cycle);
      const pos = t % cycle;

      const t1 = bp.inhaleSec;
      const t2 = t1 + in2;
      const t3 = t2 + bp.holdSec;
      const t4 = t3 + bp.exhaleSec;

      let phaseKind: BreathPhaseKind = "inhale";
      let phaseText = p.strings.breathPhases.inhale;
      let breathNorm = 0;
      let secRem = 1;
      let arabicCue = bp.inhaleCueArabic;

      if (pos < t1) {
        phaseKind = "inhale";
        phaseText = p.strings.breathPhases.inhale;
        const r = pos / bp.inhaleSec;
        breathNorm = in2 > 0 ? r * 0.72 : r;
        secRem = Math.max(1, Math.ceil(t1 - pos));
        arabicCue = bp.inhaleCueArabic;
      } else if (pos < t2) {
        phaseKind = "inhale2";
        phaseText = p.strings.breathPhases.inhale2;
        breathNorm = 0.72 + ((pos - t1) / in2) * 0.28;
        secRem = Math.max(1, Math.ceil(t2 - pos));
        arabicCue = bp.inhaleCueArabic;
      } else if (pos < t3) {
        phaseKind = "hold";
        phaseText = p.strings.breathPhases.hold;
        breathNorm = 1;
        secRem = Math.max(1, Math.ceil(t3 - pos));
        arabicCue = bp.inhaleCueArabic;
      } else if (pos < t4) {
        phaseKind = "exhale";
        phaseText = p.strings.breathPhases.exhale;
        breathNorm = 1 - (pos - t3) / bp.exhaleSec;
        secRem = Math.max(1, Math.ceil(t4 - pos));
        arabicCue = bp.exhaleCueArabic;
      } else {
        phaseKind = "rest";
        phaseText = p.strings.breathPhases.rest;
        breathNorm = 0;
        secRem = Math.max(1, Math.ceil(cycle - pos));
        arabicCue = bp.exhaleCueArabic;
      }

      if (p.isPlaying) {
        if (lastPhaseRef.current !== phaseKind) {
          lastPhaseRef.current = phaseKind;
          p.onBreathPhaseChange?.(phaseKind);
        }
        if (lastCycleRef.current === -1) {
          lastCycleRef.current = cycleIdx;
        } else if (cycleIdx > lastCycleRef.current) {
          lastCycleRef.current = cycleIdx;
          p.onBreathCycleComplete?.();
        }
      } else {
        lastPhaseRef.current = null;
        lastCycleRef.current = -1;
      }

      const easedBreath = 0.5 - 0.5 * Math.cos(breathNorm * Math.PI);

      // 1. Soft Warm Candlelight Medallion Halo
      const haloR = R * (1.28 + easedBreath * 0.14 + rms * 0.22);
      const halo = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, haloR);
      halo.addColorStop(
        0,
        `rgba(${goldRGB}, ${p.silentStillness ? 0.14 : p.isPlaying ? 0.24 : 0.14})`
      );
      halo.addColorStop(0.55, `rgba(${jadeRGB}, ${isLight ? 0.06 : 0.08})`);
      halo.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, haloR, 0, Math.PI * 2);
      ctx.fill();

      // 2. Outer Celestial Brass Astrolabe Ring & 72 Engraved Degree Ticks
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${goldRGB}, ${isLight ? 0.36 : 0.28})`;
      ctx.lineWidth = 1.25;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.92, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${goldRGB}, ${isLight ? 0.2 : 0.14})`;
      ctx.lineWidth = 0.85;
      ctx.stroke();

      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        const isMajor = i % 9 === 0;
        const r1 = R * (isMajor ? 0.92 : 0.955);
        const r2 = R;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.strokeStyle = `rgba(${goldRGB}, ${isMajor ? 0.52 : 0.2})`;
        ctx.lineWidth = isMajor ? 1.3 : 0.7;
        ctx.stroke();
      }

      // Session Progress Arc along the brass rim
      const pct = Math.max(0, Math.min(100, p.progressPct));
      if (pct > 0.3) {
        const startA = -Math.PI / 2;
        const endA = startA + (pct / 100) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, R, startA, endA);
        ctx.strokeStyle = `rgba(${goldRGB}, 0.92)`;
        ctx.lineWidth = 2.6;
        ctx.lineCap = "round";
        ctx.stroke();
      }

      // 3. Mode-Specific Sacred Geometry Interior
      if (p.viewMode === "breath") {
        // Slowly rotating double Rub el Hizb sacred star expanding with breath
        const starSize = R * (0.72 + easedBreath * 0.38);
        drawRubElHizb(
          cx,
          cy,
          starSize * 1.12,
          -t * 0.04,
          `rgba(${goldRGB}, 0.24)`,
          `rgba(${goldRGB}, 0.03)`,
          1
        );
        drawRubElHizb(
          cx,
          cy,
          starSize,
          t * 0.055,
          `rgba(${goldRGB}, ${p.silentStillness ? 0.55 : 0.78})`,
          `rgba(${goldRGB}, ${isLight ? 0.08 : 0.09})`,
          1.6
        );

        // Inner breathing sanctuary circle (pulses gently with golden Anwar-e-Zard on exhale Zarb-e-Qalb)
        const zarbPulse =
          p.latifaQalbActive && phaseKind === "exhale" && !p.silentStillness
            ? Math.sin((1 - breathNorm) * Math.PI) * 0.22
            : 0;
        const innerR = R * (0.44 + easedBreath * 0.24 + zarbPulse * 0.14);
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${jadeRGB}, ${(isLight ? 0.08 : 0.12) + zarbPulse * 0.55})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(${jadeRGB}, ${0.52 + zarbPulse})`;
        ctx.lineWidth = p.latifaQalbActive ? 1.7 : 1.25;
        ctx.stroke();

        // Calligraphy & Breath Readout
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        if (p.silentStillness) {
          ctx.fillStyle = `rgba(${goldRGB}, 0.96)`;
          ctx.font = '700 28px "Amiri", serif';
          ctx.fillText("السُّكُون", cx, cy - 12);
          ctx.fillStyle = inkSub;
          ctx.font = '500 13px "Cormorant Garamond", serif';
          ctx.fillText(p.strings.sanctuary.silencePhase, cx, cy + 18);
        } else {
          if (arabicCue) {
            ctx.fillStyle = `rgba(${goldRGB}, 0.98)`;
            ctx.font = '700 28px "Amiri", serif';
            ctx.fillText(arabicCue, cx, cy - 28);
          }
          ctx.fillStyle = inkMain;
          ctx.font =
            p.locale === "ur"
              ? '600 16px "Noto Nastaliq Urdu", serif'
              : p.locale === "ar"
                ? '600 17px "IBM Plex Sans Arabic", sans-serif'
                : '600 18px "Cormorant Garamond", Georgia, serif';
          ctx.fillText(phaseText, cx, arabicCue ? cy + 4 : cy - 8);

          ctx.fillStyle = inkSub;
          ctx.font = '500 13px "IBM Plex Mono", monospace';
          ctx.fillText(`${secRem}s`, cx, arabicCue ? cy + 28 : cy + 16);
        }
      } else if (p.viewMode === "tasbih") {
        // 33 Illuminated Amber & Jade Prayer Beads arranged around the Astrolabe
        const beadCount = 33;
        const ringR = R * 0.8;
        const stageTarget = Math.max(1, p.dhikrTarget);
        const litCount = Math.min(
          beadCount,
          Math.floor(((p.dhikrCount % (stageTarget + 1)) / stageTarget) * beadCount)
        );

        drawRubElHizb(
          cx,
          cy,
          R * 0.72,
          t * 0.03,
          `rgba(${goldRGB}, 0.25)`,
          `rgba(${goldRGB}, 0.04)`,
          1.1
        );

        // Golden tap ripple
        if (rippleRef.current > 0.01) {
          const rr = R * (0.45 + (1 - rippleRef.current) * 0.45);
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${goldRGB}, ${rippleRef.current * 0.65})`;
          ctx.lineWidth = 2;
          ctx.stroke();
          rippleRef.current *= 0.92;
        }

        for (let i = 0; i < beadCount; i++) {
          const a = (i / beadCount) * Math.PI * 2 - Math.PI / 2;
          const bx = cx + Math.cos(a) * ringR;
          const by = cy + Math.sin(a) * ringR;
          const lit = i < litCount;
          const isDivider = i === 0 || i === 11 || i === 22;
          ctx.beginPath();
          ctx.arc(bx, by, lit ? (isDivider ? 5.6 : 4.6) : 3.1, 0, Math.PI * 2);
          ctx.fillStyle = lit
            ? isDivider
              ? `rgba(${jadeRGB}, 0.96)`
              : `rgba(${goldRGB}, 0.96)`
            : `rgba(${goldRGB}, 0.24)`;
          ctx.fill();
        }

        // Center Dhikr Calligraphy + Count
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = `rgba(${goldRGB}, 0.96)`;
        ctx.font = '700 24px "Amiri", serif';
        const shortAr =
          p.dhikrArabic.length > 26
            ? p.dhikrArabic.slice(0, 24) + "…"
            : p.dhikrArabic;
        ctx.fillText(shortAr, cx, cy - 26);

        ctx.fillStyle = inkMain;
        ctx.font = '600 34px "IBM Plex Mono", monospace';
        ctx.fillText(`${p.dhikrCount}`, cx, cy + 10);

        ctx.fillStyle = inkSub;
        ctx.font = '500 12px "IBM Plex Mono", monospace';
        ctx.fillText(`/ ${p.dhikrTarget}`, cx, cy + 36);
      } else {
        // Sama' Calligraphic Harmonic Ribbon framed by Astrolabe
        drawRubElHizb(
          cx,
          cy,
          R * 0.96,
          t * 0.035,
          `rgba(${goldRGB}, 0.22)`,
          "transparent",
          1
        );

        for (let layer = 0; layer < 3; layer++) {
          ctx.beginPath();
          const segs = 120;
          const span = R * 1.66;
          for (let i = 0; i <= segs; i++) {
            const norm = i / segs;
            const x = cx - span / 2 + norm * span;
            const env = Math.pow(Math.sin(norm * Math.PI), 1.4);
            let sample = 0;
            if (analyser && p.isPlaying && !p.silentStillness) {
              const idx = Math.floor(norm * (timeData.length - 1));
              sample = ((timeData[idx] - 128) / 128) * (76 - layer * 18);
            } else {
              sample =
                Math.sin(norm * Math.PI * (3 + layer) + t * (0.9 + layer * 0.25)) *
                (16 - layer * 4);
            }
            const y = cy + sample * env;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            layer === 0
              ? `rgba(${goldRGB}, 0.88)`
              : layer === 1
                ? `rgba(${jadeRGB}, 0.62)`
                : `rgba(${goldRGB}, 0.34)`;
          ctx.lineWidth = layer === 0 ? 2.2 : 1.25;
          ctx.lineCap = "round";
          ctx.stroke();
        }
      }

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [engine]);

  const modes: CanvasViewMode[] = ["breath", "tasbih", "sama"];

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Subtle Canvas View Mode Switcher */}
      <div
        className="inline-flex items-center p-1 rounded-full"
        style={{
          background: "var(--bg-subtle)",
          border: "1px solid var(--border-hairline)",
        }}
        role="tablist"
        aria-label="Sanctuary view"
      >
        {modes.map((m) => {
          const active = viewMode === m;
          return (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onViewModeChange(m)}
              className="px-3 py-1 rounded-full text-xs font-semibold transition-all"
              style={
                active
                  ? {
                      background: "var(--gold)",
                      color: "var(--gold-ink)",
                    }
                  : { color: "var(--ink-secondary)" }
              }
            >
              {strings.canvasModes[m]}
            </button>
          );
        })}
      </div>

      {/* Interactive Astrolabe Stage */}
      <div
        ref={hostRef}
        onClick={onCenterTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onCenterTap();
          }
        }}
        aria-label={
          viewMode === "tasbih"
            ? "Tap to advance Tasbih bead"
            : isPlaying
              ? "Pause sanctuary audio"
              : "Begin sanctuary audio"
        }
        className={`relative w-full max-w-[360px] cursor-pointer select-none ${
          candleMode ? "h-[330px]" : "h-[285px] sm:h-[310px]"
        }`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>
    </div>
  );
};
