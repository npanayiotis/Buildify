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

## Πακέτα συνδρομής

Τρία πακέτα ανά ιστοσελίδα (`src/lib/plans.ts`), με όρια που ελέγχει ο server:

| | Παρουσία (basic) | Επιχείρηση (pro) | E-shop (business) |
| --- | --- | --- | --- |
| Τιμή ανά μήνα, με ΦΠΑ | €19 | €29 | €39 |
| Σελίδες | 5 | 20 | απεριόριστες |
| Σήμα «Φτιαγμένο με Monderna» | ✓ | – | – |
| Google Analytics / Meta Pixel | – | ✓ | ✓ |
| Κουμπί WhatsApp | – | ✓ | ✓ |
| Email για κάθε μήνυμα στο email της επιχείρησης | ✓ | ✓ | ✓ |
| Εξαγωγή πελατών, παραγγελιών, κρατήσεων, μηνυμάτων (CSV) | ✓ | ✓ | ✓ |
| Ομάδα (Διαχειριστής / Προσωπικό) | ✓ | ✓ | ✓ |
| Online κρατήσεις, δύο γλώσσες | – | ✓ | ✓ |
| Δικό σας domain | ✓ | ✓ | ✓ |
| E-shop: παραλλαγές, κουπόνια, μεταφορικά, ΦΠΑ, αποδείξεις, επιστροφές | – | – | ✓ |

Πακέτα (με ΦΠΑ): **Παρουσία €19**, **Επιχείρηση €29**, **E-shop €39** τον μήνα, ή ετήσια με 2 μήνες δώρο (`src/lib/plans.ts`).
Οι τιμές δημιουργούνται αυτόματα στο Stripe την πρώτη φορά που κάποιος πληρώνει (με lookup key), οπότε αρκεί το `STRIPE_SECRET_KEY`.
Αν αλλάξετε ποσό, φτιάχνεται νέα τιμή για τους νέους πελάτες και οι παλιοί κρατούν τη δική τους.
Στο e-shop η Monderna κρατά `PLATFORM_FEE_PERCENT` (1%) στις πληρωμές με κάρτα, ως application fee του Stripe Connect. Επιστρέφεται αναλογικά στις επιστροφές χρημάτων.
Η αλλαγή πακέτου γίνεται από τη σελίδα διαχείρισης του site, με αναλογική χρέωση, και η σελίδα ξαναδημοσιεύεται αυτόματα.
Χωρίς Stripe (development) η αλλαγή πακέτου γίνεται χωρίς πληρωμή.

## Γλώσσες (ΕΛ / EN)

Όλη η πλατφόρμα και ο editor υπάρχουν σε Ελληνικά και Αγγλικά. Η αρχική γλώσσα επιλέγεται από τη γλώσσα του browser και
αλλάζει από το κουμπί ΕΛ/EN.
- Τα ελληνικά κείμενα είναι τα κλειδιά: `t("Αποθήκευση")`. Τα αγγλικά είναι στο `src/lib/i18n/en.ts`.
- Το `npm run i18n:check` αποτυγχάνει αν κάποιο κείμενο δεν έχει μετάφραση.
- Κάθε site πελάτη έχει τη δική του γλώσσα (πάνελ «Σελίδα» → «Γλώσσα σελίδας») για τα αυτόματα κείμενα (φόρμα, μενού, υποσέλιδο).

## Chatbot βοήθειας

Αιωρούμενο chat σε όλη την πλατφόρμα, χωρίς AI και χωρίς κόστος. Απαντά από βάση γνώσεων με 44 θέματα σε ελληνικά και αγγλικά
(`src/lib/chatbot/kb.ts`). Καταλαβαίνει ελληνικά με ή χωρίς τόνους, greeklish και αγγλικά (`src/lib/chatbot/match.ts`),
προτείνει σχετικές ερωτήσεις και, αν δεν βρει απάντηση, δίνει το `SUPPORT_EMAIL`.
Για νέα ερώτηση προσθέτετε μία εγγραφή στο `kb.ts`.

## Λειτουργίες στα sites των πελατών

- 22 ενότητες, όλες επεξεργάσιμες: hero, κείμενα, μορφοποιημένο κείμενο, εικόνα, γκαλερί με μεγέθυνση, μενού/τιμοκατάλογος,
  πακέτα, ωράριο, πρόγραμμα, ομάδα, κριτικές, λογότυπα, βήματα, βίντεο, συχνές ερωτήσεις, επικοινωνία με χάρτη κ.ά.
- Φόρμες με επιπλέον πεδία (ημερομηνία, ώρα, αριθμός, επιλογές) για κρατήσεις και ραντεβού. Τα αιτήματα εμφανίζονται στο dashboard.
- Ανέβασμα φωτογραφιών: στο Vercel Blob αν υπάρχει `BLOB_READ_WRITE_TOKEN`, αλλιώς στη βάση (`/media/<id>`), οπότε δουλεύει πάντα.
- Μπάρα ανακοίνωσης, κουμπί WhatsApp, σελίδες κρυφές από το μενού, sitemap.xml και robots.txt, τίτλος/περιγραφή για Google ανά σελίδα.

## Εμφάνιση

Η πλατφόρμα κρατά το στιλ της Monderna: σκούρο φόντο από slate σε μωβ, gradient μπλε, μωβ και ροζ, γυάλινες κάρτες,
φωτεινά σωματίδια και σφαίρες που αιωρούνται, κινούμενο gradient περίγραμμα και animations εμφάνισης (Motion).
Τα χρώματα και τα animations βρίσκονται στο `src/app/globals.css` και στο `src/components/effects.tsx`.
Τα sites των πελατών έχουν το δικό τους θέμα και δεν επηρεάζονται.

## Τεχνολογίες

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · Puck editor (με ελληνικό περιβάλλον) · PostgreSQL + Drizzle ORM ·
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
| `STRIPE_SECRET_KEY` | Συνδρομές: οι τιμές (μηνιαίες και ετήσιες) φτιάχνονται αυτόματα |
| `STRIPE_TAX_RATE_ID` | Προαιρετικό: φορολογικός συντελεστής ΦΠΑ 19% (inclusive) για να φαίνεται ο ΦΠΑ στα τιμολόγια |
| `PLATFORM_FEE_PERCENT` | Προμήθεια Monderna στις πληρωμές με κάρτα των e-shop (προεπιλογή 1) |
| `NEXT_PUBLIC_SUPPORT_PHONE`, `NEXT_PUBLIC_SUPPORT_HOURS` | Τηλέφωνο/WhatsApp και ωράριο υποστήριξης στη σελίδα επικοινωνίας |
| `STRIPE_WEBHOOK_SECRET` | Webhook στο `https://<app>/api/stripe/webhook` με events `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted` |
| `STRIPE_CONNECT_WEBHOOK_SECRET` | E-shop: webhook **Connected accounts** στο `https://<app>/api/stripe/connect-webhook` με events `checkout.session.completed`, `account.updated`. Ενεργοποιήστε το Stripe Connect (Express). |
| `VERCEL_TOKEN`, `VERCEL_TEAM_ID` | Για να δημιουργούνται τα projects των πελατών |
| `BLOB_READ_WRITE_TOKEN` | Προαιρετικό: εικόνες στο Vercel Blob αντί για τη βάση |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email ειδοποιήσεις μηνυμάτων (Business) |
| `SUPPORT_EMAIL` | Email υποστήριξης που δείχνει το chatbot |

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

## Blog, κρατήσεις, e-shop, δύο γλώσσες

| Λειτουργία | Πακέτο | Πού |
|---|---|---|
| Blog (άρθρα, κατηγορίες, εξώφυλλο, `/blog/<slug>`) | Όλα | Καρτέλα **Blog** + block «Άρθρα blog» |
| Κρατήσεις με διαθεσιμότητα σε πραγματικό χρόνο, email επιβεβαίωσης και ακύρωσης | Pro, Business | Καρτέλα **Κρατήσεις** + block «Online κρατήσεις» |
| Δεύτερη γλώσσα (`/en/...`, hreflang, κουμπί αλλαγής) | Pro, Business | Editor → Σελίδα → Δεύτερη γλώσσα, διακόπτης ΕΛ/EN |
| E-shop (καλάθι, απόθεμα, αντικαταβολή ή κάρτα μέσω Stripe Connect) | Business | Καρτέλα **E-shop** + block «Προϊόντα (e-shop)» |
| Επαναφορά κωδικού με email | — | `/forgot-password` (χρειάζεται `RESEND_API_KEY`) |

Οι αλλαγές σε άρθρα, προϊόντα και ρυθμίσεις ξαναδημοσιεύουν αυτόματα το site αν είναι online.

### E-shop (Business)

- **Παραλλαγές**: επιλογές (π.χ. Μέγεθος, Χρώμα) και απόθεμα/τιμή ανά συνδυασμό. Κάθε προϊόν έχει δική του σελίδα `/p/<id>` με φωτογραφίες και επιλογή παραλλαγής.
- **Μεταφορικά**: ο ιδιοκτήτης ορίζει τρόπους αποστολής με κόστος και όριο δωρεάν αποστολής.
- **Κουπόνια**: ποσοστό ή ποσό, ελάχιστη παραγγελία, λήξη, μέγιστες χρήσεις. Ελέγχονται ξανά στον server στο checkout (`/api/shop/<site>/coupon`, `/checkout`).
- **ΦΠΑ και αποδείξεις**: τιμές με ΦΠΑ, συντελεστής και στοιχεία επιχείρησης στις ρυθμίσεις. Απόδειξη για εκτύπωση στο `/receipt/<token>` (μυστικός σύνδεσμος στο email του πελάτη).
- **Επιστροφές χρημάτων**: πλήρεις ή μερικές, μέσω `stripe.refunds` στον λογαριασμό Connect του ιδιοκτήτη, με επαναφορά αποθέματος. Κουμπί «Άνοιγμα του Stripe μου» (Express login link).

### Ομάδα ανά site

Ρόλοι `owner`, `manager`, `staff` (`src/lib/sites.ts`, `getOwnedSite(userId, siteId, need)`). Ο ιδιοκτήτης προσκαλεί με email (`/invite/<token>`).
Το `staff` βλέπει μόνο παραγγελίες, κρατήσεις και μηνύματα. Μόνο ο ιδιοκτήτης αλλάζει συνδρομή, domain, Stripe και διαγράφει.

### Email προς τους πελάτες των sites

Αποστολέας: το όνομα της επιχείρησης με τη διεύθυνση του `EMAIL_FROM` (verified domain της πλατφόρμας). Reply-To: το «Email της επιχείρησης» από τις Ενσωματώσεις, αλλιώς το email του λογαριασμού.

### Συνδρομή που σταματά

- Αποτυχία πληρωμής (`past_due`): email στον ιδιοκτήτη και κόκκινο μήνυμα στο dashboard. Η σελίδα μένει online όσο το Stripe ξαναδοκιμάζει.
- Ακύρωση στο τέλος της περιόδου: email και μήνυμα με την ημερομηνία λήξης.
- Τέλος (`canceled` ή `unpaid`): η σελίδα γίνεται `suspended` (δείχνει σελίδα «μη διαθέσιμη»), email στον ιδιοκτήτη. Τα δεδομένα δεν σβήνονται και η σελίδα επιστρέφει με την επανενεργοποίηση.

### Πού αποθηκεύονται τα δεδομένα

Μία βάση Postgres για όλη την πλατφόρμα (multi-tenant, όπως το Shopify): κάθε γραμμή έχει `site_id` και ο κώδικας ελέγχει πάντα την πρόσβαση.
Οι φωτογραφίες πάνε στο Vercel Blob (`uploads/<userId>/...`, Φρανκφούρτη), ή στον πίνακα `media` αν δεν υπάρχει Blob.

## Admin, υποστήριξη και αυτόματες εργασίες

- **Admin panel** στο `/admin`, μόνο για τα email στο `ADMIN_EMAILS`: στατιστικά (χρήστες, sites, μηνιαία έσοδα), χρήστες, sites, ποια templates πωλούνται (διακόπτης), αιτήματα υποστήριξης.
- **Υποστήριξη**: οι πελάτες γράφουν από το `/dashboard/support`, οι admins απαντούν από το `/admin/support`. Ειδοποιήσεις με email και στις δύο πλευρές.
- **Υπενθυμίσεις κρατήσεων**: Vercel Cron (βλ. `vercel.json`) καλεί καθημερινά στις 15:00 UTC το `/api/cron/booking-reminders` με `Authorization: Bearer $CRON_SECRET`.
- **Κρατήσεις στο Basic**: το block «Κρατήσεις» γίνεται αυτόματα αίτημα κράτησης που έρχεται στα μηνύματα.
- **Brand**: λογότυπο, χρώματα και οδηγίες στο `/brand`. Τα αρχεία του λογότυπου είναι στο `public/brand/`.

## Οδηγοί, SEO και responsive

- **Οδηγοί βοήθειας** στο `/help` (περιεχόμενο στο `src/lib/help/guides.ts`, ΕΛ/EN, με HowTo structured data). Σύνδεσμοι από header, footer, dashboard και editor.
- **SEO στα sites πελατών** (`src/lib/seo.ts`): canonical, Open Graph/Twitter, JSON-LD (επιχείρηση ανά κλάδο με ωράριο, WebSite, Product, BlogPosting, BreadcrumbList), Google Search Console verification από τις Ενσωματώσεις, `sitemap.xml` με lastmod, `robots.txt` με ρητή άδεια σε search/AI crawlers, `llms.txt`. Οι προεπισκοπήσεις και τα demos των templates είναι `noindex`.
- **SEO της πλατφόρμας**: `src/app/sitemap.ts`, `src/app/robots.ts`, `/llms.txt`, Organization/SoftwareApplication/FAQ JSON-LD στην αρχική, `GOOGLE_SITE_VERIFICATION` (προαιρετικό env).
- **Φωτογραφίες**: μεγάλες φωτογραφίες μικραίνουν στον browser (έως 2000px, WebP) πριν ανέβουν.
- **Οθόνες**: ελεγμένο σε 360, 768, 1024/1280, 1440/1920 και 2560px. Σε οθόνες ≥1920px όλο το UI μεγαλώνει αναλογικά.

## Αιτήματα «Με εκπρόσωπο»

Η 4η κάρτα στις τιμές και η σελίδα `/contact` αποθηκεύουν αιτήματα στον πίνακα `leads`. Η ομάδα (`ADMIN_EMAILS` ή `SUPPORT_EMAIL`) παίρνει email και ο πελάτης επιβεβαίωση. Τα βλέπετε και τα παρακολουθείτε στο `/admin/leads`.
