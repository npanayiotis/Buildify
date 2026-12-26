import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("rest");

export const restaurant: Template = {
  id: "restaurant",
  name: "Ταβέρνα & Εστιατόριο",
  category: "Εστιατόριο / Καφετέρια",
  plan: "pro",
  description: "Ζεστό, κομψό template με μενού, ωράριο, γκαλερί και κρατήσεις.",
  theme: {
    siteName: "Ταβέρνα Το Λιμάνι",
    language: "el",
    announcement: { text: "Νέο χειμερινό μενού με ψαρόσουπα και κακαβιά!", link: "/menu" },
    brand: "#9a3412",
    accent: "#d97706",
    mode: "warm",
    headingFont: "EB Garamond",
    bodyFont: "Manrope",
    radius: "small",
    header: { style: "transparent", ctaLabel: "Κράτηση", ctaLink: "/contact" },
    footer: {
      tagline: "Παραδοσιακή κουζίνα με θέα τη θάλασσα, από το 1987.",
      address: "Λεωφόρος Πιαλέ Πασιά 24, Λάρνακα",
      phone: "+357 24 123456",
      email: "info@tolimani.cy",
      social: { instagram: "https://instagram.com", facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Παραδοσιακή ταβέρνα δίπλα στη θάλασσα στη Λάρνακα.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Από το 1987 · Λάρνακα",
        title: "Γεύσεις της θάλασσας, όπως τις έφτιαχνε η γιαγιά",
        subtitle: "Φρέσκο ψάρι, σπιτικοί μεζέδες και κρασί από ντόπια οινοποιεία. Με θέα το ηλιοβασίλεμα.",
        primaryLabel: "Κάντε κράτηση",
        primaryLink: "/contact",
        secondaryLabel: "Δείτε το μενού",
        secondaryLink: "/menu",
        image: img("photo-1414235077428-338989a2e8c0"),
        height: "full",
        overlay: 50,
      }),
      b("TextImage", {
        eyebrow: "Η ιστορία μας",
        title: "Τρεις γενιές στην ίδια κουζίνα",
        text: "Ο παππούς Ανδρέας άνοιξε το Λιμάνι με τέσσερα τραπέζια και μια ψησταριά. Σήμερα τα εγγόνια του συνεχίζουν με τις ίδιες συνταγές, φρέσκα υλικά από την αγορά κάθε πρωί και την ίδια φιλοξενία.",
        bullets: [{ text: "Ψάρι από τους ψαράδες της περιοχής" }, { text: "Λαχανικά από το δικό μας περιβόλι" }, { text: "Σπιτικό ψωμί κάθε μέρα" }],
        image: img("photo-1517248135467-4c7edcad34c4"),
        imagePosition: "right",
        buttonLabel: "Γνωρίστε μας",
        buttonLink: "/about",
      }),
      b("Features", {
        eyebrow: "Γιατί να έρθετε",
        title: "Μια βραδιά που θα θυμάστε",
        columns: 3,
        style: "plain",
        items: [
          { icon: "chef", title: "Σπιτική κουζίνα", text: "Συνταγές που περνούν από γενιά σε γενιά." },
          { icon: "wine", title: "Ντόπια κρασιά", text: "Επιλεγμένες ετικέτες από την Κύπρο και την Ελλάδα." },
          { icon: "heart", title: "Φιλοξενία", text: "Θα νιώσετε σαν στο σπίτι σας από την πρώτη στιγμή." },
        ],
      }),
      b("Menu", {
        note: "Ενημερώστε μας για τυχόν αλλεργίες ή διατροφικές προτιμήσεις. Πληροφορίες για αλλεργιογόνα θα βρείτε στο κατάστημα.",
        eyebrow: "Οι αγαπημένες επιλογές",
        title: "Από το μενού μας",
        background: "surface",
        categories: [
          {
            name: "Μεζέδες",
            items: [
              { name: "Χαλλούμι σχάρας", description: "Με μέλι θυμαριού και σουσάμι", price: "€7.50", tag: "", diet: "vegetarian" },
              { name: "Ταραμοσαλάτα", description: "Λευκή, σπιτική", price: "€5.00", tag: "" },
              { name: "Καλαμαράκια τηγανητά", description: "Με λεμόνι και σάλτσα σκόρδου", price: "€11.00", tag: "Αγαπημένο" },
            ],
          },
          {
            name: "Κυρίως",
            items: [
              { name: "Τσιπούρα σχάρας", description: "Με χόρτα και λαδολέμονο", price: "€18.00", tag: "" },
              { name: "Ψαρομεζές", description: "Για 2 άτομα, 12 πιάτα", price: "€42.00", tag: "Για 2" },
              { name: "Κλέφτικο", description: "Αρνί ψημένο στον φούρνο με πατάτες", price: "€16.50", tag: "", diet: "chef" },
            ],
          },
        ],
      }),
      b("Gallery", {
        title: "Στιγμές από το Λιμάνι",
        columns: 3,
        aspect: "square",
        images: [
          { url: img("photo-1504674900247-0877df9cc836", 900), caption: "" },
          { url: img("photo-1555396273-367ea4eb4db5", 900), caption: "" },
          { url: img("photo-1559339352-11d035aa65de", 900), caption: "" },
        ],
      }),
      b("Testimonials", {
        title: "Τι λένε οι επισκέπτες μας",
        background: "surface",
        items: [
          { quote: "Το καλύτερο ψάρι που έχουμε φάει στην Κύπρο. Η θέα είναι μαγική.", name: "Ελένη Χ.", role: "Google", avatar: "", rating: 5 },
          { quote: "Ο ψαρομεζές είναι εμπειρία. Θα ξανάρθουμε σίγουρα!", name: "Mark T.", role: "TripAdvisor", avatar: "", rating: 5 },
          { quote: "Ζεστό περιβάλλον, άψογη εξυπηρέτηση, λογικές τιμές.", name: "Ανδρέας Π.", role: "Google", avatar: "", rating: 5 },
        ],
      }),
      b("Hours", {
        title: "Ωράριο",
        note: "Για παρέες άνω των 8 ατόμων, παρακαλούμε τηλεφωνήστε.",
        rows: [
          { day: "Δευτέρα", hours: "Κλειστά" },
          { day: "Τρίτη - Παρασκευή", hours: "18:00 - 23:30" },
          { day: "Σάββατο - Κυριακή", hours: "12:00 - 23:30" },
        ],
        image: img("photo-1540189549336-e6e99c3679fe", 1200),
        background: "default",
      }),
      b("CTA", {
        title: "Κλείστε το τραπέζι σας",
        text: "Τα Σαββατοκύριακα γεμίζουμε γρήγορα. Κάντε κράτηση από πριν.",
        buttonLabel: "Κράτηση τώρα",
        buttonLink: "/contact",
        image: img("photo-1559339352-11d035aa65de"),
      }),
    ]),
    page("/menu", "Μενού", "Το πλήρες μενού της ταβέρνας.", [
      b("Hero", {
        variant: "centered",
        eyebrow: "Μενού",
        title: "Φρέσκα, απλά, νόστιμα",
        subtitle: "Οι τιμές περιλαμβάνουν ΦΠΑ. Ενημερώστε μας για τυχόν αλλεργίες.",
        primaryLabel: "",
        secondaryLabel: "",
        height: "normal",
      }),
      b("Menu", {
        note: "Ενημερώστε μας για τυχόν αλλεργίες ή διατροφικές προτιμήσεις. Πληροφορίες για αλλεργιογόνα θα βρείτε στο κατάστημα.",
        title: "",
        categories: [
          {
            name: "Σαλάτες",
            items: [
              { name: "Χωριάτικη", description: "Ντομάτα, αγγούρι, κρεμμύδι, φέτα, ελιές", price: "€8.50", tag: "", diet: "vegetarian" },
              { name: "Ταμπουλέ", description: "Πλιγούρι, μαϊντανός, δυόσμος, λεμόνι", price: "€7.00", tag: "", diet: "vegan" },
            ],
          },
          {
            name: "Μεζέδες",
            items: [
              { name: "Χαλλούμι σχάρας", description: "Με μέλι θυμαριού", price: "€7.50", tag: "", diet: "vegetarian" },
              { name: "Χταπόδι σχάρας", description: "Με φάβα και κάπαρη", price: "€14.00", tag: "" },
              { name: "Καλαμαράκια", description: "Τηγανητά", price: "€11.00", tag: "" },
              { name: "Ταραμοσαλάτα", description: "Λευκή, σπιτική", price: "€5.00", tag: "" },
            ],
          },
          {
            name: "Από τη θάλασσα",
            items: [
              { name: "Τσιπούρα", description: "Σχάρας, με χόρτα", price: "€18.00", tag: "" },
              { name: "Γαρίδες σαγανάκι", description: "Με ντομάτα και φέτα", price: "€19.00", tag: "", diet: "spicy" },
              { name: "Ψαρομεζές", description: "Για 2 άτομα", price: "€42.00", tag: "Για 2" },
            ],
          },
          {
            name: "Γλυκά",
            items: [
              { name: "Γαλακτομπούρεκο", description: "Σπιτικό, ζεστό", price: "€6.00", tag: "" },
              { name: "Γιαούρτι με μέλι", description: "Και καρύδια", price: "€5.00", tag: "" },
            ],
          },
        ],
      }),
      b("CTA", { title: "Πεινάσατε;", text: "Σας περιμένουμε.", buttonLabel: "Κράτηση", buttonLink: "/contact", background: "brand" }),
    ]),
    page("/about", "Η ιστορία μας", "Η ιστορία της ταβέρνας Το Λιμάνι.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Η ιστορία μας",
        title: "Από τέσσερα τραπέζια, σε ένα στέκι για όλη την πόλη",
        subtitle: "Το 1987 ο Ανδρέας και η Μαρία άνοιξαν μια μικρή ψαροταβέρνα δίπλα στο λιμάνι. Η αγάπη για το καλό φαγητό δεν άλλαξε ποτέ.",
        primaryLabel: "Κράτηση",
        primaryLink: "/contact",
        secondaryLabel: "",
        image: img("photo-1555396273-367ea4eb4db5", 1200),
        height: "normal",
      }),
      b("Stats", { items: [{ value: "1987", label: "Από το" }, { value: "3", label: "Γενιές" }, { value: "120", label: "Θέσεις" }] }),
      b("Team", {
        title: "Οι άνθρωποι πίσω από την κουζίνα",
        columns: 3,
        members: [
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Ανδρέας Γεωργίου", role: "Ιδιοκτήτης", bio: "" },
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Μαρία Γεωργίου", role: "Σεφ", bio: "" },
          { photo: img("photo-1507003211169-0a1dd7228f2d", 700), name: "Νίκος Γεωργίου", role: "Υπεύθυνος σάλας", bio: "" },
        ],
      }),
    ]),
    page("/contact", "Κρατήσεις", "Κάντε κράτηση στην ταβέρνα Το Λιμάνι.", [
      b("Hero", {
        variant: "centered",
        eyebrow: "Κρατήσεις",
        title: "Κλείστε το τραπέζι σας",
        subtitle: "Διαλέξτε μέρα, ώρα και άτομα. Η κράτηση επιβεβαιώνεται αμέσως με email.",
        primaryLabel: "",
        secondaryLabel: "",
        height: "normal",
      }),
      b("BookingWidget", { eyebrow: "", title: "Κράτηση τραπεζιού", subtitle: "Για παρέες άνω των 10 ατόμων καλέστε μας στο τηλέφωνο.", background: "default", anchor: "booking" }),
      b("Contact", {
        title: "Πού θα μας βρείτε",
        subtitle: "",
        showForm: "no",
        background: "surface",
        address: "Λεωφόρος Πιαλέ Πασιά 24, Λάρνακα",
        phone: "+357 24 123456",
        email: "info@tolimani.cy",
        hours: "Τρ - Παρ: 18:00 - 23:30\nΣάβ - Κυρ: 12:00 - 23:30",
        formTitle: "Αίτημα κράτησης",
        buttonLabel: "Αποστολή αιτήματος",
      }),
    ]),
    page("/gallery", "Φωτογραφίες", "Ο χώρος, τα πιάτα και οι στιγμές μας.", [
      b("Gallery", {
        eyebrow: "Φωτογραφίες",
        title: "Μια ματιά στην ταβέρνα",
        columns: 3,
        aspect: "square",
        images: [
          { url: img("photo-1414235077428-338989a2e8c0", 900), caption: "Η αυλή μας" },
          { url: img("photo-1504674900247-0877df9cc836", 900), caption: "Ψητά στα κάρβουνα" },
          { url: img("photo-1555396273-367ea4eb4db5", 900), caption: "Το εσωτερικό" },
          { url: img("photo-1540189549336-e6e99c3679fe", 900), caption: "Φρέσκες σαλάτες" },
          { url: img("photo-1517248135467-4c7edcad34c4", 900), caption: "Βραδιές με φίλους" },
          { url: img("photo-1559339352-11d035aa65de", 900), caption: "Το τραπέζι σας περιμένει" },
        ],
      }),
    ]),
    page("/events", "Εκδηλώσεις", "Ιδιωτικές εκδηλώσεις και catering.", [
      b("Hero", { variant: "centered", eyebrow: "Εκδηλώσεις & catering", title: "Γιορτάστε μαζί μας", subtitle: "Βαπτίσεις, γενέθλια, εταιρικά τραπέζια έως 120 άτομα.", primaryLabel: "Ζητήστε προσφορά", primaryLink: "#offer", secondaryLabel: "", height: "normal" }),
      b("Cards", {
        title: "Μενού εκδηλώσεων",
        columns: 3,
        items: [
          { image: img("photo-1504674900247-0877df9cc836", 900), title: "Παραδοσιακό μεζέ", text: "15 πιάτα, κρασί και αναψυκτικά.", price: "€28 / άτομο", linkLabel: "", link: "" },
          { image: img("photo-1540189549336-e6e99c3679fe", 900), title: "Μπουφές", text: "Ορεκτικά, κυρίως, γλυκό, για όρθιες εκδηλώσεις.", price: "€22 / άτομο", linkLabel: "", link: "" },
          { image: img("photo-1414235077428-338989a2e8c0", 900), title: "Catering", text: "Μαγειρεύουμε εμείς, απολαμβάνετε στον χώρο σας.", price: "από €18 / άτομο", linkLabel: "", link: "" },
        ],
      }),
      b("FAQ", {
        title: "Καλό να ξέρετε",
        background: "surface",
        items: [
          { question: "Πόσο νωρίτερα πρέπει να κλείσω;", answer: "Για Σαββατοκύριακα, τουλάχιστον 3 εβδομάδες πριν." },
          { question: "Χρειάζεται προκαταβολή;", answer: "Ναι, 30% για να κρατήσουμε την ημερομηνία." },
          { question: "Έχετε επιλογές για χορτοφάγους;", answer: "Φυσικά, προσαρμόζουμε κάθε μενού." },
        ],
      }),
      b("Contact", { anchor: "offer", eyebrow: "", title: "Ζητήστε προσφορά", subtitle: "Πείτε μας ημερομηνία και αριθμό ατόμων και σας απαντάμε μέσα στη μέρα.", showMap: "no", extraFields: [{ label: "Ημερομηνία", type: "date", options: "", required: "yes" }, { label: "Άτομα", type: "number", options: "", required: "yes" }] }),
    ]),
  ],
  seed: {
    booking: {
      enabled: true,
      services: [{ id: "table", name: "Τραπέζι", duration: 120, price: "" }],
      hours: {
        "0": [["12:00", "23:30"]],
        "1": [],
        "2": [["18:00", "23:30"]],
        "3": [["18:00", "23:30"]],
        "4": [["18:00", "23:30"]],
        "5": [["18:00", "23:30"]],
        "6": [["12:00", "23:30"]],
      },
      interval: 30,
      capacity: 12,
      maxPeople: 10,
      leadMinutes: 60,
      daysAhead: 60,
      autoConfirm: true,
    },
  },
};
