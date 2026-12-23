import React, { useState } from "react";
import { Flame, Heart, Play, Sparkles, Wind } from "lucide-react";
import {
  MURAQABAH_PRACTICES,
  type MuraqabahPractice,
} from "@/data/khalwahData";
import { IlluminatedBanner, ManuscriptRule } from "@/components/SufiOrnaments";
import type { Locale } from "@/i18n/strings";

interface MuraqabahViewProps {
  locale: Locale;
  isLatifaQalbActive: boolean;
  onStartMuraqabah: (practice: MuraqabahPractice, candleZen: boolean) => void;
}

type ReaderLang = "ur" | "en" | "ar";

// Minimalist aniconic geometric chest-locus diagram highlighting Latifa-e-Qalb (golden-yellow)
const LataifLocusDiagram: React.FC<{ lightHex: string; locale: Locale }> = ({
  lightHex,
  locale,
}) => (
  <div
    className="rounded-2xl p-4 flex flex-col items-center justify-between gap-2 text-center"
    style={{
      background: "var(--bg-input)",
      border: "1px solid var(--border-strong)",
    }}
  >
    <span
      className="ltr-mono text-[10px] uppercase tracking-widest font-semibold"
      style={{ color: "var(--gold)" }}
    >
      {locale === "ur"
        ? "مقامِ لطیفۂ قلب"
        : locale === "ar"
          ? "موضع لطيفة القلب"
          : "Locus of Latifa-e-Qalb"}
    </span>

    <svg
      viewBox="0 0 200 185"
      className="w-44 h-40"
      role="img"
      aria-label="Geometric diagram of the chest showing Latifa-e-Qalb in the chest"
    >
      <defs>
        <radialGradient id="qalbGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={lightHex} stopOpacity="0.95" />
          <stop offset="42%" stopColor={lightHex} stopOpacity="0.38" />
          <stop offset="100%" stopColor={lightHex} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle Mihrab geometric frame representing the torso outline */}
      <path
        d="M52 172 L52 72 Q52 38 100 22 Q148 38 148 72 L148 172"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.24"
        strokeWidth="1.2"
        style={{ color: "var(--gold)" }}
      />
      <line
        x1="100"
        y1="26"
        x2="100"
        y2="168"
        stroke="currentColor"
        strokeOpacity="0.14"
        strokeDasharray="3 4"
        style={{ color: "var(--gold)" }}
      />

      {/* Active Glowing Latifa-e-Qalb (practitioner's left chest = viewer's right) */}
      <circle cx="132" cy="112" r="34" fill="url(#qalbGlow)" />
      <g transform="translate(132 112)">
        <rect
          x="-10"
          y="-10"
          width="20"
          height="20"
          fill="none"
          stroke={lightHex}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <rect
          x="-10"
          y="-10"
          width="20"
          height="20"
          transform="rotate(45)"
          fill="none"
          stroke={lightHex}
          strokeWidth="1.2"
          opacity="0.85"
        />
        <circle r="5" fill={lightHex} />
      </g>
      <text
        x="132"
        y="156"
        textAnchor="middle"
        fill={lightHex}
        fontSize="13"
        fontWeight="700"
        fontFamily="Amiri, serif"
      >
        قَلْب · زرد نور
      </text>
    </svg>

    <p className="text-[11px] leading-snug" style={{ color: "var(--ink-secondary)" }}>
      {locale === "ur"
        ? "سینے میں قلب کا مقام · انوار کا رنگ زرد"
        : locale === "ar"
          ? "موضع القلب في الصدر · لون الأنوار أصفر"
          : "The heart in the chest · Its light is yellow (zard)"}
    </p>
  </div>
);

export const MuraqabahView: React.FC<MuraqabahViewProps> = ({
  locale,
  isLatifaQalbActive,
  onStartMuraqabah,
}) => {
  const [readerLang, setReaderLang] = useState<ReaderLang>(
    locale
  );
  const practice = MURAQABAH_PRACTICES[0];

  const paragraphs =
    readerLang === "ur"
      ? practice.aboutUr
      : readerLang === "ar"
        ? practice.aboutAr
        : practice.aboutEn;

  const isReaderRtl = readerLang !== "en";

  return (
    <div className="space-y-6">
      <IlluminatedBanner
        image="art/latifa-qalb.jpg"
        arabicKicker="١۔ لطیفۂ قلب · مراقبہ و تزکیہ"
        title={
          locale === "ur"
            ? "لطیفۂ قلب کا مراقبہ"
            : locale === "ar"
              ? "مراقبة لطيفة القلب"
              : "Latifa-e-Qalb: Muraqabah of the Heart"
        }
        subtitle={
          locale === "ur"
            ? "فیض: حضرت آدم علیہ السلام · انوار کا رنگ: زرد · سانس اندر «اللّٰهُ» اور سانس باہر «هُوَ»"
            : locale === "ar"
              ? "فيض سيّدنا آدم عليه السلام · لون الأنوار: أصفر ذهبي · شهيق «اللّٰهُ» وزفير «هُوَ»"
              : "Faiz of Prophet Adam (AS) · Golden-Yellow Light (Zard) · Tashahhud Posture · Inhale 'Allah' → Exhale 'Hu' (Zarb-e-Qalb)"
        }
        metaRight={isLatifaQalbActive ? "ACTIVE · ZARD NOOR" : "17m Guided Muraqabah"}
      />

      {/* SACRED METADATA FOLIO STRIP */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        {[
          {
            label: locale === "ur" ? "سلسلۂ فیض" : locale === "ar" ? "الفيض" : "Spiritual Stream (Faiz)",
            value: locale === "ur" ? practice.faizUr : locale === "ar" ? practice.faizAr : practice.faizEn,
            dot: null as string | null,
          },
          {
            label: locale === "ur" ? "انوارات کا رنگ" : locale === "ar" ? "لون الأنوار" : "Color of Light (Anwar)",
            value: locale === "ur" ? practice.lightColorUr : locale === "ar" ? practice.lightColorAr : practice.lightColorEn,
            dot: practice.lightHex,
          },
          {
            label: locale === "ur" ? "نشست (بیٹھنے کا انداز)" : locale === "ar" ? "الجلسة" : "Posture (Nishist)",
            value: locale === "ur" ? practice.postureUr : locale === "ar" ? practice.postureAr : practice.postureEn,
            dot: null,
          },
          {
            label: locale === "ur" ? "مقامِ توجہ" : locale === "ar" ? "موضع التوجّه" : "Focus Locus",
            value: locale === "ur" ? practice.locusUr : locale === "ar" ? practice.locusAr : practice.locusEn,
            dot: null,
          },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl p-3.5 folio-tile space-y-1">
            <span className="text-[10.5px] block" style={{ color: "var(--ink-muted)" }}>
              {card.label}
            </span>
            <div className="flex items-center gap-2">
              {card.dot && (
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 shadow-[0_0_12px_#F2C14E]"
                  style={{ background: card.dot }}
                  aria-hidden="true"
                />
              )}
              <span
                className={`text-xs font-semibold ${locale === "ur" ? "font-urdu leading-loose" : ""}`}
                style={{ color: "var(--ink-primary)" }}
              >
                {card.value}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* INTRODUCTION + CHEST LOCUS DIAGRAM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <article className="lg:col-span-8 rounded-2xl p-5 sm:p-6 folio-tile space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 shrink-0" style={{ color: "#F2C14E" }} aria-hidden="true" />
              <h3
                dir={isReaderRtl ? "rtl" : "ltr"}
                lang={readerLang}
                className={
                  readerLang === "ur"
                    ? "font-urdu text-lg font-bold leading-loose"
                    : readerLang === "ar"
                      ? "font-arabic text-xl font-bold"
                      : "font-serif text-lg font-bold"
                }
                style={{ color: "var(--ink-primary)" }}
              >
                {readerLang === "ur"
                  ? "اس مشق کے بارے میں"
                  : readerLang === "ar"
                    ? "عن هذه الممارسة"
                    : "About this practice"}
              </h3>
            </div>

            {/* Language Switcher for the Discourse */}
            <div
              dir="ltr"
              className="inline-flex items-center p-0.5 rounded-full"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              {(
                [
                  ["ur", "اردو"],
                  ["en", "English"],
                  ["ar", "العربية"],
                ] as [ReaderLang, string][]
              ).map(([code, lbl]) => {
                const sel = readerLang === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setReaderLang(code)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all"
                    style={
                      sel
                        ? { background: "var(--gold)", color: "var(--gold-ink)" }
                        : { color: "var(--ink-secondary)" }
                    }
                  >
                    {lbl}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            dir={isReaderRtl ? "rtl" : "ltr"}
            lang={readerLang}
            className={`space-y-3.5 ${
              readerLang === "ur"
                ? "font-urdu text-[16px] leading-[2.35]"
                : readerLang === "ar"
                  ? "font-arabic text-[17px] leading-[2]"
                  : "text-sm leading-relaxed"
            }`}
            style={{ color: "var(--ink-primary)" }}
          >
            {paragraphs.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>

        </article>

        {/* Right Sidebar: Geometric Chest Locus Diagram + Direct Launch CTA */}
        <div className="lg:col-span-4 space-y-3.5">
          <LataifLocusDiagram lightHex={practice.lightHex} locale={locale} />

          <div
            className="rounded-2xl p-4 space-y-3"
            style={{
              background:
                "linear-gradient(155deg, color-mix(in srgb, #F2C14E 14%, var(--bg-card)), var(--bg-card))",
              border: "1px solid var(--border-strong)",
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" style={{ color: "#F2C14E" }} aria-hidden="true" />
              <span className="font-serif text-base font-bold" style={{ color: "var(--ink-primary)" }}>
                {locale === "ur"
                  ? "عملی مراقبہ شروع کریں"
                  : locale === "ar"
                    ? "ابدأ مراقبة لطيفة القلب"
                    : "Enter Latifa-e-Qalb Practice"}
              </span>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
              {locale === "ur"
                ? "۲ منٹ نشستِ تشہد ← ۱۰ منٹ «اللّٰهُ · هُوَ» ضربِ قلب (زرد نور + مقامِ بیاتی) ← ۵ منٹ خاموش اطمینان۔"
                : "2m Tashahhud Settling → 10m Allahu / Hu Zarb-e-Qalb (Golden-Yellow Light + Maqam Bayati Pure Drone) → 5m Silent Sukun."}
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onStartMuraqabah(practice, false)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold btn-gilded"
              >
                <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                {locale === "ur"
                  ? "مراقبہ لطیفۂ قلب شروع کریں (17m)"
                  : locale === "ar"
                    ? "ابدأ المراقبة (17 دقيقة)"
                    : "Begin Guided Muraqabah (17m)"}
              </button>
              <button
                type="button"
                onClick={() => onStartMuraqabah(practice, true)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-semibold folio-tile"
                style={{ color: "#F2C14E" }}
              >
                <Flame className="w-3.5 h-3.5" aria-hidden="true" />
                {locale === "ur"
                  ? "چراغِ خلوت (آنکھیں بند) موڈ"
                  : locale === "ar"
                    ? "الدخول في خلوة السراج المظلمة"
                    : "Enter Candle Khalwah (Eyes-Closed)"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <ManuscriptRule
        label={
          readerLang === "ur"
            ? "سانس اور ذکر"
            : readerLang === "ar"
              ? "النفَس والذكر"
              : "Breath and remembrance"
        }
      />

      {/* BREATH RHYTHM */}
      <div className="space-y-4">
        {/* Visual Inhale Allahu / Exhale Hu Rhythm Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            className="rounded-2xl p-4 flex items-center justify-between gap-3"
            style={{
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-strong)",
            }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: "var(--jade)" }}>
                <Wind className="w-3.5 h-3.5" />
                {readerLang === "ur" ? "سانس اندر کھینچیں (5s)" : "Inhale Inward (5s)"}
              </span>
              <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
                {readerLang === "ur"
                  ? "سانس اندر لیتے ہوئے «اللّٰه» کا خیال کریں"
                  : "Breathe in with “Allah”"}
              </p>
            </div>
            <span
              lang="ar"
              dir="rtl"
              className="font-arabic text-3xl font-bold shrink-0"
              style={{ color: "#F2C14E" }}
            >
              اللّٰهُ
            </span>
          </div>

          <div
            className="rounded-2xl p-4 flex items-center justify-between gap-3"
            style={{
              background: "color-mix(in srgb, #F2C14E 10%, var(--bg-card))",
              border: "1px solid var(--border-strong)",
            }}
          >
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold" style={{ color: "#F2C14E" }}>
                <Heart className="w-3.5 h-3.5" />
                {readerLang === "ur" ? "سانس باہر (5s)" : "Exhale (5s)"}
              </span>
              <p className="text-xs mt-1" style={{ color: "var(--ink-secondary)" }}>
                {readerLang === "ur"
                  ? "سانس باہر نکالتے ہوئے «هُو» کا خیال کریں"
                  : "Breathe out with “Hu”"}
              </p>
            </div>
            <span
              lang="ar"
              dir="rtl"
              className="font-arabic text-3xl font-bold shrink-0"
              style={{ color: "var(--jade)" }}
            >
              هُوَ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
