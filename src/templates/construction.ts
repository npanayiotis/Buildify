import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("construction");

export const construction: Template = {
  id: "construction",
  name: "Κατασκευές & Ανακαινίσεις",
  category: "Κατασκευές",
  description: "Δυνατό template για εργολάβους, ανακαινίσεις και τεχνικά συνεργεία, με έργα, διαδικασία και φόρμα προσφοράς.",
  plan: "basic",
  theme: {
    siteName: "Πέτρος Κατασκευαστική",
    language: "el",
    announcement: {},
    whatsapp: "35799334455",
    brand: "#c2410c",
    accent: "#facc15",
    mode: "dark",
    headingFont: "Commissioner",
    bodyFont: "Inter",
    radius: "none",
    header: { style: "transparent", ctaLabel: "Ζητήστε προσφορά", ctaLink: "/contact" },
    footer: {
      tagline: "Ανακαινίσεις, νέες κατασκευές και ενεργειακές αναβαθμίσεις σε όλη την Κύπρο.",
      address: "Βιομηχανική Περιοχή Στροβόλου, Λευκωσία",
      phone: "+357 22 515151",
      email: "info@petroskataskevastiki.cy",
      social: { facebook: "https://facebook.com", instagram: "https://instagram.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Κατασκευαστική εταιρεία για ανακαινίσεις και νέα έργα στη Λευκωσία.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Εγγεγραμμένος εργολάβος · ΕΤΕΚ",
        title: "Χτίζουμε σωστά, στην ώρα και στο budget",
        subtitle: "Ανακαινίσεις σπιτιών και καταστημάτων, νέες κατασκευές και ενεργειακές αναβαθμίσεις με σταθερή τιμή.",
        primaryLabel: "Δωρεάν προσφορά",
        primaryLink: "/contact",
        secondaryLabel: "Δείτε έργα",
        secondaryLink: "/projects",
        image: img("photo-1503387762-592deb58ef4e"),
        height: "full",
        overlay: 55,
      }),
      b("Stats", {
        items: [
          { value: "25", label: "Χρόνια εμπειρίας" },
          { value: "650+", label: "Ολοκληρωμένα έργα" },
          { value: "40", label: "Τεχνίτες" },
          { value: "10 χρόνια", label: "Εγγύηση" },
        ],
      }),
      b("Features", {
        eyebrow: "Υπηρεσίες",
        title: "Από το σχέδιο μέχρι τα κλειδιά",
        columns: 3,
        style: "cards",
        items: [
          { icon: "house", title: "Ανακαινίσεις", text: "Κουζίνες, μπάνια και ολική ανακαίνιση σπιτιών." },
          { icon: "hardhat", title: "Νέες κατασκευές", text: "Μονοκατοικίες και μικρές πολυκατοικίες." },
          { icon: "sun", title: "Ενεργειακή αναβάθμιση", text: "Θερμομόνωση, φωτοβολταϊκά, κουφώματα. Βοήθεια με τις επιχορηγήσεις." },
          { icon: "building", title: "Επαγγελματικοί χώροι", text: "Γραφεία, καταστήματα και εστιατόρια." },
          { icon: "wrench", title: "Συντήρηση", text: "Υγρασίες, στεγανώσεις και επισκευές." },
          { icon: "ruler", title: "Μελέτες", text: "Αρχιτεκτονικά και άδειες με συνεργαζόμενους μηχανικούς." },
        ],
      }),
      b("TextImage", {
        eyebrow: "Γιατί εμάς",
        title: "Σταθερή τιμή, γραπτό χρονοδιάγραμμα",
        text: "Πριν ξεκινήσουμε υπογράφουμε αναλυτική προσφορά και χρονοδιάγραμμα. Κάθε εβδομάδα λαμβάνετε φωτογραφίες από την πρόοδο του έργου.",
        bullets: [{ text: "Χωρίς κρυφές χρεώσεις" }, { text: "Ένας υπεύθυνος για όλο το έργο" }, { text: "Ασφάλιση και εγγύηση 10 ετών" }],
        image: img("photo-1504307651254-35680f356dfd", 1200),
        imagePosition: "right",
        background: "surface",
      }),
      b("Steps", {
        title: "Πώς δουλεύουμε",
        columns: 4,
        steps: [
          { title: "Επίσκεψη", text: "Δωρεάν αυτοψία και συζήτηση για τις ανάγκες σας." },
          { title: "Προσφορά", text: "Αναλυτική προσφορά μέσα σε 5 εργάσιμες." },
          { title: "Κατασκευή", text: "Εβδομαδιαία ενημέρωση με φωτογραφίες." },
          { title: "Παράδοση", text: "Τελικός έλεγχος μαζί σας και εγγύηση." },
        ],
      }),
      b("Testimonials", {
        title: "Τι λένε οι πελάτες μας",
        background: "surface",
        items: [
          { quote: "Ανακαίνισαν όλο το σπίτι σε 9 εβδομάδες, ακριβώς όπως υποσχέθηκαν.", name: "Οικογένεια Ιωάννου", role: "Στρόβολος", avatar: "", rating: 5 },
          { quote: "Μας βοήθησαν και με την αίτηση για την επιχορήγηση φωτοβολταϊκών.", name: "Μιχάλης Χ.", role: "Λακατάμια", avatar: "", rating: 5 },
          { quote: "Καθαροί, συνεπείς και με πολύ καλή ποιότητα δουλειάς.", name: "Café Aroma", role: "Ανακαίνιση καταστήματος", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Έχετε ένα έργο στο μυαλό σας;",
        text: "Κλείστε δωρεάν αυτοψία και πάρτε αναλυτική προσφορά.",
        buttonLabel: "Ζητήστε προσφορά",
        buttonLink: "/contact",
        background: "brand",
      }),
    ]),
    page("/projects", "Έργα", "Πρόσφατα έργα της Πέτρος Κατασκευαστική.", [
      b("Hero", { variant: "centered", eyebrow: "Έργα", title: "Πρόσφατα έργα", subtitle: "Μερικά από τα έργα που ολοκληρώσαμε τα τελευταία χρόνια.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Cards", {
        title: "",
        columns: 3,
        items: [
          { image: img("photo-1600585154340-be6161a56a0c", 900), title: "Μονοκατοικία, Λατσιά", text: "Νέα κατασκευή 240 τ.μ., ενεργειακή κλάση Α.", price: "2025", linkLabel: "", link: "" },
          { image: img("photo-1502672260266-1c1ef2d93688", 900), title: "Ανακαίνιση διαμερίσματος, Έγκωμη", text: "Ολική ανακαίνιση 110 τ.μ. σε 8 εβδομάδες.", price: "2025", linkLabel: "", link: "" },
          { image: img("photo-1554118811-1e0d58224f24", 900), title: "Καφετέρια, Λευκωσία", text: "Διαμόρφωση καταστήματος 150 τ.μ.", price: "2024", linkLabel: "", link: "" },
          { image: img("photo-1600596542815-ffad4c1539a9", 900), title: "Βίλα, Δάλι", text: "Νέα κατασκευή με πισίνα, 320 τ.μ.", price: "2024", linkLabel: "", link: "" },
          { image: img("photo-1503387762-592deb58ef4e", 900), title: "Πολυκατοικία 6 διαμερισμάτων", text: "Αγλαντζιά, σε συνεργασία με τον ιδιοκτήτη.", price: "2023", linkLabel: "", link: "" },
          { image: img("photo-1504307651254-35680f356dfd", 900), title: "Θερμομόνωση & φωτοβολταϊκά", text: "Ενεργειακή αναβάθμιση μονοκατοικίας.", price: "2023", linkLabel: "", link: "" },
        ],
      }),
      b("Logos", {
        title: "Συνεργαζόμαστε με",
        logos: [
          { image: "", name: "ΕΤΕΚ", link: "" },
          { image: "", name: "Υπουργείο Ενέργειας", link: "" },
          { image: "", name: "Τράπεζα Κύπρου", link: "" },
          { image: "", name: "Ελληνική Τράπεζα", link: "" },
        ],
      }),
    ]),
    page("/about", "Η εταιρεία", "Η ιστορία και η ομάδα της Πέτρος Κατασκευαστική.", [
      b("TextImage", {
        eyebrow: "Από το 2001",
        title: "Μια οικογενειακή εταιρεία με 25 χρόνια στη δουλειά",
        text: "Ο Πέτρος ξεκίνησε ως τεχνίτης. Σήμερα η εταιρεία έχει 40 ανθρώπους, αλλά κάθε έργο έχει ακόμα έναν υπεύθυνο που σηκώνει το τηλέφωνο.",
        bullets: [{ text: "Μέλος του Συλλόγου Εργοληπτών" }, { text: "Πιστοποίηση ISO 9001" }, { text: "Πλήρης ασφάλιση έργων" }],
        image: img("photo-1504307651254-35680f356dfd", 1200),
        imagePosition: "left",
      }),
      b("Team", {
        title: "Η ομάδα",
        columns: 3,
        background: "surface",
        members: [
          { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Πέτρος Ανδρέου", role: "Ιδρυτής", bio: "Πολιτικός μηχανικός, 30 χρόνια στις κατασκευές." },
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Γιάννης Πέτρου", role: "Υπεύθυνος έργων", bio: "Συντονίζει όλα τα εργοτάξια." },
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Ναταλία Κ.", role: "Αρχιτέκτονας", bio: "Σχεδιασμός ανακαινίσεων και εσωτερικών χώρων." },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Ζητήστε προσφορά για το έργο σας.", [
      b("Contact", {
        eyebrow: "Προσφορά",
        title: "Ζητήστε δωρεάν προσφορά",
        subtitle: "Περιγράψτε μας το έργο και θα σας καλέσουμε για δωρεάν αυτοψία.",
        address: "Βιομηχανική Περιοχή Στροβόλου, Λευκωσία",
        phone: "+357 22 515151",
        email: "info@petroskataskevastiki.cy",
        hours: "Δευ - Παρ: 07:30 - 17:00",
        formTitle: "Στοιχεία έργου",
        extraFields: [
          { label: "Τύπος έργου", type: "select", options: "Ανακαίνιση, Νέα κατασκευή, Ενεργειακή αναβάθμιση, Επαγγελματικός χώρος, Άλλο", required: "yes" },
          { label: "Περιοχή", type: "text", options: "", required: "yes" },
          { label: "Πότε θέλετε να ξεκινήσει", type: "select", options: "Άμεσα, Σε 1-3 μήνες, Σε πάνω από 3 μήνες", required: "no" },
        ],
        buttonLabel: "Ζητήστε προσφορά",
      }),
    ]),
  ],
};
