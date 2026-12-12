import React, { useMemo, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Feather,
  Play,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  COLLISION_DOMAINS,
  type MaqamId,
  type MuhasabahNote,
  POLYMATH_BRIEFS,
  type PolymathBrief,
  generatePolymathSpark,
} from "@/data/khalwahData";
import { IlluminatedBanner } from "@/components/SufiOrnaments";
import type { Locale } from "@/i18n/strings";

interface PolymathWisdomViewProps {
  briefIndex: number;
  notes: MuhasabahNote[];
  activeMaqam: MaqamId;
  todayDhikr: number;
  locale: Locale;
  onBriefIndexChange: (idx: number) => void;
  onEnterBriefPractice: (brief: PolymathBrief) => void;
  onSaveNote: (note: Omit<MuhasabahNote, "id" | "createdAt">) => void;
  onDeleteNote: (id: string) => void;
}

export const PolymathWisdomView: React.FC<PolymathWisdomViewProps> = ({
  briefIndex,
  notes,
  activeMaqam,
  todayDhikr,
  locale,
  onBriefIndexChange,
  onEnterBriefPractice,
  onSaveNote,
  onDeleteNote,
}) => {
  const brief =
    POLYMATH_BRIEFS[
      ((briefIndex % POLYMATH_BRIEFS.length) + POLYMATH_BRIEFS.length) %
        POLYMATH_BRIEFS.length
    ];

  const [domainA, setDomainA] = useState("tasawwuf");
  const [domainB, setDomainB] = useState("acoustics");
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  const spark = useMemo(
    () => generatePolymathSpark(domainA, domainB),
    [domainA, domainB]
  );

  const handleRandomCollide = () => {
    const a = Math.floor(Math.random() * COLLISION_DOMAINS.length);
    let b = Math.floor(Math.random() * COLLISION_DOMAINS.length);
    if (b === a) b = (a + 1) % COLLISION_DOMAINS.length;
    setDomainA(COLLISION_DOMAINS[a].id);
    setDomainB(COLLISION_DOMAINS[b].id);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const body = noteBody.trim();
    if (!body) return;
    onSaveNote({
      title: noteTitle.trim() || `${brief.scholar} · Tadabbur`,
      body,
      scholar: brief.scholar,
      maqam: activeMaqam,
      dhikrTotal: todayDhikr,
      domains: [domainA, domainB],
    });
    setNoteTitle("");
    setNoteBody("");
  };

  const handleExportMd = () => {
    if (notes.length === 0) return;
    const date = new Date().toISOString().slice(0, 10);
    const lines = [
      "---",
      `title: "Khalwah Muhasabah & Bayt al-Hikmah Vault (${date})"`,
      `exported_at: "${new Date().toISOString()}"`,
      `tags: [khalwah, muhasabah, polymath, dhikr, qalamvault]`,
      "---",
      "",
      `# Khalwah (خلوة) — Muhasabah & Polymath Vault (${date})`,
      "",
      ...notes.flatMap((n) => [
        `## ${n.title}`,
        `- **Date:** ${new Date(n.createdAt).toLocaleString()}`,
        `- **Sage Lens:** ${n.scholar ?? "Cross-Domain"} · **Maqam:** ${n.maqam} · **Dhikr:** ${n.dhikrTotal}`,
        `- **Domains:** ${n.domains.join(" × ")}`,
        "",
        n.body,
        "",
        "---",
        "",
      ]),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `khalwah-vault-${date}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <IlluminatedBanner
        image="art/bayt-al-hikmah.jpg"
        arabicKicker="بيت الحكمة · الحكماء والموسوعيون"
        title={
          locale === "ar"
            ? "بيت الحكمة — الموسوعية ومحاسبة القلب"
            : locale === "ur"
              ? "بیت الحکمت — جامع العلوم مطالعہ اور محاسبہ"
              : "Bayt al-Hikmah — Polymath Folios & Muhasabah Vault"
        }
        subtitle={
          locale === "ar"
            ? "اثنا عشر حكيماً من الغزالي والفارابي وابن سينا وابن الهيثم والبيروني والرومي، مع دفتر محاسبة يُصدَّر بصيغة Markdown."
            : locale === "ur"
              ? "امام غزالی، الفارابی، ابنِ سینا، ابنِ الہیثم، البیرونی اور رومی کی حکمت اور نجی دفترِ محاسبہ۔"
              : "Twelve illuminated folios uniting classical Islamic polymaths & Sufi sages with cross-domain sparks and a private Markdown vault."
        }
        metaRight={`12 Sages · ${notes.length} Notes`}
      />

      {/* 1. ILLUMINATED SAGE & POLYMATH FOLIO */}
      <article
        className="rounded-2xl p-5 sm:p-6 space-y-4"
        style={{
          background:
            "linear-gradient(155deg, color-mix(in srgb, var(--gold) 10%, var(--bg-card)), var(--bg-card))",
          border: "1px solid var(--border-strong)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
              {locale === "ar"
                ? "مخطوط بيت الحكمة"
                : locale === "ur"
                  ? "بیت الحکمت کا روزانہ سبق"
                  : "Bayt al-Hikmah · Illuminated Folio"}
            </span>
            <span className="ltr-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
              {briefIndex + 1} / {POLYMATH_BRIEFS.length}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                onBriefIndexChange(
                  (briefIndex - 1 + POLYMATH_BRIEFS.length) % POLYMATH_BRIEFS.length
                )
              }
              aria-label="Previous scholar folio"
              className="p-1.5 rounded-full folio-tile"
              style={{ color: "var(--ink-primary)" }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onBriefIndexChange((briefIndex + 1) % POLYMATH_BRIEFS.length)
              }
              aria-label="Next scholar folio"
              className="p-1.5 rounded-full folio-tile"
              style={{ color: "var(--ink-primary)" }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold" style={{ color: "var(--ink-primary)" }}>
              {brief.scholar}{" "}
              <span className="text-sm font-normal" style={{ color: "var(--ink-muted)" }}>
                ({brief.era})
              </span>
            </h2>
            <p lang="ar" dir="rtl" className="inline-block font-arabic text-xl" style={{ color: "var(--gold)" }}>
              {brief.arabicScholar}
            </p>
            <p className="font-serif italic text-xs mt-0.5" style={{ color: "var(--ink-muted)" }}>
              {brief.workTitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {brief.domains.map((d) => (
              <span
                key={d}
                className="text-[11px] font-medium px-3 py-1 rounded-full"
                style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-serif text-lg font-semibold" style={{ color: "var(--ink-primary)" }}>
            {brief.title}
          </h3>
          <p className="text-xs font-semibold" style={{ color: "var(--gold)" }}>
            Principle: {brief.mentalModel}
          </p>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            {brief.insight}
          </p>
        </div>

        <blockquote
          className="p-3.5 rounded-xl space-y-1"
          style={{
            background: "var(--bg-input)",
            borderInlineStart: "3px solid var(--gold)",
          }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--gold)" }}>
            Contemplation Prompt (Tadabbur)
          </p>
          <p className="font-serif italic text-base leading-relaxed" style={{ color: "var(--ink-primary)" }}>
            {brief.contemplationPrompt}
          </p>
        </blockquote>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="ltr-mono text-[11px]" style={{ color: "var(--ink-muted)" }}>
            Paired: Maqam {brief.pairedMaqam} · {brief.pairedBreathId}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setNoteTitle(`${brief.scholar}: ${brief.title}`);
                setNoteBody(`Prompt: ${brief.contemplationPrompt}\n\nReflection:\n`);
              }}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium folio-tile"
              style={{ color: "var(--ink-primary)" }}
            >
              Reflect in Vault
            </button>
            <button
              type="button"
              onClick={() => onEnterBriefPractice(brief)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold btn-gilded"
            >
              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
              Enter Paired Practice
            </button>
          </div>
        </div>
      </article>

      {/* 2. CROSS-DOMAIN COLLISION + MUHASABAH & TADABBUR VAULT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl p-4 folio-tile space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
              <h3 className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                Cross-Domain Synthesis Spark
              </h3>
            </div>
            <button
              type="button"
              onClick={handleRandomCollide}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium folio-tile"
              style={{ color: "var(--gold)" }}
            >
              <Shuffle className="w-3 h-3" aria-hidden="true" />
              Weave
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              [domainA, setDomainA, "First discipline"],
              [domainB, setDomainB, "Second discipline"],
            ].map(([val, setter, aria]) => (
              <select
                key={aria as string}
                value={val as string}
                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                aria-label={aria as string}
                className="px-2.5 py-2 rounded-xl text-xs"
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-hairline)",
                  color: "var(--ink-primary)",
                }}
              >
                {COLLISION_DOMAINS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            ))}
          </div>

          <div
            className="p-3.5 rounded-xl space-y-2"
            style={{
              background: "var(--bg-input)",
              border: "1px solid var(--border-hairline)",
            }}
          >
            <p className="font-serif text-base font-bold" style={{ color: "var(--gold)" }}>
              {spark.title}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: "var(--ink-primary)" }}>
              {spark.question}
            </p>
            <p
              className="text-[11px] pt-2"
              style={{
                borderTop: "1px solid var(--border-hairline)",
                color: "var(--ink-secondary)",
              }}
            >
              Practice: {spark.contemplation}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setNoteTitle(spark.title);
              setNoteBody(`Question: ${spark.question}\n\nNotes:\n`);
            }}
            className="w-full py-2 rounded-xl text-xs font-semibold folio-tile"
            style={{ color: "var(--ink-primary)" }}
          >
            Send Spark to Muhasabah Vault
          </button>
        </div>

        {/* Muhasabah & Tadabbur Notebook */}
        <div className="lg:col-span-7 rounded-2xl p-4 folio-tile space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Feather className="w-4 h-4" style={{ color: "var(--gold)" }} aria-hidden="true" />
                <h3 className="font-serif text-base font-semibold" style={{ color: "var(--ink-primary)" }}>
                  Muhasabah &amp; Tadabbur Vault ({notes.length})
                </h3>
              </div>
              <p className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                Stored privately in your browser · Export Markdown (.md) for Obsidian / QalamVault
              </p>
            </div>
            {notes.length > 0 && (
              <button
                type="button"
                onClick={handleExportMd}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold folio-tile"
                style={{ color: "var(--gold)" }}
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                Export .md
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-2">
            <input
              type="text"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Entry title (e.g., Sahar Reflection, Al-Ghazali Mirror Note...)"
              className="w-full px-3 py-2 rounded-xl text-xs"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            />
            <textarea
              rows={3}
              value={noteBody}
              onChange={(e) => setNoteBody(e.target.value)}
              placeholder="Write a quiet heart reflection, gratitude, or cross-domain synthesis..."
              className="w-full px-3 py-2 rounded-xl text-xs resize-none"
              style={{
                background: "var(--bg-input)",
                border: "1px solid var(--border-hairline)",
                color: "var(--ink-primary)",
              }}
            />
            <div className="flex items-center justify-between gap-2">
              <span className="ltr-mono text-[10.5px]" style={{ color: "var(--ink-muted)" }}>
                Maqam {activeMaqam} · {todayDhikr} dhikr today
              </span>
              <button
                type="submit"
                disabled={!noteBody.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold btn-gilded disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Inscribe Note
              </button>
            </div>
          </form>

          {notes.length > 0 && (
            <div className="space-y-2 max-h-52 overflow-y-auto pe-1 pt-1">
              {notes.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-xl flex items-start justify-between gap-2"
                  style={{
                    background: "var(--bg-input)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-serif text-sm font-bold truncate" style={{ color: "var(--ink-primary)" }}>
                      {n.title}
                    </p>
                    <p
                      className="text-xs whitespace-pre-line line-clamp-3"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {n.body}
                    </p>
                    <p className="ltr-mono text-[10px]" style={{ color: "var(--ink-muted)" }}>
                      {new Date(n.createdAt).toLocaleDateString()} · Maqam {n.maqam} · {n.dhikrTotal} dhikr
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(n.id)}
                    aria-label={`Delete ${n.title}`}
                    className="p-1.5 rounded-lg shrink-0 hover:opacity-80"
                    style={{ color: "var(--rose-earth)" }}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
