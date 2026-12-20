# Monderna

Πλατφόρμα (SaaS) όπου ο πελάτης διαλέγει template, φτιάχνει τη δική του ιστοσελίδα με drag & drop,
πληρώνει μηνιαία συνδρομή και η σελίδα του ανεβαίνει online με δικό του domain.

## Πώς δουλεύει

1. **Templates**: 6 έτοιμα templates με πολλές σελίδες (εστιατόριο, επιχείρηση, portfolio, γυμναστήριο, ιατρείο, δικηγόρος).
2. **Editor**: οπτικός editor ([Puck](https://puckeditor.com)) σε στιλ Shopify. Ο πελάτης προσθέτει και μετακινεί ενότητες,
   αλλάζει κείμενα πάνω στη σελίδα, ανεβάζει φωτογραφίες και ορίζει χρώματα, γραμματοσειρές, μενού και υποσέλιδο για όλο το site.
   Οι αλλαγές αποθηκεύονται αυτόματα.
3. **Συνδρομή**: Stripe Checkout, μία συνδρομή ανά site. Με την πληρωμή το site δημοσιεύεται αυτόματα. Αν η συνδρομή ακυρωθεί,
   το site τίθεται σε αναστολή.
4. **Deploy**: κάθε site γίνεται στατικό HTML και ανεβαίνει ως **ξεχωριστό project στο Vercel** (`mn-<slug>.vercel.app`),
   με δυνατότητα για δικό του domain και αυτόματο SSL.
5. **Φόρμες**: τα μηνύματα από τη φόρμα επικοινωνίας κάθε site εμφανίζονται στο dashboard του πελάτη.

## Monderna AI (βοηθός)

Αιωρούμενο chat σε όλη την πλατφόρμα (αρχική, dashboard, editor) που απαντά με Claude της Anthropic σε πραγματικό χρόνο.
Ξέρει πώς δουλεύει η πλατφόρμα (ο οδηγός φτιάχνεται αυτόματα από τα πραγματικά templates και blocks) και, αν ο χρήστης
είναι συνδεδεμένος, βλέπει τα sites του (κατάσταση, σελίδες, domain, συνδρομή, αδιάβαστα μηνύματα), ώστε να δίνει
συγκεκριμένες οδηγίες με συνδέσμους. Βοηθά και στη συγγραφή κειμένων. Δεν αλλάζει τίποτα μόνος του.

- `ANTHROPIC_API_KEY`: χωρίς αυτό το κουμπί του βοηθού δεν εμφανίζεται.
- `MONDERNA_AI_MODEL` (προεπιλογή `claude-haiku-5-5`, γρήγορο και φθηνό), `SUPPORT_EMAIL` (προαιρετικό).
- Όριο: 40 μηνύματα / 10 λεπτά ανά χρήστη, 12 για επισκέπτες (στη μνήμη του server).
- Κώδικας: `src/lib/assistant.ts` (οδηγίες και πλαίσιο), `src/app/api/assistant/route.ts`, `src/components/assistant.tsx`.

## Εμφάνιση

Η πλατφόρμα κρατά το στιλ της Monderna: σκούρο φόντο από slate σε μωβ, gradient μπλε, μωβ και ροζ, γυάλινες κάρτες,
φωτεινά σωματίδια και σφαίρες που αιωρούνται, κινούμενο gradient περίγραμμα και animations εμφάνισης (Motion).
Τα χρώματα και τα animations βρίσκονται στο `src/app/globals.css` και στο `src/components/effects.tsx`.
Τα sites των πελατών έχουν το δικό τους θέμα και δεν επηρεάζονται.

## Τεχνολογίες

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Puck editor · PostgreSQL + Drizzle ORM ·
Stripe · Vercel API · Vercel Blob (εικόνες)

## Εγκατάσταση

```bash
npm install
cp .env.example .env        # βάλτε τουλάχιστον DATABASE_URL
npm run db:push             # δημιουργεί τους πίνακες
npm run dev
```

Χωρίς κλειδιά Stripe/Vercel η πλατφόρμα δουλεύει κανονικά για development: η δημοσίευση είναι δωρεάν και τα sites
σερβίρονται από την ίδια την πλατφόρμα στο `/s/<slug>`.

### Production (Vercel)

1. vercel.com → σύνδεση με GitHub → **Add New → Project** → εισαγωγή του repo → **Deploy**.
2. Στο project: **Storage → Create Database → Neon (Postgres)** και σύνδεση με το project (ορίζει το `DATABASE_URL`).
3. **Deployments → Redeploy**. Οι πίνακες της βάσης δημιουργούνται αυτόματα σε κάθε build (`scripts/migrate.mjs`).
4. Προαιρετικά, πρόσθεσε τις υπόλοιπες μεταβλητές (Settings → Environment Variables) και κάνε ξανά Redeploy.


| Μεταβλητή | Τι κάνει |
| --- | --- |
| `DATABASE_URL` | Postgres (π.χ. Neon) |
| `NEXT_PUBLIC_APP_URL` | Το URL της πλατφόρμας, π.χ. `https://monderna.cy` |
| `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` | Μηνιαία τιμή συνδρομής |
| `STRIPE_WEBHOOK_SECRET` | Webhook στο `https://<app>/api/stripe/webhook` με events `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted` |
| `VERCEL_TOKEN`, `VERCEL_TEAM_ID` | Για να δημιουργούνται τα projects των πελατών |
| `BLOB_READ_WRITE_TOKEN` | Ανέβασμα εικόνων από τον editor |

Για το schema της βάσης σε production: `npm run db:migrate` (migrations στον φάκελο `drizzle/`).

## Δομή

```
src/
  app/                  σελίδες πλατφόρμας (landing, templates, dashboard, editor) και API
  blocks/               οι ενότητες (Hero, Menu, Pricing, Contact, ...) που χρησιμοποιούν όλα τα sites
  site/                 layout (μενού/υποσέλιδο) και CSS των sites των πελατών
  templates/            τα templates (περιεχόμενο + θέμα)
  lib/
    puck/config.tsx     ρύθμιση του editor
    render.tsx          μετατροπή μιας σελίδας σε στατικό HTML (ίδιο για preview και deploy)
    publish.ts          δημοσίευση / αναστολή
    vercel.ts, stripe.ts
    db/schema.ts        πίνακες βάσης
```

### Νέο template

Προσθέστε ένα αρχείο στο `src/templates/` (δείτε το `restaurant.ts`) και καταχωρήστε το στο `src/templates/index.ts`.

### Νέα ενότητα (block)

Φτιάξτε ένα `ComponentConfig` στο `src/blocks/` και προσθέστε το στο `src/lib/puck/config.tsx`.
Τα blocks πρέπει να είναι απλά components χωρίς hooks, γιατί αποδίδονται και ως στατικό HTML.
Μετά τρέξτε `npm run site-css` (γίνεται αυτόματα σε `dev`/`build`).
