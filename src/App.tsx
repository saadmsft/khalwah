import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Compass,
  Feather,
  Flame,
  Heart,
  Mic,
  Moon,
  Music2,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Shuffle,
  SkipForward,
  Sparkles,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  type BreathProtocol,
  type CustomEqBands,
  DEFAULT_NATURE_LEVELS,
  type DhikrPreset,
  GUIDED_JOURNEYS,
  type GuidedJourney,
  type JourneyStage,
  KHALWAH_PURE_STEMS,
  type MaqamId,
  type MuhasabahNote,
  type MuraqabahPractice,
  type NatureBedId,
  POLYMATH_BRIEFS,
  type PolymathBrief,
  SANCTUARY_MODES,
  type SanctuaryMode,
  type StemLevels,
  getBreathById,
  getDhikrById,
  getMaqamById,
  getModeById,
  getTodayBriefIndex,
} from "@/data/khalwahData";
import { SufiAudioEngine, type SufiEngineConfig } from "@/audio/sufiEngine";
import { DhikrMicDetector, type DhikrMicSnapshot } from "@/audio/dhikrMic";
import {
  AstrolabeCanvas,
  type BreathPhaseKind,
  type CanvasViewMode,
} from "@/components/AstrolabeCanvas";
import {
  CornerFiligree,
  ManuscriptRule,
} from "@/components/SufiOrnaments";
import { assetUrl } from "@/lib/assets";
import { JourneysView } from "@/components/JourneysView";
import { MuraqabahView } from "@/components/MuraqabahView";
import { DhikrBreathView } from "@/components/DhikrBreathView";
import { SamaMaqamView } from "@/components/SamaMaqamView";
import { PolymathWisdomView } from "@/components/PolymathWisdomView";
import {
  LOCALES,
  type Locale,
  STRINGS,
  detectInitialLocale,
} from "@/i18n/strings";

type DockTab = "muraqabah" | "journeys" | "dhikr" | "sama" | "hikmah";
type ThemePolarity = "khanqah" | "parchment";

const STORAGE_DHIKR_KEY = "khalwah_dhikr_today_v1";
const STORAGE_NOTES_KEY = "khalwah_muhasabah_notes_v1";
const STORAGE_THEME_KEY = "khalwah_theme_v1";

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function localDay(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function loadTodayDhikr(): number {
  const today = localDay();
  const data = loadJson<{ date: string; total: number }>(STORAGE_DHIKR_KEY, {
    date: today,
    total: 0,
  });
  return data.date === today ? data.total : 0;
}

function fmtClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => detectInitialLocale());
  const [theme, setTheme] = useState<ThemePolarity>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY);
      if (saved === "parchment" || saved === "khanqah") return saved;
    } catch {
      // ignore
    }
    return "khanqah";
  });
  const [candleMode, setCandleMode] = useState<boolean>(false);

  const [modeId, setModeId] = useState<SanctuaryMode>("khalwah");
  const [dockTab, setDockTab] = useState<DockTab>("muraqabah");
  const [canvasMode, setCanvasMode] = useState<CanvasViewMode>("breath");

  // Audio & Maqam State
  const [maqam, setMaqam] = useState<MaqamId>("hijaz");
  const [stems, setStems] = useState<StemLevels>(KHALWAH_PURE_STEMS);
  const [natureLevels, setNatureLevels] =
    useState<Record<NatureBedId, number>>(DEFAULT_NATURE_LEVELS);
  const [customTrack, setCustomTrack] = useState<{
    name: string;
    duration: number;
  } | null>(null);
  const [customEq, setCustomEq] = useState<CustomEqBands>({
    low: 0.85,
    mid: 0.9,
    high: 0.8,
  });
  const [hrvSwellEnabled, setHrvSwellEnabled] = useState<boolean>(true);
  const [spatialEnabled, setSpatialEnabled] = useState<boolean>(true);
  const [warmth, setWarmth] = useState<number>(78);
  const [volume, setVolume] = useState<number>(0.74);
  const [muted, setMuted] = useState<boolean>(false);
  const [variationSeed, setVariationSeed] = useState<number>(0);

  // Breathwork, Dhikr & Offline Mic State
  const [breathId, setBreathId] = useState<string>("pas-e-anfas");
  const [breathAudioCues, setBreathAudioCues] = useState<boolean>(false);
  const [autoCountOnBreath, setAutoCountOnBreath] = useState<boolean>(true);
  const [dhikrId, setDhikrId] = useState<string>("pas-e-anfas-dhikr");
  const [customPhrase, setCustomPhrase] = useState<string>("سُبْحَانَ اللّٰهِ");
  const [customTarget, setCustomTarget] = useState<number>(33);
  const [dhikrCount, setDhikrCount] = useState<number>(0);
  const [dhikrTodayTotal, setDhikrTodayTotal] = useState<number>(() =>
    loadTodayDhikr()
  );
  const [beadSoundEnabled, setBeadSoundEnabled] = useState<boolean>(true);
  const [micSensitivity, setMicSensitivity] = useState<number>(62);
  const [micMinGapMs, setMicMinGapMs] = useState<number>(680);
  const [micSnapshot, setMicSnapshot] = useState<DhikrMicSnapshot>({
    active: false,
    calibrating: false,
    voiceLevel: 0,
    threshold: 0.28,
    noiseFloor: 0.06,
    speaking: false,
    error: null,
  });

  // Timer, Silence Tail & Journeys
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [durationMin, setDurationMin] = useState<number>(25);
  const [remainingSec, setRemainingSec] = useState<number>(25 * 60);
  const [elapsedInfiniteSec, setElapsedInfiniteSec] = useState<number>(0);
  const [silenceTailMin, setSilenceTailMin] = useState<number>(10);
  const [cueIndex, setCueIndex] = useState<number>(0);

  const [activeJourneyId, setActiveJourneyId] = useState<string | null>(null);
  const [activeStageIndex, setActiveStageIndex] = useState<number>(0);

  // Polymath Briefs & Muhasabah Vault
  const [briefIndex, setBriefIndex] = useState<number>(() => getTodayBriefIndex());
  const [notes, setNotes] = useState<MuhasabahNote[]>(() =>
    loadJson<MuhasabahNote[]>(STORAGE_NOTES_KEY, [])
  );
  const [toast, setToast] = useState<string | null>(null);

  const t = STRINGS[locale];
  const dir: "ltr" | "rtl" = locale === "en" ? "ltr" : "rtl";
  const modeProfile = useMemo(() => getModeById(modeId), [modeId]);
  const maqamDef = useMemo(() => getMaqamById(maqam), [maqam]);
  const activeBreath = useMemo(() => getBreathById(breathId), [breathId]);
  const breathCycleSec = useMemo(
    () =>
      activeBreath.inhaleSec +
      (activeBreath.inhale2Sec ?? 0) +
      activeBreath.holdSec +
      activeBreath.exhaleSec +
      activeBreath.restSec,
    [activeBreath]
  );

  const activeDhikr = useMemo(() => getDhikrById(dhikrId), [dhikrId]);
  const activeDhikrArabic = useMemo(() => {
    if (dhikrId === "custom") return customPhrase;
    if (activeDhikr.stages && activeDhikr.stages.length > 0) {
      let acc = 0;
      for (let i = 0; i < activeDhikr.stages.length; i++) {
        const st = activeDhikr.stages[i];
        if (dhikrCount < acc + st.target || i === activeDhikr.stages.length - 1) {
          return st.arabic;
        }
        acc += st.target;
      }
    }
    return activeDhikr.arabic;
  }, [dhikrId, customPhrase, activeDhikr, dhikrCount]);
  const activeDhikrTarget =
    dhikrId === "custom" ? customTarget : activeDhikr.target;

  const activeJourney = useMemo(
    () =>
      activeJourneyId
        ? GUIDED_JOURNEYS.find((j) => j.id === activeJourneyId) ?? null
        : null,
    [activeJourneyId]
  );
  const activeStage: JourneyStage | null =
    activeJourney?.stages[activeStageIndex] ?? null;

  const isLatifaQalbActive = activeJourneyId === "latifa-qalb-muraqabah";

  const inSilentStillness =
    Boolean(activeStage?.silentStillness) ||
    Boolean(
      !activeJourney &&
        durationMin > 0 &&
        silenceTailMin > 0 &&
        durationMin > silenceTailMin &&
        remainingSec > 0 &&
        remainingSec <= silenceTailMin * 60
    );

  const showToast = useCallback((msg: string) => setToast(msg), []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Apply document lang, dir, theme & candle attributes
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem("khalwah_locale_v1", locale);
    } catch {
      // ignore
    }
  }, [locale, dir]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    if (candleMode) {
      document.documentElement.setAttribute("data-candle", "true");
    } else {
      document.documentElement.removeAttribute("data-candle");
    }
  }, [candleMode]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_DHIKR_KEY,
        JSON.stringify({
          date: localDay(),
          total: dhikrTodayTotal,
        })
      );
    } catch {
      // ignore
    }
  }, [dhikrTodayTotal]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(notes));
    } catch {
      // ignore
    }
  }, [notes]);

  // Persistent Audio Engine instance
  const engineRef = useRef<SufiAudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new SufiAudioEngine({
      maqam,
      bpm: modeProfile.bpm,
      modHz: modeProfile.modHz,
      stems,
      natureLevels,
      customEq,
      hrvSwellEnabled,
      breathCycleSec,
      spatialEnabled,
      warmth,
      volume,
      muted,
      silentStillness: inSilentStillness,
      variationSeed,
    });
  }
  const engine = engineRef.current;

  useEffect(() => {
    const cfg: SufiEngineConfig = {
      maqam,
      bpm: modeProfile.bpm,
      modHz: modeProfile.modHz,
      stems,
      natureLevels,
      customEq,
      hrvSwellEnabled,
      breathCycleSec,
      spatialEnabled,
      warmth,
      volume,
      muted,
      silentStillness: inSilentStillness,
      variationSeed,
    };
    engine.updateConfig(cfg);
  }, [
    engine,
    maqam,
    modeProfile.bpm,
    modeProfile.modHz,
    stems,
    natureLevels,
    customEq,
    hrvSwellEnabled,
    breathCycleSec,
    spatialEnabled,
    warmth,
    volume,
    muted,
    inSilentStillness,
    variationSeed,
  ]);

  useEffect(() => {
    return () => engine.dispose();
  }, [engine]);

  // Increment Dhikr helper
  const handleIncrementDhikr = useCallback(
    (delta = 1) => {
      setDhikrCount((prev) => {
        const next = Math.max(0, prev + delta);
        if (delta > 0 && beadSoundEnabled) {
          const milestone =
            next === activeDhikrTarget ||
            next === 33 ||
            next === 66 ||
            next === 99 ||
            next === 100;
          engine.playBeadClick(milestone);
        }
        return next;
      });
      if (delta > 0) setDhikrTodayTotal((prev) => prev + delta);
    },
    [beadSoundEnabled, activeDhikrTarget, engine]
  );

  const incRef = useRef(handleIncrementDhikr);
  useEffect(() => {
    incRef.current = handleIncrementDhikr;
  }, [handleIncrementDhikr]);

  // Offline Microphone Detector lifecycle
  const micRef = useRef<DhikrMicDetector | null>(null);
  useEffect(() => {
    const det = new DhikrMicDetector(
      () => incRef.current(1),
      (snap) => setMicSnapshot(snap)
    );
    micRef.current = det;
    return () => {
      det.stop();
      micRef.current = null;
    };
  }, []);

  useEffect(() => {
    micRef.current?.setSensitivity(micSensitivity);
  }, [micSensitivity]);

  useEffect(() => {
    micRef.current?.setMinGapMs(micMinGapMs);
  }, [micMinGapMs]);

  const handleToggleMic = useCallback(() => {
    const det = micRef.current;
    if (!det) return;
    if (micSnapshot.active) {
      det.stop();
      showToast("Microphone counter resting");
    } else {
      void det.start().then((ok) => {
        if (ok) showToast("Listening offline for Zikr e Jahri");
      });
    }
  }, [micSnapshot.active, showToast]);

  // Rotate Muraqabah contemplation cues every 24s
  useEffect(() => {
    const id = window.setInterval(() => {
      setCueIndex((i) => (i + 1) % t.muraqabahCues.length);
    }, 24000);
    return () => window.clearInterval(id);
  }, [t.muraqabahCues.length]);

  // Notify once when entering Pure Silence (Sukun)
  const prevSilentRef = useRef(false);
  useEffect(() => {
    if (inSilentStillness && !prevSilentRef.current && isPlaying) {
      showToast(t.sanctuary.silencePhase);
    }
    prevSilentRef.current = inSilentStillness;
  }, [inSilentStillness, isPlaying, showToast, t.sanctuary.silencePhase]);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      engine.pause();
      setIsPlaying(false);
    } else {
      if (durationMin > 0 && remainingSec <= 1) {
        setRemainingSec(durationMin * 60);
      }
      await engine.start();
      setIsPlaying(true);
    }
  }, [isPlaying, engine, durationMin, remainingSec]);

  const applyMode = useCallback((nextId: SanctuaryMode) => {
    const m = getModeById(nextId);
    setActiveJourneyId(null);
    setModeId(m.id);
    setMaqam(m.defaultMaqam);
    setBreathId(m.defaultBreathId);
    setDhikrId(m.defaultDhikrId);
    setStems(m.defaultStems);
    setHrvSwellEnabled(m.hrvSwell);
    setWarmth(m.warmth);
    setDurationMin(m.defaultDurationMin);
    setRemainingSec(m.defaultDurationMin * 60);
    setElapsedInfiniteSec(0);
    setSilenceTailMin(m.defaultSilenceTailMin);

    if (m.id === "jahri") {
      setCanvasMode("tasbih");
      setDockTab("dhikr");
    } else if (m.id === "hikmah") {
      setCanvasMode("sama");
      setDockTab("hikmah");
    } else {
      setCanvasMode("breath");
      if (m.id === "pasEAnfas") setDockTab("dhikr");
    }
  }, []);

  const applyJourneyStage = useCallback((stage: JourneyStage) => {
    setModeId(stage.mode);
    setMaqam(stage.maqam);
    setBreathId(stage.breathId);
    if (stage.dhikrId) {
      setDhikrId(stage.dhikrId);
      setDhikrCount(0);
    }
    setStems(stage.stems);
    setNatureLevels({ ...DEFAULT_NATURE_LEVELS, ...(stage.nature ?? {}) });
    setHrvSwellEnabled(stage.mode !== "hikmah");
    setDurationMin(stage.durationMin);
    setRemainingSec(stage.durationMin * 60);
    setElapsedInfiniteSec(0);
    setCanvasMode(stage.mode === "jahri" ? "tasbih" : "breath");
  }, []);

  const handleStartJourney = useCallback(
    (journey: GuidedJourney) => {
      setActiveJourneyId(journey.id);
      setActiveStageIndex(0);
      const first = journey.stages[0];
      if (first) {
        applyJourneyStage(first);
        setCandleMode(Boolean(first.candleZen));
        engine.playBellChime("soft");
        void engine.start().then(() => setIsPlaying(true));
        showToast(`${journey.nameEn} · Stage 1: ${first.title}`);
      }
    },
    [applyJourneyStage, engine, showToast]
  );

  const handleStartMuraqabahPractice = useCallback(
    (practice: MuraqabahPractice, candleZen: boolean) => {
      const journey = GUIDED_JOURNEYS.find((j) => j.id === practice.journeyId);
      if (journey) {
        setActiveJourneyId(journey.id);
        setActiveStageIndex(0);
        const first = journey.stages[0];
        if (first) {
          applyJourneyStage(first);
          setCandleMode(candleZen);
          setBreathAudioCues(candleZen);
          engine.playBellChime("soft");
          void engine.start().then(() => setIsPlaying(true));
          window.scrollTo({ top: 0, behavior: "smooth" });
          showToast(
            locale === "ur"
              ? `${practice.nameUr} مراقبہ شروع — انوارِ زرد`
              : `${practice.nameEn} · Anwar-e-Zard`
          );
        }
      }
    },
    [applyJourneyStage, engine, locale, showToast]
  );

  const handleSkipStage = useCallback(() => {
    if (!activeJourney) return;
    const nextIdx = activeStageIndex + 1;
    if (nextIdx < activeJourney.stages.length) {
      const nextSt = activeJourney.stages[nextIdx];
      setActiveStageIndex(nextIdx);
      applyJourneyStage(nextSt);
      engine.playBellChime("soft");
      showToast(`Stage ${nextIdx + 1}/${activeJourney.stages.length}: ${nextSt.title}`);
    } else {
      setActiveJourneyId(null);
      setActiveStageIndex(0);
      setCandleMode(false);
      engine.playBellChime("closing");
      showToast(`${activeJourney.nameEn} complete`);
    }
  }, [activeJourney, activeStageIndex, applyJourneyStage, engine, showToast]);

  const handleStopJourney = useCallback(() => {
    setActiveJourneyId(null);
    setActiveStageIndex(0);
    setCandleMode(false);
    showToast("Retreat ended gently");
  }, [showToast]);

  // Refs for clean countdown ticking
  const journeyRef = useRef(activeJourney);
  const stageIdxRef = useRef(activeStageIndex);
  const applyStageRef = useRef(applyJourneyStage);
  useEffect(() => {
    journeyRef.current = activeJourney;
    stageIdxRef.current = activeStageIndex;
    applyStageRef.current = applyJourneyStage;
  }, [activeJourney, activeStageIndex, applyJourneyStage]);

  // Countdown Heartbeat
  const lastTickRef = useRef(0);
  useEffect(() => {
    if (!isPlaying) return;
    lastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const dt = (now - lastTickRef.current) / 1000;
      lastTickRef.current = now;

      if (durationMin === 0 && !journeyRef.current) {
        setElapsedInfiniteSec((e) => e + dt);
        return;
      }

      setRemainingSec((prev) => {
        const next = Math.max(0, prev - dt);
        if (next <= 0) {
          const j = journeyRef.current;
          if (j) {
            const ni = stageIdxRef.current + 1;
            if (ni < j.stages.length) {
              const ns = j.stages[ni];
              engine.playBellChime("soft");
              setActiveStageIndex(ni);
              window.setTimeout(() => {
                applyStageRef.current(ns);
                showToast(`Stage ${ni + 1}/${j.stages.length}: ${ns.title}`);
              }, 0);
              return ns.durationMin * 60;
            }
            engine.playBellChime("closing");
            setActiveJourneyId(null);
            setActiveStageIndex(0);
            engine.pause();
            setIsPlaying(false);
            showToast(`${j.nameEn} complete`);
            return 0;
          }
          engine.playBellChime("closing");
          engine.pause();
          setIsPlaying(false);
          showToast("Sanctuary session complete");
          return 0;
        }
        return next;
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [isPlaying, durationMin, engine, showToast]);

  // Media Session API for Lock Screen / Background Browser Controls
  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const title = inSilentStillness
      ? "Pure Silence · السكون"
      : activeStage
        ? `${activeStage.title} (${activeStageIndex + 1}/${activeJourney?.stages.length ?? 3})`
        : `${modeProfile.nameEn} · ${maqamDef.nameEn}`;

    ms.metadata = new MediaMetadata({
      title,
      artist: "Khalwah (خلوة) · Sufi Dhikr & Polymath Sanctuary",
      album: activeJourney?.nameEn ?? maqamDef.nameEn,
      artwork: [
        {
          src: new URL(assetUrl("art/khalwah-emblem-192.png"), window.location.href).href,
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: new URL(assetUrl("art/khalwah-emblem-512.png"), window.location.href).href,
          sizes: "512x512",
          type: "image/png",
        },
      ],
    });
    ms.playbackState = isPlaying ? "playing" : "paused";

    ms.setActionHandler("play", () => {
      if (!isPlaying) void togglePlay();
    });
    ms.setActionHandler("pause", () => {
      if (isPlaying) void togglePlay();
    });
    ms.setActionHandler("nexttrack", () => {
      if (activeJourney) handleSkipStage();
      else setVariationSeed((s) => s + 1);
    });
  }, [
    isPlaying,
    inSilentStillness,
    activeStage,
    activeStageIndex,
    activeJourney,
    modeProfile.nameEn,
    maqamDef.nameEn,
    togglePlay,
    handleSkipStage,
  ]);

  // Document Title Live Clock
  useEffect(() => {
    if (!isPlaying) {
      document.title =
        locale === "ar"
          ? "خلوة — الذِكر الصوفي، التنفّس وبيت الحكمة"
          : locale === "ur"
            ? "خلوة — صوفی ذکر، تنفس اور بیت الحکمت"
            : "Khalwah (خلوة) — Sufi Dhikr, Breathwork & Polymath Sanctuary";
      return;
    }
    const clk =
      durationMin === 0 && !activeJourney
        ? fmtClock(elapsedInfiniteSec)
        : fmtClock(remainingSec);
    document.title = `${clk} · ${inSilentStillness ? "السكون" : maqamDef.nameEn} — Khalwah`;
  }, [
    isPlaying,
    locale,
    durationMin,
    activeJourney,
    elapsedInfiniteSec,
    remainingSec,
    inSilentStillness,
    maqamDef.nameEn,
  ]);

  // Keyboard Shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (
        el &&
        (el.tagName === "INPUT" ||
          el.tagName === "TEXTAREA" ||
          el.tagName === "SELECT" ||
          el.isContentEditable)
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        void togglePlay();
      } else if (e.key === "d" || e.key === "D") {
        e.preventDefault();
        handleIncrementDhikr(1);
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        setCandleMode((v) => !v);
      } else if (e.key === "m" || e.key === "M") {
        setMuted((v) => !v);
      } else if (e.key === "1") {
        applyMode("khalwah");
      } else if (e.key === "2") {
        applyMode("pasEAnfas");
      } else if (e.key === "3") {
        applyMode("jahri");
      } else if (e.key === "4") {
        applyMode("hikmah");
      } else if (e.key === "Escape" && candleMode) {
        setCandleMode(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, handleIncrementDhikr, applyMode, candleMode]);

  const handleBreathPhase = useCallback(
    (phase: BreathPhaseKind) => {
      if (breathAudioCues && isPlaying) {
        engine.playBreathCue(phase);
      }
    },
    [breathAudioCues, isPlaying, engine]
  );

  const handleBreathCycleComplete = useCallback(() => {
    if (autoCountOnBreath && (modeId === "pasEAnfas" || modeId === "khalwah")) {
      incRef.current(1);
    }
  }, [autoCountOnBreath, modeId]);

  const handleEnterBriefPractice = useCallback(
    (brief: PolymathBrief) => {
      applyMode(brief.pairedMode);
      setMaqam(brief.pairedMaqam);
      setBreathId(brief.pairedBreathId);
      setDhikrId(brief.pairedDhikrId);
      setDhikrCount(0);
      void engine.start().then(() => setIsPlaying(true));
      showToast(`${brief.scholar} · Maqam ${brief.pairedMaqam}`);
    },
    [applyMode, engine, showToast]
  );

  const handleUploadCustom = useCallback(
    (file: File) => {
      void engine
        .loadCustomAudio(file)
        .then((meta) => {
          setCustomTrack(meta);
          showToast(`Loaded local stem: ${meta.name}`);
          if (!isPlaying) void engine.start().then(() => setIsPlaying(true));
        })
        .catch(() => showToast("Could not decode audio — try MP3, WAV, or M4A"));
    },
    [engine, isPlaying, showToast]
  );

  const totalSec = durationMin * 60;
  const progressPct =
    totalSec > 0
      ? Math.min(100, Math.max(0, ((totalSec - remainingSec) / totalSec) * 100))
      : 0;

  const currentBrief =
    POLYMATH_BRIEFS[
      ((briefIndex % POLYMATH_BRIEFS.length) + POLYMATH_BRIEFS.length) %
        POLYMATH_BRIEFS.length
    ];

  return (
    <div dir={dir} className="relative min-h-screen flex flex-col">
      {/* Subtle Embossed Seljuk Geometric Lattice & Warm Lantern Aura */}
      <div
        className="pointer-events-none fixed inset-0 z-0 sufi-lattice-bg"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute top-[28%] left-1/2 w-[560px] h-[560px] rounded-full blur-[150px] animate-lantern"
          style={{
            background:
              theme === "parchment" && !candleMode
                ? "radial-gradient(circle, rgba(217, 168, 91, 0.22) 0%, transparent 70%)"
                : "radial-gradient(circle, rgba(217, 168, 91, 0.24) 0%, rgba(45, 138, 123, 0.08) 52%, transparent 74%)",
          }}
        />
      </div>

      {/* Illuminated Header Bar */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-2">
        <div className="folio-card rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Calligraphy + Illuminated Gold Astrolabe Logo */}
          <div className="flex items-center gap-3">
            <img
              src={assetUrl("art/khalwah-emblem.png")}
              alt="Khalwah Illuminated Emblem"
              className="w-10 h-10 rounded-full object-cover shrink-0 shadow-[0_0_16px_rgba(217,168,91,0.38)]"
              style={{ border: "1.5px solid var(--border-strong)" }}
            />
            <div>
              <div className="flex items-baseline gap-2">
                <span
                  lang="ar"
                  dir="rtl"
                  className="font-arabic text-2xl font-bold leading-none"
                  style={{ color: "var(--gold)" }}
                >
                  {t.brandAr}
                </span>
                <span
                  className="font-serif text-lg font-semibold tracking-wide"
                  style={{ color: "var(--ink-primary)" }}
                >
                  {t.brandEn}
                </span>
              </div>
              <p
                className="text-[11px] hidden sm:block leading-tight"
                style={{ color: "var(--ink-muted)" }}
              >
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Utilities: Language + Parchment/Night + Candle Sanctuary */}
          <div className="flex items-center gap-2">
            {/* EN / عربي / اردو */}
            <div
              dir="ltr"
              className="inline-flex items-center p-0.5 rounded-full"
              style={{
                background: "var(--bg-subtle)",
                border: "1px solid var(--border-hairline)",
              }}
            >
              {LOCALES.map((loc) => {
                const active = locale === loc.code;
                return (
                  <button
                    key={loc.code}
                    type="button"
                    onClick={() => setLocale(loc.code)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all"
                    style={
                      active
                        ? { background: "var(--gold)", color: "var(--gold-ink)" }
                        : { color: "var(--ink-secondary)" }
                    }
                  >
                    {loc.label}
                  </button>
                );
              })}
            </div>

            {/* Khanqah Night ↔ Samarkand Parchment */}
            {!candleMode && (
              <button
                type="button"
                onClick={() =>
                  setTheme((prev) => (prev === "khanqah" ? "parchment" : "khanqah"))
                }
                title={
                  theme === "khanqah"
                    ? t.sanctuary.themeParchment
                    : t.sanctuary.themeNight
                }
                aria-label="Switch parchment or night theme"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium folio-tile"
                style={{ color: "var(--ink-primary)" }}
              >
                {theme === "khanqah" ? (
                  <Sun className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
                ) : (
                  <Moon className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
                )}
                <span className="hidden md:inline">
                  {theme === "khanqah"
                    ? t.sanctuary.themeParchment
                    : t.sanctuary.themeNight}
                </span>
              </button>
            )}

            {/* 1-Tap Candle Khalwah Toggle */}
            <button
              type="button"
              onClick={() => {
                const next = !candleMode;
                setCandleMode(next);
                if (next && !isPlaying) void togglePlay();
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${
                candleMode ? "btn-gilded" : "folio-tile"
              }`}
              style={candleMode ? undefined : { color: "var(--gold)" }}
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">
                {candleMode ? t.sanctuary.candleExit : t.sanctuary.candleEnter}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Transient Toast */}
      {toast && (
        <div className="fixed bottom-5 end-5 z-40">
          <div
            className="folio-card rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold"
            style={{ borderColor: "var(--border-strong)", color: "var(--ink-primary)" }}
          >
            <Check className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
            <span>{toast}</span>
          </div>
        </div>
      )}

      {/* MAIN SANCTUARY STAGE */}
      <main className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-3 pb-10 space-y-6">
        {/* Calligraphic Epigraph + 4 Mode Selector Pills */}
        {!candleMode && (
          <section className="text-center space-y-3">
            <div className="space-y-0.5">
              <p
                lang="ar"
                dir="rtl"
                className="font-arabic text-xl sm:text-2xl"
                style={{ color: "var(--gold)" }}
              >
                {t.epigraphArabic}
              </p>
              <p className="font-serif italic text-xs" style={{ color: "var(--ink-muted)" }}>
                {t.epigraphGloss}
              </p>
            </div>

            <nav
              aria-label="Sanctuary practice mode"
              className="flex flex-wrap items-center justify-center gap-2 pt-1"
            >
              {SANCTUARY_MODES.map((m) => {
                const active = modeId === m.id;
                const label =
                  locale === "ar" ? m.nameAr : locale === "ur" ? m.nameUr : m.nameEn;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => applyMode(m.id)}
                    aria-pressed={active}
                    className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      active ? "btn-gilded" : "folio-tile"
                    }`}
                    style={active ? undefined : { color: "var(--ink-primary)" }}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </section>
        )}

        {/* PRIMARY MIHRAB SANCTUARY CARD */}
        <section
          aria-label="Khalwah Sanctuary Player"
          className={`folio-card relative rounded-[28px] p-6 sm:p-8 overflow-hidden ${
            candleMode ? "max-w-2xl mx-auto my-6" : ""
          }`}
        >
          {/* Atmospheric Illuminated Architectural Backdrop (shifts gently with practice mode) */}
          <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
            <img
              src={assetUrl(
                isLatifaQalbActive
                  ? "art/latifa-qalb.jpg"
                  : modeId === "hikmah"
                    ? "art/bayt-al-hikmah.jpg"
                    : modeId === "jahri"
                      ? "art/tasbih-sanctuary.jpg"
                      : "art/khanqah-sanctuary.jpg"
              )}
              alt=""
              className="w-full h-full object-cover object-center transition-opacity duration-1000"
              style={{
                opacity: candleMode ? 0.11 : theme === "parchment" ? 0.11 : 0.24,
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  theme === "parchment" && !candleMode
                    ? "radial-gradient(circle at 50% 34%, rgba(251,247,238,0.82) 0%, rgba(251,247,238,0.95) 68%)"
                    : "radial-gradient(circle at 50% 34%, rgba(16,13,9,0.52) 0%, rgba(13,10,7,0.93) 72%)",
              }}
            />
          </div>

          <CornerFiligree />

          <div className="relative z-10 space-y-5">
            {/* Active Guided Journey Ribbon */}
            {activeJourney && activeStage && (
              <div
                className="rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
                style={{
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-strong)",
                }}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Compass
                    className="w-4 h-4 shrink-0"
                    style={{ color: "var(--gold)" }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p
                      className="text-xs font-semibold truncate"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      {locale === "ar"
                        ? activeJourney.nameAr
                        : locale === "ur"
                          ? activeJourney.nameUr
                          : activeJourney.nameEn}{" "}
                      · Stage {activeStageIndex + 1}/{activeJourney.stages.length}:{" "}
                      {activeStage.title}
                    </p>
                    <p
                      className="text-[11px] truncate"
                      style={{ color: "var(--ink-secondary)" }}
                    >
                      {activeStage.guidance}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {activeStageIndex < activeJourney.stages.length - 1 && (
                    <button
                      type="button"
                      onClick={handleSkipStage}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold folio-tile"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      <SkipForward className="w-3 h-3" />
                      Next
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleStopJourney}
                    aria-label="Stop retreat"
                    className="p-1.5 rounded-full folio-tile"
                    style={{ color: "var(--rose-earth)" }}
                  >
                    <Square className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}

            {/* Centerpiece Sacred Brass Astrolabe & Rub el Hizb Canvas */}
            <AstrolabeCanvas
              engine={engine}
              isPlaying={isPlaying}
              viewMode={canvasMode}
              activeBreath={activeBreath}
              dhikrArabic={activeDhikrArabic}
              dhikrCount={dhikrCount}
              dhikrTarget={activeDhikrTarget}
              progressPct={progressPct}
              silentStillness={inSilentStillness}
              latifaQalbActive={isLatifaQalbActive}
              theme={theme}
              candleMode={candleMode}
              locale={locale}
              strings={t}
              onViewModeChange={setCanvasMode}
              onCenterTap={() => {
                if (canvasMode === "tasbih") handleIncrementDhikr(1);
                else void togglePlay();
              }}
              onBreathPhaseChange={handleBreathPhase}
              onBreathCycleComplete={handleBreathCycleComplete}
            />

            {/* Sanctuary Identity, Silence Tail & Muraqabah Cue */}
            <div className="text-center space-y-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold"
                  style={{
                    background: inSilentStillness
                      ? "color-mix(in srgb, var(--gold) 22%, transparent)"
                      : "var(--jade-soft)",
                    color: inSilentStillness ? "var(--gold)" : "var(--jade)",
                    border: "1px solid var(--border-hairline)",
                  }}
                >
                  <Flame className="w-3 h-3" aria-hidden="true" />
                  {inSilentStillness
                    ? t.sanctuary.silencePhase
                    : `${locale === "ar" ? maqamDef.nameAr : locale === "ur" ? maqamDef.nameUr : maqamDef.nameEn} · ${maqamDef.tonicLabel}`}
                </span>

                {isLatifaQalbActive && (
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold"
                    style={{
                      background: "rgba(242, 193, 78, 0.16)",
                      border: "1px solid rgba(242, 193, 78, 0.55)",
                      color: "#F2C14E",
                    }}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ background: "#F2C14E", boxShadow: "0 0 8px #F2C14E" }}
                    />
                    {locale === "ur"
                      ? "لطیفۂ قلب · انوارِ زرد · اللّٰهُ / هُوَ"
                      : locale === "ar"
                        ? "لطيفة القلب · أنوار زرد · اللّٰهُ / هُوَ"
                        : "Latifa-e-Qalb · Anwar-e-Zard · Allahu / Hu"}
                  </span>
                )}

                {micSnapshot.active && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold"
                    style={{ background: "var(--jade-soft)", color: "var(--jade)" }}
                  >
                    <Mic className="w-3 h-3 animate-pulse" />
                    Zikr Mic Live
                  </span>
                )}
              </div>

              <h1
                className="font-serif text-3xl sm:text-4xl font-bold tracking-tight"
                style={{ color: "var(--ink-primary)" }}
              >
                {locale === "ar"
                  ? modeProfile.nameAr
                  : locale === "ur"
                    ? modeProfile.nameUr
                    : modeProfile.nameEn}
              </h1>

              {/* Rotating Muraqabah Contemplation Cue */}
              <p
                className="font-serif italic text-base max-w-lg mx-auto leading-relaxed"
                style={{ color: "var(--ink-secondary)" }}
              >
                “{t.muraqabahCues[cueIndex % t.muraqabahCues.length]}”
              </p>

              {/* Inline Quick Dhikr Pill (hidden in pure Candle Khalwah so you drop the count) */}
              {!candleMode && (modeId === "jahri" || modeId === "pasEAnfas") && (
                <div
                  className="inline-flex flex-wrap items-center justify-center gap-3 px-4 py-2 rounded-full"
                  style={{
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-strong)",
                  }}
                >
                  <span
                    lang="ar"
                    dir="rtl"
                    className="font-arabic text-xl"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {activeDhikrArabic}
                  </span>
                  <span className="ltr-mono text-sm font-bold" style={{ color: "var(--gold)" }}>
                    {dhikrCount} / {activeDhikrTarget}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleIncrementDhikr(1)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold btn-gilded"
                  >
                    <Plus className="w-3 h-3" />
                    +1 (D)
                  </button>
                </div>
              )}

              {/* Inline Polymath Scholar Lens when in Bayt al-Hikmah */}
              {!candleMode && modeId === "hikmah" && (
                <button
                  type="button"
                  onClick={() => setDockTab("hikmah")}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs folio-tile"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <Feather className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
                  <span className="font-semibold">{currentBrief.scholar}:</span>
                  <span style={{ color: "var(--ink-secondary)" }}>
                    {currentBrief.mentalModel}
                  </span>
                </button>
              )}

              {/* Countdown Clock + Duration & Pure Silence Tail Chips */}
              <div className="pt-2 flex flex-col items-center gap-3">
                <div className="flex items-baseline gap-3">
                  <span
                    className="ltr-mono text-4xl sm:text-5xl font-semibold tracking-tight"
                    style={{ color: "var(--ink-primary)" }}
                  >
                    {durationMin === 0 && !activeJourney
                      ? fmtClock(elapsedInfiniteSec)
                      : fmtClock(remainingSec)}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setRemainingSec(durationMin * 60);
                      setElapsedInfiniteSec(0);
                    }}
                    aria-label="Reset session timer"
                    className="p-1.5 rounded-full folio-tile"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {!candleMode && !activeJourney && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <div className="flex items-center gap-1">
                      {[10, 15, 20, 25, 30, 45, 0].map((m) => {
                        const sel = durationMin === m;
                        return (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setDurationMin(m);
                              setRemainingSec(m * 60);
                              setElapsedInfiniteSec(0);
                            }}
                            className="px-2.5 py-1 rounded-full ltr-mono text-[11px] font-semibold transition-all"
                            style={
                              sel
                                ? { background: "var(--gold)", color: "var(--gold-ink)" }
                                : {
                                    background: "var(--bg-subtle)",
                                    color: "var(--ink-secondary)",
                                  }
                            }
                          >
                            {m === 0 ? "∞" : `${m}m`}
                          </button>
                        );
                      })}
                    </div>

                    {/* Pure Silence (Sukun) Tail Selector */}
                    <div
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
                      style={{
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      <span className="text-[10.5px] px-1.5" style={{ color: "var(--ink-muted)" }}>
                        {t.sanctuary.silenceTail}:
                      </span>
                      {[0, 5, 10, 15].map((sm) => {
                        const sel = silenceTailMin === sm;
                        return (
                          <button
                            key={sm}
                            type="button"
                            onClick={() => setSilenceTailMin(sm)}
                            className="px-2 py-0.5 rounded-full ltr-mono text-[10.5px] font-semibold transition-all"
                            style={
                              sel
                                ? { background: "var(--jade)", color: "#ffffff" }
                                : { color: "var(--ink-secondary)" }
                            }
                          >
                            {sm === 0 ? t.sanctuary.off : `${sm}m`}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <ManuscriptRule />

            {/* Transport & Volume Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void togglePlay()}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-bold btn-gilded"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-3.5 h-3.5 fill-current" />
                      {t.sanctuary.pause}
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {t.sanctuary.begin}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setVariationSeed((s) => s + 1);
                    showToast("Refreshed Maqam phrase motif");
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full text-xs font-semibold folio-tile"
                  style={{ color: "var(--ink-primary)" }}
                >
                  <Shuffle className="w-3.5 h-3.5" style={{ color: "var(--gold)" }} />
                  {t.sanctuary.newMotif}
                </button>
              </div>

              <div className="flex items-center gap-2.5 min-w-[175px]">
                <button
                  type="button"
                  onClick={() => setMuted((v) => !v)}
                  aria-label={muted ? "Unmute" : "Mute"}
                  className="p-2 rounded-full folio-tile"
                  style={{ color: muted ? "var(--rose-earth)" : "var(--gold)" }}
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={muted ? 0 : Math.round(volume * 100)}
                  onChange={(e) => {
                    const v = Number(e.target.value) / 100;
                    setVolume(v);
                    if (muted && v > 0) setMuted(false);
                  }}
                  aria-label="Master volume"
                  className="sufi-slider w-28 sm:w-32"
                />
                <span className="ltr-mono text-[11px] w-8 text-end" style={{ color: "var(--ink-secondary)" }}>
                  {muted ? "0%" : `${Math.round(volume * 100)}%`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* FOUR-PILLAR ILLUMINATED STUDIO FOLIO */}
        {!candleMode && (
          <section className="folio-card rounded-[28px] p-5 sm:p-7 space-y-5">
            {/* Folio Tab Navigation */}
            <div
              className="flex flex-wrap items-center gap-2 pb-4"
              style={{ borderBottom: "1px solid var(--border-hairline)" }}
              role="tablist"
              aria-label="Khalwah Studio Sections"
            >
              {(
                [
                  {
                    id: "muraqabah" as DockTab,
                    label: t.tabs.muraqabah,
                    icon: <Heart className="w-3.5 h-3.5" />,
                    badge: isLatifaQalbActive ? "زرد" : "قلب",
                  },
                  {
                    id: "journeys" as DockTab,
                    label: t.tabs.journeys,
                    icon: <Compass className="w-3.5 h-3.5" />,
                    badge: activeJourney
                      ? `${activeStageIndex + 1}/${activeJourney.stages.length}`
                      : String(GUIDED_JOURNEYS.length),
                  },
                  {
                    id: "dhikr" as DockTab,
                    label: t.tabs.dhikr,
                    icon: <Sparkles className="w-3.5 h-3.5" />,
                    badge: micSnapshot.active
                      ? "MIC"
                      : dhikrTodayTotal > 0
                        ? String(dhikrTodayTotal)
                        : undefined,
                  },
                  {
                    id: "sama" as DockTab,
                    label: t.tabs.sama,
                    icon: <Music2 className="w-3.5 h-3.5" />,
                    badge: maqam.toUpperCase(),
                  },
                  {
                    id: "hikmah" as DockTab,
                    label: t.tabs.hikmah,
                    icon: <Feather className="w-3.5 h-3.5" />,
                    badge: notes.length > 0 ? String(notes.length) : "12",
                  },
                ]
              ).map((tab) => {
                const active = dockTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDockTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                      active ? "btn-gilded" : "folio-tile"
                    }`}
                    style={active ? undefined : { color: "var(--ink-primary)" }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className="ltr-mono text-[10px] px-1.5 py-0.5 rounded-full"
                        style={
                          active
                            ? { background: "rgba(0,0,0,0.22)", color: "var(--gold-ink)" }
                            : { background: "var(--bg-input)", color: "var(--gold)" }
                        }
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {dockTab === "muraqabah" && (
              <MuraqabahView
                locale={locale}
                isLatifaQalbActive={isLatifaQalbActive}
                onStartMuraqabah={handleStartMuraqabahPractice}
              />
            )}

            {dockTab === "journeys" && (
              <JourneysView
                activeJourneyId={activeJourneyId}
                activeStageIndex={activeStageIndex}
                remainingSec={remainingSec}
                locale={locale}
                onStartJourney={handleStartJourney}
                onSkipStage={handleSkipStage}
                onRestartJourney={() => {
                  if (activeJourney) handleStartJourney(activeJourney);
                }}
                onStopJourney={handleStopJourney}
              />
            )}

            {dockTab === "dhikr" && (
              <DhikrBreathView
                activeBreath={activeBreath}
                breathAudioCues={breathAudioCues}
                hrvSwellEnabled={hrvSwellEnabled}
                autoCountOnBreath={autoCountOnBreath}
                activeDhikrId={dhikrId}
                customPhrase={customPhrase}
                customTarget={customTarget}
                dhikrCount={dhikrCount}
                dhikrTodayTotal={dhikrTodayTotal}
                beadSoundEnabled={beadSoundEnabled}
                micSnapshot={micSnapshot}
                micSensitivity={micSensitivity}
                micMinGapMs={micMinGapMs}
                locale={locale}
                onSelectBreath={(b: BreathProtocol) => {
                  setBreathId(b.id);
                  setHrvSwellEnabled(true);
                  setCanvasMode("breath");
                  showToast(`${b.nameEn} (${b.tag})`);
                }}
                onToggleBreathCues={setBreathAudioCues}
                onToggleHrvSwell={setHrvSwellEnabled}
                onToggleAutoCount={setAutoCountOnBreath}
                onSelectDhikr={(d: DhikrPreset) => {
                  setDhikrId(d.id);
                  setDhikrCount(0);
                  setBreathId(d.pairedBreathId);
                  showToast(`Selected ${d.transliteration}`);
                }}
                onSetCustomDhikr={(phrase, target) => {
                  setCustomPhrase(phrase);
                  setCustomTarget(target);
                  setDhikrId("custom");
                  setDhikrCount(0);
                  showToast(`Custom dhikr set (${target}×)`);
                }}
                onIncrementDhikr={handleIncrementDhikr}
                onResetDhikr={() => setDhikrCount(0)}
                onToggleBeadSound={setBeadSoundEnabled}
                onToggleMic={handleToggleMic}
                onCalibrateMic={() => {
                  micRef.current?.calibrateRoom(1600);
                  showToast("Calibrating room stillness...");
                }}
                onMicSensitivity={setMicSensitivity}
                onMicMinGap={setMicMinGapMs}
                onPairMaqam={(m) => {
                  setMaqam(m);
                  showToast(`Tuned to ${getMaqamById(m).nameEn}`);
                }}
              />
            )}

            {dockTab === "sama" && (
              <SamaMaqamView
                maqam={maqam}
                stems={stems}
                natureLevels={natureLevels}
                warmth={warmth}
                spatialEnabled={spatialEnabled}
                customTrack={customTrack}
                customEq={customEq}
                locale={locale}
                onSelectMaqam={(m) => {
                  setMaqam(m);
                  showToast(`Tuned to ${getMaqamById(m).nameEn}`);
                }}
                onStemChange={(k, v) =>
                  setStems((prev) => ({ ...prev, [k]: v }))
                }
                onApplyStemPreset={setStems}
                onNatureChange={(id, v) =>
                  setNatureLevels((prev) => ({ ...prev, [id]: v }))
                }
                onWarmthChange={setWarmth}
                onToggleSpatial={setSpatialEnabled}
                onUploadCustom={handleUploadCustom}
                onClearCustom={() => {
                  engine.clearCustomAudio();
                  setCustomTrack(null);
                  showToast("Removed local audio track");
                }}
                onCustomEqChange={(b, v) =>
                  setCustomEq((prev) => ({ ...prev, [b]: v }))
                }
              />
            )}

            {dockTab === "hikmah" && (
              <PolymathWisdomView
                briefIndex={briefIndex}
                notes={notes}
                activeMaqam={maqam}
                todayDhikr={dhikrTodayTotal}
                locale={locale}
                onBriefIndexChange={setBriefIndex}
                onEnterBriefPractice={handleEnterBriefPractice}
                onSaveNote={(draft) => {
                  const item: MuhasabahNote = {
                    ...draft,
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    createdAt: Date.now(),
                  };
                  setNotes((prev) => [item, ...prev].slice(0, 120));
                  showToast(`Inscribed: ${item.title}`);
                }}
                onDeleteNote={(id) =>
                  setNotes((prev) => prev.filter((n) => n.id !== id))
                }
              />
            )}
          </section>
        )}
      </main>

      {/* Quiet Colophon Footer */}
      {!candleMode && (
        <footer
          className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-2 text-[11px]"
          style={{ color: "var(--ink-muted)" }}
        >
          <span>
            {t.footerLeft} · <a href={`${document.documentElement.dataset.assetPrefix ?? ""}privacy.html`} className="underline">Privacy</a> ·{" "}
            <a href={`${document.documentElement.dataset.assetPrefix ?? ""}support.html`} className="underline">Support</a>
          </span>
          <span className="ltr-mono">{t.footerRight}</span>
        </footer>
      )}
    </div>
  );
}
