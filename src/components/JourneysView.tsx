import React from "react";
import { ArrowRight, Compass, Play, RotateCcw, SkipForward, Square } from "lucide-react";
import { GUIDED_JOURNEYS, type GuidedJourney } from "@/data/khalwahData";
import type { Locale } from "@/i18n/strings";

interface JourneysViewProps {
  activeJourneyId: string | null;
  activeStageIndex: number;
  remainingSec: number;
  locale: Locale;
  onStartJourney: (j: GuidedJourney) => void;
  onSkipStage: () => void;
  onRestartJourney: () => void;
  onStopJourney: () => void;
}

function fmtClock(sec: number): string {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export const JourneysView: React.FC<JourneysViewProps> = ({
  activeJourneyId,
  activeStageIndex,
  remainingSec,
  locale,
  onStartJourney,
  onSkipStage,
  onRestartJourney,
  onStopJourney,
}) => {
  const active = activeJourneyId
    ? GUIDED_JOURNEYS.find((j) => j.id === activeJourneyId) ?? null
    : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold" style={{ color: "var(--ink-primary)" }}>
              {locale === "ar"
                ? "الرحلات الروحية والموسوعية"
                : locale === "ur"
                  ? "مربوط روحانی و علمی نشستیں"
                  : "Guided Mystical & Polymath Journeys"}
            </h2>
          </div>
          <p className="text-xs mt-0.5" style={{ color: "var(--ink-secondary)" }}>
            {locale === "ar"
              ? "تسلسل متناغم بين التنفس والذِكر والمقامات والسكون الصامت."
              : locale === "ur"
                ? "سانس، ذکر، کلاسیکی مقامات اور خاموش مراقبے کا مرحلہ وار سفر۔"
                : "Unhurried multi-stage retreats flowing across Breathwork → Dhikr → Maqam Sama' → Pure Silence (Sukun)."}
          </p>
        </div>
      </div>

      {/* Active Journey Stepper */}
      {active && (
        <div
          className="rounded-2xl p-4 space-y-3"
          style={{
            background: "color-mix(in srgb, var(--gold) 10%, var(--bg-card))",
            border: "1px solid var(--border-strong)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span
                className="ltr-mono text-[10px] uppercase tracking-widest font-semibold"
                style={{ color: "var(--gold)" }}
              >
                ACTIVE RETREAT · STAGE {activeStageIndex + 1}/{active.stages.length}
              </span>
              <h3 className="font-serif text-lg font-bold" style={{ color: "var(--ink-primary)" }}>
                {locale === "ar" ? active.nameAr : locale === "ur" ? active.nameUr : active.nameEn}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="ltr-mono text-xs px-3 py-1 rounded-full"
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                {fmtClock(remainingSec)}
              </span>
              {activeStageIndex < active.stages.length - 1 && (
                <button
                  type="button"
                  onClick={onSkipStage}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold folio-tile"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                  Next
                </button>
              )}
              <button
                type="button"
                onClick={onRestartJourney}
                aria-label="Restart journey"
                className="p-1.5 rounded-full folio-tile"
                style={{ color: "var(--ink-secondary)" }}
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onStopJourney}
                aria-label="Stop journey"
                className="p-1.5 rounded-full folio-tile"
                style={{ color: "var(--rose-earth)" }}
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {active.stages.map((st, idx) => {
              const current = idx === activeStageIndex;
              const done = idx < activeStageIndex;
              return (
                <div
                  key={st.id}
                  className={`rounded-xl p-3 ${current ? "folio-tile-active" : "folio-tile"}`}
                  style={{ opacity: current ? 1 : done ? 0.78 : 0.62 }}
                >
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="ltr-mono font-semibold" style={{ color: "var(--gold)" }}>
                      {done ? "✓" : `${idx + 1}.`} {st.durationMin}m
                    </span>
                    <span className="capitalize" style={{ color: "var(--jade)" }}>
                      {st.silentStillness ? "Sukun" : `Maqam ${st.maqam}`}
                    </span>
                  </div>
                  <p className="text-xs font-semibold mt-1" style={{ color: "var(--ink-primary)" }}>
                    {locale === "ar" ? st.arabicTitle : st.title}
                  </p>
                  <p className="text-[11px] mt-1 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                    {st.guidance}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Curated Sufi & Polymath Journey Folios */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {GUIDED_JOURNEYS.map((j) => {
          const isActive = activeJourneyId === j.id;
          return (
            <div
              key={j.id}
              className={`rounded-2xl p-4 flex flex-col justify-between gap-3.5 ${
                isActive ? "folio-tile-active" : "folio-tile"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full"
                    style={{
                      background: "var(--jade-soft)",
                      color: "var(--jade)",
                    }}
                  >
                    {j.badge}
                  </span>
                  <span className="ltr-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
                    {j.totalMinutes}m · {j.stages.length} stages
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-lg font-bold leading-snug" style={{ color: "var(--ink-primary)" }}>
                    {locale === "ar" ? j.nameAr : locale === "ur" ? j.nameUr : j.nameEn}
                  </h3>
                  {locale === "en" && (
                    <p lang="ar" dir="rtl" className="inline-block font-arabic text-sm mt-0.5" style={{ color: "var(--gold)" }}>
                      {j.nameAr}
                    </p>
                  )}
                </div>

                <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
                  {j.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  {j.stages.map((st, idx) => (
                    <React.Fragment key={st.id}>
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10.5px]"
                        style={{
                          background: "var(--bg-input)",
                          border: "1px solid var(--border-hairline)",
                          color: "var(--ink-primary)",
                        }}
                      >
                        <span className="ltr-mono" style={{ color: "var(--gold)" }}>
                          {st.durationMin}m
                        </span>
                        <span>{locale === "ar" ? st.arabicTitle : st.title}</span>
                      </span>
                      {idx < j.stages.length - 1 && (
                        <ArrowRight className="w-3 h-3 opacity-45 shrink-0" aria-hidden="true" />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div
                className="pt-3 flex items-center justify-between gap-2"
                style={{ borderTop: "1px solid var(--border-hairline)" }}
              >
                <span className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                  Auto-transitions Maqam, breath &amp; silence
                </span>
                <button
                  type="button"
                  onClick={() => onStartJourney(j)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold btn-gilded shrink-0"
                >
                  <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                  {isActive
                    ? locale === "ar"
                      ? "إعادة"
                      : "Restart"
                    : locale === "ar"
                      ? "ابدأ الرحلة"
                      : locale === "ur"
                        ? "شروع کریں"
                        : "Begin Retreat"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
