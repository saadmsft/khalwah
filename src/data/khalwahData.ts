export type SanctuaryMode = "khalwah" | "pasEAnfas" | "jahri" | "hikmah";

export type MaqamId =
  | "hijaz"
  | "bayati"
  | "rast"
  | "saba"
  | "nahawand"
  | "segah";

export type NatureBedId = "courtyard-rain" | "desert-wind" | "stream" | "hearth";

export interface StemLevels {
  drone: number; // Tanpura sub & fifth drone
  ney: number; // Airy Ney flute breath & modal pad
  oud: number; // Resonant microtonal Oud phrases
  daf: number; // Gentle Sufi Daf frame drum
  custom: number; // User-dropped local track
}

export interface CustomEqBands {
  low: number;
  mid: number;
  high: number;
}

export const DEFAULT_STEMS: StemLevels = {
  drone: 0.88,
  ney: 0.72,
  oud: 0.48,
  daf: 0.25,
  custom: 0.75,
};

export const KHALWAH_PURE_STEMS: StemLevels = {
  drone: 0.92,
  ney: 0.65,
  oud: 0.0,
  daf: 0.0,
  custom: 0.0,
};

export const DEFAULT_NATURE_LEVELS: Record<NatureBedId, number> = {
  "courtyard-rain": 0,
  "desert-wind": 0,
  stream: 0,
  hearth: 0,
};

export interface ModeProfile {
  id: SanctuaryMode;
  nameEn: string;
  nameAr: string;
  nameUr: string;
  subtitleEn: string;
  subtitleAr: string;
  subtitleUr: string;
  defaultDurationMin: number;
  defaultSilenceTailMin: number;
  defaultMaqam: MaqamId;
  defaultBreathId: string;
  defaultDhikrId: string;
  defaultStems: StemLevels;
  bpm: number;
  modHz: number;
  hrvSwell: boolean;
  warmth: number;
}

export const SANCTUARY_MODES: ModeProfile[] = [
  {
    id: "khalwah",
    nameEn: "Khalwah",
    nameAr: "خلوة ومراقبة",
    nameUr: "خلوت و مراقبہ",
    subtitleEn: "Pure Maqam drone dissolving into silent Muraqabah (Sukun)",
    subtitleAr: "درون مقام الحجاز الصافي يذوب تدريجياً في السكون الصامت",
    subtitleUr: "خالص ڈرون جو آخر میں مکمل خاموشی (سکون) میں تحلیل ہو",
    defaultDurationMin: 25,
    defaultSilenceTailMin: 10,
    defaultMaqam: "hijaz",
    defaultBreathId: "pas-e-anfas",
    defaultDhikrId: "pas-e-anfas-dhikr",
    defaultStems: KHALWAH_PURE_STEMS,
    bpm: 48,
    modHz: 4.5,
    hrvSwell: true,
    warmth: 78,
  },
  {
    id: "pasEAnfas",
    nameEn: "Pas-e-Anfas",
    nameAr: "پاسِ انفاس",
    nameUr: "پاسِ انفاس",
    subtitleEn: "Guarded breath remembrance — 'Allahu' inward, 'Hu' outward",
    subtitleAr: "ذكر النفس المتناغم — شهيق «اللّٰهُ» وزفير «هُوَ» (0.1 هرتز)",
    subtitleUr: "سانس کے ساتھ ذکر — اندر «اللّٰهُ» اور باہر «هُوَ»",
    defaultDurationMin: 15,
    defaultSilenceTailMin: 3,
    defaultMaqam: "bayati",
    defaultBreathId: "pas-e-anfas",
    defaultDhikrId: "pas-e-anfas-dhikr",
    defaultStems: { drone: 0.88, ney: 0.72, oud: 0.3, daf: 0.0, custom: 0.75 },
    bpm: 56,
    modHz: 6.0,
    hrvSwell: true,
    warmth: 66,
  },
  {
    id: "jahri",
    nameEn: "Zikr e Jahri",
    nameAr: "الذِكر الجهري",
    nameUr: "ذکرِ جہری و تسبیح",
    subtitleEn: "Spoken Tasbih & Asma al-Husna with offline mic & 33-bead ring",
    subtitleAr: "التسبيح وأسماء الله الحسنى مع عدّاد ميكروفون محلي ونبض الدف",
    subtitleUr: "تسبیح اور اسماء الحسنیٰ — آف لائن مائیکروفون اور 33 دانہ مسبحہ",
    defaultDurationMin: 15,
    defaultSilenceTailMin: 0,
    defaultMaqam: "hijaz",
    defaultBreathId: "coherent-55",
    defaultDhikrId: "tasbih-fatimah",
    defaultStems: { drone: 0.8, ney: 0.55, oud: 0.55, daf: 0.65, custom: 0.75 },
    bpm: 66,
    modHz: 8.0,
    hrvSwell: false,
    warmth: 56,
  },
  {
    id: "hikmah",
    nameEn: "Bayt al-Hikmah",
    nameAr: "بيت الحكمة",
    nameUr: "بیت الحکمت",
    subtitleEn: "Polymath study, cross-domain synthesis & classical contemplative flow",
    subtitleAr: "مختبر الموسوعيين — الجمع بين العلوم والفلسفة والمقامات والتدبّر",
    subtitleUr: "جامع العلوم مطالعہ، فکری ربط اور کلاسیکی حکمت کی نشست",
    defaultDurationMin: 30,
    defaultSilenceTailMin: 0,
    defaultMaqam: "rast",
    defaultBreathId: "box-4444",
    defaultDhikrId: "ya-alim",
    defaultStems: { drone: 0.76, ney: 0.68, oud: 0.7, daf: 0.38, custom: 0.75 },
    bpm: 92,
    modHz: 14.0,
    hrvSwell: false,
    warmth: 44,
  },
];

export interface MaqamDef {
  id: MaqamId;
  nameEn: string;
  nameAr: string;
  nameUr: string;
  tonicLabel: string;
  classicalHour: string;
  temperament: string;
  alFarabiNote: string;
  rootMidi: number;
  // Fractional MIDI intervals from root (-0.5 = authentic 50-cent quarter-tone)
  intervals: number[];
  microtonal: boolean;
  swatch: string;
}

export const MAQAMAT: MaqamDef[] = [
  {
    id: "hijaz",
    nameEn: "Maqam Hijaz",
    nameAr: "مقام الحجاز",
    nameUr: "مقامِ حجاز",
    tonicLabel: "D (Dukah)",
    classicalHour: "Late Night & Dawn",
    temperament: "Luminous awe, sacred desert stillness & humility",
    alFarabiNote:
      "Defined by its contemplative augmented second (D–E♭–F♯–G–A), long favored in khanqah dhikr and call-to-presence.",
    rootMidi: 50,
    intervals: [0, 1, 4, 5, 7, 8, 10, 12, 13],
    microtonal: false,
    swatch: "#D9A85B",
  },
  {
    id: "bayati",
    nameEn: "Maqam Bayati",
    nameAr: "مقام البياتي",
    nameUr: "مقامِ بیاتی",
    tonicLabel: "D (Dukah · -50¢)",
    classicalHour: "Fajr & Evening",
    temperament: "Heart-softening serenity, gratitude & unhurried presence",
    alFarabiNote:
      "Its tender half-flat second (-50¢) creates a gentle, cradling warmth ideal for Pas-e-Anfas breath remembrance.",
    rootMidi: 50,
    intervals: [0, 1.5, 3, 5, 7, 8, 10, 12, 13.5],
    microtonal: true,
    swatch: "#2D8A7B",
  },
  {
    id: "rast",
    nameEn: "Maqam Rast",
    nameAr: "مقام الراست",
    nameUr: "مقامِ راست",
    tonicLabel: "C (Rast · -50¢)",
    classicalHour: "Morning Study",
    temperament: "Noble groundedness, clarity & intellectual steadiness",
    alFarabiNote:
      "The 'straight/principal' mode in Al-Farabi's acoustic system, using -50¢ microtones on the 3rd and 7th degrees.",
    rootMidi: 48,
    intervals: [0, 2, 3.5, 5, 7, 9, 10.5, 12, 14],
    microtonal: true,
    swatch: "#C6923A",
  },
  {
    id: "saba",
    nameEn: "Maqam Saba",
    nameAr: "مقام الصبا",
    nameUr: "مقامِ صبا",
    tonicLabel: "D (Dukah · -50¢)",
    classicalHour: "Quiet Release",
    temperament: "Deep emotional softening, longing & somatic release",
    alFarabiNote:
      "A compressed diminished-fourth color paired naturally with physiological sighing, tears of relief, and evening istighfar.",
    rootMidi: 50,
    intervals: [0, 1.5, 3, 4, 7, 8, 10, 12, 13.5],
    microtonal: true,
    swatch: "#B66454",
  },
  {
    id: "nahawand",
    nameEn: "Maqam Nahawand",
    nameAr: "مقام النهاوند",
    nameUr: "مقامِ نہاوند",
    tonicLabel: "C (Rast)",
    classicalHour: "Afternoon Reflection",
    temperament: "Poetic contemplation, scholarly depth & gentle focus",
    alFarabiNote:
      "Fluid minor consonance prized for long reading sessions, classical book study, and essay synthesis.",
    rootMidi: 48,
    intervals: [0, 2, 3, 5, 7, 8, 10, 12, 14],
    microtonal: false,
    swatch: "#4E7896",
  },
  {
    id: "segah",
    nameEn: "Maqam Segah",
    nameAr: "مقام السيكاه",
    nameUr: "مقامِ سہ گاہ",
    tonicLabel: "E½♭ (Segah · -50¢)",
    classicalHour: "Pre-Dawn (Sahar)",
    temperament: "Weightless suspension, open horizon & tranquil awe",
    alFarabiNote:
      "Resting directly on the half-flat third creates an unanchored, floating spaciousness suited for silent Muraqabah.",
    rootMidi: 51.5,
    intervals: [0, 1.5, 3.5, 5.5, 7, 8.5, 10.5, 12, 13.5],
    microtonal: true,
    swatch: "#7C8C5A",
  },
];

export interface BreathProtocol {
  id: string;
  nameEn: string;
  nameAr: string;
  nameUr: string;
  tag: string;
  description: string;
  inhaleSec: number;
  inhale2Sec?: number;
  holdSec: number;
  exhaleSec: number;
  restSec: number;
  inhaleCueArabic?: string;
  exhaleCueArabic?: string;
  citation: string;
  pairedMaqam: MaqamId;
}

export const BREATH_PROTOCOLS: BreathProtocol[] = [
  {
    id: "pas-e-anfas",
    nameEn: "Pas-e-Anfas (Guarded Breath)",
    nameAr: "پاسِ انفاس · ذكر النفس",
    nameUr: "پاسِ انفاس (سانس کا ذکر)",
    tag: "5–5 · 0.1 Hz HRV",
    description:
      "Naqshbandi & Chishti breath watchfulness: silently draw 'Allahu' across a smooth 5s inhale and release 'Hu' across a 5s exhale, naturally entraining cardiac HRV to 0.1 Hz.",
    inhaleSec: 5,
    holdSec: 0,
    exhaleSec: 5,
    restSec: 0,
    inhaleCueArabic: "اللّٰهُ",
    exhaleCueArabic: "هُوَ",
    citation: "Classical Pas-e-Anfas + Bernardi et al., Circulation (2009)",
    pairedMaqam: "bayati",
  },
  {
    id: "cyclic-sigh",
    nameEn: "Cyclic Physiological Sigh",
    nameAr: "التنفس التنهدي المزدوج",
    nameUr: "دہری سانس (سائیکلک سائی)",
    tag: "2.5+1.5–8 · Release",
    description:
      "Two gentle nasal inhales (deep fill + brief top-up) followed by one unhurried 8-second release — rapidly quiets sympathetic noise before entering Muraqabah.",
    inhaleSec: 2.5,
    inhale2Sec: 1.5,
    holdSec: 0,
    exhaleSec: 8,
    restSec: 0,
    inhaleCueArabic: "شهيق مزدوج",
    exhaleCueArabic: "تخلية وسكينة",
    citation: "Balban et al., Cell Reports Medicine (2023, Stanford RCT)",
    pairedMaqam: "saba",
  },
  {
    id: "habs-e-dam",
    nameEn: "Habs-e-Dam (Stillness Hold)",
    nameAr: "حبسِ دم · السكون العميق",
    nameUr: "حبسِ دم (گہرا سکون)",
    tag: "4–8–8–2 · Presence",
    description:
      "Gentle sustained retention in quiet heart-awareness followed by a slow release — noticing the stillness between one thought and the next.",
    inhaleSec: 4,
    holdSec: 8,
    exhaleSec: 8,
    restSec: 2,
    inhaleCueArabic: "حُضُور",
    exhaleCueArabic: "سَكِينَة",
    citation: "Classical Contemplative Breath Retention",
    pairedMaqam: "hijaz",
  },
  {
    id: "coherent-55",
    nameEn: "Heart Coherence (5.5–5.5)",
    nameAr: "تناغم القلب 5.5–5.5",
    nameUr: "قلبی ہم آہنگی 5.5–5.5",
    tag: "5.5/min · Baroreflex",
    description:
      "Symmetrical 5.5-second respiratory wave synchronizing baroreflex loop, vagal tone, and calm rhythmic tasbih.",
    inhaleSec: 5.5,
    holdSec: 0,
    exhaleSec: 5.5,
    restSec: 0,
    citation: "Lehrer & Gevirtz, Frontiers in Psychology (2014)",
    pairedMaqam: "segah",
  },
  {
    id: "calm-478",
    nameEn: "4–7–8 Night Tranquility",
    nameAr: "تنفس الطمأنينة 4–7–8",
    nameUr: "شبانہ سکون 4–7–8",
    tag: "4–7–8 · Evening",
    description:
      "Extended exhale ratio activates the parasympathetic brake for late-night muhasabah and restful surrender.",
    inhaleSec: 4,
    holdSec: 7,
    exhaleSec: 8,
    restSec: 1,
    citation: "Extended-Exhale Parasympathetic Regulation",
    pairedMaqam: "nahawand",
  },
  {
    id: "box-4444",
    nameEn: "Four-Fold Steadiness (4–4–4–4)",
    nameAr: "التوازن الرباعي 4–4–4–4",
    nameUr: "چوکور توازن 4–4–4–4",
    tag: "4–4–4–4 · Study",
    description:
      "Four equal sides of breath to clear cognitive scatter right before a Bayt al-Hikmah reading or synthesis session.",
    inhaleSec: 4,
    holdSec: 4,
    exhaleSec: 4,
    restSec: 4,
    citation: "Executive Attention & CO₂ Equilibrium",
    pairedMaqam: "rast",
  },
  {
    id: "sahar-313",
    nameEn: "Sahar Dawn Clarity (3–1–3)",
    nameAr: "صفاء السَّحَر 3–1–3",
    nameUr: "سحر کی تازگی 3–1–3",
    tag: "3–1–3 · Sahar",
    description:
      "Crisp, balanced nasal rhythm to awaken gently at pre-dawn (sahar) without jolt or restlessness.",
    inhaleSec: 3,
    holdSec: 1,
    exhaleSec: 3,
    restSec: 0,
    citation: "Pre-Dawn Alertness Respiration",
    pairedMaqam: "rast",
  },
];

export interface DhikrPreset {
  id: string;
  arabic: string;
  transliteration: string;
  meaningEn: string;
  meaningAr: string;
  meaningUr: string;
  target: number;
  category: "tasbih" | "asma" | "breath";
  pairedMaqam: MaqamId;
  pairedBreathId: string;
  stages?: { arabic: string; transliteration: string; target: number }[];
}

export const DHIKR_PRESETS: DhikrPreset[] = [
  {
    id: "pas-e-anfas-dhikr",
    arabic: "اللّٰهُ ⋯ هُوَ",
    transliteration: "Pas-e-Anfas (Allahu · Hu)",
    meaningEn: "Inhale in quiet remembrance 'Allahu', exhale in surrender 'Hu'",
    meaningAr: "شهيق «اللّٰهُ» بحضور القلب وزفير «هُوَ» بالتخلية والسكينة",
    meaningUr: "سانس اندر «اللّٰهُ» اور سانس باہر «هُوَ» — خاموش حضوری",
    target: 33,
    category: "breath",
    pairedMaqam: "bayati",
    pairedBreathId: "pas-e-anfas",
  },
  {
    id: "tasbih-fatimah",
    arabic: "سُبْحَانَ اللّٰهِ · الْحَمْدُ لِلّٰهِ · اللّٰهُ أَكْبَرُ",
    transliteration: "Tasbih Fatimah (33 · 33 · 34)",
    meaningEn: "Glory to Allah · Praise to Allah · Allah is Greatest",
    meaningAr: "تسبيحة الزهراء رضي الله عنها — ٣٣ سبحان الله، ٣٣ الحمد لله، ٣٤ الله أكبر",
    meaningUr: "تسبیحِ فاطمہ — ۳۳ سبحان اللہ، ۳۳ الحمد للہ، ۳۴ اللہ اکبر",
    target: 100,
    category: "tasbih",
    pairedMaqam: "hijaz",
    pairedBreathId: "coherent-55",
    stages: [
      { arabic: "سُبْحَانَ اللّٰهِ", transliteration: "SubhanAllah", target: 33 },
      { arabic: "الْحَمْدُ لِلّٰهِ", transliteration: "Alhamdulillah", target: 33 },
      { arabic: "اللّٰهُ أَكْبَرُ", transliteration: "Allahu Akbar", target: 34 },
    ],
  },
  {
    id: "tahlil",
    arabic: "لَا إِلٰهَ إِلَّا اللّٰهُ",
    transliteration: "La ilaha illallah",
    meaningEn: "Nafi wa Ithbat — negation of distraction, affirmation of the One",
    meaningAr: "النفي والإثبات — لا معبود بحق إلا الله",
    meaningUr: "نفی و اثبات — اللہ کے سوا کوئی معبود نہیں",
    target: 100,
    category: "tasbih",
    pairedMaqam: "hijaz",
    pairedBreathId: "habs-e-dam",
  },
  {
    id: "istighfar",
    arabic: "أَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ",
    transliteration: "Astaghfirullaha al-Azim",
    meaningEn: "Polishing the mirror of the heart through gentle returning",
    meaningAr: "استغفار وتصفية لمرآة القلب",
    meaningUr: "دل کے آئینے کی صفائی اور اللہ کی طرف رجوع",
    target: 100,
    category: "tasbih",
    pairedMaqam: "saba",
    pairedBreathId: "cyclic-sigh",
  },
  {
    id: "salawat",
    arabic: "اللّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَعَلَىٰ آلِ مُحَمَّدٍ",
    transliteration: "Salawat 'ala al-Nabi ﷺ",
    meaningEn: "Peace & blessings upon Prophet Muhammad ﷺ — softening & light",
    meaningAr: "الصلاة والسلام على سيدنا محمد ﷺ — رحمة ونور",
    meaningUr: "نبی کریم ﷺ پر درود و سلام — رحمت اور نور",
    target: 100,
    category: "tasbih",
    pairedMaqam: "nahawand",
    pairedBreathId: "coherent-55",
  },
  {
    id: "subhan-bihamdihi",
    arabic: "سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ",
    transliteration: "SubhanAllahi wa bihamdihi",
    meaningEn: "Light upon the tongue, heavy in the balance of stillness",
    meaningAr: "كلمتان خفيفتان على اللسان ثقيلتان في الميزان",
    meaningUr: "زبان پر ہلکے، میزان میں بھاری کلمات",
    target: 100,
    category: "tasbih",
    pairedMaqam: "rast",
    pairedBreathId: "pas-e-anfas",
  },
  // Contemplative Asma al-Husna
  {
    id: "ya-latif",
    arabic: "يَا لَطِيفُ",
    transliteration: "Ya Latif",
    meaningEn: "O Subtle & Gentle One — sensing hidden grace in complexity",
    meaningAr: "يا لطيف — استشعار اللطف الخفي في أدق الأمور",
    meaningUr: "اے باریک بین اور مہربان — پوشیدہ لطف و کرم کا ادراک",
    target: 129,
    category: "asma",
    pairedMaqam: "segah",
    pairedBreathId: "calm-478",
  },
  {
    id: "ya-salaam",
    arabic: "يَا سَلَامُ",
    transliteration: "Ya Salaam",
    meaningEn: "O Source of Peace & Wholeness — releasing bodily tension",
    meaningAr: "يا سلام — السكينة التامة وزوال الاضطراب",
    meaningUr: "اے سلامتی عطا کرنے والے — اضطراب سے نجات اور سکون",
    target: 99,
    category: "asma",
    pairedMaqam: "saba",
    pairedBreathId: "cyclic-sigh",
  },
  {
    id: "ya-alim",
    arabic: "يَا عَلِيمُ يَا حَكِيمُ",
    transliteration: "Ya Alim, Ya Hakim",
    meaningEn: "O All-Knowing, All-Wise — polymath discernment & lucidity",
    meaningAr: "يا عليم يا حكيم — صفاء الفهم وبصيرة الحكمة",
    meaningUr: "اے علم و حکمت والے — بصیرت اور جامع فہم",
    target: 99,
    category: "asma",
    pairedMaqam: "rast",
    pairedBreathId: "box-4444",
  },
  {
    id: "ya-nur",
    arabic: "يَا نُورُ",
    transliteration: "Ya Nur",
    meaningEn: "O Divine Light — illuminating confusion and opening perception",
    meaningAr: "يا نور — إشراق البصيرة وانكشاف الحيرة",
    meaningUr: "اے نور — دل و دماغ کی روشنی اور کشادگی",
    target: 99,
    category: "asma",
    pairedMaqam: "hijaz",
    pairedBreathId: "sahar-313",
  },
  {
    id: "ya-rahman",
    arabic: "يَا رَحْمَٰنُ يَا رَحِيمُ",
    transliteration: "Ya Rahman, Ya Rahim",
    meaningEn: "O Entirely Merciful — compassion, warmth & softening of heart",
    meaningAr: "يا رحمن يا رحيم — رقة القلب وسعة الرحمة",
    meaningUr: "اے نہایت مہربان، بے حد رحم والے — دل کی نرمی",
    target: 99,
    category: "asma",
    pairedMaqam: "bayati",
    pairedBreathId: "pas-e-anfas",
  },
  {
    id: "ya-hayy-qayyum",
    arabic: "يَا حَيُّ يَا قَيُّومُ",
    transliteration: "Ya Hayy, Ya Qayyum",
    meaningEn: "O Ever-Living, Sustainer of All — quiet vitality & renewal",
    meaningAr: "يا حي يا قيوم — حياة القلب واستقامة الأمر",
    meaningUr: "اے ہمیشہ زندہ اور سب کو تھامنے والے — دل کی بیداری",
    target: 99,
    category: "asma",
    pairedMaqam: "hijaz",
    pairedBreathId: "habs-e-dam",
  },
  {
    id: "ya-wadud",
    arabic: "يَا وَدُودُ",
    transliteration: "Ya Wadud",
    meaningEn: "O Most Loving — intimacy, gratitude & serenity",
    meaningAr: "يا ودود — المودة والشكر وطمأنينة الأُنس",
    meaningUr: "اے بے پناہ محبت کرنے والے — شکر اور انس",
    target: 99,
    category: "asma",
    pairedMaqam: "bayati",
    pairedBreathId: "coherent-55",
  },
  {
    id: "ya-fattah",
    arabic: "يَا فَتَّاحُ",
    transliteration: "Ya Fattah",
    meaningEn: "O Opener of All Doors — creative breakthroughs & ease",
    meaningAr: "يا فتاح — فتح المغاليق وانشراح الصدر",
    meaningUr: "اے کشادگی عطا کرنے والے — نئی راہیں کھولنے والا",
    target: 99,
    category: "asma",
    pairedMaqam: "rast",
    pairedBreathId: "box-4444",
  },
  {
    id: "ya-sabur",
    arabic: "يَا صَبُورُ",
    transliteration: "Ya Sabur",
    meaningEn: "O Most Patient — steadiness across lifelong mastery",
    meaningAr: "يا صبور — الثبات والسكينة في طول المسير",
    meaningUr: "اے نہایت صبر والے — استقامت اور وقار",
    target: 99,
    category: "asma",
    pairedMaqam: "nahawand",
    pairedBreathId: "habs-e-dam",
  },
  {
    id: "ya-muqallib",
    arabic: "يَا مُقَلِّبَ الْقُلُوبِ",
    transliteration: "Ya Muqallib al-Qulub",
    meaningEn: "O Turner of Hearts — steadiness of intention and inner compass",
    meaningAr: "يا مقلب القلوب ثبّت قلبي على الحق والسكينة",
    meaningUr: "اے دلوں کو پھیرنے والے — دل کو حق اور سکون پر ثابت رکھ",
    target: 33,
    category: "asma",
    pairedMaqam: "segah",
    pairedBreathId: "pas-e-anfas",
  },
];

export interface PolymathBrief {
  id: string;
  scholar: string;
  arabicScholar: string;
  era: string;
  workTitle: string;
  domains: [string, string];
  title: string;
  mentalModel: string;
  insight: string;
  contemplationPrompt: string;
  pairedMaqam: MaqamId;
  pairedBreathId: string;
  pairedDhikrId: string;
  pairedMode: SanctuaryMode;
}

export const POLYMATH_BRIEFS: PolymathBrief[] = [
  {
    id: "al-ghazali-mirror",
    scholar: "Imam Al-Ghazali",
    arabicScholar: "أبو حامد الغزالي",
    era: "1058–1111 CE",
    workTitle: "Ihya Ulum al-Din",
    domains: ["Epistemology", "Contemplative Presence (Hudur)"],
    title: "Polishing the Mirror of the Heart",
    mentalModel: "Signal-to-Noise Purification",
    insight:
      "Al-Ghazali compared perception to a burnished mirror: wisdom does not fail because truth is hidden, but because restless turbulence clouds the surface. Breath, dhikr, and silent khalwah polish the mirror so insight reflects cleanly.",
    contemplationPrompt:
      "What single reactive habit or inner noise, if laid down for 48 hours, would restore clarity to both your work and your heart?",
    pairedMaqam: "hijaz",
    pairedBreathId: "habs-e-dam",
    pairedDhikrId: "pas-e-anfas-dhikr",
    pairedMode: "khalwah",
  },
  {
    id: "al-farabi-acoustics",
    scholar: "Abu Nasr al-Farabi",
    arabicScholar: "أبو نصر الفارابي",
    era: "872–950 CE",
    workTitle: "Kitab al-Musiqa al-Kabir",
    domains: ["Acoustics & Maqamat", "Cognitive Philosophy"],
    title: "Harmonic Proportions as Architecture of the Soul",
    mentalModel: "Acoustic State-Shaping",
    insight:
      "Known as the 'Second Teacher', Al-Farabi treated musical intervals as exact mathematical proportions capable of steadying temperament, deepening memory, and preparing the mind for contemplation.",
    contemplationPrompt:
      "Which hour of your day currently lacks an intentional acoustic and spatial boundary?",
    pairedMaqam: "rast",
    pairedBreathId: "box-4444",
    pairedDhikrId: "ya-alim",
    pairedMode: "hikmah",
  },
  {
    id: "rumi-ney",
    scholar: "Mawlana Jalaluddin Rumi",
    arabicScholar: "جلال الدين الرومي",
    era: "1207–1273 CE",
    workTitle: "Masnavi-ye Ma'navi",
    domains: ["Poetic Synthesis", "Breath & Sama'"],
    title: "The Hollow Reed Flute (Ney)",
    mentalModel: "Receptivity Over Forced Willpower",
    insight:
      "Rumi opens the Masnavi with the ney flute: it only carries song because its interior has been hollowed of clutter. Breakthrough insight arrives when frantic forcing yields to spacious listening.",
    contemplationPrompt:
      "What problem are you squeezing too tightly that actually asks for 10 minutes of breath and silence?",
    pairedMaqam: "saba",
    pairedBreathId: "cyclic-sigh",
    pairedDhikrId: "ya-wadud",
    pairedMode: "khalwah",
  },
  {
    id: "ibn-sina-pulse",
    scholar: "Ibn Sina (Avicenna)",
    arabicScholar: "ابن سينا",
    era: "980–1037 CE",
    workTitle: "Al-Qanun fi al-Tibb",
    domains: ["Clinical Medicine", "Breath, Pulse & Affect"],
    title: "Listening to the Heart Through Pulse Rhythm",
    mentalModel: "Psychosomatic Coupling",
    insight:
      "In the Canon of Medicine, Ibn Sina classified over 60 pulse rhythms linked to emotional states and prescribed paced respiration and modal sound as bodily medicine — anticipating modern 0.1 Hz HRV science.",
    contemplationPrompt:
      "Scan your jaw, chest, and breathing cadence right now: what subtle load is your body holding before your thoughts named it?",
    pairedMaqam: "bayati",
    pairedBreathId: "pas-e-anfas",
    pairedDhikrId: "ya-salaam",
    pairedMode: "pasEAnfas",
  },
  {
    id: "ibn-al-haytham-optics",
    scholar: "Ibn al-Haytham",
    arabicScholar: "الحسن بن الهيثم",
    era: "965–1040 CE",
    workTitle: "Kitab al-Manazir",
    domains: ["Empirical Science", "Systems & AI Evaluation"],
    title: "Making Oneself the Honest Critic of One's Own Priors",
    mentalModel: "Adversarial Self-Verification",
    insight:
      "Ibn al-Haytham taught that a seeker of truth must examine every premise — especially his own — with humility and controlled proof. Spiritual sincerity (ikhlas) and scientific rigor share the exact same root: refusing self-deception.",
    contemplationPrompt:
      "Which assumption in your current craft or life deserves one honest, gentle test this week?",
    pairedMaqam: "nahawand",
    pairedBreathId: "box-4444",
    pairedDhikrId: "ya-nur",
    pairedMode: "hikmah",
  },
  {
    id: "al-biruni-astrolabe",
    scholar: "Abu Rayhan al-Biruni",
    arabicScholar: "أبو الريحان البيروني",
    era: "973–1048 CE",
    workTitle: "Qanun al-Mas'udi",
    domains: ["Astronomy & Geodesy", "Cross-Cultural Inquiry"],
    title: "Measuring the Horizon From a Single Hilltop",
    mentalModel: "First-Principles Reframing",
    insight:
      "Standing on a mountain in Nandana (Punjab) with an astrolabe and trigonometry, Al-Biruni measured Earth's radius within 1% — proving that clarity of vantage point outperforms brute force.",
    contemplationPrompt:
      "Where in your work could one cleaner vantage point replace hours of brute effort?",
    pairedMaqam: "rast",
    pairedBreathId: "sahar-313",
    pairedDhikrId: "ya-fattah",
    pairedMode: "hikmah",
  },
  {
    id: "ibn-arabi-imagination",
    scholar: "Muhyiddin Ibn Arabi",
    arabicScholar: "محيي الدين بن عربي",
    era: "1165–1240 CE",
    workTitle: "Al-Futuhat al-Makkiyyah",
    domains: ["Metaphysics & Meaning", "Creative Imagination (Khayal)"],
    title: "The Isthmus (Barzakh) Between Form & Meaning",
    mentalModel: "Bridge-Thinking Across Polarities",
    insight:
      "Ibn Arabi described the human imagination as an isthmus uniting the tangible and the subtle — neither purely rigid logic nor ungrounded fantasy, but the living bridge where deep synthesis is born.",
    contemplationPrompt:
      "Hold two seemingly opposite needs in your life today (e.g., ambition & detachment): what third synthesis honors both?",
    pairedMaqam: "segah",
    pairedBreathId: "pas-e-anfas",
    pairedDhikrId: "ya-latif",
    pairedMode: "khalwah",
  },
  {
    id: "al-kindi-harmony",
    scholar: "Al-Kindi",
    arabicScholar: "يعقوب بن إسحاق الكندي",
    era: "801–873 CE",
    workTitle: "Risala fi Khubr Ta'lif al-Alhan",
    domains: ["Cryptography & Frequency", "Therapeutic Oud Tuning"],
    title: "One Hidden Order Across Cipher, Language & Sound",
    mentalModel: "Cross-Modal Pattern Invariants",
    insight:
      "The polymath who invented frequency analysis to decipher texts also wrote treatises on therapeutic oud strings — recognizing that mathematics, language, and acoustic proportion are dialects of one unity.",
    contemplationPrompt:
      "What structural pattern from music, biology, or nature illuminates a puzzle on your desk today?",
    pairedMaqam: "hijaz",
    pairedBreathId: "coherent-55",
    pairedDhikrId: "ya-latif",
    pairedMode: "hikmah",
  },
  {
    id: "al-khwarizmi-balance",
    scholar: "Al-Khwarizmi",
    arabicScholar: "محمد بن موسى الخوارزمي",
    era: "780–850 CE",
    workTitle: "Al-Jabr wal-Muqabala",
    domains: ["Algebra & Algorithms", "Canonical Simplification"],
    title: "Restoration & Balancing (Al-Jabr)",
    mentalModel: "Reducing Complexity to Irreducible Primitives",
    insight:
      "Al-Khwarizmi compressed countless tangled civic, astronomical, and financial problems into six canonical forms. True mastery strips away ornament until the invariant bones stand clear.",
    contemplationPrompt:
      "Compress the busiest challenge of your week into three irreducible primitives right now.",
    pairedMaqam: "nahawand",
    pairedBreathId: "box-4444",
    pairedDhikrId: "ya-alim",
    pairedMode: "hikmah",
  },
  {
    id: "ibn-khaldun-cycles",
    scholar: "Ibn Khaldun",
    arabicScholar: "عبد الرحمن بن خلدون",
    era: "1332–1406 CE",
    workTitle: "Al-Muqaddimah",
    domains: ["Systems Dynamics", "History & Cohesion"],
    title: "Asabiyyah & The Quiet Drift of Comfort",
    mentalModel: "Second-Order Structural Incentives",
    insight:
      "Ibn Khaldun showed that great endeavors rarely fall first to outside storms — they erode slowly from within when ease replaces shared purpose and steady daily discipline.",
    contemplationPrompt:
      "Where has comfort quietly dulled the quiet discipline that once gave you energy?",
    pairedMaqam: "nahawand",
    pairedBreathId: "coherent-55",
    pairedDhikrId: "ya-sabur",
    pairedMode: "hikmah",
  },
  {
    id: "al-jazari-craft",
    scholar: "Badi' al-Zaman al-Jazari",
    arabicScholar: "بديع الزمان الجزري",
    era: "1136–1206 CE",
    workTitle: "Book of Ingenious Mechanical Devices",
    domains: ["Cybernetics & Engineering", "Sacred Aesthetics (Ihsan)"],
    title: "Engineering Wedded to Beauty (Ihsan)",
    mentalModel: "Dignified Craftsmanship",
    insight:
      "Al-Jazari invented programmable automata, camshafts, and precision water clocks — yet shaped every lever with poetic beauty. Ihsan means a tool works impeccably AND calms the soul of its user.",
    contemplationPrompt:
      "How can you make one thing you are building simpler, more honest, and noticeably more serene to use?",
    pairedMaqam: "rast",
    pairedBreathId: "sahar-313",
    pairedDhikrId: "ya-fattah",
    pairedMode: "hikmah",
  },
  {
    id: "attar-valley",
    scholar: "Farid al-Din Attar",
    arabicScholar: "فريد الدين العطار",
    era: "1145–1221 CE",
    workTitle: "Mantiq al-Tayr (Conference of the Birds)",
    domains: ["Inner Pilgrimage", "Self-Knowledge"],
    title: "The Seven Valleys & The Simurgh",
    mentalModel: "Inner-Outer Mirror",
    insight:
      "After crossing the valleys of Quest, Love, Insight, Detachment, Unity, Wonder, and Stillness, the thirty birds discover that the Simurgh they sought was reflected in their own purified presence.",
    contemplationPrompt:
      "Which of Attar's valleys are you walking through right now — Quest, Detachment, Wonder, or Stillness?",
    pairedMaqam: "segah",
    pairedBreathId: "pas-e-anfas",
    pairedDhikrId: "ya-muqallib",
    pairedMode: "khalwah",
  },
];

export const COLLISION_DOMAINS: { id: string; label: string; arabic: string }[] = [
  { id: "tasawwuf", label: "Tasawwuf & Heart Adab", arabic: "التصوف وأدب القلب" },
  { id: "acoustics", label: "Maqamat & Sacred Acoustics", arabic: "المقامات والصوتيات" },
  { id: "ai-systems", label: "AI & Complex Systems", arabic: "الذكاء الاصطناعي والأنظمة" },
  { id: "somatics", label: "Breath, Pulse & Somatics", arabic: "التنفس والنبض" },
  { id: "epistemology", label: "Epistemology & Proof", arabic: "المعرفة والبرهان" },
  { id: "astronomy", label: "Geometry, Math & Cosmos", arabic: "الهندسة والرياضيات" },
  { id: "poetry", label: "Poetry, Metaphor & Language", arabic: "الشعر والبلاغة" },
  { id: "craft", label: "Design & Ihsan Craft", arabic: "التصميم والإحسان" },
];

export function generatePolymathSpark(aId: string, bId: string): {
  title: string;
  question: string;
  contemplation: string;
} {
  const a = COLLISION_DOMAINS.find((d) => d.id === aId)?.label ?? aId;
  const b = COLLISION_DOMAINS.find((d) => d.id === bId)?.label ?? bId;
  const key = [aId, bId].sort().join("|");

  const curated: Record<
    string,
    { title: string; question: string; contemplation: string }
  > = {
    "acoustics|tasawwuf": {
      title: "The Drone as Remembrance of the Constant",
      question:
        "In a Maqam, every melodic departure stays rooted in one continuous tonic drone. What is the unchanging 'tonic' beneath your changing roles and projects?",
      contemplation:
        "Sit with Pure Maqam Hijaz Drone for 11 Pas-e-Anfas breaths and notice what feels unhurried.",
    },
    "ai-systems|tasawwuf": {
      title: "Isnad, Humility & Grounded Intelligence",
      question:
        "Classical sages paired sharp intellect with strict provenance (isnad) and humility before the unknown. How would your AI systems or decisions change if 'I do not know' were honored as wisdom?",
      contemplation:
        "Write 2 places where speed is crowding out verification or depth in your week.",
    },
    "acoustics|ai-systems": {
      title: "Maqam Ensemble as Multi-Agent Architecture",
      question:
        "What changes when you design distributed systems like a classical Maqam ensemble — shared invariants (the drone) plus fluid local improvisation — instead of rigid brittle chains?",
      contemplation:
        "Name 3 invariants and 3 adaptive degrees in your current project.",
    },
    "somatics|tasawwuf": {
      title: "Guarded Breath as Doorway to Hudur",
      question:
        "Breath is the living bridge between body and intention. How does slowing from 14 breaths/min to 6 breaths/min shift the tone of your inner speech?",
      contemplation:
        "Take 6 cycles of Cyclic Sighing, then write the single calmest truth that surfaces.",
    },
    "craft|tasawwuf": {
      title: "Ihsan: Quiet Excellence Without Performance",
      question:
        "Al-Jazari built mechanisms that worked reliably and felt like illuminated art. Where can you replace noisy complexity with quiet, dignified craft?",
      contemplation:
        "Choose one small artifact today and refine it purely out of reverence for craft.",
    },
  };

  if (curated[key]) return curated[key];

  return {
    title: `Bayt al-Hikmah Synthesis: ${a} × ${b}`,
    question: `What timeless invariant from ${a} quietly solves an unexamined tension in ${b} — and how does ${b} humanize ${a}?`,
    contemplation: `Breathe 5–5 for two minutes, then distill three crisp lines bridging ${a} and ${b}.`,
  };
}

export interface JourneyStage {
  id: string;
  title: string;
  arabicTitle: string;
  durationMin: number;
  mode: SanctuaryMode;
  maqam: MaqamId;
  breathId: string;
  dhikrId?: string;
  stems: StemLevels;
  nature?: Partial<Record<NatureBedId, number>>;
  silentStillness?: boolean;
  candleZen?: boolean;
  guidance: string;
}

export interface MuraqabahStep {
  number: number;
  titleUr: string;
  titleEn: string;
  titleAr: string;
  detailUr: string;
  detailEn: string;
  detailAr: string;
}

export interface MuraqabahPractice {
  id: string;
  orderLabel: string;
  nameUr: string;
  nameEn: string;
  nameAr: string;
  faizUr: string;
  faizEn: string;
  faizAr: string;
  lightColorUr: string;
  lightColorEn: string;
  lightColorAr: string;
  lightHex: string;
  locusUr: string;
  locusEn: string;
  locusAr: string;
  postureUr: string;
  postureEn: string;
  postureAr: string;
  aphorismArabic: string;
  aphorismGlossEn: string;
  coupletPersian: string;
  coupletGlossEn: string;
  virtuesUr: string[];
  virtuesEn: string[];
  discourseUr: string[];
  discourseEn: string[];
  discourseAr: string[];
  steps: MuraqabahStep[];
  journeyId: string;
  pairedMaqam: MaqamId;
  pairedBreathId: string;
  pairedDhikrId: string;
}

export const MURAQABAH_PRACTICES: MuraqabahPractice[] = [
  {
    id: "latifa-e-qalb",
    orderLabel: "1",
    nameUr: "لطیفۂ قلب",
    nameEn: "Latifa-e-Qalb (Subtlety of the Heart)",
    nameAr: "لطيفة القلب",
    faizUr: "حضرت آدم علیہ السلام",
    faizEn: "Prophet Adam (عليه السلام)",
    faizAr: "سيدنا آدم عليه السلام",
    lightColorUr: "زرد (سنہری نور)",
    lightColorEn: "Golden-Yellow (Zard)",
    lightColorAr: "أصفر ذهبي (أنوار زرد)",
    lightHex: "#F2C14E",
    locusUr: "بائیں سینے کے نیچے (مقامِ قلب)",
    locusEn: "Two fingers below the left chest (Qalb)",
    locusAr: "تحت الثدي الأيسر بإصبعين (موضع القلب)",
    postureUr: "تشہد / اتحیات کی نشست",
    postureEn: "Tashahhud (Attahiyyat) seated posture",
    postureAr: "جلسة التشهّد (التحيات)",
    aphorismArabic: "اِقْرَارٌ بِاللِّسَانِ وَ تَصْدِیْقٌ بِالْقَلْب",
    aphorismGlossEn: "Affirmation upon the tongue, and living verification within the heart.",
    coupletPersian: "چوں بصاحب دل رسی گوہر شوی",
    coupletGlossEn: "When you reach a person of heart (Sahib-e-Dil), you yourself become a pearl.",
    virtuesUr: ["یقین", "تسلیم و رضا", "صبر و شکر", "اطمینان و سکون", "توکّل", "اخلاص", "تقویٰ"],
    virtuesEn: ["Yaqin (Certainty)", "Taslim & Rida", "Sabr & Shukr", "Itminan & Sukun", "Tawakkul", "Ikhlas", "Taqwa"],
    discourseUr: [
      "یہ دِل کے اندر ایک لطیفہ ربانی ہے۔ قلب اپنی لطافتوں کی وجہ سے بے حد وسیع ہے۔ اللہ کا نُور جو آسمانوں اور زمینوں میں نہیں سما سکتا وہ مومن کے قلب میں سما جاتا ہے۔ الفاظ زبان پر ہوتے ہیں لیکن ان کا اصلی جوہر یعنی کیفیت قلب میں ہوتی ہے۔ یہی تصدیق قلب کہلاتی ہے: اقْرَارٌ بِاللِّسَانِ وَ تَصْدِیْقٌ بِالْقَلْب۔",
      "کیفیات ایک قلب سے دوسرے قلب میں نفوذ کرتی ہیں۔ جس طرح سرورِ کونین ﷺ کی صحبت نے ایمان والوں کو شرفِ صحابیت سے نوازا، اسی طرح آج بھی شیخ کی صحبت سے عملی زندگی کی اصلاح، محبتِ الٰہی اور عشق رسول ﷺ جیسی نعمتیں حاصل کی جا سکتی ہیں۔ «چوں بصاحب دل رسی گوہر شوی»",
      "اس لطیفہ پر فیض حضرت آدم علیہ السلام سے آتا ہے۔ اس کے انوارات کا رنگ زرد ہوتا ہے۔ یہی لطیفہ انسانی اعمال پر حکومت کرتا ہے؛ اسی میں خواہشات پیدا ہوتی ہیں اور آرزوئیں بنتی ہیں جن کی تکمیل کے احکامات دماغ کو جاتے ہیں اور وہ پورے بدن کو ان کی تکمیل پر لگا دیتا ہے۔",
      "تزکیہ کی ابتدا اور انتہا سب قلب کی اصلاح پر موقوف ہے۔ اللہ تعالیٰ پر یقین، تسلیم و رضا کی کیفیت، صبر و شکر کے جذبے، اطمینان و سکون، توکّل، اخلاص اور تقویٰ سبھی کا دارومدار قلب کی اصلاح پر ہوتا ہے۔",
    ],
    discourseEn: [
      "Latifa-e-Qalb is a divine subtlety (Latifa-e-Rabbani) nested within the heart. Through its spiritual subtleties, the Qalb is immeasurably vast: the Divine Light (Noor) that neither the heavens nor the earth can contain finds room within the heart of a believer. Words reside upon the tongue, yet their true living essence — kaifiyat — dwells in the heart. This is Tasdiq bil-Qalb: affirmation by the tongue and verification by the heart.",
      "Spiritual states permeate directly from one heart into another. Just as the blessed company (suhbat) of Prophet Muhammad ﷺ elevated the believers to the honor of companionship, keeping the company of a realized guide (Sahib-e-Dil) continues to refine practical character and awaken Divine love and love of the Messenger ﷺ.",
      "The spiritual stream (faiz) upon this Latifa descends under Prophet Adam (peace be upon him), and the radiance of its lights (anwar) is golden-yellow (zard). This Latifa governs human action: aspirations and desires originate here, sending directives to the mind which then mobilizes the entire body.",
      "Both the beginning and the culmination of purification (tazkiyah) rest upon reforming the Qalb. Certainty in Allah, surrender and contentment, patience and gratitude, serene tranquility, reliance, sincerity, and taqwa all blossom from an awakened heart.",
    ],
    discourseAr: [
      "لطيفة القلب لطيفةٌ ربانيةٌ مودعةٌ في باطن القلب، وهي بلطائفها بالغةُ السَّعة؛ فنورُ الله الذي لا تسعه السماواتُ والأرض يسعه قلبُ المؤمن. الألفاظ تجري على اللسان، أما جوهرها الحيّ وكيفيّتها ففي القلب — وذلك هو التصديق القلبي: «إقرارٌ باللسان وتصديقٌ بالقلب».",
      "تسري الكيفيات من قلبٍ إلى قلب؛ فكما أشرقت صحبةُ سيّد الكونين ﷺ على المؤمنين بشرف الصحبة، فكذلك تُورث صحبةُ أهل القلوب إصلاحَ العمل ومحبّةَ الله وعشقَ رسوله ﷺ.",
      "يفيض على هذه اللطيفة فيضُ سيّدنا آدم عليه السلام، ولونُ أنوارها أصفرُ ذهبيّ (زرد). وهي اللطيفة الحاكمة على أعمال الإنسان؛ إذ تنبعث فيها الإرادات والرغبات فتبعث أوامرها إلى الدماغ فيسخّر البدن كلّه لتحقيقها.",
      "بداية التزكية ونهايتها موقوفةٌ على إصلاح القلب؛ فعليه يقوم اليقين بالله، والتسليم والرضا، والصبر والشكر، والاطمئنان والسكينة، والتوكّل، والإخلاص، والتقوى.",
    ],
    steps: [
      {
        number: 1,
        titleUr: "تشہد (اتحیات) کی نشست",
        titleEn: "Tashahhud Posture",
        titleAr: "جلسة التشهّد",
        detailUr: "جس طرح نماز میں تشہد (اتحیات) میں بیٹھتے ہیں اسی طرح ادب اور سکون سے بیٹھ جائیں۔",
        detailEn: "Sit calmly with reverent composure just as in the Tashahhud (Attahiyyat) posture of prayer.",
        detailAr: "اجلس بأدب وسكينة كما تجلس في التشهّد (التحيات) في الصلاة.",
      },
      {
        number: 2,
        titleUr: "آنکھیں بند اور یکسوئی",
        titleEn: "Close the Eyes & Release Distractions",
        titleAr: "إغماض العينين والتخلية",
        detailUr: "آنکھیں نرمی سے بند کر لیں اور دائیں بائیں کے تمام خیالات چھوڑ دیں۔",
        detailEn: "Gently close your eyes and release all wandering thoughts to the right and left.",
        detailAr: "أغمض عينيك برفق واترك كل الخواطر يميناً وشمالاً.",
      },
      {
        number: 3,
        titleUr: "قلب کے مقام پر مکمل توجہ",
        titleEn: "Focus Entirely Upon the Qalb",
        titleAr: "جمع التوجّه على موضع القلب",
        detailUr: "اپنی پوری توجہ سینے میں بائیں جانب قلب کے مقام پر مرکوز کریں اور سنہری زرد نور کا تصور رکھیں۔",
        detailEn: "Gather your full attention onto the locus of the heart in the left chest, sensing gentle golden-yellow light (Anwar-e-Zard).",
        detailAr: "ركّز كامل توجّهك على موضع القلب في الجانب الأيسر من الصدر مستشعراً أنواره الذهبية الصفراء.",
      },
      {
        number: 4,
        titleUr: "سانس اندر: «اللّٰهُ» قلب میں",
        titleEn: "Inhale: Draw 'Allah' Into the Heart",
        titleAr: "الشهيق: إدخال لفظ «اللّٰهُ» إلى القلب",
        detailUr: "آہستگی سے سانس اندر کھینچیں اور خیال کریں کہ اسمِ ذات «اللّٰهُ» سانس کے ساتھ سیدھا قلب میں اتر گیا۔",
        detailEn: "Draw a slow, unhurried breath inward and envision the sacred Name 'Allah' descending with the breath directly into the Qalb.",
        detailAr: "استنشق النَّفَس بهدوء وتصوّر أن لفظ الجلالة «اللّٰهُ» يدخل مع النَّفَس إلى عمق القلب.",
      },
      {
        number: 5,
        titleUr: "سانس باہر: «هُوَ» اور قلب پر ضرب",
        titleEn: "Exhale: Release 'Hu' & Strike the Heart",
        titleAr: "الزفير: خروج «هُوَ» وضرب القلب بالذكر",
        detailUr: "سانس خارج کریں تو خیال کریں کہ لفظ «هُوَ» خارج ہوا اور اسم «اللّٰهُ» کی لطیف چوٹ سیدھی قلب پر لگی — سانس اندر «اللّٰهُ»، سانس باہر «هُوَ»۔",
        detailEn: "As you exhale, release 'Hu' outward while sensing a gentle spiritual strike (zarb) of 'Allah' imprinting upon the Qalb — Inhale Allah, Exhale Hu.",
        detailAr: "أخرج النَّفَس وتصوّر خروج «هُوَ» مع وقعٍ لطيف لضرب اسم «اللّٰهُ» على القلب — شهيق «اللّٰهُ»، زفير «هُوَ».",
      },
    ],
    journeyId: "latifa-qalb-muraqabah",
    pairedMaqam: "bayati",
    pairedBreathId: "pas-e-anfas",
    pairedDhikrId: "pas-e-anfas-dhikr",
  },
];

export interface GuidedJourney {
  id: string;
  nameEn: string;
  nameAr: string;
  nameUr: string;
  subtitle: string;
  badge: string;
  totalMinutes: number;
  stages: JourneyStage[];
}

export const GUIDED_JOURNEYS: GuidedJourney[] = [
  {
    id: "latifa-qalb-muraqabah",
    nameEn: "1. Latifa-e-Qalb Muraqabah",
    nameAr: "١. مراقبة لطيفة القلب (أنوار زرد)",
    nameUr: "۱۔ مراقبہ لطیفۂ قلب (انوارِ زرد)",
    subtitle: "Tashahhud Settling → Allahu / Hu Zarb-e-Qalb (Golden Light) → 5m Silent Itminan",
    badge: "Latifa-e-Qalb",
    totalMinutes: 17,
    stages: [
      {
        id: "lq1",
        title: "Tashahhud Posture & Heart Focus",
        arabicTitle: "جلسة التشهّد وتوجّه القلب",
        durationMin: 2,
        mode: "khalwah",
        maqam: "bayati",
        breathId: "cyclic-sigh",
        stems: KHALWAH_PURE_STEMS,
        candleZen: true,
        guidance:
          "Sit in Tashahhud, close your eyes, let go of left and right, and rest all attention on the Qalb in the left chest.",
      },
      {
        id: "lq2",
        title: "Allahu / Hu · Zarb-e-Qalb (Anwar-e-Zard)",
        arabicTitle: "ذكر «اللّٰهُ · هُوَ» وضرب القلب",
        durationMin: 10,
        mode: "pasEAnfas",
        maqam: "bayati",
        breathId: "pas-e-anfas",
        dhikrId: "pas-e-anfas-dhikr",
        stems: KHALWAH_PURE_STEMS,
        candleZen: true,
        guidance:
          "Inhale: draw 'Allah' into the Qalb. Exhale: release 'Hu' as a gentle strike of 'Allah' illuminates the heart in golden-yellow light.",
      },
      {
        id: "lq3",
        title: "Silent Tasdiq & Itminan (Sukun)",
        arabicTitle: "التصديق القلبي والسكون الصامت",
        durationMin: 5,
        mode: "khalwah",
        maqam: "bayati",
        breathId: "pas-e-anfas",
        stems: KHALWAH_PURE_STEMS,
        silentStillness: true,
        candleZen: true,
        guidance:
          "Let all sound dissolve into pure silence. Rest in quiet verification of the heart (Tasdiq bil-Qalb).",
      },
    ],
  },
  {
    id: "khalwah-silent-muraqabah",
    nameEn: "Khalwah & Silent Muraqabah",
    nameAr: "خلوة المراقبة والسكون الصامت",
    nameUr: "خلوتِ مراقبہ اور خاموش سکون",
    subtitle: "Cyclic Sighing → Pas-e-Anfas Pure Drone → 10m Pure Silence (Sukun)",
    badge: "Mystical Retreat",
    totalMinutes: 30,
    stages: [
      {
        id: "k1",
        title: "Somatic Unwinding",
        arabicTitle: "تخلية الجسد والنفس",
        durationMin: 5,
        mode: "khalwah",
        maqam: "saba",
        breathId: "cyclic-sigh",
        stems: KHALWAH_PURE_STEMS,
        candleZen: true,
        guidance:
          "Close your eyes. Release jaw, shoulders, and expectation on every long 8-second exhale.",
      },
      {
        id: "k2",
        title: "Pas-e-Anfas Heart Presence",
        arabicTitle: "پاسِ انفاس وحضور القلب",
        durationMin: 15,
        mode: "pasEAnfas",
        maqam: "hijaz",
        breathId: "pas-e-anfas",
        dhikrId: "pas-e-anfas-dhikr",
        stems: KHALWAH_PURE_STEMS,
        candleZen: true,
        guidance:
          "Let the breath carry 'Allahu' inward and 'Hu' outward effortlessly. Drop the need to count.",
      },
      {
        id: "k3",
        title: "Pure Silence (Sukun)",
        arabicTitle: "السكون الصامت · المراقبة",
        durationMin: 10,
        mode: "khalwah",
        maqam: "hijaz",
        breathId: "pas-e-anfas",
        stems: KHALWAH_PURE_STEMS,
        silentStillness: true,
        candleZen: true,
        guidance:
          "All sound dissolves gently into silence. Do not chase a state — polish the mirror and remain present.",
      },
    ],
  },
  {
    id: "sahar-polymath",
    nameEn: "Sahar (Pre-Dawn) Awakening",
    nameAr: "إشراقة السَّحَر والحكمة",
    nameUr: "سحر کی بیداری اور حکمت",
    subtitle: "Dawn Breath → Pas-e-Anfas Bayati → Bayt al-Hikmah Study",
    badge: "Pre-Dawn",
    totalMinutes: 25,
    stages: [
      {
        id: "s1",
        title: "Sahar Breath Clarity",
        arabicTitle: "صفاء السَّحَر",
        durationMin: 3,
        mode: "pasEAnfas",
        maqam: "bayati",
        breathId: "sahar-313",
        stems: { drone: 0.85, ney: 0.65, oud: 0.25, daf: 0, custom: 0 },
        nature: { "desert-wind": 0.2 },
        guidance: "Crisp, gentle nasal breaths welcoming the stillness before sunrise.",
      },
      {
        id: "s2",
        title: "Guarded Breath Dhikr",
        arabicTitle: "ذِكر پاسِ انفاس",
        durationMin: 7,
        mode: "pasEAnfas",
        maqam: "hijaz",
        breathId: "pas-e-anfas",
        dhikrId: "ya-nur",
        stems: KHALWAH_PURE_STEMS,
        guidance: "Anchor your intention with Ya Nur or Allahu · Hu before touching the day's tasks.",
      },
      {
        id: "s3",
        title: "Bayt al-Hikmah Contemplation",
        arabicTitle: "جلسة بيت الحكمة",
        durationMin: 15,
        mode: "hikmah",
        maqam: "rast",
        breathId: "box-4444",
        stems: { drone: 0.78, ney: 0.65, oud: 0.68, daf: 0.35, custom: 0 },
        nature: { "courtyard-rain": 0.18 },
        guidance: "Read one Polymath Brief and distill three honest insights into your Muhasabah Vault.",
      },
    ],
  },
  {
    id: "al-farabi-sama",
    nameEn: "Al-Farabi Maqam Sama'",
    nameAr: "خلوة الفارابي والسماع",
    nameUr: "الفارابی سماع اور تدبّر",
    subtitle: "Maqam Rast Grounding → Hijaz Oud & Daf → Segah Silent Integration",
    badge: "Acoustic Wisdom",
    totalMinutes: 25,
    stages: [
      {
        id: "a1",
        title: "Maqam Rast Resonance",
        arabicTitle: "مقام الراست وتناغم القلب",
        durationMin: 6,
        mode: "hikmah",
        maqam: "rast",
        breathId: "coherent-55",
        stems: { drone: 0.88, ney: 0.78, oud: 0.45, daf: 0, custom: 0 },
        nature: { stream: 0.22 },
        guidance: "Listen deeply to the -50¢ microtonal third of Rast without labeling or rushing.",
      },
      {
        id: "a2",
        title: "Hijaz Majlis Dhikr",
        arabicTitle: "مجلس الحجاز والذِكر",
        durationMin: 12,
        mode: "jahri",
        maqam: "hijaz",
        breathId: "pas-e-anfas",
        dhikrId: "ya-alim",
        stems: { drone: 0.82, ney: 0.62, oud: 0.66, daf: 0.58, custom: 0 },
        guidance: "Recite Ya Alim, Ya Hakim steadily with the soft frame-drum pulse.",
      },
      {
        id: "a3",
        title: "Segah Silent Mirror",
        arabicTitle: "صمت السيكاه والتدبّر",
        durationMin: 7,
        mode: "khalwah",
        maqam: "segah",
        breathId: "pas-e-anfas",
        stems: KHALWAH_PURE_STEMS,
        silentStillness: true,
        candleZen: true,
        guidance: "Rest in spacious silence and note any quiet clarity that emerges afterward.",
      },
    ],
  },
  {
    id: "somatic-ya-salaam",
    nameEn: "Somatic Release & Ya Salaam",
    nameAr: "التخلية الجسدية ويا سلام",
    nameUr: "جسمانی سکون اور یا سلام",
    subtitle: "Cyclic Sighing → Habs-e-Dam Stillness → Ya Salaam in Maqam Saba",
    badge: "Heart Softening",
    totalMinutes: 20,
    stages: [
      {
        id: "r1",
        title: "Double-Inhale Release",
        arabicTitle: "التنفس التنهدي",
        durationMin: 5,
        mode: "pasEAnfas",
        maqam: "saba",
        breathId: "cyclic-sigh",
        stems: KHALWAH_PURE_STEMS,
        nature: { "courtyard-rain": 0.26 },
        guidance: "Unclench belly, shoulders, and brow with each slow 8-second sigh.",
      },
      {
        id: "r2",
        title: "Habs-e-Dam Quiet Hold",
        arabicTitle: "سكون حبسِ دم",
        durationMin: 5,
        mode: "khalwah",
        maqam: "saba",
        breathId: "habs-e-dam",
        stems: KHALWAH_PURE_STEMS,
        guidance: "Rest inside the gentle pause without strain.",
      },
      {
        id: "r3",
        title: "Ya Salaam Remembrance",
        arabicTitle: "ذِكر يا سلام",
        durationMin: 10,
        mode: "jahri",
        maqam: "bayati",
        breathId: "pas-e-anfas",
        dhikrId: "ya-salaam",
        stems: { drone: 0.86, ney: 0.7, oud: 0.35, daf: 0.22, custom: 0 },
        guidance: "Repeat Ya Salaam softly aloud (mic counter) or silently on the breath.",
      },
    ],
  },
  {
    id: "house-of-wisdom-sprint",
    nameEn: "Bayt al-Hikmah Synthesis Sprint",
    nameAr: "جلسة بيت الحكمة للإتقان",
    nameUr: "بیت الحکمت فکری نشست",
    subtitle: "Box Steadiness → 30m Nahawand Deep Study → Gratitude Tasbih",
    badge: "Polymath Flow",
    totalMinutes: 40,
    stages: [
      {
        id: "h1",
        title: "Four-Fold Calibration",
        arabicTitle: "التوازن الرباعي",
        durationMin: 3,
        mode: "hikmah",
        maqam: "rast",
        breathId: "box-4444",
        stems: { drone: 0.82, ney: 0.65, oud: 0.3, daf: 0, custom: 0 },
        guidance: "Set a single sincere intention for this study block.",
      },
      {
        id: "h2",
        title: "Deep Polymath Study",
        arabicTitle: "المطالعة والتحقيق العميق",
        durationMin: 30,
        mode: "hikmah",
        maqam: "nahawand",
        breathId: "box-4444",
        stems: { drone: 0.76, ney: 0.64, oud: 0.68, daf: 0.36, custom: 0 },
        nature: { "courtyard-rain": 0.2 },
        guidance: "Read, write, or architect single-threadedly. Capture notes in your Vault.",
      },
      {
        id: "h3",
        title: "Alhamdulillah Seal",
        arabicTitle: "ختام الحمد والتسبيح",
        durationMin: 7,
        mode: "jahri",
        maqam: "bayati",
        breathId: "coherent-55",
        dhikrId: "tasbih-fatimah",
        stems: { drone: 0.82, ney: 0.65, oud: 0.4, daf: 0.25, custom: 0 },
        guidance: "Seal the session with 33× gratitude and export your Markdown notes.",
      },
    ],
  },
  {
    id: "evening-muhasabah",
    nameEn: "Night Muhasabah & Sakina",
    nameAr: "محاسبة المساء وسكينة الليل",
    nameUr: "شبانہ محاسبہ اور سکینہ",
    subtitle: "4–7–8 Downshift → Evening Istighfar → 5m Silent Surrender",
    badge: "Night Sanctuary",
    totalMinutes: 20,
    stages: [
      {
        id: "m1",
        title: "4–7–8 Evening Release",
        arabicTitle: "تهدئة 4–7–8 المسائية",
        durationMin: 5,
        mode: "khalwah",
        maqam: "nahawand",
        breathId: "calm-478",
        stems: KHALWAH_PURE_STEMS,
        nature: { hearth: 0.28 },
        candleZen: true,
        guidance: "Let the rush of the day settle like dust in lantern light.",
      },
      {
        id: "m2",
        title: "Istighfar & Heart Review",
        arabicTitle: "الاستغفار ومحاسبة القلب",
        durationMin: 10,
        mode: "pasEAnfas",
        maqam: "saba",
        breathId: "calm-478",
        dhikrId: "istighfar",
        stems: KHALWAH_PURE_STEMS,
        candleZen: true,
        guidance: "Forgive yourself and others gently. Offer gratitude for three quiet gifts today.",
      },
      {
        id: "m3",
        title: "Silent Sakina (Sukun)",
        arabicTitle: "السكون والطمأنينة",
        durationMin: 5,
        mode: "khalwah",
        maqam: "segah",
        breathId: "pas-e-anfas",
        stems: KHALWAH_PURE_STEMS,
        silentStillness: true,
        candleZen: true,
        guidance: "Rest in unhurried silence before sleep.",
      },
    ],
  },
];

export interface MuhasabahNote {
  id: string;
  createdAt: number;
  title: string;
  body: string;
  scholar?: string;
  maqam: MaqamId;
  dhikrTotal: number;
  domains: string[];
}

export function getModeById(id: SanctuaryMode): ModeProfile {
  return SANCTUARY_MODES.find((m) => m.id === id) ?? SANCTUARY_MODES[0];
}

export function getMaqamById(id: MaqamId): MaqamDef {
  return MAQAMAT.find((m) => m.id === id) ?? MAQAMAT[0];
}

export function getBreathById(id: string): BreathProtocol {
  return BREATH_PROTOCOLS.find((b) => b.id === id) ?? BREATH_PROTOCOLS[0];
}

export function getDhikrById(id: string): DhikrPreset {
  return DHIKR_PRESETS.find((d) => d.id === id) ?? DHIKR_PRESETS[0];
}

export function getTodayBriefIndex(): number {
  const day = Math.floor(Date.now() / 86_400_000);
  return day % POLYMATH_BRIEFS.length;
}
