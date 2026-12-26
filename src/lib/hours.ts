/**
 * Reads the free-text rows of the "Opening hours" block ("Δευτέρα - Παρασκευή" / "09:00 - 21:00") into minutes per
 * weekday, so the site can show "Open now · closes at 21:00" like Google Maps does.
 * Returns null when any row can't be read with confidence: then no badge is shown rather than a wrong one.
 * Days: 0 = Sunday … 6 = Saturday. Ranges are [open, close] in minutes; close > 1440 runs past midnight.
 */
export type WeekHours = Record<number, [number, number][]>;

const DAY_WORDS: [RegExp, number][] = [
  [/^(κυριακη|κυρ|sunday|sun|воскресенье|вс)$/, 0],
  [/^(δευτερα|δευ|monday|mon|понедельник|пн)$/, 1],
  [/^(τριτη|τρι|tuesday|tues?|вторник|вт)$/, 2],
  [/^(τεταρτη|τετ|wednesday|wed|среда|ср)$/, 3],
  [/^(πεμπτη|πεμ|thursday|thu|thur|thurs|четверг|чт)$/, 4],
  [/^(παρασκευη|παρ|friday|fri|пятница|пт)$/, 5],
  [/^(σαββατο|σαβ|saturday|sat|суббота|сб)$/, 6],
];
const GROUPS: [RegExp, number[]][] = [
  [/^(καθημερινα|καθε μερα|ολες τις μερες|daily|every day|everyday|ежедневно|каждый день)$/, [0, 1, 2, 3, 4, 5, 6]],
  [/^(καθημερινες|εργασιμες|weekdays|будни)$/, [1, 2, 3, 4, 5]],
  [/^(σαββατοκυριακο|σ\/κ|weekends?|выходные)$/, [6, 0]],
];
const HOLIDAY = /(αργι|γιορτ|holiday|праздн)/;
const CLOSED = /^(κλειστα|κλειστο|closed|закрыто|выходной|-|—)$/;
const ALL_DAY = /^(24ωρο|24ωρες|ανοιχτα 24ωρο|24\/7|24 hours|open 24 hours|круглосуточно)$/;

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ς/g, "σ")
    .replace(/\s+/g, " ")
    .trim();

function dayOf(word: string): number | null {
  const w = word.replace(/\.$/, "").trim();
  for (const [re, d] of DAY_WORDS) if (re.test(w)) return d;
  return null;
}

/** "Δευτέρα - Παρασκευή", "Σάββατο & Κυριακή", "Καθημερινά" → weekdays; null if not understood. */
export function parseDays(text: string): number[] | null {
  const s = norm(text).replace(/\s*(–|—|έως|εως|to|до)\s*/g, " - ");
  const group = GROUPS.find(([re]) => re.test(s));
  if (group) return group[1];
  const out = new Set<number>();
  for (const part of s.split(/\s*(?:,|&|\/|\+|\bκαι\b|\band\b|\bи\b)\s*/).filter(Boolean)) {
    const range = part.split(/\s*-\s*/);
    if (range.length === 2) {
      const a = dayOf(range[0]);
      const b = dayOf(range[1]);
      if (a === null || b === null) return null;
      for (let d = a; ; d = (d + 1) % 7) {
        out.add(d);
        if (d === b) break;
      }
    } else if (range.length === 1) {
      const d = dayOf(range[0]);
      if (d === null) return null;
      out.add(d);
    } else return null;
  }
  return out.size ? [...out] : null;
}

const TIME = /(\d{1,2})(?:[:.](\d{2}))?\s*(πμ|μμ|am|pm)?/;
const toMin = (h: string, m: string | undefined, ap: string | undefined) => {
  let hour = Number(h);
  if (ap === "pm" || ap === "μμ") hour = hour % 12 + 12;
  if (ap === "am" || ap === "πμ") hour = hour % 12;
  const min = Number(m ?? 0);
  return hour > 24 || min > 59 ? NaN : hour * 60 + min;
};

/** "09:00 - 14:00, 17:00 - 21:00", "Κλειστά", "24ωρο" → ranges in minutes; null if not understood. */
export function parseTimes(text: string): [number, number][] | null {
  const s = norm(text).replace(/\./g, (m, i, all) => (/\d/.test(all[i - 1] ?? "") && /\d/.test(all[i + 1] ?? "") ? ":" : ""));
  if (CLOSED.test(s)) return [];
  if (ALL_DAY.test(s)) return [[0, 1440]];
  const re = new RegExp(`${TIME.source}\\s*(?:-|–|—|έως|εως|to|до)\\s*${TIME.source}`, "g");
  const ranges: [number, number][] = [];
  let rest = s;
  for (const m of s.matchAll(re)) {
    const open = toMin(m[1], m[2], m[3]);
    let close = toMin(m[4], m[5], m[6]);
    if (Number.isNaN(open) || Number.isNaN(close)) return null;
    // "9-5" means 9:00 to 17:00; "18:00 - 02:00" runs past midnight.
    if (close <= open && !m[2] && !m[5] && !m[6] && Number(m[4]) < 12 && close + 720 > open) close += 720;
    else if (close <= open) close += 1440;
    ranges.push([open, close]);
    rest = rest.replace(m[0], "");
  }
  // Anything left besides separators means a format we don't understand (e.g. "by appointment").
  if (!ranges.length || /[a-zα-ωа-я0-9]/.test(rest.replace(/\b(και|and|и)\b/g, ""))) return null;
  return ranges;
}

/** "Τετάρτη απόγευμα" / "Wednesday afternoon": a row about one half of the day (before or after 12:00). */
const HALF = /\s+(πρωι|απογευμα|απογευματα|morning|afternoon|утром|днем|вечером)$/;
const isAfternoon = (w: string) => /(απογευμα|afternoon|днем|вечером)/.test(w);

export function parseHoursRows(rows: { day: string; hours: string }[] | undefined): WeekHours | null {
  if (!rows?.length) return null;
  const week: WeekHours = {};
  let any = false;
  for (const row of rows) {
    const dayText = norm(row.day);
    if (HOLIDAY.test(dayText)) continue; // holidays can't be placed on a weekday
    const half = dayText.match(HALF)?.[1];
    const days = parseDays(half ? dayText.replace(HALF, "") : dayText);
    const times = parseTimes(row.hours);
    if (!days || !times) return null;
    for (const d of days) {
      if (!half) week[d] = times;
      else {
        // Replace only that half of the day: "Wednesday afternoon: closed" keeps the morning.
        const keep = (week[d] ?? []).filter(([open]) => (isAfternoon(half) ? open < 720 : open >= 720));
        week[d] = [...keep, ...times].sort((a, b) => a[0] - b[0]);
      }
    }
    any = true;
  }
  return any ? week : null;
}
