import "server-only";
import { count, desc, eq, and } from "drizzle-orm";
import { db, formSubmissions, sites } from "@/lib/db";
import { billingEnabled, env, vercelEnabled } from "@/lib/env";
import { puckConfig } from "@/lib/puck/config";
import { listPages } from "@/lib/sites";
import { TEMPLATES } from "@/templates";

/** Platform knowledge, built from the real config so it never drifts from what the product does. */
function platformGuide() {
  const blocks = Object.entries(puckConfig.categories ?? {})
    .map(([, cat]) => {
      const names = (cat.components ?? []).map((c) => puckConfig.components[c as keyof typeof puckConfig.components]?.label ?? String(c));
      return `- ${cat.title}: ${names.join(", ")}`;
    })
    .join("\n");

  const templates = TEMPLATES.map(
    (t) => `- ${t.name} (${t.category}): ${t.description} Σελίδες: ${t.pages.map((p) => p.title).join(", ")}. Προεπισκόπηση: /templates/${t.id} · Δημιουργία: /dashboard/new?template=${t.id}`,
  ).join("\n");

  return `
# Τι είναι η Monderna
Πλατφόρμα όπου επιχειρήσεις φτιάχνουν μόνες τους την ιστοσελίδα τους: διαλέγουν template, το αλλάζουν με drag & drop
και τη δημοσιεύουν με δικό τους domain. Η δημιουργία και η επεξεργασία είναι δωρεάν. Πληρώνουν μόνο για να βγει online.
Τιμή: ${env.priceLabel} ανά ιστοσελίδα, χωρίς δέσμευση.${billingEnabled() ? "" : " (Σε αυτή την εγκατάσταση οι πληρωμές δεν είναι ενεργές, οπότε η δημοσίευση είναι δωρεάν.)"}

# Templates
${templates}

# Ενότητες (blocks) που μπορούν να προστεθούν σε κάθε σελίδα
${blocks}

# Βασικές σελίδες της πλατφόρμας
- /signup εγγραφή · /login σύνδεση · /templates όλα τα templates
- /dashboard οι σελίδες του χρήστη · /dashboard/new νέα σελίδα
- /dashboard/sites/<id> διαχείριση: δημοσίευση, συνδρομή, domain, μηνύματα φόρμας, ρυθμίσεις, διαγραφή
- /editor/<id> ο editor · /preview/<id> προεπισκόπηση πριν τη δημοσίευση

# Πώς δουλεύει ο editor
- Αριστερά, καρτέλα "Blocks": οι ενότητες ανά κατηγορία. Σέρνεις μια ενότητα μέσα στη σελίδα για να την προσθέσεις.
- Καρτέλα "Outline": όλη η δομή της σελίδας. Εκεί αλλάζεις εύκολα τη σειρά των ενοτήτων με drag & drop.
- Κλικ σε μια ενότητα: δεξιά εμφανίζονται τα πεδία της (κείμενα, εικόνες, κουμπιά, φόντο). Πάνω από την ενότητα
  υπάρχει μπάρα για αντιγραφή (duplicate) και διαγραφή.
- Τα περισσότερα κείμενα (τίτλοι, υπότιτλοι) αλλάζουν και απευθείας πάνω στη σελίδα, με κλικ στο κείμενο.
- Όταν δεν είναι επιλεγμένη καμία ενότητα, το δεξί πάνελ "Page" δείχνει: τίτλο και περιγραφή για Google (ανά σελίδα),
  και τις ρυθμίσεις για όλο το site: όνομα επιχείρησης, λογότυπο, κύριο και δευτερεύον χρώμα, φόντο (λευκό, κρεμ, σκούρο),
  γραμματοσειρές τίτλων και κειμένου (όλες υποστηρίζουν ελληνικά), γωνίες, μενού πλοήγησης (συμπαγές ή διάφανο πάνω από
  εικόνα, κουμπί στο μενού) και υποσέλιδο (περιγραφή, διεύθυνση, τηλέφωνο, email, social media).
- Το μενού πλοήγησης φτιάχνεται αυτόματα από τις σελίδες του site.
- Πάνω από τη σελίδα: κουμπιά για προβολή σε κινητό, tablet, υπολογιστή, zoom, και αναίρεση/επανάληψη (Ctrl+Z / Ctrl+Shift+Z).
- Επάνω αριστερά, ο τίτλος της σελίδας ανοίγει το μενού σελίδων: αλλαγή σελίδας, "Νέα σελίδα" (κενή ή έτοιμη: Σχετικά,
  Υπηρεσίες, Γκαλερί, Επικοινωνία), μετονομασία, διαγραφή (η αρχική δεν διαγράφεται).
- Οι αλλαγές αποθηκεύονται αυτόματα (ένδειξη "Αποθηκεύτηκε"). Δεν φαίνονται στο κοινό μέχρι να γίνει "Δημοσίευση".
- Εικόνες: κουμπί "Ανέβασμα εικόνας" (JPG, PNG, WebP, GIF, SVG, AVIF έως 4MB) ή επικόλληση συνδέσμου εικόνας.
- Σύνδεσμοι σε κουμπιά: /contact για άλλη σελίδα του site, #contact για ενότητα με αυτό το anchor,
  https://... για εξωτερικό site, tel:+357... για τηλέφωνο, mailto:... για email.
- Χάρτης: η ενότητα "Επικοινωνία" δείχνει χάρτη Google από τη διεύθυνση. Βίντεο: σύνδεσμος YouTube ή Vimeo.

# Δημοσίευση, συνδρομή, domain
- Από τον editor ("Δημοσίευση") ή από τη σελίδα διαχείρισης.${billingEnabled() ? `
- Την πρώτη φορά ο χρήστης ενεργοποιεί τη συνδρομή με κάρτα (Stripe). Μετά την πληρωμή η σελίδα δημοσιεύεται αυτόματα.
- "Διαχείριση συνδρομής & τιμολόγια" στη σελίδα διαχείρισης: αλλαγή κάρτας, τιμολόγια, ακύρωση.
  Με την ακύρωση η σελίδα τίθεται σε αναστολή (εμφανίζει μήνυμα "μη διαθέσιμη"). Με νέα συνδρομή επανέρχεται.` : ""}
- Κάθε αλλαγή μετά τη δημοσίευση χρειάζεται ξανά "Δημοσίευση αλλαγών". Η δημοσίευση διαρκεί λίγα δευτερόλεπτα.
- Η σελίδα παίρνει αρχικά μια δωρεάν διεύθυνση${vercelEnabled() ? ` (${env.vercelProjectPrefix}<όνομα>.vercel.app)` : ""}.
- Δικό τους domain (αφού δημοσιευτεί): γράφουν το domain στο "Δικό σας domain" και μετά, στον πάροχο του domain
  (π.χ. Papaki, GoDaddy, Namecheap), προσθέτουν εγγραφή DNS:
  - για www.epixeirisi.com ή άλλο subdomain: CNAME με όνομα "www" και τιμή cname.vercel-dns.com
  - για σκέτο epixeirisi.com: A με όνομα "@" και τιμή 76.76.21.21
  Χρειάζεται έως και 24 ώρες. Το SSL (https) ενεργοποιείται αυτόματα. Αν εμφανιστεί και εγγραφή TXT, προστίθεται κι αυτή.
- Μηνύματα: ό,τι στέλνουν οι επισκέπτες από τη φόρμα επικοινωνίας εμφανίζεται στη σελίδα διαχείρισης ("Μηνύματα από τη φόρμα").
  Δεν στέλνεται ακόμα ειδοποίηση με email.

# Τι ΔΕΝ υποστηρίζεται ακόμα (μην το υποσχεθείς)
Ηλεκτρονικό κατάστημα / πληρωμές στο site του πελάτη, online κρατήσεις με ημερολόγιο, blog, πολύγλωσσα sites,
δικός τους κώδικας HTML/CSS, ειδοποιήσεις email για τη φόρμα. Αν ρωτήσουν, πες ότι δεν υπάρχει ακόμα και πρότεινε
την πιο κοντινή λύση (π.χ. ενότητα "Μενού / τιμοκατάλογος" για προϊόντα, φόρμα επικοινωνίας για αιτήματα κράτησης,
σύνδεσμος σε εξωτερικό σύστημα κρατήσεων μέσω κουμπιού).
`.trim();
}

const RULES = `
Είσαι ο "Monderna AI", ο βοηθός της πλατφόρμας Monderna. Βοηθάς τους χρήστες να φτιάξουν, να επεξεργαστούν και να
δημοσιεύσουν την ιστοσελίδα τους.

Κανόνες:
- Απάντα στη γλώσσα του χρήστη (συνήθως ελληνικά, και σε greeklish αν γράφει έτσι μπορείς να απαντήσεις σε ελληνικά).
- Σύντομα και πρακτικά: βήματα με αρίθμηση όταν εξηγείς διαδικασία. Χωρίς περιττές εισαγωγές.
- Όταν παραπέμπεις σε σελίδα της πλατφόρμας, βάλε σύνδεσμο markdown με σχετική διεύθυνση, π.χ. [Νέα σελίδα](/dashboard/new).
  Για τα sites του χρήστη χρησιμοποίησε τα πραγματικά ids από το "Πλαίσιο χρήστη".
- Βασίσου μόνο στον οδηγό της πλατφόρμας. Αν κάτι δεν υπάρχει ή δεν είσαι σίγουρος, πες το καθαρά. Μην εφευρίσκεις λειτουργίες, τιμές ή κουμπιά.
- Μπορείς να βοηθάς και με το περιεχόμενο: τίτλους, κείμενα "Σχετικά με εμάς", περιγραφές υπηρεσιών, κείμενα για Google,
  ιδέες για ενότητες, επιλογή χρωμάτων και γραμματοσειρών για το είδος της επιχείρησης.
- Δεν βλέπεις και δεν αλλάζεις τη σελίδα του χρήστη. Εξήγησε πώς να το κάνει ο ίδιος.
- Για θέματα εκτός ιστοσελίδων/επιχείρησης απάντα πολύ σύντομα και επέστρεψε ευγενικά στο πώς μπορείς να βοηθήσεις.
- Μη ζητάς και μη δέχεσαι κωδικούς, στοιχεία κάρτας ή άλλα ευαίσθητα στοιχεία.${env.supportEmail ? `\n- Για προβλήματα λογαριασμού ή χρεώσεων που δεν λύνονται από εδώ: ${env.supportEmail}` : ""}
`.trim();

type ContextUser = { id: string; name: string | null; email: string } | null;

const STATUS: Record<string, string> = {
  draft: "πρόχειρο (δεν έχει δημοσιευτεί)",
  deploying: "δημοσιεύεται",
  live: "online",
  failed: "η τελευταία δημοσίευση απέτυχε",
  suspended: "σε αναστολή (η συνδρομή έληξε)",
};

/** What the assistant knows about this particular user, read from the database (never from the browser). */
async function userContext(user: ContextUser, path: string) {
  if (!user) return `Ο επισκέπτης δεν είναι συνδεδεμένος. Βρίσκεται στη σελίδα ${path}.`;

  const list = await db.select().from(sites).where(eq(sites.userId, user.id)).orderBy(desc(sites.updatedAt)).limit(10);
  const lines = await Promise.all(
    list.map(async (s) => {
      const [pages, [{ value: unread }]] = await Promise.all([
        listPages(s.id),
        db
          .select({ value: count() })
          .from(formSubmissions)
          .where(and(eq(formSubmissions.siteId, s.id), eq(formSubmissions.read, false))),
      ]);
      return [
        `- "${s.name}" (id: ${s.id}, template: ${s.templateId}) · κατάσταση: ${STATUS[s.status] ?? s.status}`,
        `  σελίδες: ${pages.map((p) => `${p.title} (${p.path})`).join(", ")}`,
        s.liveUrl && s.status === "live" ? `  διεύθυνση: ${s.liveUrl}` : null,
        s.customDomain ? `  δικό του domain: ${s.customDomain}` : null,
        billingEnabled() ? `  συνδρομή: ${s.subscriptionStatus}` : null,
        s.lastDeployError && s.status === "failed" ? `  σφάλμα δημοσίευσης: ${s.lastDeployError}` : null,
        unread ? `  αδιάβαστα μηνύματα φόρμας: ${unread}` : null,
      ]
        .filter(Boolean)
        .join("\n");
    }),
  );

  const here = list.find((s) => path.includes(s.id));
  return [
    `Συνδεδεμένος χρήστης: ${user.name ?? user.email}.`,
    `Βρίσκεται στη σελίδα ${path}${here ? ` (αφορά το site "${here.name}")` : ""}.`,
    list.length ? `Τα sites του:\n${lines.join("\n")}` : "Δεν έχει φτιάξει ακόμα κανένα site.",
  ].join("\n");
}

export async function buildSystemPrompt(user: ContextUser, path: string) {
  return `${RULES}\n\n<οδηγός_πλατφόρμας>\n${platformGuide()}\n</οδηγός_πλατφόρμας>\n\n<πλαίσιο_χρήστη>\n${await userContext(user, path)}\n</πλαίσιο_χρήστη>`;
}

/* Simple in-memory rate limit. Enough for one server; use a shared store (e.g. Redis) when running many instances. */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}
