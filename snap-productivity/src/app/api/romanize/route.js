import { NextResponse } from "next/server";

// Languages that already use Latin script — no romanization needed
const LATIN_SCRIPT_LANGS = new Set(["en", "fr", "de", "es", "pt", "ms", "id", "vi", "nl", "it", "pl", "sv", "da", "fi", "no", "ro"]);

// Human-readable romanization label per language
const ROM_LABELS = {
  zh: "Pinyin",
  ja: "Romaji",
  ko: "Revised Romanization",
  ar: "Arabic Transliteration",
  ru: "Transliteration",
  hi: "IAST/Roman",
  th: "Thai Romanization",
  el: "Greek Transliteration",
  he: "Hebrew Transliteration",
  uk: "Ukrainian Transliteration",
  bg: "Bulgarian Transliteration",
  sr: "Serbian Transliteration",
  be: "Belarusian Transliteration",
  mk: "Macedonian Transliteration",
};

export async function POST(req) {
  try {
    const { text, lang } = await req.json();
    if (!text || !lang) return NextResponse.json({ error: "Missing text or lang" }, { status: 400 });

    // If Latin script, romanization is the text itself
    if (LATIN_SCRIPT_LANGS.has(lang)) {
      return NextResponse.json({ result: text, label: "Already Latin Script", skip: true });
    }

    let result = "";
    const label = ROM_LABELS[lang] || "Transliteration";

    if (lang === "zh") {
      // Mandarin → Pinyin (with tones)
      const { pinyin } = await import("pinyin-pro");
      result = pinyin(text, { toneType: "symbol", separator: " ", nonZh: "consecutive" });

    } else if (lang === "ja") {
      // Japanese → Romaji (kana conversion; kanji marked with brackets)
      const wanakana = await import("wanakana");
      const romaji = wanakana.toRomaji(text, { convertLongVowelMark: true });
      // Mark remaining kanji for transparency
      result = romaji.replace(/[\u4e00-\u9fff\u3005-\u3006]+/g, (c) => `[${c}]`);

    } else if (lang === "ko") {
      // Korean → Revised Romanization
      const { romanize } = await import("hangul-romanization");
      result = romanize(text);

    } else {
      // All other non-Latin scripts: Arabic, Russian, Hindi, Thai, Greek, Hebrew, etc.
      // The `transliteration` library uses Unicode standards (ISO 843 for Greek, GOST for Cyrillic, etc.)
      const { transliterate } = await import("transliteration");
      result = transliterate(text);
    }

    return NextResponse.json({ result, label });
  } catch (e) {
    console.error("Romanize error:", e);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
