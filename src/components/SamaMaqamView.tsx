import React, { useRef } from "react";
import {
  CloudRain,
  Disc3,
  Flame,
  RotateCcw,
  Sliders,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Waves,
  Wind,
} from "lucide-react";
import {
  type CustomEqBands,
  DEFAULT_STEMS,
  KHALWAH_PURE_STEMS,
  MAQAMAT,
  type MaqamId,
  type NatureBedId,
  type StemLevels,
} from "@/data/khalwahData";
import { IlluminatedBanner } from "@/components/SufiOrnaments";
import type { Locale } from "@/i18n/strings";

interface SamaMaqamViewProps {
  maqam: MaqamId;
  stems: StemLevels;
  natureLevels: Record<NatureBedId, number>;
  warmth: number;
  spatialEnabled: boolean;
  customTrack: { name: string; duration: number } | null;
  customEq: CustomEqBands;
  locale: Locale;
  onSelectMaqam: (m: MaqamId) => void;
  onStemChange: (k: keyof StemLevels, v: number) => void;
  onApplyStemPreset: (s: StemLevels) => void;
  onNatureChange: (id: NatureBedId, v: number) => void;
  onWarmthChange: (v: number) => void;
  onToggleSpatial: (v: boolean) => void;
  onUploadCustom: (file: File) => void;
  onClearCustom: () => void;
  onCustomEqChange: (b: keyof CustomEqBands, v: number) => void;
}

const STEM_ITEMS: { key: "drone" | "ney" | "oud" | "daf"; name: string; desc: string }[] = [
  { key: "drone", name: "Tanpura Sub-Drone", desc: "Continuous root & pure fifth anchor" },
  { key: "ney", name: "Airy Ney Flute", desc: "Breathy reed overtones & slow modal phrases" },
  { key: "oud", name: "Resonant Oud", desc: "Double-course microtonal plucked motifs" },
  { key: "daf", name: "Sufi Daf Frame Drum", desc: "Gentle Dum & rim Tek Sama' pulse" },
];

const NATURE_ITEMS: { id: NatureBedId; label: string; icon: React.ReactNode }[] = [
  { id: "courtyard-rain", label: "Courtyard Rain", icon: <CloudRain className="w-3.5 h-3.5" /> },
  { id: "desert-wind", label: "Desert Night Wind", icon: <Wind className="w-3.5 h-3.5" /> },
  { id: "stream", label: "Mountain Stream", icon: <Waves className="w-3.5 h-3.5" /> },
  { id: "hearth", label: "Lantern Hearth", icon: <Flame className="w-3.5 h-3.5" /> },
];

export const SamaMaqamView: React.FC<SamaMaqamViewProps> = ({
  maqam,
  stems,
  natureLevels,
  warmth,
  spatialEnabled,
  customTrack,
  customEq,
  locale,
  onSelectMaqam,
  onStemChange,
  onApplyStemPreset,
  onNatureChange,
  onWarmthChange,
  onToggleSpatial,
  onUploadCustom,
  onClearCustom,
  onCustomEqChange,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const activeMaqam = MAQAMAT.find((m) => m.id === maqam) ?? MAQAMAT[0];

  return (
    <div className="space-y-6">
      <IlluminatedBanner
        image="art/sama-instruments.jpg"
        arabicKicker="كتاب الموسيقى الكبير · الفارابي"
        title={
          locale === "ar"
            ? "المقامات الصوتية ومازج السماع"
            : locale === "ur"
              ? "کلاسیکی مقامات اور سماع اسٹوڈیو"
              : "Classical Maqamat & 4-Stem Sama' Studio"
        }
        subtitle={
          locale === "ar"
            ? "ستة مقامات أصيلة مع ربع الصوت (-50¢)، والناي والعود والدف وأصوات الطبيعة المحلية."
            : locale === "ur"
              ? "چھ مستند مقامات (-50¢)، ڈرون، بانسری، عود، دف اور قدرتی ماحول۔"
              : "Six authentic classical scales with -50¢ microtonal tuning — sculpt Tanpura Drone, Airy Ney, Oud, and Sufi Daf live."
        }
        metaRight={`${activeMaqam.tonicLabel} · ${activeMaqam.classicalHour}`}
      />

      {/* 1. AL-FARABI MAQAMAT */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {MAQAMAT.map((m) => {
            const active = maqam === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMaqam(m.id)}
                className={`text-start rounded-2xl p-4 space-y-1.5 ${
                  active ? "folio-tile-active" : "folio-tile"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: m.swatch }}
                    />
                    <span className="font-serif text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                      {locale === "ar" ? m.nameAr : locale === "ur" ? m.nameUr : m.nameEn}
                    </span>
                  </div>
                  {m.microtonal && (
                    <span
                      className="ltr-mono text-[9.5px] px-2 py-0.5 rounded-full"
                      style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                    >
                      -50¢
                    </span>
                  )}
                </div>

                {locale === "en" && (
                  <p lang="ar" dir="rtl" className="inline-block font-arabic text-base" style={{ color: "var(--gold)" }}>
                    {m.nameAr}
                  </p>
                )}

                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {m.temperament}
                </p>
                <p className="text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                  {m.classicalHour} · {m.tonicLabel}
                </p>
              </button>
            );
          })}
        </div>

        <p
          className="text-xs italic font-serif px-3 py-2 rounded-xl"
          style={{
            background: "var(--bg-subtle)",
            border: "1px solid var(--border-hairline)",
            color: "var(--ink-secondary)",
          }}
        >
          {activeMaqam.alFarabiNote}
        </p>
      </div>

      {/* 2. 4-STEM SAMA' MIXER + LOCAL AUDIO 3-BAND LAYER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 rounded-2xl p-4 folio-tile space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sliders className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              <h3 className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                4-Stem Live Sama&apos; Mixer
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onApplyStemPreset(KHALWAH_PURE_STEMS)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium folio-tile"
                style={{ color: "var(--gold)" }}
              >
                Pure Khalwah Drone
              </button>
              <button
                type="button"
                onClick={() =>
                  onApplyStemPreset({ drone: 0.82, ney: 0.62, oud: 0.82, daf: 0.68, custom: stems.custom })
                }
                className="px-2.5 py-1 rounded-full text-[11px] font-medium folio-tile"
                style={{ color: "var(--ink-secondary)" }}
              >
                Oud &amp; Daf Majlis
              </button>
              <button
                type="button"
                onClick={() => onApplyStemPreset({ ...DEFAULT_STEMS, custom: stems.custom })}
                aria-label="Reset balanced stems"
                className="p-1.5 rounded-full folio-tile"
                style={{ color: "var(--ink-secondary)" }}
              >
                <RotateCcw className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STEM_ITEMS.map((st) => {
              const val = stems[st.key];
              const muted = val <= 0.01;
              return (
                <div
                  key={st.key}
                  className="p-3 rounded-xl space-y-2"
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
                        {st.name}
                      </p>
                      <p className="text-[10.5px] truncate" style={{ color: "var(--ink-muted)" }}>
                        {st.desc}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStemChange(st.key, muted ? 0.75 : 0)}
                      aria-label={muted ? `Unmute ${st.name}` : `Mute ${st.name}`}
                      className="p-1.5 rounded-lg folio-tile"
                      style={{ color: muted ? "var(--rose-earth)" : "var(--gold)" }}
                    >
                      {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(val * 100)}
                      onChange={(e) => onStemChange(st.key, Number(e.target.value) / 100)}
                      className="sufi-slider"
                      aria-label={st.name}
                    />
                    <span className="ltr-mono text-[11px] w-8 text-end" style={{ color: "var(--ink-secondary)" }}>
                      {Math.round(val * 100)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Warmth + Spatial Drift */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 items-center"
            style={{ borderTop: "1px solid var(--border-hairline)" }}
          >
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span style={{ color: "var(--ink-secondary)" }}>Velvet Warmth Filter</span>
                <span className="ltr-mono" style={{ color: "var(--gold)" }}>
                  {warmth}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={warmth}
                onChange={(e) => onWarmthChange(Number(e.target.value))}
                className="sufi-slider"
                aria-label="Tone warmth"
              />
            </div>

            <label
              className="flex items-center justify-between gap-2 text-xs cursor-pointer"
              style={{ color: "var(--ink-primary)" }}
            >
              <span>Gentle Courtyard Spatial Drift</span>
              <input
                type="checkbox"
                checked={spatialEnabled}
                onChange={(e) => onToggleSpatial(e.target.checked)}
                className="accent-[var(--gold)] w-4 h-4"
              />
            </label>
          </div>
        </div>

        {/* Custom Local Audio Stem Layer + Offline Courtyard Nature */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl p-4 folio-tile space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Upload className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
                <h3 className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Your Audio · 3-Band Layer
                </h3>
              </div>
              {customTrack && (
                <button
                  type="button"
                  onClick={onClearCustom}
                  aria-label="Remove local track"
                  className="p-1.5 rounded-lg folio-tile"
                  style={{ color: "var(--rose-earth)" }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <input
              ref={fileRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) onUploadCustom(f);
                e.target.value = "";
              }}
            />

            {!customTrack ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const f = e.dataTransfer.files?.[0];
                  if (f) onUploadCustom(f);
                }}
                className="w-full py-6 px-4 rounded-xl border border-dashed flex flex-col items-center gap-1.5 text-center transition-colors"
                style={{
                  borderColor: "var(--border-strong)",
                  background: "var(--bg-input)",
                }}
              >
                <Disc3 className="w-5 h-5" style={{ color: "var(--gold)" }} aria-hidden="true" />
                <span className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Drop local Ney, Oud, or Recitation file
                </span>
                <span className="text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                  Stays on your device · 3-band Low/Mid/Air split
                </span>
              </button>
            ) : (
              <div className="space-y-2.5">
                <div
                  className="px-3 py-2 rounded-xl flex items-center justify-between text-xs"
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-strong)",
                  }}
                >
                  <span className="font-semibold truncate" style={{ color: "var(--ink-primary)" }}>
                    {customTrack.name}
                  </span>
                  <span className="ltr-mono text-[10.5px]" style={{ color: "var(--gold)" }}>
                    {Math.floor(customTrack.duration / 60)}:
                    {String(Math.floor(customTrack.duration % 60)).padStart(2, "0")}
                  </span>
                </div>
                {(
                  [
                    ["low", "Low (<250 Hz Bass)"],
                    ["mid", "Mid (250–2.4kHz Voice/Oud)"],
                    ["high", "High (>2.4kHz Air)"],
                  ] as [keyof CustomEqBands, string][]
                ).map(([band, label]) => (
                  <div key={band}>
                    <div className="flex justify-between text-[10.5px] mb-1">
                      <span style={{ color: "var(--ink-secondary)" }}>{label}</span>
                      <span className="ltr-mono" style={{ color: "var(--gold)" }}>
                        {Math.round(customEq[band] * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(customEq[band] * 100)}
                      onChange={(e) => onCustomEqChange(band, Number(e.target.value) / 100)}
                      className="sufi-slider"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Offline Courtyard Nature Sanctuary Beds */}
          <div className="rounded-2xl p-4 folio-tile space-y-2.5">
            <h3 className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
              Courtyard Nature Sanctuary (Offline)
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {NATURE_ITEMS.map((item) => {
                const lvl = natureLevels[item.id] ?? 0;
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl space-y-1.5"
                    style={{
                      background: "var(--bg-input)",
                      border: "1px solid var(--border-hairline)",
                    }}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: "var(--ink-primary)" }}>
                        <span style={{ color: lvl > 0.01 ? "var(--gold)" : "var(--ink-muted)" }}>
                          {item.icon}
                        </span>
                        {item.label}
                      </span>
                      <span className="ltr-mono text-[10px]" style={{ color: "var(--ink-muted)" }}>
                        {Math.round(lvl * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(lvl * 100)}
                      onChange={(e) => onNatureChange(item.id, Number(e.target.value) / 100)}
                      className="sufi-slider"
                      aria-label={item.label}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
