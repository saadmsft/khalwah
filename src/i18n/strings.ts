export type Locale = "en" | "ar" | "ur";

export const LOCALES: { code: Locale; label: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "EN", dir: "ltr" },
  { code: "ar", label: "عربي", dir: "rtl" },
  { code: "ur", label: "اردو", dir: "rtl" },
];

export function detectInitialLocale(): Locale {
  if (typeof window !== "undefined") {
    const param = new URLSearchParams(window.location.search).get("lang");
    if (param === "ar" || param === "ur" || param === "en") return param;
  }
  if (typeof document !== "undefined") {
    const def = document.documentElement.getAttribute("data-default-lang");
    if (def === "ar" || def === "ur" || def === "en") return def;
  }
  try {
    const saved = localStorage.getItem("khalwah_locale_v1");
    if (saved === "ar" || saved === "ur" || saved === "en") return saved;
  } catch {
    // ignore
  }
  return "en";
}

export interface Strings {
  brandEn: string;
  brandAr: string;
  tagline: string;
  epigraphArabic: string;
  epigraphGloss: string;
  tabs: {
    muraqabah: string;
    journeys: string;
    dhikr: string;
    sama: string;
    hikmah: string;
  };
  canvasModes: {
    breath: string;
    tasbih: string;
    sama: string;
  };
  breathPhases: {
    inhale: string;
    inhale2: string;
    hold: string;
    exhale: string;
    rest: string;
  };
  sanctuary: {
    begin: string;
    pause: string;
    candleEnter: string;
    candleExit: string;
    newMotif: string;
    silenceTail: string;
    dronePhase: string;
    silencePhase: string;
    off: string;
    todayDhikr: string;
    themeNight: string;
    themeParchment: string;
  };
  muraqabahCues: string[];
  footerLeft: string;
  footerRight: string;
}

export const STRINGS: Record<Locale, Strings> = {
  en: {
    brandEn: "Khalwah",
    brandAr: "خلوة",
    tagline: "Sufi Dhikr · Breath · Maqam Sama' · Bayt al-Hikmah",
    epigraphArabic: "أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ",
    epigraphGloss: "Verily, in the remembrance of Allah do hearts find rest · 13:28",
    tabs: {
      muraqabah: "Muraqabah & Lataif",
      journeys: "Ritual Journeys",
      dhikr: "Dhikr & Breath",
      sama: "Maqam & Sama'",
      hikmah: "Bayt al-Hikmah",
    },
    canvasModes: {
      breath: "Breath Mandala",
      tasbih: "Tasbih Ring",
      sama: "Sama' Wave",
    },
    breathPhases: {
      inhale: "Inhale",
      inhale2: "Top-Up Inhale",
      hold: "Stillness Hold",
      exhale: "Exhale",
      rest: "Rest",
    },
    sanctuary: {
      begin: "Enter Sanctuary",
      pause: "Pause",
      candleEnter: "Candle Khalwah",
      candleExit: "Leave Candle Mode",
      newMotif: "New Motif",
      silenceTail: "Pure Silence Tail (Sukun)",
      dronePhase: "Pure Maqam Drone & Breath",
      silencePhase: "Pure Silence · السكون",
      off: "Off",
      todayDhikr: "Today's Dhikr",
      themeNight: "Khanqah Night",
      themeParchment: "Samarkand Paper",
    },
    muraqabahCues: [
      "Soften the chest and jaw; let the breath happen on its own.",
      "Inhale: Allahu · Exhale: Hu — lay down the need to measure.",
      "Notice the quiet witness behind every passing thought.",
      "Do not chase a state — polish the mirror and remain present.",
      "Let the Maqam drone dissolve gracefully into pure silence (Sukun).",
      "In unhurried stillness, both remembrance and wisdom clarify.",
    ],
    footerLeft: "Khalwah (خلوة) · Sound made in your browser · Notes stay on this device",
    footerRight: "Space Play · D Bead · F Candle Khalwah · 1–4 Modes",
  },
  ar: {
    brandEn: "Khalwah",
    brandAr: "خلوة",
    tagline: "الذِكر الصوفي · پاسِ انفاس · المقامات · بيت الحكمة",
    epigraphArabic: "أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ",
    epigraphGloss: "سورة الرعد · الآية ٢٨",
    tabs: {
      muraqabah: "المراقبة واللطائف",
      journeys: "الرحلات الروحية",
      dhikr: "الذِكر والتنفّس",
      sama: "المقامات والسماع",
      hikmah: "بيت الحكمة",
    },
    canvasModes: {
      breath: "دائرة التنفس",
      tasbih: "مسبحة الذِكر",
      sama: "موجة السماع",
    },
    breathPhases: {
      inhale: "شهيق",
      inhale2: "شهيق إضافي",
      hold: "سكون وحبس",
      exhale: "زفير",
      rest: "راحة",
    },
    sanctuary: {
      begin: "ادخل الخلوة",
      pause: "إيقاف مؤقت",
      candleEnter: "خلوة السراج المظلمة",
      candleExit: "إنهاء وضع السراج",
      newMotif: "تنويع نغمي",
      silenceTail: "خاتمة الصمت التام (السكون)",
      dronePhase: "الدرون والتنفس",
      silencePhase: "صمت تام · السكون",
      off: "إيقاف",
      todayDhikr: "أذكار اليوم",
      themeNight: "ليل الخانقاه",
      themeParchment: "مخطوط سمرقند",
    },
    muraqabahCues: [
      "أرخِ صدرك وفكّك بلطف، ودع النَّفَس يسري تلقائياً دون تكلّف.",
      "شهيق «اللّٰهُ» وزفير «هُوَ» — اترك العدّ واستقرّ في الحضور.",
      "راقب السكون الصافي خلف كل خاطر عابر.",
      "لا تطارد حالاً ولا شعوراً — اصقل مرآة القلب وابقَ حاضراً.",
      "دع نغم المقام يذوب ببطء في سكون الصمت التام.",
      "في السكون غير المتعجّل تتّضح الحكمة ويسكن القلب.",
    ],
    footerLeft: "خلوة — الصوت يُولَّد في متصفحك · وملاحظاتك تبقى على جهازك",
    footerRight: "Space تشغيل · D تسبيح · F خلوة السراج · 1–4 الأوضاع",
  },
  ur: {
    brandEn: "Khalwah",
    brandAr: "خلوة",
    tagline: "صوفی ذکر · پاسِ انفاس · کلاسیکی مقامات · بیت الحکمت",
    epigraphArabic: "أَلَا بِذِكْرِ اللّٰهِ تَطْمَئِنُّ الْقُلُوبُ",
    epigraphGloss: "خبردار! اللہ کے ذکر ہی سے دلوں کو اطمینان نصیب ہوتا ہے · ۱۳:۲۸",
    tabs: {
      muraqabah: "مراقبہ و لطائف",
      journeys: "روحانی نشستیں",
      dhikr: "ذکر اور تنفس",
      sama: "مقامات و سماع",
      hikmah: "بیت الحکمت",
    },
    canvasModes: {
      breath: "دائرۂ تنفس",
      tasbih: "مسبحۂ ذکر",
      sama: "موجِ سماع",
    },
    breathPhases: {
      inhale: "سانس اندر",
      inhale2: "دوسرا سانس",
      hold: "ٹھہراؤ",
      exhale: "سانس باہر",
      rest: "وقفہ",
    },
    sanctuary: {
      begin: "خلوت شروع کریں",
      pause: "توقف",
      candleEnter: "چراغِ خلوت",
      candleExit: "خلوت سے باہر",
      newMotif: "نیا انداز",
      silenceTail: "اختتامی مکمل خاموشی (سکون)",
      dronePhase: "ڈرون اور سانس",
      silencePhase: "مکمل خاموشی · السكون",
      off: "بند",
      todayDhikr: "آج کے اذکار",
      themeNight: "شبِ خانقاہ",
      themeParchment: "مخطوطہ سمرقند",
    },
    muraqabahCues: [
      "سینہ اور کندھے نرم رکھیں؛ سانس کو قدرتی روانی سے چلنے دیں۔",
      "سانس اندر «اللّٰهُ» اور باہر «هُوَ» — گنتی چھوڑ کر حضوری میں رہیں۔",
      "ہر گزرتے خیال کے پیچھے خاموش آگاہی کو محسوس کریں۔",
      "کسی کیفیت کے پیچھے نہ بھاگیں — بس دل کا آئینہ صاف رکھیں اور حاضر رہیں۔",
      "مقام کی دھیمی گونج کو مکمل خاموشی (سکون) میں تحلیل ہونے دیں۔",
      "اسی بے تکلّف خاموشی میں ذکر بھی نکھرتا ہے اور حکمت بھی۔",
    ],
    footerLeft: "خلوة — آواز آپ کے براؤزر میں بنتی ہے · تحریریں اسی آلے پر رہتی ہیں",
    footerRight: "Space پلے · D تسبیح · F چراغِ خلوت · 1–4 اوضاع",
  },
};
