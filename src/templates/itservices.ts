import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("its");

export const itservices: Template = {
  id: "itservices",
  name: "IT & Ψηφιακές υπηρεσίες",
  category: "Τεχνολογία",
  description: "Για εταιρείες IT, τεχνικής υποστήριξης και web: υπηρεσίες, συμβόλαια υποστήριξης, πελάτες και αίτημα βοήθειας.",
  plan: "basic",
  theme: {
    siteName: "Nexus IT Solutions",
    language: "el",
    announcement: {},
    brand: "#2563eb",
    accent: "#06b6d4",
    mode: "dark",
    headingFont: "Manrope",
    bodyFont: "Inter",
    radius: "medium",
    header: { style: "solid", ctaLabel: "Ζητήστε βοήθεια", ctaLink: "/contact" },
    footer: {
      tagline: "Τεχνική υποστήριξη, δίκτυα και cloud για μικρές επιχειρήσεις.",
      address: "Οδός Γρίβα Διγενή 60, Λευκωσία",
      phone: "+357 22 778899",
      email: "support@nexus-it.cy",
      social: { linkedin: "https://linkedin.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Υπηρεσίες IT για επιχειρήσεις.", [
      b("Hero", {
        variant: "centered",
        eyebrow: "IT για μικρές επιχειρήσεις",
        title: "Η τεχνολογία σας να δουλεύει, χωρίς να το σκέφτεστε",
        subtitle: "Υποστήριξη υπολογιστών, δίκτυα, email, backup και ασφάλεια, με σταθερή μηνιαία τιμή.",
        primaryLabel: "Δείτε τα πακέτα",
        primaryLink: "/pricing",
        secondaryLabel: "Ζητήστε βοήθεια",
        secondaryLink: "/contact",
        height: "tall",
      }),
      b("Features", {
        columns: 3,
        style: "cards",
        items: [
          { icon: "laptop", title: "Υποστήριξη χρηστών", text: "Απομακρυσμένα ή στον χώρο σας, την ίδια μέρα." },
          { icon: "wifi", title: "Δίκτυα & Wi-Fi", text: "Γρήγορο, ασφαλές δίκτυο σε όλο τον χώρο." },
          { icon: "shield", title: "Κυβερνοασφάλεια", text: "Antivirus, firewall, εκπαίδευση προσωπικού." },
          { icon: "globe", title: "Email & cloud", text: "Microsoft 365, Google Workspace, μεταφορές." },
          { icon: "file", title: "Backup", text: "Αυτόματα αντίγραφα και δοκιμή επαναφοράς." },
          { icon: "zap", title: "Ιστοσελίδες", text: "Σχεδιασμός, φιλοξενία και συντήρηση." },
        ],
      }),
      b("Stats", { background: "brand", items: [{ value: "15'", label: "Μέσος χρόνος απόκρισης" }, { value: "140+", label: "Επιχειρήσεις" }, { value: "99,9%", label: "Διαθεσιμότητα" }] }),
      b("Testimonials", { title: "Τι λένε οι πελάτες", items: [{ quote: "Από τότε που αναλάβανε, δεν ξανασταμάτησε το δίκτυο.", name: "Ιατρείο Κωνσταντίνου", role: "Υγεία", avatar: "", rating: 5 }, { quote: "Γρήγοροι και εξηγούν τα πάντα απλά.", name: "Λογιστικό Ιωάννου", role: "Λογιστικά", avatar: "", rating: 5 }] }),
    ]),
    page("/services", "Υπηρεσίες", "Αναλυτικά οι υπηρεσίες μας.", [
      b("Cards", {
        eyebrow: "Υπηρεσίες",
        title: "Τι κάνουμε",
        columns: 3,
        items: [
          { image: img("photo-1517694712202-14dd9538aa97", 900), title: "Managed IT", text: "Αναλαμβάνουμε όλη την τεχνολογία σας με μηνιαίο συμβόλαιο.", price: "", linkLabel: "Πακέτα", link: "/pricing" },
          { image: img("photo-1460925895917-afdab827c52f", 900), title: "Microsoft 365", text: "Εγκατάσταση, άδειες, μεταφορά email.", price: "από €150", linkLabel: "Ρωτήστε μας", link: "/contact" },
          { image: img("photo-1497366216548-37526070297c", 900), title: "Δίκτυα γραφείου", text: "Καλωδίωση, Wi-Fi, VPN για εργασία από το σπίτι.", price: "από €350", linkLabel: "Ρωτήστε μας", link: "/contact" },
        ],
      }),
      b("FAQ", { title: "Συχνές ερωτήσεις", background: "surface", items: [{ question: "Δουλεύετε και εκτός ωραρίου;", answer: "Ναι, στα πακέτα Business και Premium, για επείγοντα." }, { question: "Χρειάζεται να έχουμε δικό μας server;", answer: "Όχι απαραίτητα. Τις περισσότερες φορές το cloud είναι φθηνότερο και ασφαλέστερο." }] }),
    ]),
    page("/pricing", "Πακέτα", "Μηνιαία πακέτα υποστήριξης.", [
      b("Pricing", {
        eyebrow: "Συμβόλαια υποστήριξης",
        title: "Σταθερή τιμή ανά υπολογιστή",
        subtitle: "Τιμές χωρίς ΦΠΑ, ελάχιστο 3 υπολογιστές.",
        plans: [
          { name: "Basic", price: "€19", period: "/ υπολογιστή / μήνα", description: "Απομακρυσμένη υποστήριξη.", features: "Υποστήριξη Δευ-Παρ\nAntivirus\nΕνημερώσεις", highlighted: "no", buttonLabel: "Ξεκινήστε", buttonLink: "/contact" },
          { name: "Business", price: "€35", period: "/ υπολογιστή / μήνα", description: "Το πιο δημοφιλές.", features: "Όλα του Basic\nΕπισκέψεις στον χώρο\nBackup στο cloud\nΕπείγοντα εκτός ωραρίου", highlighted: "yes", buttonLabel: "Ξεκινήστε", buttonLink: "/contact" },
          { name: "Premium", price: "€55", period: "/ υπολογιστή / μήνα", description: "Πλήρης διαχείριση.", features: "Όλα του Business\nΔιαχείριση servers\nΕκπαίδευση ασφάλειας\nΜηνιαία αναφορά", highlighted: "no", buttonLabel: "Ξεκινήστε", buttonLink: "/contact" },
        ],
      }),
    ]),
    page("/about", "Η εταιρεία", "Ποιοι είμαστε.", [
      b("TextImage", { eyebrow: "Η εταιρεία", title: "Τεχνικοί που μιλάνε τη γλώσσα σας", text: "Από το 2012 στηρίζουμε μικρές επιχειρήσεις στην Κύπρο. Χωρίς δυσνόητους όρους, με λύσεις που κοστίζουν όσο πρέπει.", image: img("photo-1522071820081-009f0129c71c", 1200), imagePosition: "right", buttonLabel: "", buttonLink: "" }),
      b("Steps", { title: "Πώς ξεκινάμε", columns: 3, background: "surface", steps: [{ title: "Δωρεάν έλεγχος", text: "Καταγράφουμε υπολογιστές, δίκτυο και κινδύνους." }, { title: "Πρόταση", text: "Ξεκάθαρο πλάνο και σταθερή τιμή." }, { title: "Αναλαμβάνουμε", text: "Εσείς ασχολείστε με τη δουλειά σας." }] }),
    ]),
    page("/contact", "Επικοινωνία", "Ζητήστε βοήθεια ή προσφορά.", [
      b("Contact", { eyebrow: "Επικοινωνία", title: "Πώς μπορούμε να βοηθήσουμε;", subtitle: "Για επείγον πρόβλημα, καλέστε μας.", address: "Οδός Γρίβα Διγενή 60, Λευκωσία", phone: "+357 22 778899", email: "support@nexus-it.cy", hours: "Δευ - Παρ: 08:00 - 18:00", extraFields: [{ label: "Θέμα", type: "select", options: "Τεχνικό πρόβλημα, Προσφορά, Ιστοσελίδα, Άλλο", required: "yes" }, { label: "Αριθμός υπολογιστών", type: "number", options: "", required: "no" }] }),
    ]),
  ],
};
