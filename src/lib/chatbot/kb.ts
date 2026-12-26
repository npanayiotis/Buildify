import { KB_RU } from "./kb.ru";
/**
 * Knowledge base of the Syrvane help chatbot. Every answer describes what the platform really does.
 * `k` are search keywords (Greek, English or greeklish; accents and spelling variants don't matter).
 */
export type Entry = {
  id: string;
  topic: "start" | "editor" | "publish" | "billing" | "domain" | "forms" | "account" | "other";
  q: { el: string; en: string; ru?: string };
  a: { el: string; en: string; ru?: string };
  k: string[];
  related?: string[];
};

export const KB: Entry[] = [
  {
    id: "qr",
    topic: "other",
    q: { el: "Πώς βρίσκω το QR code της σελίδας μου;", en: "Where do I find my site's QR code?" },
    a: {
      el: "Όταν η σελίδα σας είναι online, στην **αρχική της σελίδας σας** στον πίνακα θα βρείτε την κάρτα «Φέρτε πελάτες στη σελίδα σας». Από εκεί κατεβάζετε το **QR code** σε PNG ή σε SVG για το τυπογραφείο, και μοιράζεστε τη σελίδα στο WhatsApp και στο Facebook. Τυπώστε το στη βιτρίνα, στο ταμείο, στα τραπέζια ή στις κάρτες σας.",
      en: "Once your site is online, the **home of your site** in the dashboard has a “Bring customers to your site” card. From there you download the **QR code** as PNG, or as SVG for printing, and share the site on WhatsApp and Facebook. Print it for your shop window, till, tables or business cards.",
    },
    k: ["qr", "qr code", "κωδικος qr", "κιουαρ", "βιτρινα", "τυπωσω", "print", "τραπεζια", "καρτες", "share", "μοιραστω", "whatsapp"],
  },
  {
    id: "reviews",
    topic: "other",
    q: { el: "Πώς παίρνω περισσότερες κριτικές στο Google;", en: "How do I get more Google reviews?" },
    a: {
      el: "Στις **Ρυθμίσεις** της σελίδας σας, στο «Κριτικές Google», βάλτε τον σύνδεσμο κριτικής από το προφίλ της επιχείρησής σας στο Google («Ζητήστε κριτικές»). Τότε:\n- Η ενότητα με τις κριτικές της σελίδας σας δείχνει κουμπί «Αφήστε μας κριτική στο Google».\n- Αν ενεργοποιήσετε το «Ζητήστε κριτική με email», ο πελάτης παίρνει **ένα** email την επόμενη μέρα του ραντεβού του, ή όταν ολοκληρωθεί η παραγγελία του, με το όνομα της επιχείρησής σας.",
      en: "In your site's **Settings**, under “Google reviews”, add the review link from your Google Business Profile (“Ask for reviews”). Then:\n- The reviews section of your site shows a “Leave us a Google review” button.\n- If you turn on “Ask for a review by email”, the customer gets **one** email the day after their appointment, or when their order is completed, in your business's name.",
    },
    k: ["κριτικες", "κριτικη", "reviews", "review", "google reviews", "αστερια", "stars", "βαθμολογια", "rating", "google maps"],
  },
  {
    id: "opennow",
    topic: "editor",
    q: { el: "Πώς δείχνει η σελίδα «Ανοιχτά τώρα»;", en: "How does the site show “Open now”?" },
    a: {
      el: "Η ενότητα **Ωράριο λειτουργίας** δείχνει μόνη της «Ανοιχτά τώρα · κλείνει στις 20:00» ή «Κλειστά τώρα · ανοίγει αύριο στις 09:00», σε ώρα Κύπρου. Γράψτε τις μέρες και τις ώρες όπως συνήθως (π.χ. «Δευτέρα - Παρασκευή» και «09:00 - 14:00, 17:00 - 21:00» ή «Κλειστά»). Αν δεν τη θέλετε, κλείστε την από την ενότητα: «Ένδειξη «Ανοιχτά τώρα»: Όχι».",
      en: "The **Opening hours** section shows “Open now · closes at 20:00” or “Closed now · opens tomorrow at 09:00” by itself, in Cyprus time. Write days and hours as usual (e.g. “Monday - Friday” and “09:00 - 14:00, 17:00 - 21:00” or “Closed”). To hide it, set “Open now badge” to “No” in the section.",
    },
    k: ["ανοιχτα τωρα", "ανοιχτο", "κλειστα", "ωραριο", "open now", "opening hours", "hours", "closed"],
  },
  {
    id: "what",
    topic: "start",
    q: { el: "Τι είναι η Syrvane;", en: "What is Syrvane?" },
    a: {
      el: "Η **Syrvane** είναι πλατφόρμα για να φτιάξετε μόνοι σας την ιστοσελίδα της επιχείρησής σας:\n1. Διαλέγετε ένα [template](/templates).\n2. Αλλάζετε κείμενα, φωτογραφίες, χρώματα και ενότητες με drag & drop.\n3. Τη δημοσιεύετε με ένα κλικ, και με δικό σας domain αν θέλετε.\n\nΔεν χρειάζονται γνώσεις προγραμματισμού.",
      en: "**Syrvane** lets you build your business website yourself:\n1. Pick a [template](/templates).\n2. Change texts, photos, colors and sections with drag & drop.\n3. Publish it in one click, with your own domain if you like.\n\nNo coding needed.",
    },
    k: ["τι ειναι", "syrvane", "σιρβέιν", "σιρβειν", "πλατφορμα", "what is", "about", "πως δουλευει", "how does it work"],
    related: ["start", "pricing", "templates"],
  },
  {
    id: "start",
    topic: "start",
    q: { el: "Πώς ξεκινάω;", en: "How do I get started?" },
    a: {
      el: "1. Κάντε [εγγραφή](/signup) (δωρεάν, χωρίς κάρτα).\n2. Πατήστε [Νέα σελίδα](/dashboard/new) και διαλέξτε template.\n3. Πατήστε **Συνέχεια** και γράψτε τα στοιχεία της επιχείρησης (όνομα, τηλέφωνο, διεύθυνση, ωράριο). Μπαίνουν αυτόματα σε όλη τη σελίδα.\n4. Αλλάξτε ό,τι θέλετε στον editor και πατήστε **Δημοσίευση**: διαλέγετε πακέτο ή τη βγάζετε online δωρεάν για 7 μέρες.",
      en: "1. [Sign up](/signup) (free, no card).\n2. Click [New site](/dashboard/new) and pick a template.\n3. Click **Continue** and enter your business details (name, phone, address, hours). They go into the whole site automatically.\n4. Change anything in the editor and click **Publish**: choose a plan or put it online free for 7 days.",
    },
    k: ["ξεκινω", "ξεκινησω", "αρχη", "εγγραφη", "λογαριασμο", "start", "get started", "begin", "sign up", "register", "νεα σελιδα", "new site", "δημιουργια"],
    related: ["templates", "free", "publish"],
  },
  {
    id: "free",
    topic: "billing",
    q: { el: "Μπορώ να δοκιμάσω δωρεάν;", en: "Can I try it for free?" },
    a: {
      el: "Ναι. Η εγγραφή, η δημιουργία και η επεξεργασία της σελίδας είναι **δωρεάν** και δεν χρειάζεται κάρτα. Μπορείτε επίσης να βγάλετε τη σελίδα **online δωρεάν για 7 μέρες** (μία φορά ανά λογαριασμό, αφού επιβεβαιώσετε το email σας). Αν δεν διαλέξετε πακέτο, βγαίνει offline και διαγράφεται 30 μέρες αργότερα. Μετά την πρώτη πληρωμή έχετε 14 μέρες για επιστροφή όλων των χρημάτων.",
      en: "Yes. Signing up, building and editing your site is **free** and needs no card. You can also put your site **online free for 7 days** (once per account, after you confirm your email). If you don't choose a plan, it goes offline and is deleted 30 days later. After the first payment you have 14 days to get all your money back.",
    },
    k: ["δωρεαν", "δοκιμη", "δοκιμασω", "free", "trial", "try", "χωρις καρτα", "no card"],
    related: ["pricing", "start"],
  },
  {
    id: "pricing",
    topic: "billing",
    q: { el: "Πόσο κοστίζει;", en: "How much does it cost?" },
    a: {
      el: "Υπάρχουν 3 πακέτα ανά ιστοσελίδα, σε τελικές τιμές:\n- **Παρουσία {basic}/μήνα**: όλα τα templates, έως 5 σελίδες, δικό σας domain, φόρμες, αιτήματα κράτησης, blog.\n- **Επιχείρηση {pro}/μήνα**: όλα της Παρουσίας + online κρατήσεις με ημερολόγιο, δύο γλώσσες, χωρίς σήμα, Analytics, WhatsApp.\n- **E-shop {business}/μήνα**: όλα της Επιχείρησης + κατάστημα με κάρτα, παραλλαγές, κουπόνια, αποδείξεις. Στις πληρωμές με κάρτα κρατάμε 1%.\n\nΜε **ετήσια** πληρωμή έχετε 2 μήνες δώρο. Θέλετε να τη στήσει για εσάς ένας εκπρόσωπός μας; Δείτε την επιλογή **Με εκπρόσωπο** στα [πακέτα](/pricing). Χωρίς δέσμευση, ακύρωση όποτε θέλετε.",
      en: "There are 3 plans per website, at final prices:\n- **Presence {basic}/month**: all templates, up to 5 pages, your own domain, forms, booking requests, blog.\n- **Business {pro}/month**: everything in Presence + online bookings with a calendar, two languages, no badge, Analytics, WhatsApp.\n- **E-shop {business}/month**: everything in Business + a shop with card payments, variants, coupons, receipts. We keep 1% of card payments.\n\nPay **yearly** and get 2 months free. Want one of our team to build it for you? See **With a representative** in the [plans](/pricing). No commitment, cancel any time.",
    },
    k: ["τιμη", "τιμες", "κοστος", "κοστιζει", "ποσο", "πακετο", "πακετα", "συνδρομη", "price", "pricing", "cost", "how much", "plan", "plans", "subscription", "ευρω", "euro"],
    related: ["plans_diff", "change_plan", "cancel"],
  },
  {
    id: "plans_diff",
    topic: "billing",
    q: { el: "Ποια η διαφορά Παρουσία, Επιχείρηση και E-shop;", en: "What's the difference between Presence, Business and E-shop?" },
    a: {
      el: "- **Παρουσία**: όλα τα templates και οι ενότητες, έως 5 σελίδες, φόρμες και αιτήματα κράτησης, blog, δικό σας domain, email σε κάθε μήνυμα (στο email της επιχείρησής σας), εξαγωγή δεδομένων σε Excel, πρόσβαση για την ομάδα σας. Μικρό σήμα «Φτιαγμένο με Syrvane».\n- **Επιχείρηση**: ό,τι έχει η Παρουσία, έως 20 σελίδες, χωρίς σήμα, **online κρατήσεις με ημερολόγιο**, **δύο γλώσσες**, **Google Analytics / Meta Pixel**, **κουμπί WhatsApp**.\n- **E-shop**: ό,τι έχει η Επιχείρηση, έως 100 σελίδες και **e-shop**: καλάθι, κάρτα στον δικό σας Stripe, παραλλαγές προϊόντων, κουπόνια, δικά σας μεταφορικά, αποδείξεις με ΦΠΑ και επιστροφές χρημάτων. Στις πληρωμές με κάρτα κρατάμε 1%.",
      en: "- **Presence**: all templates and sections, up to 5 pages, forms and booking requests, blog, your own domain, an email for every message (to your business email), data export to Excel, team members. A small \"Made with Syrvane\" badge.\n- **Business**: everything in Presence, up to 20 pages, no badge, **online bookings with a calendar**, **two languages**, **Google Analytics / Meta Pixel**, **WhatsApp button**.\n- **E-shop**: everything in Business, up to 100 pages and an **e-shop**: cart, card payments to your own Stripe, product variants, coupons, your own shipping rates, VAT receipts and refunds. We keep 1% of card payments.",
    },
    k: ["διαφορα", "basic", "pro", "business", "μπεισικ", "μπιζνες", "difference", "compare", "συγκριση", "ποιο πακετο", "which plan"],
    related: ["pricing", "change_plan"],
  },
  {
    id: "change_plan",
    topic: "billing",
    q: { el: "Πώς αλλάζω πακέτο;", en: "How do I change plan?" },
    a: {
      el: "Στην επιχείρησή σας ([Οι επιχειρήσεις μου](/dashboard/sites) → **Ρυθμίσεις**), στην ενότητα **Πακέτο** πατήστε το πακέτο που θέλετε. Η αλλαγή γίνεται αμέσως και η χρέωση προσαρμόζεται αναλογικά. Μετά πατήστε **Δημοσίευση αλλαγών** για να εφαρμοστούν οι νέες δυνατότητες στη σελίδα.",
      en: "In your business ([My businesses](/dashboard/sites) → **Settings**), in the **Plan** section click the plan you want. The change is immediate and billing is prorated. Then click **Publish changes** so the new features apply to the site.",
    },
    k: ["αλλαγη πακετου", "αλλαξω πακετο", "αναβαθμιση", "upgrade", "downgrade", "change plan", "switch plan", "αλλαξω συνδρομη"],
    related: ["plans_diff", "cancel"],
  },
  {
    id: "cancel",
    topic: "billing",
    q: { el: "Πώς ακυρώνω τη συνδρομή;", en: "How do I cancel my subscription?" },
    a: {
      el: "Στη σελίδα διαχείρισης του site πατήστε **Διαχείριση συνδρομής & τιμολόγια** και μετά **Ακύρωση**. Δεν υπάρχει δέσμευση. Όταν λήξει η συνδρομή, η σελίδα σας περνά σε αναστολή (δεν φαίνεται online), αλλά δεν χάνεται: με νέα συνδρομή επανέρχεται.",
      en: "On the site's management page click **Manage subscription & invoices**, then **Cancel**. There is no commitment. When the subscription ends the site is suspended (not visible online) but not lost: a new subscription brings it back.",
    },
    k: ["ακυρωση", "ακυρωσω", "σταματησω", "διακοπη", "cancel", "stop", "unsubscribe", "τερματισμος"],
    related: ["invoices", "delete_site"],
  },
  {
    id: "invoices",
    topic: "billing",
    q: { el: "Πού βρίσκω τα τιμολόγια / αλλάζω κάρτα;", en: "Where are my invoices / how do I change card?" },
    a: {
      el: "Στη σελίδα διαχείρισης του site πατήστε **Διαχείριση συνδρομής & τιμολόγια**. Εκεί βλέπετε και κατεβάζετε τιμολόγια, αλλάζετε κάρτα και στοιχεία χρέωσης. Οι πληρωμές γίνονται με ασφάλεια μέσω **Stripe**, με κάρτα, Apple Pay ή Google Pay.",
      en: "On the site's management page click **Manage subscription & invoices**. There you can view and download invoices, change your card and billing details. Payments are handled securely by **Stripe**, by card, Apple Pay or Google Pay.",
    },
    k: ["τιμολογιο", "τιμολογια", "αποδειξη", "καρτα", "πληρωμη", "πληρωσω", "invoice", "receipt", "card", "payment", "pay", "stripe", "billing", "χρεωση"],
    related: ["cancel", "pricing"],
  },
  {
    id: "templates",
    topic: "start",
    q: { el: "Ποια templates υπάρχουν;", en: "Which templates are available?" },
    a: {
      el: "Υπάρχουν έτοιμα templates για κάθε κλάδο, μεταξύ άλλων:\n- Εστιατόριο, ταβέρνα, καφετέρια, ξενοδοχείο\n- Κομμωτήριο και ινστιτούτο ομορφιάς\n- Ιατρείο, γυμναστήριο, φροντιστήριο\n- Δικηγορικό, λογιστικό, ασφαλιστικό γραφείο, σύμβουλοι\n- Αρχιτέκτονες, κατασκευές, τεχνικοί, κτηματομεσίτες, IT\n- E-shop και portfolio φωτογράφου\n\nΤο καθένα έχει 6 έως 8 σελίδες. Δείτε τα όλα, και σε κινητό, στα [templates](/templates).",
      en: "There are ready templates for every trade, including:\n- Restaurant, taverna, café, hotel\n- Hair and beauty salon\n- Medical practice, gym, tutoring\n- Law, accounting and insurance offices, consultants\n- Architects, construction, technicians, estate agents, IT\n- E-shop and photographer portfolio\n\nEach has 6 to 8 pages. See them all, also on mobile, in [templates](/templates).",
    },
    k: ["template", "templates", "θεμα", "θεματα", "σχεδιο", "σχεδια", "εστιατοριο", "γυμναστηριο", "ιατρειο", "δικηγορος", "φωτογραφος", "restaurant", "gym", "design", "theme"],
    related: ["change_template", "start"],
  },
  {
    id: "change_template",
    topic: "editor",
    q: { el: "Μπορώ να αλλάξω template αργότερα;", en: "Can I switch template later?" },
    a: {
      el: "Το template είναι απλώς το σημείο εκκίνησης: μέσα στον editor μπορείτε να αλλάξετε **τα πάντα** (χρώματα, γραμματοσειρές, ενότητες, σελίδες). Αν θέλετε τελείως άλλο σχέδιο, φτιάξτε μια [νέα σελίδα](/dashboard/new) με άλλο template και διαγράψτε την παλιά όταν είστε έτοιμοι.",
      en: "A template is just a starting point: in the editor you can change **everything** (colors, fonts, sections, pages). For a completely different design, create a [new site](/dashboard/new) from another template and delete the old one when ready.",
    },
    k: ["αλλαξω template", "αλλαγη template", "αλλο template", "switch template", "change template", "different template"],
    related: ["theme", "add_section"],
  },
  {
    id: "add_section",
    topic: "editor",
    q: { el: "Πώς προσθέτω νέα ενότητα;", en: "How do I add a new section?" },
    a: {
      el: "Στον editor, αριστερά στις **Ενότητες**:\n1. Πατήστε το **+** δίπλα σε μια ενότητα (π.χ. Γκαλερί, Μενού, Κρατήσεις). Μπαίνει αμέσως μετά από την ενότητα που έχετε επιλέξει, ή στο τέλος της σελίδας.\n2. Ή **σύρετέ** τη μέσα στη σελίδα, στο σημείο που θέλετε.\n3. Πατήστε πάνω της για να αλλάξετε τα στοιχεία της στο δεξί πάνελ. Για διαγραφή ή αντιγραφή, χρησιμοποιήστε τα κουμπιά πάνω από την ενότητα.",
      en: "In the editor, under **Sections** on the left:\n1. Press **+** next to a section (e.g. Gallery, Menu, Bookings). It's added right after the selected section, or at the end of the page.\n2. Or **drag** it onto the page where you want it.\n3. Click it to change its details in the right panel. To delete or duplicate it, use the buttons above the section.",
    },
    k: ["προσθεσω ενοτητα", "νεα ενοτητα", "ενοτητα", "ενοτητες", "block", "blocks", "section", "add section", "προσθηκη", "προσθεσω"],
    related: ["move_section", "edit_text", "blocks_list"],
  },
  {
    id: "blocks_list",
    topic: "editor",
    q: { el: "Ποιες ενότητες μπορώ να βάλω;", en: "What sections can I use?" },
    a: {
      el: "22 ενότητες, όλες επεξεργάσιμες: Hero, Κείμενο + εικόνα, Κείμενο, Μορφοποιημένο κείμενο, Εικόνα, Κάλεσμα σε δράση, Κενό, Πλεονεκτήματα με εικονίδια, Κάρτες με εικόνα, Αριθμοί, Βήματα, Γκαλερί (με μεγέθυνση), Λογότυπα συνεργατών, Βίντεο, Ομάδα, Κριτικές, Μενού / τιμοκατάλογος, Πακέτα / τιμές, Ωράριο, Πρόγραμμα, Συχνές ερωτήσεις, Επικοινωνία (φόρμα + χάρτης).",
      en: "22 sections, all editable: Hero, Text + image, Text, Rich text, Image, Call to action, Spacer, Features with icons, Image cards, Stats, Steps, Gallery (with zoom), Partner logos, Video, Team, Reviews, Menu / price list, Pricing plans, Opening hours, Schedule, FAQ, Contact (form + map).",
    },
    k: ["ποιες ενοτητες", "λιστα ενοτητων", "τι ενοτητες", "which sections", "list of blocks", "components", "στοιχεια"],
    related: ["add_section", "booking_form"],
  },
  {
    id: "move_section",
    topic: "editor",
    q: { el: "Πώς μετακινώ ή διαγράφω μια ενότητα;", en: "How do I move or delete a section?" },
    a: {
      el: "- **Μετακίνηση**: σύρετε την ενότητα μέσα στη σελίδα, ή ανοίξτε την καρτέλα **Δομή** αριστερά και αλλάξτε τη σειρά εκεί.\n- **Αντιγραφή / διαγραφή**: κάντε κλικ στην ενότητα και χρησιμοποιήστε τη μικρή μπάρα που εμφανίζεται από πάνω της.\n- Λάθος; **Ctrl+Z** (αναίρεση).",
      en: "- **Move**: drag the section in the page, or open the **Outline** tab on the left and reorder there.\n- **Duplicate / delete**: click the section and use the small toolbar above it.\n- Mistake? **Ctrl+Z** (undo).",
    },
    k: ["μετακινησω", "μετακινηση", "σειρα", "διαγραψω ενοτητα", "διαγραφη ενοτητας", "αντιγραφη", "move", "reorder", "delete section", "remove section", "duplicate", "outline", "αναιρεση", "undo"],
    related: ["add_section", "autosave"],
  },
  {
    id: "edit_text",
    topic: "editor",
    q: { el: "Πώς αλλάζω τα κείμενα;", en: "How do I change the texts?" },
    a: {
      el: "Δύο τρόποι:\n1. Κάντε κλικ **απευθείας στο κείμενο** μέσα στη σελίδα (τίτλοι, υπότιτλοι) και γράψτε.\n2. Ή κάντε κλικ στην ενότητα και αλλάξτε τα πεδία στο **δεξί πάνελ**.\n\nΓια κείμενο με **έντονα**, λίστες και συνδέσμους χρησιμοποιήστε την ενότητα **Μορφοποιημένο κείμενο**.",
      en: "Two ways:\n1. Click **directly on the text** in the page (titles, subtitles) and type.\n2. Or click the section and edit the fields in the **right panel**.\n\nFor text with **bold**, lists and links use the **Rich text** section.",
    },
    k: ["κειμενο", "κειμενα", "γραψω", "αλλαξω κειμενο", "τιτλο", "τιτλος", "text", "texts", "edit text", "change text", "title", "write", "γραμματα"],
    related: ["images", "theme"],
  },
  {
    id: "images",
    topic: "editor",
    q: { el: "Πώς ανεβάζω φωτογραφίες;", en: "How do I upload photos?" },
    a: {
      el: "Κάντε κλικ στην ενότητα με την εικόνα και στο δεξί πάνελ πατήστε **Ανέβασμα εικόνας**. Δεκτά: JPG, PNG, WebP, GIF, SVG, AVIF έως **4MB**. Εναλλακτικά επικολλήστε έναν σύνδεσμο εικόνας.\n\nΣυμβουλή: για γρήγορη σελίδα, φωτογραφίες γύρω στα 1600px πλάτος είναι αρκετές.",
      en: "Click the section with the image and in the right panel click **Upload image**. Accepted: JPG, PNG, WebP, GIF, SVG, AVIF up to **4MB**. Or paste an image link.\n\nTip: for a fast site, photos around 1600px wide are enough.",
    },
    k: ["φωτογραφια", "φωτογραφιες", "εικονα", "εικονες", "ανεβασω", "ανεβασμα", "photo", "photos", "image", "images", "upload", "picture", "pictures", "logo", "λογοτυπο"],
    related: ["gallery", "theme"],
  },
  {
    id: "gallery",
    topic: "editor",
    q: { el: "Πώς φτιάχνω γκαλερί φωτογραφιών;", en: "How do I make a photo gallery?" },
    a: {
      el: "Προσθέστε την ενότητα **Γκαλερί φωτογραφιών** και στο δεξί πάνελ πατήστε **+** για κάθε φωτογραφία. Διαλέγετε στήλες (2-4) και σχήμα. Στη δημοσιευμένη σελίδα οι επισκέπτες κάνουν κλικ σε μια φωτογραφία και ανοίγει **μεγάλη**, με βελάκια για την επόμενη.",
      en: "Add the **Photo gallery** section and in the right panel click **+** for each photo. Choose columns (2-4) and shape. On the published site visitors click a photo to open it **large**, with arrows for the next one.",
    },
    k: ["γκαλερι", "gallery", "αλμπουμ", "album", "πολλες φωτογραφιες", "lightbox", "μεγεθυνση"],
    related: ["images"],
  },
  {
    id: "theme",
    topic: "editor",
    q: { el: "Πώς αλλάζω χρώματα, γραμματοσειρές και λογότυπο;", en: "How do I change colors, fonts and logo?" },
    a: {
      el: "Στον editor κάντε κλικ σε **κενό σημείο** ώστε να μην είναι επιλεγμένη καμία ενότητα. Στο δεξί πάνελ **Σελίδα** θα βρείτε για όλο το site: όνομα επιχείρησης, **λογότυπο**, **κύριο και δευτερεύον χρώμα**, φόντο (λευκό, κρεμ, σκούρο), **γραμματοσειρές** (όλες με ελληνικά), γωνίες, μενού και υποσέλιδο. Οι αλλαγές εφαρμόζονται σε όλες τις σελίδες.",
      en: "In the editor click an **empty spot** so no section is selected. The right **Page** panel has site-wide settings: business name, **logo**, **primary and secondary color**, background (white, cream, dark), **fonts** (all support Greek), corners, menu and footer. Changes apply to all pages.",
    },
    k: ["χρωμα", "χρωματα", "γραμματοσειρα", "γραμματοσειρες", "fonts", "font", "color", "colors", "colour", "logo", "λογοτυπο", "στυλ", "style", "θεμα", "theme", "φοντο", "background"],
    related: ["menu", "edit_text"],
  },
  {
    id: "menu",
    topic: "editor",
    q: { el: "Πώς αλλάζω το μενού και το υποσέλιδο;", en: "How do I change the menu and footer?" },
    a: {
      el: "Το **μενού** φτιάχνεται από τις σελίδες σας. Από το μενού σελίδων πάνω αριστερά:\n- **Μετονομασία** αλλάζει το όνομα που φαίνεται στο μενού.\n- Τα βελάκια **πάνω/κάτω** αλλάζουν τη σειρά.\n- **Εμφάνιση στο μενού** κρύβει ή δείχνει μια σελίδα.\n\nΣτο πάνελ **Σελίδα → Μενού πλοήγησης** προσθέτετε **επιπλέον συνδέσμους** (π.χ. Wolt, Booking.com ή #menu), αλλάζετε το κουμπί και το στυλ. Εκεί αλλάζει και το **υποσέλιδο**.",
      en: "The **menu** is made from your pages. In the page menu at the top left:\n- **Rename** changes the name shown in the menu.\n- The **up/down** arrows change the order.\n- **Show in menu** hides or shows a page.\n\nIn the **Page → Navigation menu** panel you add **extra links** (e.g. Wolt, Booking.com or #menu) and change the button and style. The **footer** is edited there too.",
    },
    k: ["μενου", "πλοηγηση", "υποσελιδο", "footer", "menu", "navigation", "nav", "header", "social", "facebook", "instagram", "κρυψω σελιδα", "hide page"],
    related: ["pages", "theme"],
  },
  {
    id: "pages",
    topic: "editor",
    q: { el: "Πώς προσθέτω ή διαγράφω σελίδα;", en: "How do I add or delete a page?" },
    a: {
      el: "Στον editor πατήστε τον **τίτλο της σελίδας πάνω αριστερά**. Από εκεί:\n- **Νέα σελίδα**: κενή ή έτοιμη (Σχετικά, Υπηρεσίες, Γκαλερί, Επικοινωνία)\n- **Μετονομασία**\n- **Εμφάνιση στο μενού** ναι/όχι\n- **Διαγραφή** (η αρχική δεν διαγράφεται)\n\nΤο πλήθος των σελίδων εξαρτάται από το πακέτο (Παρουσία 5, Επιχείρηση 20, E-shop 100).",
      en: "In the editor click the **page title at the top left**. From there:\n- **New page**: blank or ready-made (About, Services, Gallery, Contact)\n- **Rename**\n- **Show in menu** yes/no\n- **Delete** (the home page can't be deleted)\n\nThe number of pages depends on your plan (Presence 5, Business 20, E-shop 100).",
    },
    k: ["σελιδα", "σελιδες", "νεα σελιδα", "διαγραψω σελιδα", "μετονομασια", "page", "pages", "add page", "new page", "delete page", "rename"],
    related: ["menu", "plans_diff"],
  },
  {
    id: "mobile",
    topic: "editor",
    q: { el: "Θα φαίνεται σωστά σε κινητό;", en: "Will it look right on mobile?" },
    a: {
      el: "Ναι, όλα τα templates προσαρμόζονται αυτόματα σε κινητό, tablet και υπολογιστή. Στον editor, πάνω από τη σελίδα, υπάρχουν κουμπιά για να δείτε την προβολή **κινητού** και **tablet** πριν δημοσιεύσετε.",
      en: "Yes, all templates adapt automatically to mobile, tablet and desktop. In the editor, above the page, there are buttons to preview **mobile** and **tablet** before publishing.",
    },
    k: ["κινητο", "κινητα", "mobile", "phone", "tablet", "responsive", "οθονη", "screen"],
    related: ["preview"],
  },
  {
    id: "autosave",
    topic: "editor",
    q: { el: "Αποθηκεύονται οι αλλαγές μου;", en: "Are my changes saved?" },
    a: {
      el: "Ναι, **αυτόματα**, μέσα σε 1-2 δευτερόλεπτα (βλέπετε «Αποθηκεύτηκε» πάνω δεξιά). Προσοχή: οι αλλαγές **δεν φαίνονται στο κοινό** μέχρι να πατήσετε **Δημοσίευση**.",
      en: "Yes, **automatically**, within 1-2 seconds (you'll see \"Saved\" at the top right). Note: changes are **not visible to the public** until you click **Publish**.",
    },
    k: ["αποθηκευση", "αποθηκευω", "αποθηκευονται", "save", "saved", "autosave", "χαθουν", "lost"],
    related: ["publish", "preview"],
  },
  {
    id: "preview",
    topic: "editor",
    q: { el: "Πώς βλέπω τη σελίδα πριν τη δημοσιεύσω;", en: "How do I preview before publishing?" },
    a: {
      el: "Πατήστε **Προεπισκόπηση** πάνω δεξιά στον editor. Ανοίγει η σελίδα ακριβώς όπως θα τη δουν οι επισκέπτες, με όλες τις σελίδες και το μενού. Τη βλέπετε μόνο εσείς. Για να τη δείξετε σε κάποιον πριν βγει online, από την αρχική της σελίδας σας πατήστε **Φτιάξτε σύνδεσμο προεπισκόπησης**.",
      en: "Click **Preview** at the top right of the editor. The site opens exactly as visitors will see it, with all pages and the menu. Only you can see it. To show it to someone before it goes online, press **Create a preview link** on your site's home page.",
    },
    k: ["προεπισκοπηση", "preview", "δω πριν", "δοκιμη", "see before"],
    related: ["publish"],
  },
  {
    id: "publish",
    topic: "publish",
    q: { el: "Πώς δημοσιεύω τη σελίδα μου;", en: "How do I publish my site?" },
    a: {
      el: "Πατήστε **Δημοσίευση** στον editor ή στη σελίδα διαχείρισης.\n- Την **πρώτη φορά** διαλέγετε πακέτο και πληρώνετε με ασφάλεια (Stripe). Μόλις ολοκληρωθεί η πληρωμή, η σελίδα ανεβαίνει αυτόματα.\n- Μετά, κάθε φορά που αλλάζετε κάτι, πατάτε **Δημοσίευση αλλαγών** (διαρκεί λίγα δευτερόλεπτα).",
      en: "Click **Publish** in the editor or on the management page.\n- The **first time** you choose a plan and pay securely (Stripe). Once paid, the site goes live automatically.\n- After that, whenever you change something, click **Publish changes** (takes a few seconds).",
    },
    k: ["δημοσιευση", "δημοσιευσω", "online", "ανεβει", "ζωντανη", "publish", "go live", "live", "launch", "deploy"],
    related: ["publish_changes", "domain", "pricing"],
  },
  {
    id: "publish_changes",
    topic: "publish",
    q: { el: "Έκανα αλλαγές αλλά δεν φαίνονται online", en: "I made changes but they don't show online" },
    a: {
      el: "Οι αλλαγές αποθηκεύονται ως πρόχειρο. Για να φανούν online πατήστε **Δημοσίευση αλλαγών** (στον editor ή στη σελίδα διαχείρισης). Αν ακόμα δεν φαίνονται, ανανεώστε τη σελίδα στον browser (Ctrl+F5). Αν η δημοσίευση αποτύχει, το μήνυμα σφάλματος εμφανίζεται στη σελίδα διαχείρισης.",
      en: "Changes are saved as a draft. To show them online click **Publish changes** (in the editor or on the management page). If they still don't show, refresh your browser (Ctrl+F5). If publishing fails, the error message appears on the management page.",
    },
    k: ["δεν φαινονται", "δεν φαινεται", "δεν αλλαξε", "δεν ενημερωθηκε", "not showing", "changes not", "not updated", "old version", "παλια εκδοση"],
    related: ["publish", "autosave"],
  },
  {
    id: "free_address",
    topic: "domain",
    q: { el: "Ποια θα είναι η διεύθυνση της σελίδας μου;", en: "What will my site's address be?" },
    a: {
      el: "Με τη δημοσίευση η σελίδα παίρνει αυτόματα μια **δωρεάν διεύθυνση** με SSL (https). Τη βλέπετε στη σελίδα διαχείρισης του site. Σε όλα τα πακέτα μπορείτε να συνδέσετε και **δικό σας domain** (π.χ. www.epixeirisi.com).",
      en: "When published the site automatically gets a **free address** with SSL (https). You'll see it on the site's management page. On every plan you can also connect **your own domain** (e.g. www.yourbusiness.com).",
    },
    k: ["διευθυνση", "link", "url", "address", "λινκ", "που θα φαινεται", "where"],
    related: ["domain"],
  },
  {
    id: "domain",
    topic: "domain",
    q: { el: "Πώς συνδέω δικό μου domain;", en: "How do I connect my own domain?" },
    a: {
      el: "(Όλα τα πακέτα, με ενεργή συνδρομή. Στη δωρεάν εβδομάδα η σελίδα μένει στη διεύθυνση της Syrvane.)\n1. Δημοσιεύστε πρώτα τη σελίδα.\n2. Στη σελίδα διαχείρισης, στο **Δικό σας domain**, γράψτε π.χ. www.epixeirisi.com και πατήστε **Σύνδεση domain**.\n3. Εκεί που αγοράσατε το domain, στις ρυθμίσεις DNS, προσθέστε την εγγραφή DNS που σας δείχνουμε:\n- για **www.**: `CNAME` → `cname.vercel-dns.com`\n- για σκέτο **epixeirisi.com**: `A` → `76.76.21.21`\n\nΕλέγχουμε πρώτα ότι το domain υπάρχει (είναι αγορασμένο). Το www και το σκέτο domain δουλεύουν και τα δύο: το ένα στέλνει αυτόματα στο άλλο. Η σύνδεση μπορεί να πάρει έως **24 ώρες**. Το SSL ενεργοποιείται αυτόματα.\n\nΔεν τα καταφέρνετε; Πατήστε **Χρειάζεστε βοήθεια; Το κάνουμε μαζί σας** κάτω από τη φόρμα. Το domain μένει δικό σας και δεν θα σας ζητήσουμε ποτέ κωδικούς.",
      en: "(Every plan, with an active subscription. During the free week the site stays on its Syrvane address.)\n1. Publish the site first.\n2. On the management page, under **Your own domain**, enter e.g. www.yourbusiness.com and click **Connect domain**.\n3. Where you bought the domain, in its DNS settings, add the DNS record we show you:\n- for **www.**: `CNAME` → `cname.vercel-dns.com`\n- for the bare **yourbusiness.com**: `A` → `76.76.21.21`\n\nWe first check that the domain exists (has been bought). Both www and the bare domain work: one redirects to the other. It can take up to **24 hours**. SSL is enabled automatically.\n\nStuck? Press **Need help? We'll do it with you** under the form. The domain stays yours and we will never ask for your passwords.",
    },
    k: ["domain", "ντομειν", "ονομα χωρου", "dns", "cname", "www", "δικο μου domain", "own domain", "custom domain", "συνδεσω domain", "papaki", "godaddy", "namecheap"],
    related: ["buy_domain", "ssl", "plans_diff"],
  },
  {
    id: "buy_domain",
    topic: "domain",
    q: { el: "Πού αγοράζω domain;", en: "Where do I buy a domain?" },
    a: {
      el: "Η Syrvane δεν πουλάει domains και δεν συνεργάζεται με κάποιον καταχωρητή. Διαλέγετε εσείς:\n1. Σκεφτείτε ένα σύντομο όνομα, εύκολο να το πείτε στο τηλέφωνο.\n2. Ψάξτε «καταχωρητής domain» ή «domain registrar» και ελέγξτε αν είναι ελεύθερο.\n3. Συγκρίνετε την τιμή **ανανέωσης**, όχι μόνο του πρώτου χρόνου.\n4. Κατοχυρώστε το **στο δικό σας όνομα** και ανοίξτε την αυτόματη ανανέωση.\n\nΤα .cy και .com.cy τα διαχειρίζεται το Μητρώο .cy (nic.cy), και μπορεί να τα κατοχυρώσει οποιοσδήποτε. Μετά συνδέστε το από τις **Ρυθμίσεις**. Αναλυτικά: οδηγός **Πώς βρίσκω και αγοράζω domain** στη Βοήθεια.",
      en: "Syrvane doesn't sell domains and isn't partnered with any registrar. You choose:\n1. Think of a short name that's easy to say on the phone.\n2. Search for \"domain registrar\" and check that it's free.\n3. Compare the **renewal** price, not just the first year.\n4. Register it **in your own name** and turn on auto-renew.\n\n.cy and .com.cy are run by the .cy Registry (nic.cy), and anyone can register one. Then connect it under **Settings**. Step by step: the guide **Finding and buying a domain** in Help.",
    },
    k: ["αγορασω domain", "αγορα domain", "buy domain", "purchase domain", "register domain", ".cy", ".gr", ".com"],
    related: ["domain"],
  },
  {
    id: "ssl",
    topic: "domain",
    q: { el: "Η σελίδα μου είναι ασφαλής (https);", en: "Is my site secure (https)?" },
    a: {
      el: "Ναι. Κάθε σελίδα έχει **δωρεάν SSL (https)**, και στη δωρεάν διεύθυνση και στο δικό σας domain, που ενεργοποιείται και ανανεώνεται αυτόματα. Οι σελίδες φιλοξενούνται σε παγκόσμιο CDN για ταχύτητα.",
      en: "Yes. Every site has **free SSL (https)**, on both the free address and your own domain, enabled and renewed automatically. Sites are hosted on a global CDN for speed.",
    },
    k: ["ssl", "https", "ασφαλεια", "ασφαλης", "λουκετο", "secure", "security", "certificate", "πιστοποιητικο", "ταχυτητα", "speed", "fast"],
    related: ["domain"],
  },
  {
    id: "messages",
    topic: "forms",
    q: { el: "Πού βλέπω τα μηνύματα από τη φόρμα;", en: "Where do I see form messages?" },
    a: {
      el: "Ό,τι στέλνουν οι επισκέπτες από τη φόρμα εμφανίζεται στη σελίδα διαχείρισης του site, στα **Μηνύματα από τη φόρμα** (με όνομα, email, τηλέφωνο και τα επιπλέον πεδία, π.χ. ημερομηνία κράτησης). Σε όλα τα πακέτα λαμβάνετε και **email** για κάθε νέο μήνυμα και μπορείτε να τα **εξάγετε σε Excel**.",
      en: "Whatever visitors send through the form appears on the site's management page under **Form messages** (name, email, phone and extra fields such as booking date). On every plan you also get an **email** for every new message and can **export them to Excel**.",
    },
    k: ["μηνυματα", "μηνυμα", "φορμα", "επικοινωνια", "messages", "message", "form", "contact form", "inbox", "email ειδοποιηση", "notifications", "ειδοποιησεις"],
    related: ["booking_form", "email_notify"],
  },
  {
    id: "booking_form",
    topic: "forms",
    q: { el: "Μπορώ να δέχομαι κρατήσεις ή ραντεβού;", en: "Can I take bookings or appointments?" },
    a: {
      el: "Ναι. Προσθέστε το block **Κρατήσεις** σε μια σελίδα.\n- Στα πακέτα **Επιχείρηση** και **E-shop**, με ενεργές τις online κρατήσεις (καρτέλα **Κρατήσεις**), οι πελάτες βλέπουν ημερολόγιο μόνο με τις ελεύθερες ώρες και κλείνουν αμέσως. Παίρνουν email επιβεβαίωσης, υπενθύμιση την προηγούμενη μέρα και σύνδεσμο ακύρωσης.\n- Ορίζετε υπηρεσίες, ωράριο, ταυτόχρονες κρατήσεις και **κλειστές μέρες**, και προσθέτετε μόνοι σας κρατήσεις από το τηλέφωνο.\n- Στο **Παρουσία** (ή με τις online κρατήσεις κλειστές), το ίδιο block γίνεται **αίτημα κράτησης** με ημερομηνία, ώρα και άτομα, που έρχεται στα μηνύματά σας και με email.",
      en: "Yes. Add the **Bookings** block to a page.\n- On **Business** and **E-shop**, with online booking on (**Bookings** tab), customers see a calendar with free times only and book instantly. They get a confirmation email, a reminder the day before and a cancel link.\n- You set services, hours, bookings at the same time and **closed days**, and add phone bookings yourself.\n- On **Presence** (or with online booking off), the same block becomes a **booking request** with date, time and people, which arrives in your messages and by email.",
    },
    k: ["κρατηση", "κρατησεις", "ραντεβου", "booking", "bookings", "reservation", "appointment", "ημερομηνια", "date", "ωρα", "τραπεζι", "table"],
    related: ["messages", "email_notify"],
  },
  {
    id: "email_notify",
    topic: "forms",
    q: { el: "Μπορώ να παίρνω email για κάθε μήνυμα;", en: "Can I get an email for every message?" },
    a: {
      el: "Ναι, σε όλα τα πακέτα. Για κάθε νέο μήνυμα, αίτημα κράτησης, κράτηση ή παραγγελία λαμβάνετε email στο email του λογαριασμού σας, και στο dashboard βλέπετε μετρητή για ό,τι είναι νέο. Αν θέλετε, ορίστε άλλο email για τις ειδοποιήσεις, στις **Ενσωματώσεις** → **Email της επιχείρησης**.",
      en: "Yes, on every plan. For every new message, booking request, booking or order you get an email at your account address, and the dashboard shows a counter for anything new. If you like, send notifications to another email under **Integrations** → **Business email**.",
    },
    k: ["email καθε μηνυμα", "ειδοποιηση", "ειδοποιησεις", "notification", "notify", "email alert", "email για"],
    related: ["messages", "plans_diff"],
  },
  {
    id: "whatsapp",
    topic: "editor",
    q: { el: "Μπορώ να βάλω κουμπί WhatsApp;", en: "Can I add a WhatsApp button?" },
    a: {
      el: "Ναι (Επιχείρηση και E-shop). Στον editor, στο πάνελ **Σελίδα** → **WhatsApp**, γράψτε τον αριθμό σας με κωδικό χώρας (π.χ. 35799123456). Θα εμφανιστεί ένα πράσινο κουμπί κάτω δεξιά σε όλες τις σελίδες.",
      en: "Yes (Business and E-shop). In the editor, **Page** panel → **WhatsApp**, enter your number with country code (e.g. 35799123456). A green button appears at the bottom right of every page.",
    },
    k: ["whatsapp", "γουατσαπ", "viber", "chat", "τηλεφωνο κουμπι"],
    related: ["announcement", "plans_diff"],
  },
  {
    id: "announcement",
    topic: "editor",
    q: { el: "Πώς βάζω ανακοίνωση στην κορυφή της σελίδας;", en: "How do I add an announcement bar?" },
    a: {
      el: "Στον editor, πάνελ **Σελίδα** → **Μπάρα ανακοίνωσης**: γράψτε το κείμενο (π.χ. «Νέο μενού Χριστουγέννων!») και προαιρετικά σύνδεσμο. Εμφανίζεται πάνω από το μενού σε όλες τις σελίδες. Για να τη βγάλετε, σβήστε το κείμενο.",
      en: "In the editor, **Page** panel → **Announcement bar**: write the text (e.g. \"New Christmas menu!\") and optionally a link. It appears above the menu on every page. To remove it, clear the text.",
    },
    k: ["ανακοινωση", "μπαρα", "banner", "announcement", "προσφορα", "offer", "notice"],
    related: ["whatsapp", "theme"],
  },
  {
    id: "analytics",
    topic: "other",
    q: { el: "Μπορώ να βλέπω πόσοι επισκέπτονται τη σελίδα;", en: "Can I see how many people visit my site?" },
    a: {
      el: "Ναι, με **Google Analytics** (Επιχείρηση και E-shop). Φτιάξτε δωρεάν λογαριασμό στο analytics.google.com, αντιγράψτε το **Measurement ID** (ξεκινά με G-) και βάλτε το στη σελίδα διαχείρισης → **Ενσωματώσεις**. Εκεί μπαίνει και το **Meta Pixel** για διαφημίσεις Facebook/Instagram. Μετά πατήστε **Δημοσίευση αλλαγών**.",
      en: "Yes, with **Google Analytics** (Business and E-shop). Create a free account at analytics.google.com, copy the **Measurement ID** (starts with G-) and paste it on the management page → **Integrations**. The **Meta Pixel** for Facebook/Instagram ads goes there too. Then click **Publish changes**.",
    },
    k: ["επισκεπτες", "επισκεψεις", "στατιστικα", "analytics", "google analytics", "visitors", "traffic", "stats", "pixel", "facebook ads", "meta pixel"],
    related: ["seo", "plans_diff"],
  },
  {
    id: "seo",
    topic: "other",
    q: { el: "Θα βγαίνει η σελίδα μου στο Google;", en: "Will my site appear on Google?" },
    a: {
      el: "Ναι. Κάθε σελίδα έχει τίτλο και περιγραφή για Google (στον editor, πάνελ **Σελίδα** → «Τίτλος/Περιγραφή σελίδας»), και δημιουργούμε αυτόματα **sitemap.xml** ώστε το Google να βρίσκει όλες τις σελίδες. Για πιο γρήγορη εμφάνιση, καταχωρίστε το site στο Google Search Console. Η κατάταξη εξαρτάται και από το περιεχόμενο: γράψτε καθαρά τι κάνετε και πού.",
      en: "Yes. Every page has a Google title and description (editor, **Page** panel → \"Page title/description\"), and we automatically create a **sitemap.xml** so Google finds all pages. For faster indexing, add the site to Google Search Console. Ranking also depends on content: say clearly what you do and where.",
    },
    k: ["google", "seo", "αναζητηση", "search", "βρισκουν", "ranking", "καταταξη", "sitemap", "search console"],
    related: ["analytics", "edit_text"],
  },
  {
    id: "language",
    topic: "other",
    q: { el: "Μπορεί η σελίδα μου να είναι σε δύο γλώσσες;", en: "Can my site be in two languages?" },
    a: {
      el: "Ναι, στα πακέτα **Επιχείρηση** και **E-shop**. Στον editor, στο πάνελ **Σελίδα**, διαλέξτε **Δεύτερη γλώσσα**. Πάνω δεξιά από το όνομα της σελίδας εμφανίζεται διακόπτης **ΕΛ / EN**: γράφετε τα κείμενα κάθε γλώσσας χωριστά. Οι επισκέπτες αλλάζουν γλώσσα από το μενού, και η δεύτερη γλώσσα έχει δικές της διευθύνσεις (π.χ. /en/menu) για τη Google.",
      en: "Yes, on the **Business** and **E-shop** plans. In the editor, in the **Page** panel, choose a **Second language**. An **EL / EN** switch appears next to the page name: you write each language's texts separately. Visitors switch language from the menu, and the second language gets its own addresses (e.g. /en/menu) for Google.",
    },
    k: ["γλωσσα", "γλωσσες", "αγγλικα", "ελληνικα", "language", "languages", "english", "greek", "μεταφραση", "translate", "translation", "πολυγλωσσ", "multilingual"],
    related: ["edit_text"],
  },
  {
    id: "multiple_sites",
    topic: "account",
    q: { el: "Μπορώ να έχω περισσότερες από μία σελίδες/sites;", en: "Can I have more than one site?" },
    a: {
      el: "Ναι. Στο μενού της πλατφόρμας πατήστε **Νέα επιχείρηση** όσες φορές θέλετε. Κάθε site έχει δική του συνδρομή και δικό του πακέτο.",
      en: "Yes. In the platform menu click **New business** as many times as you like. Each site has its own subscription and plan.",
    },
    k: ["πολλα sites", "δευτερο site", "περισσοτερα", "αλλο site", "multiple sites", "another site", "second site", "more sites"],
    related: ["pricing"],
  },
  {
    id: "delete_site",
    topic: "account",
    q: { el: "Πώς διαγράφω ένα site;", en: "How do I delete a site?" },
    a: {
      el: "Στη σελίδα διαχείρισης του site, κάτω κάτω στις **Ρυθμίσεις → Διαγραφή σελίδας**, γράψτε το όνομα του site για επιβεβαίωση. Η σελίδα κατεβαίνει, η συνδρομή ακυρώνεται και το περιεχόμενο χάνεται **οριστικά**.",
      en: "On the site's management page, at the bottom under **Settings → Delete site**, type the site's name to confirm. The site goes offline, the subscription is cancelled and the content is **permanently** deleted.",
    },
    k: ["διαγραψω site", "διαγραφη site", "διαγραφη σελιδας", "delete site", "remove site", "σβησω"],
    related: ["cancel"],
  },
  {
    id: "password",
    topic: "account",
    q: { el: "Ξέχασα τον κωδικό μου", en: "I forgot my password" },
    a: {
      el: "Στη σελίδα σύνδεσης πατήστε **Ξεχάσατε τον κωδικό;**, γράψτε το email σας και θα λάβετε σύνδεσμο (ισχύει 1 ώρα) για να ορίσετε νέο κωδικό. Ελέγξτε και τα ανεπιθύμητα.",
      en: "On the sign-in page click **Forgot your password?**, enter your email and you'll get a link (valid for 1 hour) to set a new password. Check your spam folder too.",
    },
    k: ["κωδικος", "κωδικο", "ξεχασα", "password", "forgot", "reset", "login", "συνδεση", "δεν μπαινω", "cant log in"],
    related: ["support"],
  },
  {
    id: "eshop",
    topic: "other",
    q: { el: "Μπορώ να πουλάω προϊόντα online (e-shop);", en: "Can I sell products online (e-shop)?" },
    a: {
      el: "Ναι, στο πακέτο **E-shop**. Στην καρτέλα **E-shop** προσθέτετε προϊόντα (φωτογραφίες, τιμή, απόθεμα, κατηγορία) και ορίζετε μεταφορικά, αποστολή ή παραλαβή, αντικαταβολή ή κάρτα. Για κάρτες συνδέετε τον δικό σας λογαριασμό Stripe και τα χρήματα πάνε απευθείας σε εσάς (η Syrvane κρατά 1% στις πληρωμές με κάρτα). Προσθέστε το block **Προϊόντα (e-shop)** σε μια σελίδα· οι παραγγελίες έρχονται στο dashboard και με email.",
      en: "Yes, on the **E-shop** plan. In the **E-shop** tab you add products (photos, price, stock, category) and set shipping, delivery or pickup, cash on delivery or card. For cards you connect your own Stripe account and the money goes straight to you (Syrvane keeps 1% of card payments). Add the **Products (e-shop)** block to a page; orders arrive in the dashboard and by email.",
    },
    k: ["eshop", "e-shop", "καταστημα", "πωλησεις", "πουλαω", "προιοντα", "καλαθι", "shop", "store", "sell", "products", "cart", "ecommerce"],
    related: ["booking_form", "whatsapp"],
  },
  {
    id: "blog",
    topic: "other",
    q: { el: "Υπάρχει blog;", en: "Is there a blog?" },
    a: {
      el: "Ναι, σε όλα τα πακέτα. Στην καρτέλα **Blog** της σελίδας διαχείρισης γράφετε άρθρα με εικόνα εξωφύλλου, κατηγορία και μορφοποιημένο κείμενο. Προσθέστε από τον επεξεργαστή την ενότητα **Blog (λίστα άρθρων)** σε μια σελίδα (ή φτιάξτε νέα σελίδα «Blog»). Κάθε άρθρο έχει δική του διεύθυνση (/blog/…) και αν η σελίδα είναι online ενημερώνεται αυτόματα.",
      en: "Yes, on every plan. In the **Blog** tab of the management page you write posts with a cover image, category and formatted text. Add the **Blog (post list)** section to a page in the editor (or create a new \"Blog\" page). Each post gets its own address (/blog/…) and if the site is online it updates automatically.",
    },
    k: ["blog", "μπλογκ", "αρθρα", "αρθρο", "νεα", "articles", "posts", "news"],
    related: ["pages"],
  },
  {
    id: "code",
    topic: "other",
    q: { el: "Μπορώ να βάλω δικό μου κώδικα HTML/CSS;", en: "Can I add my own HTML/CSS code?" },
    a: {
      el: "Όχι, για να μένει η σελίδα γρήγορη, ασφαλής και σωστή σε κινητό. Ό,τι χρειάζεται γίνεται από τις ενότητες και τις ρυθμίσεις. Για Google Analytics / Meta Pixel υπάρχουν έτοιμα πεδία στις **Ενσωματώσεις**.",
      en: "No, to keep the site fast, secure and mobile-friendly. Everything is done with sections and settings. For Google Analytics / Meta Pixel there are ready fields under **Integrations**.",
    },
    k: ["κωδικα html", "html", "css", "javascript", "κωδικας", "code", "custom code", "script", "embed"],
    related: ["analytics"],
  },
  {
    id: "variants",
    topic: "other",
    q: { el: "Πώς βάζω μεγέθη ή χρώματα σε ένα προϊόν;", en: "How do I add sizes or colours to a product?" },
    a: {
      el: "Στο **E-shop** ανοίξτε το προϊόν και στην ενότητα **Παραλλαγές** πατήστε **Προσθήκη επιλογής** (π.χ. Μέγεθος: S, M, L και Χρώμα: Μαύρο, Λευκό). Φτιάχνονται αυτόματα όλοι οι συνδυασμοί, ο καθένας με δικό του απόθεμα και, αν θέλετε, δική του τιμή. Στη σελίδα σας ο πελάτης διαλέγει από λίστα στη σελίδα του προϊόντος.",
      en: "In **E-shop** open the product and under **Variants** press **Add option** (e.g. Size: S, M, L and Colour: Black, White). Every combination is created for you, each with its own stock and, if you like, its own price. On your site the customer picks from a list on the product's page.",
    },
    k: ["παραλλαγες", "μεγεθος", "μεγεθη", "χρωμα", "νουμερο", "variants", "size", "colour", "color", "options", "megethos", "xroma"],
    related: ["coupons", "shipping_rates"],
  },
  {
    id: "coupons",
    topic: "other",
    q: { el: "Πώς φτιάχνω κουπόνι έκπτωσης;", en: "How do I create a discount coupon?" },
    a: {
      el: "Στο **E-shop**, κάτω από τις ρυθμίσεις, στην ενότητα **Κουπόνια έκπτωσης** πατήστε **Νέο κουπόνι**. Ορίστε κωδικό (π.χ. SUMMER10), ποσοστό ή ποσό, προαιρετικά ελάχιστη παραγγελία, ημερομηνία λήξης και μέγιστες χρήσεις. Ο πελάτης γράφει τον κωδικό στο καλάθι.",
      en: "In **E-shop**, below the settings, under **Discount coupons** press **New coupon**. Set a code (e.g. SUMMER10), a percentage or amount, and optionally a minimum order, an expiry date and a maximum number of uses. The customer types the code in the cart.",
    },
    k: ["κουπονι", "κουπονια", "εκπτωση", "κωδικος εκπτωσης", "coupon", "discount", "promo code", "kouponi", "ekptosi"],
  },
  {
    id: "sales",
    topic: "other",
    q: { el: "Πώς κάνω προσφορά ή έκπτωση σε προϊόντα;", en: "How do I put products on sale?" },
    a: {
      el: "Στο **E-shop**, στην ενότητα **Προσφορές**, πατήστε **Νέα προσφορά**. Γράψτε το ποσοστό (π.χ. 20%) και διαλέξτε **Όλα τα προϊόντα**, **Μία κατηγορία** ή **Επιλεγμένα προϊόντα**. Αν θέλετε, βάλτε από ποια μέρα έως ποια ισχύει. Οι πελάτες βλέπουν τη νέα τιμή και, διαγραμμένη, τη χαμηλότερη τιμή των τελευταίων 30 ημερών, όπως ζητά ο νόμος (η σελίδα τη βρίσκει μόνη της). Όταν λήξει, οι τιμές γυρίζουν μόνες τους. Για μόνιμη αλλαγή τιμών χρησιμοποιήστε την **Αλλαγή τιμών μαζικά**.",
      en: "In **E-shop**, under **Sales**, press **New sale**. Enter the percentage (e.g. 20%) and choose **All products**, **One category** or **Chosen products**. Optionally set the days it runs. Customers see the new price and, crossed out, the lowest price of the last 30 days, as the law requires (the website works it out by itself). When it ends, prices go back by themselves. For a lasting price change use **Change prices in bulk**.",
    },
    k: ["προσφορα", "προσφορες", "εκπτωσεις", "εκπτωση ποσοστο", "black friday", "sale", "sales", "price drop", "allagi timon", "αλλαγη τιμων", "τιμες", "prosfora"],
    related: ["coupons"],
  },
  {
    id: "shipping_rates",
    topic: "other",
    q: { el: "Πώς ορίζω τα μεταφορικά;", en: "How do I set shipping costs?" },
    a: {
      el: "Τα μεταφορικά τα ορίζετε εσείς. Στο **E-shop**, στην ενότητα **Τρόποι αποστολής και κόστος**, προσθέστε όσους θέλετε (π.χ. «Courier Κύπρος» €4, «Ελλάδα» €12), με προαιρετικό όριο για δωρεάν αποστολή. Ο πελάτης διαλέγει στο ταμείο. Μπορείτε επίσης να επιτρέψετε παραλαβή από το κατάστημα.",
      en: "You set the shipping costs. In **E-shop**, under **Shipping methods and costs**, add as many as you like (e.g. \"Courier Cyprus\" €4, \"Greece\" €12), with an optional free-shipping threshold. The customer picks one at checkout. You can also allow pickup from the store.",
    },
    k: ["μεταφορικα", "αποστολη", "courier", "κοστος αποστολης", "shipping", "delivery cost", "metaforika"],
  },
  {
    id: "partners",
    topic: "billing",
    q: { el: "Πώς δουλεύει το πρόγραμμα συνεργατών;", en: "How does the partner programme work?" },
    a: {
      el: "Αν προτείνετε τη Syrvane σε πελάτες σας (π.χ. λογιστές, τυπογραφεία, σχεδιαστές), κερδίζετε **20%** από κάθε πληρωμή συνδρομής τους, χωρίς ΦΠΑ, για όσο μένουν συνδρομητές. Γίνεστε συνεργάτης δωρεάν από το μενού **Συνεργάτες** και παίρνετε τον δικό σας σύνδεσμο. Κάθε ποσό μένει σε αναμονή 30 μέρες και πληρώνεται μία φορά τον μήνα, από €50: αυτόματα αν συνδέσετε δωρεάν λογαριασμό Stripe, αλλιώς με τραπεζική μεταφορά. Δείτε τους [όρους](/partners#terms).",
      en: "If you recommend Syrvane to your clients (e.g. accountants, print shops, designers), you earn **20%** of every subscription payment they make, excluding VAT, for as long as they stay subscribed. Join for free from the **Partners** menu and get your own link. Each amount is held for 30 days and paid once a month, from €50: automatically if you connect a free Stripe account, otherwise by bank transfer. See the [terms](/partners#terms).",
    },
    k: ["συνεργατης", "συνεργατες", "προμηθεια", "συσταση", "παραπομπη", "affiliate", "partner", "referral", "commission", "20%"],
  },
  {
    id: "close_account",
    topic: "billing",
    q: { el: "Πώς κλείνω τον λογαριασμό μου;", en: "How do I close my account?" },
    a: {
      el: "Από το μενού **Λογαριασμός** πατήστε **Κλείσιμο λογαριασμού**, γράψτε τη λέξη επιβεβαίωσης και τον κωδικό σας. Όλα σταματούν αμέσως: οι συνδρομές ακυρώνονται χωρίς άλλη χρέωση, οι σελίδες βγαίνουν offline και η ομάδα σας χάνει την πρόσβαση. Ο λογαριασμός μένει στο αρχείο 90 μέρες και μπορείτε να τον επαναφέρετε γράφοντας στην υποστήριξη. Μετά διαγράφεται οριστικά. Κατεβάστε πρώτα ό,τι θέλετε να κρατήσετε από **Τα δεδομένα σας**.",
      en: "From the **Account** menu press **Close account**, type the confirmation word and your password. Everything stops at once: subscriptions are cancelled with no further charges, your sites go offline and your team loses access. The account stays in an archive for 90 days and you can restore it by writing to Support. After that it is deleted for good. Download anything you want to keep from **Your data** first.",
    },
    k: ["κλεισιμο λογαριασμου", "διαγραφη λογαριασμου", "κλεισω λογαριασμο", "διαγραψω λογαριασμο", "close account", "delete account", "delete my account", "diagrafi logariasmou"],
  },
  {
    id: "refunds",
    topic: "other",
    q: { el: "Πώς κάνω επιστροφή χρημάτων;", en: "How do I refund an order?" },
    a: {
      el: "Στο **E-shop** ανοίξτε την παραγγελία και πατήστε **Επιστροφή χρημάτων…**. Μπορείτε να επιστρέψετε όλο ή μέρος του ποσού και να ξαναβάλετε τα είδη στο απόθεμα. Για πληρωμές με κάρτα τα χρήματα επιστρέφονται από τον δικό σας λογαριασμό Stripe. Ο πελάτης ενημερώνεται με email. Με το **Άνοιγμα του Stripe μου** βλέπετε πληρωμές και εκταμιεύσεις.",
      en: "In **E-shop** open the order and press **Refund…**. You can refund all or part of the amount and put the items back in stock. Card payments are refunded from your own Stripe account. The customer is emailed. **Open my Stripe** shows your payments and payouts.",
    },
    k: ["επιστροφη χρηματων", "επιστροφη", "refund", "money back", "stripe dashboard", "εκταμιευση", "payout", "epistrofi"],
  },
  {
    id: "vat_receipts",
    topic: "other",
    q: { el: "Βγαίνουν αποδείξεις με ΦΠΑ;", en: "Are there receipts with VAT?" },
    a: {
      el: "Ναι. Στο **E-shop**, στα **Στοιχεία επιχείρησης και ΦΠΑ**, γράψτε επωνυμία, ΑΦΜ, διεύθυνση και συντελεστή ΦΠΑ (π.χ. 19). Κάθε παραγγελία έχει απόδειξη που ο πελάτης ανοίγει από το email του και μπορεί να εκτυπώσει, με το ΦΠΑ που περιλαμβάνεται. Για επίσημα φορολογικά παραστατικά συμβουλευτείτε τον λογιστή σας.",
      en: "Yes. In **E-shop**, under **Business details and VAT**, enter your legal name, VAT number, address and VAT rate (e.g. 19). Every order has a receipt the customer opens from their email and can print, showing the VAT included. For official tax documents, check with your accountant.",
    },
    k: ["αποδειξη", "αποδειξεις", "φπα", "τιμολογιο", "αφμ", "receipt", "vat", "invoice", "tax", "fpa"],
  },
  {
    id: "export",
    topic: "other",
    q: { el: "Μπορώ να κατεβάσω τους πελάτες και τις παραγγελίες μου;", en: "Can I download my customers and orders?" },
    a: {
      el: "Ναι, σε όλα τα πακέτα. Από [Οι επιχειρήσεις μου](/dashboard/sites) ανοίξτε την επιχείρησή σας. Η καρτέλα **Πελάτες** δείχνει όλους τους πελάτες μαζί, και στις **Ρυθμίσεις**, στην ενότητα **Τα δεδομένα σας**, κατεβάστε **Πελάτες**, **Παραγγελίες**, **Κρατήσεις** και **Μηνύματα** σε αρχεία CSV που ανοίγουν στο Excel. Τα δεδομένα ανήκουν σε εσάς.",
      en: "Yes, on every plan. Open your business from [My businesses](/dashboard/sites). The **Customers** tab shows all your customers together, and in **Settings**, under **Your data**, download **Customers**, **Orders**, **Bookings** and **Messages** as CSV files that open in Excel. The data belongs to you.",
    },
    k: ["εξαγωγη", "κατεβασω", "excel", "csv", "λιστα πελατων", "export", "download", "customers list", "backup", "eksagogi"],
  },
  {
    id: "team",
    topic: "account",
    q: { el: "Μπορεί η ομάδα μου να διαχειρίζεται τη σελίδα;", en: "Can my staff manage my site?" },
    a: {
      el: "Ναι. Από [Οι επιχειρήσεις μου](/dashboard/sites) ανοίξτε την επιχείρησή σας και πηγαίνετε στις **Ρυθμίσεις**, στην ενότητα **Ομάδα**: γράψτε το email τους και διαλέξτε ρόλο. Ο **Διαχειριστής** αλλάζει τα πάντα εκτός από συνδρομή, domain και διαγραφή. Το **Προσωπικό** βλέπει μόνο παραγγελίες, κρατήσεις και μηνύματα. Λαμβάνουν πρόσκληση με email και μπαίνουν με δικό τους λογαριασμό.",
      en: "Yes. Open your business from [My businesses](/dashboard/sites) and go to **Settings**, under **Team**: enter their email and choose a role. A **Manager** can change everything except the subscription, domain and deletion. **Staff** only see orders, bookings and messages. They get an email invitation and sign in with their own account.",
    },
    k: ["συνεργατης", "συνεργατες", "υπαλληλος", "προσωπικο", "ομαδα", "προσβαση", "team", "staff", "employee", "invite", "access", "roles"],
  },
  {
    id: "business_email",
    topic: "forms",
    q: { el: "Από ποιο email λαμβάνουν οι πελάτες μου τα μηνύματα;", en: "Which email do my customers get messages from?" },
    a: {
      el: "Τα email προς τους πελάτες σας (επιβεβαιώσεις, παραγγελίες, υπενθυμίσεις) έχουν ως αποστολέα το **όνομα της επιχείρησής σας**. Όταν απαντούν, η απάντηση πάει στο **Email της επιχείρησης** που ορίζετε στις **Ενσωματώσεις** (ή στο email του λογαριασμού σας). Εκεί έρχονται και οι ειδοποιήσεις σας.",
      en: "Emails to your customers (confirmations, orders, reminders) show **your business name** as the sender. When they reply, the reply goes to the **Business email** you set under **Integrations** (or your account email). Your notifications go there too.",
    },
    k: ["email επιχειρησης", "αποστολεας", "απο ποιο email", "reply", "business email", "sender", "notify email", "ειδοποιησεις"],
  },
  {
    id: "subscription_stop",
    topic: "billing",
    q: { el: "Τι γίνεται αν σταματήσει η συνδρομή μου;", en: "What happens if my subscription stops?" },
    a: {
      el: "Σας ειδοποιούμε πρώτα: αν αποτύχει μια πληρωμή ή ακυρώσετε, λαμβάνετε email και βλέπετε μήνυμα στο dashboard. Όσο ξαναδοκιμάζουμε τη χρέωση ή μέχρι το τέλος της περιόδου, η σελίδα μένει online. Όταν η συνδρομή σταματήσει, η σελίδα τίθεται εκτός λειτουργίας, αλλά **το περιεχόμενο και τα δεδομένα σας δεν σβήνονται**: ενεργοποιήστε ξανά και επιστρέφει όπως ήταν.",
      en: "We warn you first: if a payment fails or you cancel, you get an email and a notice on your dashboard. While we retry the charge, or until the end of the period, the site stays online. When the subscription stops the site goes offline, but **your content and data are not deleted**: reactivate and it comes back as it was.",
    },
    k: ["ληξη", "σταματησει", "ακυρωση συνδρομης", "αποτυχια πληρωμης", "κλειδωμα", "expire", "cancel", "payment failed", "suspended", "offline", "stop paying"],
    related: ["pricing"],
  },
  {
    id: "data_storage",
    topic: "other",
    q: { el: "Πού αποθηκεύονται οι φωτογραφίες και τα δεδομένα μου;", en: "Where are my photos and data stored?" },
    a: {
      el: "Σε ασφαλείς servers στην Ευρώπη (Φρανκφούρτη). Οι φωτογραφίες σας μπαίνουν σε δικό σας φάκελο αποθήκευσης και τα δεδομένα (προϊόντα, παραγγελίες, κρατήσεις, μηνύματα) στη βάση της πλατφόρμας, χωρισμένα ανά σελίδα: κανείς άλλος πελάτης δεν τα βλέπει. Μπορείτε να τα κατεβάσετε όποτε θέλετε.",
      en: "On secure servers in Europe (Frankfurt). Your photos go into your own storage folder and your data (products, orders, bookings, messages) into the platform database, separated per site: no other customer can see them. You can download them whenever you like.",
    },
    k: ["αποθηκευση", "που αποθηκευονται", "βαση δεδομενων", "φωτογραφιες", "ασφαλεια δεδομενων", "gdpr", "storage", "database", "where is my data", "photos"],
    related: ["export"],
  },
  {
    id: "guides",
    topic: "editor",
    q: { el: "Υπάρχουν οδηγοί για το πώς αλλάζω τη σελίδα μου;", en: "Are there guides on how to change my site?" },
    a: {
      el: "Ναι. Στους **Οδηγούς** (/help) θα βρείτε βήμα-βήμα οδηγίες για αλλαγή κειμένων, φωτογραφίες, ενότητες, σελίδες και μενού, δημοσίευση, domain, κρατήσεις, e-shop, ομάδα και Google. Από τον editor ανοίγουν με το κουμπί **?** πάνω δεξιά.",
      en: "Yes. In **Guides** (/help) you'll find step-by-step instructions for text, photos, sections, pages and menu, publishing, domains, bookings, the shop, your team and Google. In the editor, open them with the **?** button at the top right.",
    },
    k: ["οδηγος", "οδηγοι", "οδηγιες", "βοηθεια", "πως αλλαζω", "tutorial", "guide", "guides", "how to", "help center", "odigos"],
    related: ["support"],
  },
  {
    id: "google_rank",
    topic: "publish",
    q: { el: "Θα βγαίνω πρώτος στο Google;", en: "Will I rank first on Google?" },
    a: {
      el: "Κανείς δεν μπορεί να το εγγυηθεί. Η σελίδα σας όμως είναι τεχνικά έτοιμη: sitemap, γρήγορη φόρτωση, κινητά, δομημένα στοιχεία για την επιχείρηση, προϊόντα και άρθρα, και αρχείο llms.txt για τις απαντήσεις των AI. Εσείς βοηθάτε γράφοντας καλές περιγραφές, συμπληρώνοντας διεύθυνση και τηλέφωνο, συνδέοντας το Google Search Console και φτιάχνοντας Google Business Profile. Δείτε τη λίστα **Google και αναζήτηση** στη σελίδα διαχείρισης.",
      en: "Nobody can guarantee that. Your site is technically ready, though: sitemap, fast loading, mobile-friendly, structured data for your business, products and posts, and an llms.txt file for AI answers. You help by writing good descriptions, adding your address and phone, connecting Google Search Console and creating a Google Business Profile. See the **Google and search** checklist on your management page.",
    },
    k: ["google", "πρωτος", "πρωτη θεση", "seo", "αναζητηση", "ranking", "search console", "ai", "chatgpt", "gkougl", "rank", "first page"],
    related: ["guides"],
  },
  {
    id: "support",
    topic: "account",
    q: { el: "Πώς επικοινωνώ με την υποστήριξη;", en: "How do I contact support?" },
    a: {
      el: "Από το dashboard πατήστε **Υποστήριξη** και στείλτε μας αίτημα: θα δείτε την απάντησή μας εκεί και με email. Μπορείτε επίσης να μας γράψετε στο email{support}.",
      en: "In the dashboard open **Support** and send us a request: you'll see our answer there and by email. You can also email us{support}.",
    },
    k: ["υποστηριξη", "βοηθεια", "επικοινωνια μαζι σας", "ανθρωπο", "support", "help", "contact you", "human", "agent", "τηλεφωνο σας"],
  },
  {
    id: "switch_section",
    topic: "editor",
    q: { el: "Μπορώ να αλλάξω μια ενότητα σε άλλη, π.χ. κείμενο σε κείμενο με εικόνα;", en: "Can I change a section into another kind, e.g. text into text with a photo?" },
    a: {
      el: "Ναι. Στον editor κάντε κλικ στην ενότητα και δεξιά, πάνω πάνω, διαλέξτε **Αλλαγή ενότητας σε** και πατήστε **Αλλαγή**. Ο τίτλος, το κείμενο, η εικόνα και το κουμπί μεταφέρονται, και με Ctrl+Z γυρίζει πίσω. Αν αφαιρέσετε μια εικόνα ή σβήσετε ένα κείμενο, στη σελίδα σας δεν μένει κενό: στο «Κείμενο + εικόνα» το κείμενο απλώνεται σε όλο το πλάτος.",
      en: "Yes. In the editor click the section and, at the top on the right, choose **Change this section to** and press **Change**. The title, text, photo and button come along, and Ctrl+Z turns it back. If you remove a photo or empty a text, no gap is left on your site: in \"Text + photo\" the text spreads across.",
    },
    k: ["αλλαγη ενοτητας", "αλλαξω ενοτητα", "αντικατασταση", "εικονα στη θεση", "σβησω εικονα", "αφαιρεση εικονας", "κενο", "replace section", "change section", "swap", "remove image", "allagi enotitas"],
  },
  {
    id: "withdrawal",
    topic: "account",
    q: { el: "Τι είναι το «Υπαναχώρηση από τη σύμβαση εδώ»;", en: "What is \"Withdraw from contract here\"?" },
    a: {
      el: "Ο νόμος της ΕΕ ζητά από κάθε e-shop ένα κουμπί για να υπαναχωρούν οι αγοραστές μέσα σε 14 ημέρες. Η πλατφόρμα το βάζει μόνη της στο κάτω μέρος κάθε σελίδας με e-shop. Ο αγοραστής γράφει όνομα, email και αριθμό παραγγελίας, παίρνει αμέσως επιβεβαίωση με email, κι εσείς ειδοποίηση. Η παραγγελία δείχνει «Υπαναχώρηση» στο **E-shop**: επιστρέψτε τα χρήματα μέσα σε 14 ημέρες, αφού πάρετε πίσω τα προϊόντα. Για τη δική σας συνδρομή, το ίδιο κουμπί είναι στις **Ρυθμίσεις** της σελίδας, για 14 ημέρες από την πρώτη πληρωμή.",
      en: "EU law requires every online shop to have a button so buyers can withdraw within 14 days. The platform adds it by itself at the bottom of every page of a shop. The buyer enters their name, email and order number, gets a confirmation email at once, and you get a notification. The order shows \"Withdrawal\" in **E-shop**: refund within 14 days, once you get the products back. For your own subscription, the same button is in the website's **Settings**, for 14 days after the first payment.",
    },
    k: ["υπαναχωρηση", "υπαναχωρησεις", "επιστροφη προιοντος", "ακυρωση αγορας", "14 ημερες", "withdrawal", "withdraw", "cancel order", "return", "ypanaxorisi"],
    related: ["sales"],
  },
  {
    id: "export_all",
    topic: "account",
    q: { el: "Μπορώ να πάρω όλα τα δεδομένα μου ή να πάω σε άλλον πάροχο;", en: "Can I take all my data or move to another provider?" },
    a: {
      el: "Ναι, όποτε θέλετε και δωρεάν. Στις **Ρυθμίσεις** της σελίδας, στο **Τα δεδομένα σας**, πατήστε **Όλα τα δεδομένα της σελίδας (JSON)**: έχει σελίδες, κείμενα, προϊόντα, άρθρα, παραγγελίες, κρατήσεις, μηνύματα και τις διευθύνσεις των φωτογραφιών. Υπάρχουν και αρχεία CSV για το Excel. Δεν υπάρχει ελάχιστη διάρκεια συνδρομής και το domain σας είναι δικό σας.",
      en: "Yes, at any time and free. In the website's **Settings**, under **Your data**, press **All of the website's data (JSON)**: it has pages, texts, products, articles, orders, bookings, messages and the photo addresses. There are also CSV files for Excel. There is no minimum subscription term and your domain is yours.",
    },
    k: ["εξαγωγη", "ολα τα δεδομενα", "backup", "αντιγραφο", "αλλος παροχος", "μεταφορα", "export", "download data", "move provider", "leave", "exagogi"],
  },
];

// Russian questions and answers from ./kb.ru.ts.
for (const e of KB) {
  const r = KB_RU[e.id];
  if (r) {
    e.q.ru = r.q;
    e.a.ru = r.a;
  }
}
