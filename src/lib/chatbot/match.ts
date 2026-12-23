import { KB, type Entry } from "./kb";

const GREEK: Record<string, string> = {
  α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "8", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n",
  ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "i", φ: "f", χ: "x", ψ: "ps", ω: "o",
};

const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "x", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "i", ь: "", э: "e",
  ю: "yu", я: "ya",
};

/**
 * Brings Greek, greeklish, English and Russian spellings to one form, so "κράτηση", "kratisi" and "krathsh" match
 * (Russian is transliterated the same way, so Russian questions find Russian keywords).
 */
export function normalize(input: string) {
  let s = input.toLowerCase().replace(/ё/g, "е").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  s = s.replace(/[α-ως]/g, (c) => GREEK[c] ?? c);
  s = s.replace(/[а-я]/g, (c) => CYRILLIC[c] ?? c);
  s = s
    .replace(/th/g, "8")
    .replace(/ch/g, "x")
    .replace(/ph/g, "f")
    .replace(/ou/g, "u")
    .replace(/(ei|oi|y|h)/g, "i")
    .replace(/ai/g, "e")
    .replace(/w/g, "o")
    .replace(/ks/g, "x")
    .replace(/b/g, "v")
    .replace(/[^a-z0-9.\- ]+/g, " ")
    .replace(/(.)\1+/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
  return s;
}

const STOP = new Set(
  ["to", "ta", "ti", "tin", "tis", "ton", "o", "i", "oi", "kai", "na", "me", "se", "sto", "sti", "stin", "apo", "gia", "pos", "pu",
   "an", "ena", "mia", "mu", "su", "mas", "sas", "a", "an", "the", "is", "do", "i", "my", "to", "of", "in", "on", "can", "how", "it",
   "you", "and", "for", "what", "ine", "exo", "8elo", "mporo", "pio", "pia", "ti", "posa",
   "как", "что", "где", "можно", "мой", "моя", "мои", "моё", "мне", "меня", "это", "для", "или", "есть", "ли", "на", "в", "и",
   "я", "с", "по", "не", "у", "из", "за", "от", "сколько", "какой", "какие", "будет"].map(normalize),
);

const tokens = (s: string) => normalize(s).split(" ").filter((t) => t.length > 1 && !STOP.has(t));

/** Two words match if one starts with the other (stems), so "kratisis" matches "kratisi". */
function wordMatch(a: string, b: string) {
  if (a === b) return true;
  const n = Math.min(a.length, b.length, 5);
  return n >= 4 && a.slice(0, n) === b.slice(0, n);
}

type Indexed = { entry: Entry; phrases: string[][]; question: string[] };

const INDEX: Indexed[] = KB.map((entry) => ({
  entry,
  // Russian has no hand-made keywords: every longer word of the Russian question counts as one.
  phrases: [...entry.k.map(tokens), ...tokens(entry.q.ru ?? "").filter((w) => w.length >= 4).map((w) => [w])].filter((p) => p.length),
  question: [...tokens(entry.q.el), ...tokens(entry.q.en), ...tokens(entry.q.ru ?? "")],
}));

export function search(text: string, limit = 3) {
  const words = tokens(text);
  if (!words.length) return [];
  const scored = INDEX.map(({ entry, phrases, question }) => {
    let score = 0;
    for (const phrase of phrases) {
      const hits = phrase.filter((pw) => words.some((w) => wordMatch(w, pw))).length;
      if (hits === phrase.length) score += 2 + phrase.length; // whole keyword phrase found
      else if (hits) score += hits * 0.6;
    }
    score += question.filter((qw) => words.some((w) => wordMatch(w, qw))).length * 0.5;
    return { entry, score };
  })
    .filter((r) => r.score >= 2)
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

const GREETINGS = ["γεια", "γεια σας", "καλησπερα", "καλημερα", "hello", "hi", "hey", "geia", "yo", "χαιρετε", "привет", "здравствуйте", "добрый день"].map(normalize);
const THANKS = ["ευχαριστω", "ευχαριστουμε", "thanks", "thank", "efxaristo", "ευχαριστ", "τελεια", "great", "ok", "οκ", "спасибо", "благодарю"].map(normalize);

export function smallTalk(text: string): "greeting" | "thanks" | null {
  const n = normalize(text);
  const words = n.split(" ");
  if (words.length <= 3 && GREETINGS.some((g) => n === g || n.startsWith(g + " "))) return "greeting";
  if (words.length <= 4 && THANKS.some((t) => words.some((w) => w.startsWith(t)))) return "thanks";
  return null;
}

export function byId(id: string) {
  return KB.find((e) => e.id === id);
}
