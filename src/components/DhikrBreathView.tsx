import React, { useState } from "react";
import {
  AudioWaveform,
  Mic,
  MicOff,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  Wind,
} from "lucide-react";
import {
  BREATH_PROTOCOLS,
  type BreathProtocol,
  DHIKR_PRESETS,
  type DhikrPreset,
  type MaqamId,
} from "@/data/khalwahData";
import type { DhikrMicSnapshot } from "@/audio/dhikrMic";
import { IlluminatedBanner } from "@/components/SufiOrnaments";
import type { Locale } from "@/i18n/strings";

interface DhikrBreathViewProps {
  activeBreath: BreathProtocol;
  breathAudioCues: boolean;
  hrvSwellEnabled: boolean;
  autoCountOnBreath: boolean;
  activeDhikrId: string;
  customPhrase: string;
  customTarget: number;
  dhikrCount: number;
  dhikrTodayTotal: number;
  beadSoundEnabled: boolean;
  micSnapshot: DhikrMicSnapshot;
  micSensitivity: number;
  micMinGapMs: number;
  locale: Locale;
  onSelectBreath: (b: BreathProtocol) => void;
  onToggleBreathCues: (v: boolean) => void;
  onToggleHrvSwell: (v: boolean) => void;
  onToggleAutoCount: (v: boolean) => void;
  onSelectDhikr: (d: DhikrPreset) => void;
  onSetCustomDhikr: (phrase: string, target: number) => void;
  onIncrementDhikr: (delta?: number) => void;
  onResetDhikr: () => void;
  onToggleBeadSound: (v: boolean) => void;
  onToggleMic: () => void;
  onCalibrateMic: () => void;
  onMicSensitivity: (v: number) => void;
  onMicMinGap: (ms: number) => void;
  onPairMaqam: (m: MaqamId) => void;
}

type CategoryTab = "all" | "breath" | "tasbih" | "asma";

export const DhikrBreathView: React.FC<DhikrBreathViewProps> = ({
  activeBreath,
  breathAudioCues,
  hrvSwellEnabled,
  autoCountOnBreath,
  activeDhikrId,
  customPhrase,
  customTarget,
  dhikrCount,
  dhikrTodayTotal,
  beadSoundEnabled,
  micSnapshot,
  micSensitivity,
  micMinGapMs,
  locale,
  onSelectBreath,
  onToggleBreathCues,
  onToggleHrvSwell,
  onToggleAutoCount,
  onSelectDhikr,
  onSetCustomDhikr,
  onIncrementDhikr,
  onResetDhikr,
  onToggleBeadSound,
  onToggleMic,
  onCalibrateMic,
  onMicSensitivity,
  onMicMinGap,
  onPairMaqam,
}) => {
  const [cat, setCat] = useState<CategoryTab>("all");
  const [showCustom, setShowCustom] = useState(false);
  const [draftPhrase, setDraftPhrase] = useState(customPhrase || "سُبْحَانَ اللّٰهِ");
  const [draftTarget, setDraftTarget] = useState(String(customTarget || 33));

  const isCustom = activeDhikrId === "custom";
  const preset =
    DHIKR_PRESETS.find((d) => d.id === activeDhikrId) ?? DHIKR_PRESETS[0];

  const resolved = (() => {
    if (isCustom) {
      return {
        arabic: customPhrase || "ذِكْرُ اللّٰهِ",
        translit: "Custom Remembrance",
        meaning: "Personal dhikr phrase",
        target: customTarget,
        stageLabel: null as string | null,
      };
    }
    if (preset.stages && preset.stages.length > 0) {
      let acc = 0;
      for (let i = 0; i < preset.stages.length; i++) {
        const st = preset.stages[i];
        if (dhikrCount < acc + st.target || i === preset.stages.length - 1) {
          return {
            arabic: st.arabic,
            translit: st.transliteration,
            meaning:
              locale === "ar"
                ? preset.meaningAr
                : locale === "ur"
                  ? preset.meaningUr
                  : preset.meaningEn,
            target: preset.target,
            stageLabel: `${i + 1}/${preset.stages.length}`,
          };
        }
        acc += st.target;
      }
    }
    return {
      arabic: preset.arabic,
      translit: preset.transliteration,
      meaning:
        locale === "ar"
          ? preset.meaningAr
          : locale === "ur"
            ? preset.meaningUr
            : preset.meaningEn,
      target: preset.target,
      stageLabel: null as string | null,
    };
  })();

  const visiblePresets =
    cat === "all"
      ? DHIKR_PRESETS
      : DHIKR_PRESETS.filter((d) => d.category === cat);

  return (
    <div className="space-y-6">
      <IlluminatedBanner
        image="art/tasbih-sanctuary.jpg"
        arabicKicker="مسبحة الذِكر وپاسِ انفاس"
        title={
          locale === "ar"
            ? "الذِكر والتسبيح والتنفّس القلبي"
            : locale === "ur"
              ? "ذکر، تسبیح اور پاسِ انفاس"
              : "Dhikr Sanctuary, Offline Mic & Breathwork"
        }
        subtitle={
          locale === "ar"
            ? "تسبيح فاطمة وأسماء الله الحسنى مع عدّاد صوتي محلي و7 بروتوكولات تنفس."
            : locale === "ur"
              ? "تسبیحِ فاطمہ، اسماء الحسنیٰ، آف لائن آواز شناسی اور 7 تنفس کے طریقے۔"
              : "Pas-e-Anfas breath watchfulness, Tasbih Fatimah, Asma al-Husna, and 100% on-device Zikr e Jahri voice counting."
        }
        metaRight={`Today: ${dhikrTodayTotal} Dhikr`}
      />

      {/* TOP SPLIT: Active Tasbih Card + Offline Zikr e Jahri Microphone */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Active Remembrance & Controls */}
        <div className="lg:col-span-7 rounded-2xl p-5 folio-tile flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                {locale === "ar"
                  ? "مسبحة الذِكر"
                  : locale === "ur"
                    ? "مسبحۂ ذکر"
                    : "Tasbih & Heart Remembrance"}
              </span>
              {resolved.stageLabel && (
                <span
                  className="ltr-mono text-[10px] px-2 py-0.5 rounded-full"
                  style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                >
                  Stage {resolved.stageLabel}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span
                className="ltr-mono text-[11px] px-2.5 py-0.5 rounded-full"
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--ink-secondary)",
                }}
              >
                Today: {dhikrTodayTotal}
              </span>
              <button
                type="button"
                onClick={() => onToggleBeadSound(!beadSoundEnabled)}
                aria-label="Toggle wooden bead click sound"
                className="p-1.5 rounded-full folio-tile"
                style={{
                  color: beadSoundEnabled ? "var(--gold)" : "var(--ink-muted)",
                }}
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="text-center py-2 space-y-1.5">
            <p
              lang="ar"
              dir="rtl"
              className="font-arabic text-3xl sm:text-4xl leading-relaxed"
              style={{ color: "var(--ink-primary)" }}
            >
              {resolved.arabic}
            </p>
            <p className="text-xs font-semibold" style={{ color: "var(--gold)" }}>
              {resolved.translit}
            </p>
            <p className="text-xs max-w-md mx-auto" style={{ color: "var(--ink-secondary)" }}>
              {resolved.meaning}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2" style={{ borderTop: "1px solid var(--border-hairline)" }}>
            <div className="flex items-baseline gap-2">
              <span className="ltr-mono text-3xl font-bold" style={{ color: "var(--ink-primary)" }}>
                {dhikrCount}
              </span>
              <span className="ltr-mono text-xs" style={{ color: "var(--ink-muted)" }}>
                / {resolved.target}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onIncrementDhikr(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold btn-gilded"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Count Bead (D)
              </button>
              <button
                type="button"
                onClick={() => onIncrementDhikr(-1)}
                disabled={dhikrCount === 0}
                aria-label="Subtract one"
                className="p-2 rounded-full folio-tile disabled:opacity-35"
                style={{ color: "var(--ink-secondary)" }}
              >
                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onResetDhikr}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full text-xs folio-tile"
                style={{ color: "var(--ink-secondary)" }}
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                Reset
              </button>
              {!isCustom && (
                <button
                  type="button"
                  onClick={() => onPairMaqam(preset.pairedMaqam)}
                  className="px-3 py-2 rounded-full text-[11px] font-medium folio-tile"
                  style={{ color: "var(--jade)" }}
                >
                  Tune Maqam {preset.pairedMaqam}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Offline Zikr e Jahri Microphone Counter */}
        <div className="lg:col-span-5 rounded-2xl p-5 folio-tile flex flex-col justify-between gap-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <AudioWaveform className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
                <span className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Zikr e Jahri · Mic Counter
                </span>
              </div>
              <p className="text-[11px] mt-0.5" style={{ color: "var(--ink-muted)" }}>
                100% on-device vocal formant detector (180Hz–3.2kHz). Zero recording.
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMic}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-all ${
                micSnapshot.active ? "" : "btn-gilded"
              }`}
              style={
                micSnapshot.active
                  ? { background: "var(--jade)", color: "#ffffff" }
                  : undefined
              }
            >
              {micSnapshot.active ? (
                <>
                  <MicOff className="w-3.5 h-3.5" aria-hidden="true" />
                  Stop
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  Listen
                </>
              )}
            </button>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span style={{ color: "var(--ink-secondary)" }}>
                {micSnapshot.calibrating
                  ? "Calibrating room stillness..."
                  : micSnapshot.speaking
                    ? "Recitation detected"
                    : micSnapshot.active
                      ? "Listening (brief pause between phrases)"
                      : "Microphone resting"}
              </span>
              {micSnapshot.active && (
                <button
                  type="button"
                  onClick={onCalibrateMic}
                  className="text-[11px] font-semibold hover:underline"
                  style={{ color: "var(--gold)" }}
                >
                  Calibrate Room
                </button>
              )}
            </div>

            <div
              className="relative h-2.5 rounded-full overflow-hidden"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              <div
                className="absolute inset-y-0 start-0 transition-all duration-75"
                style={{
                  width: `${Math.round(micSnapshot.voiceLevel * 100)}%`,
                  background: micSnapshot.speaking ? "var(--jade)" : "var(--gold)",
                }}
              />
              <div
                className="absolute inset-y-0 w-0.5"
                style={{
                  left: `${Math.round(micSnapshot.threshold * 100)}%`,
                  background: "var(--ink-primary)",
                }}
              />
            </div>

            {micSnapshot.error && (
              <p className="text-[11px]" style={{ color: "var(--rose-earth)" }}>
                {micSnapshot.error}
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span style={{ color: "var(--ink-secondary)" }}>Sensitivity</span>
                <span className="ltr-mono" style={{ color: "var(--gold)" }}>
                  {micSensitivity}%
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={95}
                value={micSensitivity}
                onChange={(e) => onMicSensitivity(Number(e.target.value))}
                className="sufi-slider"
                aria-label="Voice sensitivity"
              />
            </div>

            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span style={{ color: "var(--ink-secondary)" }}>Min Pause Between Counts</span>
                <span className="ltr-mono" style={{ color: "var(--gold)" }}>
                  {micMinGapMs} ms
                </span>
              </div>
              <input
                type="range"
                min={350}
                max={1800}
                step={50}
                value={micMinGapMs}
                onChange={(e) => onMicMinGap(Number(e.target.value))}
                className="sufi-slider"
                aria-label="Minimum pause between counts"
              />
            </div>
          </div>

          <label
            className="flex items-center justify-between gap-2 pt-2.5 cursor-pointer text-xs"
            style={{
              borderTop: "1px solid var(--border-hairline)",
              color: "var(--ink-primary)",
            }}
          >
            <span>Auto-count on Pas-e-Anfas breath cycle</span>
            <input
              type="checkbox"
              checked={autoCountOnBreath}
              onChange={(e) => onToggleAutoCount(e.target.checked)}
              className="accent-[var(--gold)] w-4 h-4"
            />
          </label>
        </div>
      </div>

      {/* DHIKR & ASMA AL-HUSNA CATALOG */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="inline-flex items-center p-1 rounded-full"
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            {(
              [
                ["all", "All Remembrance"],
                ["breath", "Breath Dhikr"],
                ["tasbih", "Tasbih & Sunnah"],
                ["asma", "Asma al-Husna"],
              ] as [CategoryTab, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCat(k)}
                className="px-3 py-1 rounded-full text-[11px] font-semibold transition-all"
                style={
                  cat === k
                    ? { background: "var(--gold)", color: "var(--gold-ink)" }
                    : { color: "var(--ink-secondary)" }
                }
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowCustom((v) => !v)}
            className="text-xs font-semibold hover:underline"
            style={{ color: "var(--gold)" }}
          >
            {showCustom ? "Hide Custom Phrase" : "+ Custom Dhikr Phrase"}
          </button>
        </div>

        {showCustom && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!draftPhrase.trim()) return;
              onSetCustomDhikr(
                draftPhrase.trim(),
                Math.max(1, Math.min(10000, Number(draftTarget) || 33))
              );
              setShowCustom(false);
            }}
            className="flex flex-wrap gap-2 p-3 rounded-2xl folio-tile"
          >
            <input
              type="text"
              value={draftPhrase}
              onChange={(e) => setDraftPhrase(e.target.value)}
              placeholder="Arabic, Urdu, or English phrase..."
              className="flex-1 min-w-[180px] px-3 py-2 rounded-xl text-xs"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            />
            <input
              type="number"
              min={1}
              max={10000}
              value={draftTarget}
              onChange={(e) => setDraftTarget(e.target.value)}
              className="w-24 px-3 py-2 rounded-xl ltr-mono text-xs"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            />
            <button type="submit" className="px-4 py-2 rounded-xl text-xs font-semibold btn-gilded">
              Set Phrase
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {visiblePresets.map((item) => {
            const active = activeDhikrId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectDhikr(item)}
                className={`text-start rounded-2xl p-3.5 ${
                  active ? "folio-tile-active" : "folio-tile"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-xl leading-snug"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {item.arabic}
                  </span>
                  <span
                    className="ltr-mono text-[10px] px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: "var(--bg-input)", color: "var(--gold)" }}
                  >
                    {item.target}×
                  </span>
                </div>
                <p className="text-xs font-semibold mt-1" style={{ color: "var(--gold)" }}>
                  {item.transliteration}
                </p>
                <p
                  className="text-[11px] mt-0.5 line-clamp-1"
                  style={{ color: "var(--ink-secondary)" }}
                >
                  {locale === "ar"
                    ? item.meaningAr
                    : locale === "ur"
                      ? item.meaningUr
                      : item.meaningEn}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 7 CLASSICAL & CLINICAL BREATHWORK PROTOCOLS */}
      <div className="pt-4 space-y-3" style={{ borderTop: "1px solid var(--border-hairline)" }}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
            <h3 className="font-serif text-lg font-semibold" style={{ color: "var(--ink-primary)" }}>
              {locale === "ar"
                ? "بروتوكولات التنفّس الصوفي والسريري"
                : locale === "ur"
                  ? "صوفی اور سائنسی تنفس کی مشقیں"
                  : "Contemplative & Clinical Breathwork"}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer" style={{ color: "var(--ink-secondary)" }}>
              <input
                type="checkbox"
                checked={breathAudioCues}
                onChange={(e) => onToggleBreathCues(e.target.checked)}
                className="accent-[var(--gold)] w-4 h-4"
              />
              <span>Eyes-Closed Audio Chimes</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer" style={{ color: "var(--ink-secondary)" }}>
              <input
                type="checkbox"
                checked={hrvSwellEnabled}
                onChange={(e) => onToggleHrvSwell(e.target.checked)}
                className="accent-[var(--gold)] w-4 h-4"
              />
              <span>Breath-Synced Drone Swell</span>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {BREATH_PROTOCOLS.map((bp) => {
            const active = activeBreath.id === bp.id;
            return (
              <button
                key={bp.id}
                type="button"
                onClick={() => onSelectBreath(bp)}
                className={`text-start rounded-2xl p-3.5 space-y-1.5 ${
                  active ? "folio-tile-active" : "folio-tile"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                    {locale === "ar" ? bp.nameAr : locale === "ur" ? bp.nameUr : bp.nameEn}
                  </span>
                  <span
                    className="ltr-mono text-[10px] px-2 py-0.5 rounded-full shrink-0"
                    style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                  >
                    {bp.tag}
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: "var(--ink-secondary)" }}>
                  {bp.description}
                </p>
                <p className="text-[10px] truncate" style={{ color: "var(--ink-muted)" }}>
                  {bp.citation}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
