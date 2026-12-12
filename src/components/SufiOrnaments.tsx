import React from "react";
import { assetUrl } from "@/lib/assets";

// Illuminated Fine-Art Section Header Banner with warm manuscript scrim & gilt border
export const IlluminatedBanner: React.FC<{
  image: string;
  arabicKicker: string;
  title: string;
  subtitle: string;
  metaRight?: string;
}> = ({ image, arabicKicker, title, subtitle, metaRight }) => (
  <div
    className="relative rounded-2xl overflow-hidden min-h-[132px] sm:min-h-[154px] flex items-end p-4 sm:p-5"
    style={{ border: "1px solid var(--border-strong)" }}
  >
    <img
      src={assetUrl(image)}
      alt=""
      aria-hidden="true"
      loading="lazy"
      className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
    />
    {/* Rich dark walnut scrim ensures crisp gold & ivory contrast in both Night and Parchment themes */}
    <div
      className="absolute inset-0"
      style={{
        background:
          "linear-gradient(95deg, rgba(12, 9, 6, 0.90) 0%, rgba(12, 9, 6, 0.72) 55%, rgba(12, 9, 6, 0.38) 100%)",
      }}
      aria-hidden="true"
    />
    <div className="relative z-10 w-full flex flex-wrap items-end justify-between gap-3">
      <div className="space-y-0.5 max-w-xl">
        <p
          lang="ar"
          dir="rtl"
          className="inline-block font-arabic text-base sm:text-lg leading-tight"
          style={{ color: "#EBC37C" }}
        >
          {arabicKicker}
        </p>
        <h2 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-[#F7EEDB]">
          {title}
        </h2>
        <p className="text-xs leading-relaxed text-[#D8CBB2]">{subtitle}</p>
      </div>
      {metaRight && (
        <span
          className="ltr-mono text-[10.5px] px-3 py-1 rounded-full shrink-0"
          style={{
            background: "rgba(12, 9, 6, 0.72)",
            border: "1px solid rgba(235, 195, 124, 0.42)",
            color: "#EBC37C",
          }}
        >
          {metaRight}
        </span>
      )}
    </div>
  </div>
);

// Authentic 8-pointed Rub el Hizb emblem (۞)
export const RubElHizbMark: React.FC<{ className?: string }> = ({
  className = "w-6 h-6",
}) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="10"
      y="10"
      width="20"
      height="20"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <rect
      x="10"
      y="10"
      width="20"
      height="20"
      transform="rotate(45 20 20)"
      stroke="currentColor"
      strokeWidth="1.5"
    />
    <circle cx="20" cy="20" r="3.4" fill="currentColor" />
  </svg>
);

// Delicate manuscript section divider with central geometric medallion
export const ManuscriptRule: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center gap-3 my-1" aria-hidden="true">
    <div
      className="h-px flex-1"
      style={{
        background:
          "linear-gradient(90deg, transparent, var(--border-strong), transparent)",
      }}
    />
    {label ? (
      <span
        className="font-serif italic text-xs tracking-wider px-1"
        style={{ color: "var(--gold)" }}
      >
        {label}
      </span>
    ) : (
      <RubElHizbMark className="w-3.5 h-3.5 text-[var(--gold)] opacity-75" />
    )}
    <div
      className="h-px flex-1"
      style={{
        background:
          "linear-gradient(90deg, transparent, var(--border-strong), transparent)",
      }}
    />
  </div>
);

// Subtle corner gilt ornaments for the primary Mihrab Sanctuary card
export const CornerFiligree: React.FC = () => (
  <>
    {(
      [
        "top-3 left-3",
        "top-3 right-3 -scale-x-100",
        "bottom-3 left-3 -scale-y-100",
        "bottom-3 right-3 -scale-x-100 -scale-y-100",
      ] as const
    ).map((pos) => (
      <svg
        key={pos}
        viewBox="0 0 36 36"
        fill="none"
        className={`pointer-events-none absolute ${pos} w-7 h-7 opacity-40`}
        style={{ color: "var(--gold)" }}
        aria-hidden="true"
      >
        <path
          d="M2 22V6C2 3.8 3.8 2 6 2H22"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <path d="M6 14V6H14" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="6" cy="6" r="1.5" fill="currentColor" />
      </svg>
    ))}
  </>
);
