import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("realestate");

export const realestate: Template = {
  id: "realestate",
  name: "Μεσιτικό γραφείο",
  category: "Ακίνητα",
  description: "Αξιόπιστο template για μεσίτες και κατασκευαστές, με ακίνητα, αποτίμηση ακινήτου και φόρμες ενδιαφέροντος.",
  plan: "basic",
  theme: {
    siteName: "Κλειδί Real Estate",
    language: "el",
    announcement: {},
    whatsapp: "35799112233",
    brand: "#1e3a8a",
    accent: "#d97706",
    mode: "light",
    headingFont: "Manrope",
    bodyFont: "Inter",
    radius: "small",
    header: { style: "solid", ctaLabel: "Δωρεάν αποτίμηση", ctaLink: "/sell" },
    footer: {
      tagline: "Αγοραπωλησίες και ενοικιάσεις ακινήτων στη Λάρνακα και την Αμμόχωστο.",
      address: "Γρηγόρη Αυξεντίου 7, Λάρνακα",
      phone: "+357 24 200300",
      email: "info@kleidi.cy",
      social: { facebook: "https://facebook.com", instagram: "https://instagram.com", linkedin: "https://linkedin.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Μεσιτικό γραφείο στη Λάρνακα για αγορά, πώληση και ενοικίαση ακινήτων.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Εγγεγραμμένοι κτηματομεσίτες · Λάρνακα",
        title: "Βρίσκουμε το σπίτι που σας ταιριάζει",
        subtitle: "Πάνω από 300 ακίνητα προς πώληση και ενοικίαση. Σας συνοδεύουμε από την πρώτη επίσκεψη μέχρι το Κτηματολόγιο.",
        primaryLabel: "Δείτε ακίνητα",
        primaryLink: "/properties",
        secondaryLabel: "Θέλω να πουλήσω",
        secondaryLink: "/sell",
        image: img("photo-1600596542815-ffad4c1539a9"),
        height: "full",
        overlay: 45,
      }),
      b("Stats", {
        items: [
          { value: "18", label: "Χρόνια στην αγορά" },
          { value: "1.400+", label: "Πωλήσεις" },
          { value: "300+", label: "Διαθέσιμα ακίνητα" },
          { value: "32", label: "Μέρες μέσος χρόνος πώλησης" },
        ],
      }),
      b("Cards", {
        eyebrow: "Νέα στην αγορά",
        title: "Επιλεγμένα ακίνητα",
        columns: 3,
        items: [
          { image: img("photo-1600585154340-be6161a56a0c", 900), title: "Μονοκατοικία 4 υπν., Ορόκλινη", text: "220 τ.μ., πισίνα, οικόπεδο 600 τ.μ., θέα θάλασσα.", price: "€485.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1502672260266-1c1ef2d93688", 900), title: "Διαμέρισμα 2 υπν., Μακένζι", text: "95 τ.μ., 100 μ. από τη θάλασσα, πλήρως επιπλωμένο.", price: "€235.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1512917774080-9991f1c4c750", 900), title: "Βίλα 5 υπν., Πύλα", text: "340 τ.μ., ιδιωτική πισίνα, κήπος, smart home.", price: "€890.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
        ],
      }),
      b("Features", {
        eyebrow: "Γιατί εμάς",
        title: "Ασφαλής αγοραπωλησία, χωρίς εκπλήξεις",
        columns: 3,
        style: "cards",
        background: "surface",
        items: [
          { icon: "shield", title: "Έλεγχος τίτλων", text: "Ελέγχουμε τίτλους, βάρη και άδειες πριν από κάθε προσφορά." },
          { icon: "handshake", title: "Διαπραγμάτευση", text: "Σας εκπροσωπούμε για την καλύτερη τιμή." },
          { icon: "file", title: "Γραφειοκρατία", text: "Συνεργαζόμαστε με δικηγόρους και τράπεζες για δάνεια." },
        ],
      }),
      b("Steps", {
        title: "Πώς αγοράζετε μαζί μας",
        columns: 4,
        steps: [
          { title: "Γνωριμία", text: "Μας λέτε τι ψάχνετε και τον προϋπολογισμό σας." },
          { title: "Επισκέψεις", text: "Σας δείχνουμε μόνο ό,τι σας ταιριάζει." },
          { title: "Προσφορά", text: "Διαπραγματευόμαστε για λογαριασμό σας." },
          { title: "Κλειδιά", text: "Πωλητήριο, Κτηματολόγιο και παράδοση." },
        ],
      }),
      b("Testimonials", {
        title: "Οι πελάτες μας",
        background: "surface",
        items: [
          { quote: "Πούλησαν το διαμέρισμά μας σε 3 εβδομάδες, στην τιμή που θέλαμε.", name: "Κώστας & Άννα", role: "Πωλητές, Λάρνακα", avatar: "", rating: 5 },
          { quote: "Μας βοήθησαν και με το δάνειο. Όλα έγιναν απλά και γρήγορα.", name: "Λουκία Π.", role: "Αγοράστρια", avatar: "", rating: 5 },
          { quote: "Επαγγελματίες, ειλικρινείς και πάντα διαθέσιμοι.", name: "James W.", role: "Αγοραστής από το εξωτερικό", avatar: "", rating: 5 },
        ],
      }),
    ]),
    page("/properties", "Ακίνητα", "Ακίνητα προς πώληση και ενοικίαση στη Λάρνακα.", [
      b("Hero", { variant: "centered", eyebrow: "Ακίνητα", title: "Διαθέσιμα ακίνητα", subtitle: "Δεν βρίσκετε αυτό που ψάχνετε; Πείτε μας και θα σας ειδοποιήσουμε μόλις βγει στην αγορά.", primaryLabel: "Πείτε μας τι ψάχνετε", primaryLink: "/contact", secondaryLabel: "", height: "normal" }),
      b("Cards", {
        eyebrow: "Προς πώληση",
        title: "Αγορά",
        columns: 3,
        items: [
          { image: img("photo-1600585154340-be6161a56a0c", 900), title: "Μονοκατοικία 4 υπν., Ορόκλινη", text: "220 τ.μ., πισίνα, θέα θάλασσα.", price: "€485.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1502672260266-1c1ef2d93688", 900), title: "Διαμέρισμα 2 υπν., Μακένζι", text: "95 τ.μ., επιπλωμένο.", price: "€235.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1512917774080-9991f1c4c750", 900), title: "Βίλα 5 υπν., Πύλα", text: "340 τ.μ., ιδιωτική πισίνα.", price: "€890.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1560518883-ce09059eeffa", 900), title: "Οικόπεδο 800 τ.μ., Κίτι", text: "Οικιστική ζώνη, συντελεστής 90%.", price: "€145.000", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
        ],
      }),
      b("Cards", {
        eyebrow: "Προς ενοικίαση",
        title: "Ενοικίαση",
        columns: 3,
        background: "surface",
        items: [
          { image: img("photo-1502672260266-1c1ef2d93688", 900), title: "Διαμέρισμα 1 υπν., κέντρο", text: "60 τ.μ., μακροχρόνια μίσθωση.", price: "€750 / μήνα", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1600596542815-ffad4c1539a9", 900), title: "Σπίτι 3 υπν., Λιβάδια", text: "150 τ.μ., κήπος, parking.", price: "€1.400 / μήνα", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
        ],
      }),
    ]),
    page("/sell", "Πώληση ακινήτου", "Δωρεάν αποτίμηση και πώληση του ακινήτου σας.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Για ιδιοκτήτες",
        title: "Πουλήστε γρήγορα, στη σωστή τιμή",
        subtitle: "Δωρεάν αποτίμηση μέσα σε 48 ώρες, επαγγελματικές φωτογραφίες και προβολή σε Κύπρο και εξωτερικό.",
        primaryLabel: "Δωρεάν αποτίμηση",
        primaryLink: "#valuation",
        secondaryLabel: "",
        image: img("photo-1560518883-ce09059eeffa", 1200),
        height: "tall",
      }),
      b("Contact", {
        eyebrow: "Αποτίμηση",
        title: "Ζητήστε δωρεάν αποτίμηση",
        subtitle: "Πείτε μας λίγα για το ακίνητο και θα σας καλέσουμε για επίσκεψη.",
        anchor: "valuation",
        address: "Γρηγόρη Αυξεντίου 7, Λάρνακα",
        phone: "+357 24 200300",
        email: "info@kleidi.cy",
        hours: "Δευ - Παρ: 08:30 - 18:00\nΣάβ: 09:00 - 13:00",
        formTitle: "Στοιχεία ακινήτου",
        extraFields: [
          { label: "Τύπος ακινήτου", type: "select", options: "Διαμέρισμα, Μονοκατοικία, Οικόπεδο, Επαγγελματικό", required: "yes" },
          { label: "Περιοχή", type: "text", options: "", required: "yes" },
          { label: "Εμβαδόν (τ.μ.)", type: "number", options: "", required: "no" },
        ],
        buttonLabel: "Ζητήστε αποτίμηση",
        showMap: "no",
        background: "surface",
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνία με την Κλειδί Real Estate.", [
      b("Hours", { title: "Ωράριο γραφείου", note: "Επισκέψεις ακινήτων και Σαββατοκύριακα, κατόπιν ραντεβού.", rows: [{ day: "Δευτέρα - Παρασκευή", hours: "09:00 - 18:00" }, { day: "Σάββατο", hours: "10:00 - 13:00" }, { day: "Κυριακή", hours: "Κλειστά" }], background: "surface" }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Μιλήστε με έναν σύμβουλο",
        subtitle: "Πείτε μας τι ψάχνετε και θα σας στείλουμε ακίνητα που σας ταιριάζουν.",
        address: "Γρηγόρη Αυξεντίου 7, Λάρνακα",
        phone: "+357 24 200300",
        email: "info@kleidi.cy",
        hours: "Δευ - Παρ: 08:30 - 18:00\nΣάβ: 09:00 - 13:00",
        formTitle: "Τι ψάχνετε",
        extraFields: [
          { label: "Ενδιαφέρομαι για", type: "select", options: "Αγορά, Ενοικίαση, Πώληση", required: "yes" },
          { label: "Προϋπολογισμός", type: "text", options: "", required: "no" },
        ],
        buttonLabel: "Αποστολή",
      }),
    ]),
    page("/about", "Το γραφείο", "Η ομάδα και οι αξίες μας.", [
      b("TextImage", { eyebrow: "Το γραφείο", title: "20 χρόνια στην αγορά ακινήτων", text: "Αδειούχοι κτηματομεσίτες, με γνώση κάθε γειτονιάς. Σας συνοδεύουμε από την πρώτη επίσκεψη μέχρι το συμβόλαιο.", image: img("photo-1560518883-ce09059eeffa", 1200), imagePosition: "right", buttonLabel: "", buttonLink: "" }),
      b("Stats", { background: "brand", items: [{ value: "1.200+", label: "Πωλήσεις" }, { value: "20", label: "Χρόνια" }, { value: "4", label: "Πόλεις" }, { value: "98%", label: "Ικανοποιημένοι πελάτες" }] }),
      b("Team", {
        title: "Οι σύμβουλοί μας",
        columns: 3,
        members: [
          { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Γιώργος Παπαδόπουλος", role: "Διευθυντής", bio: "Αδειούχος κτηματομεσίτης, Λευκωσία." },
          { photo: img("photo-1438761681033-6461ffad8d80", 700), name: "Άννα Μιχαήλ", role: "Σύμβουλος πωλήσεων", bio: "Κατοικίες και νεόδμητα, Λεμεσός." },
          { photo: img("photo-1507003211169-0a1dd7228f2d", 700), name: "Κώστας Νικολάου", role: "Επαγγελματικά ακίνητα", bio: "Γραφεία, καταστήματα, οικόπεδα." },
        ],
      }),
    ]),
  ],
};
