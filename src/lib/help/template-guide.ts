import { puckConfig } from "@/lib/puck/config";
import type { Template } from "@/templates";

/**
 * A guide for one template, read from the template itself, so it always matches what the owner gets:
 * its pages and their sections, what it can do, and what to change first. Texts are Greek keys for t().
 */

/** What to do first for each kind of section, in the order an owner meets them. Sections not listed need nothing special. */
const FIRST_STEPS: [type: string, text: string][] = [
  ["Hero", "Αλλάξτε τη μεγάλη φωτογραφία και τον τίτλο στην κορυφή. Είναι το πρώτο που βλέπει ο επισκέπτης."],
  ["Menu", "Περάστε τα δικά σας πιάτα ή υπηρεσίες και τις τιμές σας στο «Μενού / τιμοκατάλογος». Βάλτε ετικέτες (π.χ. Vegan) και σημείωση για αλλεργιογόνα, όπου χρειάζεται."],
  ["Pricing", "Γράψτε τα δικά σας πακέτα και τις τιμές σας στο «Πακέτα / τιμές»."],
  ["Hours", "Ελέγξτε το ωράριο: από αυτό βγαίνει η ένδειξη «Ανοιχτά τώρα»."],
  ["Schedule", "Βάλτε το δικό σας πρόγραμμα μαθημάτων ή εκδηλώσεων."],
  ["BookingWidget", "Στις «Κρατήσεις» ορίστε υπηρεσίες, διάρκεια και ώρες που δέχεστε ραντεβού."],
  ["Products", "Περάστε τα προϊόντα σας με φωτογραφίες, τιμές και απόθεμα, και συνδέστε τον λογαριασμό πληρωμών σας."],
  ["BlogList", "Γράψτε το πρώτο σας άρθρο. Τα δείγματα άρθρων τα αλλάζετε ή τα σβήνετε από το Blog."],
  ["Gallery", "Ανεβάστε δικές σας φωτογραφίες στη γκαλερί."],
  ["BeforeAfter", "Βάλτε δικές σας φωτογραφίες «πριν» και «μετά» από πραγματικές δουλειές σας."],
  ["Team", "Βάλτε τα πραγματικά ονόματα, ρόλους και φωτογραφίες της ομάδας σας, ή σβήστε την ενότητα."],
  ["Stats", "Οι αριθμοί του template (π.χ. χρόνια, πελάτες) είναι δείγματα. Γράψτε τους δικούς σας, αληθινούς αριθμούς ή σβήστε την ενότητα."],
  ["Testimonials", "Οι κριτικές του template είναι δείγματα. Βάλτε αληθινές κριτικές πελατών σας ή σβήστε την ενότητα: οι επινοημένες κριτικές απαγορεύονται από τον νόμο."],
  ["Logos", "Βάλτε λογότυπα πελατών ή συνεργατών μόνο με την άδειά τους."],
  ["FAQ", "Γράψτε τις ερωτήσεις που σας κάνουν πραγματικά οι πελάτες σας."],
  ["Video", "Επικολλήστε τον σύνδεσμο από δικό σας βίντεο στο YouTube ή στο Vimeo."],
  ["Contact", "Ελέγξτε τηλέφωνο, email και διεύθυνση στην «Επικοινωνία», και το σημείο στον χάρτη."],
];

/** What the template can do, each shown once if any page uses it. */
const ABILITIES: [type: string, text: string][] = [
  ["BookingWidget", "Ραντεβού ή κρατήσεις online, με έγκριση από εσάς και υπενθύμιση στον πελάτη"],
  ["Products", "E-shop με καλάθι, κουπόνια, μεταφορικά και πληρωμή με κάρτα"],
  ["BlogList", "Blog με άρθρα, που βοηθά να σας βρίσκουν στο Google"],
  ["Menu", "Μενού ή τιμοκατάλογος με ετικέτες"],
  ["Hours", "Ωράριο με ένδειξη «Ανοιχτά τώρα»"],
  ["BeforeAfter", "«Πριν και μετά» με γραμμή που σύρει ο επισκέπτης"],
  ["Testimonials", "Κριτικές πελατών, με κουμπί για κριτική στο Google"],
  ["Gallery", "Γκαλερί φωτογραφιών"],
  ["Schedule", "Πρόγραμμα μαθημάτων ή εκδηλώσεων"],
  ["Contact", "Φόρμα επικοινωνίας με χάρτη: τα μηνύματα έρχονται στα «Μηνύματα» σας"],
];

type Block = { type: string; props?: Record<string, unknown> };

const blocksOf = (content: unknown): Block[] => (Array.isArray(content) ? (content as Block[]) : []);

/** The label editors see for a section, e.g. "Ωράριο λειτουργίας". */
export function sectionLabel(type: string): string {
  const c = (puckConfig.components as Record<string, { label?: string } | undefined>)[type];
  return c?.label ?? type;
}

export function templateGuide(t: Template) {
  const pages = t.pages.map((p) => {
    const types = blocksOf(p.data.content).map((b) => b.type);
    return { path: p.path, title: p.title, description: p.description ?? "", sections: [...new Set(types)].map(sectionLabel) };
  });
  const used = new Set(t.pages.flatMap((p) => blocksOf(p.data.content).map((b) => b.type)));
  const firstSteps = FIRST_STEPS.filter(([type]) => used.has(type)).map(([, text]) => text);
  const abilities = ABILITIES.filter(([type]) => used.has(type)).map(([, text]) => text);
  return { pages, firstSteps, abilities };
}
