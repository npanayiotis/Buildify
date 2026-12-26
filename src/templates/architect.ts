import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("arc");

export const architect: Template = {
  id: "architect",
  name: "Αρχιτέκτονας & Μηχανικός",
  category: "Μηχανικοί",
  description: "Για αρχιτεκτονικά και τεχνικά γραφεία: υπηρεσίες, έργα, διαδικασία, ομάδα και αίτημα μελέτης.",
  plan: "basic",
  theme: {
    siteName: "Λάμπρου Αρχιτέκτονες",
    language: "el",
    announcement: {},
    brand: "#27272a",
    accent: "#c2410c",
    mode: "light",
    headingFont: "Manrope",
    bodyFont: "Inter",
    radius: "none",
    header: { style: "transparent", ctaLabel: "Συζητήστε το έργο σας", ctaLink: "/contact" },
    footer: {
      tagline: "Αρχιτεκτονικές μελέτες, άδειες και επίβλεψη έργων.",
      address: "Οδός Στασικράτους 20, Λευκωσία",
      phone: "+357 22 445566",
      email: "studio@lambrou-architects.cy",
      social: { instagram: "https://instagram.com", linkedin: "https://linkedin.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Αρχιτεκτονικό γραφείο στη Λευκωσία.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Αρχιτεκτονικό γραφείο",
        title: "Σχεδιάζουμε χώρους που ζουν μαζί σας",
        subtitle: "Κατοικίες, επαγγελματικοί χώροι και ανακαινίσεις, από την πρώτη ιδέα μέχρι την άδεια και την επίβλεψη.",
        primaryLabel: "Δείτε έργα",
        primaryLink: "/projects",
        secondaryLabel: "Επικοινωνία",
        secondaryLink: "/contact",
        image: img("photo-1600585154340-be6161a56a0c"),
        height: "tall",
        overlay: 45,
      }),
      b("Features", {
        eyebrow: "Υπηρεσίες",
        title: "Ό,τι χρειάζεται ένα έργο",
        columns: 3,
        style: "plain",
        items: [
          { icon: "pen", title: "Αρχιτεκτονική μελέτη", text: "Σχέδια, 3D απεικονίσεις, επιλογή υλικών." },
          { icon: "file", title: "Άδειες", text: "Πολεοδομική άδεια και άδεια οικοδομής." },
          { icon: "hardhat", title: "Επίβλεψη", text: "Παρακολούθηση της κατασκευής μέχρι την παράδοση." },
        ],
      }),
      b("Stats", { background: "dark", items: [{ value: "180+", label: "Ολοκληρωμένα έργα" }, { value: "15", label: "Χρόνια" }, { value: "6", label: "Βραβεία" }] }),
      b("CTA", { title: "Έχετε οικόπεδο ή χώρο για ανακαίνιση;", text: "Η πρώτη συνάντηση είναι δωρεάν.", buttonLabel: "Συζητήστε το έργο σας", buttonLink: "/contact", background: "brand" }),
    ]),
    page("/projects", "Έργα", "Επιλεγμένα έργα του γραφείου.", [
      b("BeforeAfter", { eyebrow: "Από τη μελέτη στο έργο", title: "Πριν και μετά", subtitle: "Σύρετε τη γραμμή για να δείτε πώς ένα σχέδιο γίνεται σπίτι.", items: [{ before: img("photo-1503387762-592deb58ef4e", 1200), after: img("photo-1600585154340-be6161a56a0c", 1200), caption: "Κατοικία στην Αγλαντζιά" }] }),
      b("Gallery", {
        eyebrow: "Έργα",
        title: "Επιλεγμένη δουλειά",
        columns: 2,
        aspect: "landscape",
        images: [
          { url: img("photo-1600585154340-be6161a56a0c", 1200), caption: "Κατοικία στην Αγλαντζιά" },
          { url: img("photo-1600596542815-ffad4c1539a9", 1200), caption: "Βίλα στην Πάφο" },
          { url: img("photo-1512917774080-9991f1c4c750", 1200), caption: "Μονοκατοικία με πισίνα" },
          { url: img("photo-1502672260266-1c1ef2d93688", 1200), caption: "Ανακαίνιση διαμερίσματος" },
          { url: img("photo-1497366216548-37526070297c", 1200), caption: "Γραφεία εταιρείας" },
          { url: img("photo-1503387762-592deb58ef4e", 1200), caption: "Μελέτη πολυκατοικίας" },
        ],
      }),
    ]),
    page("/services", "Υπηρεσίες", "Υπηρεσίες και διαδικασία.", [
      b("Cards", {
        eyebrow: "Υπηρεσίες",
        title: "Πώς μπορούμε να βοηθήσουμε",
        columns: 3,
        items: [
          { image: img("photo-1503387762-592deb58ef4e", 900), title: "Νέα κατοικία", text: "Από τη χωροθέτηση στο οικόπεδο μέχρι τα κατασκευαστικά σχέδια.", price: "", linkLabel: "Ρωτήστε μας", link: "/contact" },
          { image: img("photo-1502672260266-1c1ef2d93688", 900), title: "Ανακαίνιση", text: "Νέα διαρρύθμιση, φως και λειτουργικότητα σε υπάρχοντα χώρο.", price: "", linkLabel: "Ρωτήστε μας", link: "/contact" },
          { image: img("photo-1497366216548-37526070297c", 900), title: "Επαγγελματικοί χώροι", text: "Γραφεία, καταστήματα, εστιατόρια.", price: "", linkLabel: "Ρωτήστε μας", link: "/contact" },
        ],
      }),
      b("Steps", { title: "Η διαδικασία", columns: 4, background: "surface", steps: [{ title: "Γνωριμία", text: "Ακούμε τι χρειάζεστε και βλέπουμε τον χώρο." }, { title: "Προμελέτη", text: "Πρώτες ιδέες και εκτίμηση κόστους." }, { title: "Μελέτη & άδειες", text: "Τελικά σχέδια και υποβολή για άδειες." }, { title: "Επίβλεψη", text: "Μέχρι να πάρετε τα κλειδιά." }] }),
      b("FAQ", { title: "Συχνές ερωτήσεις", items: [{ question: "Πόσο διαρκεί η έκδοση άδειας;", answer: "Συνήθως 3 έως 6 μήνες, ανάλογα με τον δήμο και το έργο." }, { question: "Πώς χρεώνετε;", answer: "Με ποσοστό επί του κόστους κατασκευής ή σταθερή αμοιβή, που συμφωνείται γραπτώς." }] }),
    ]),
    page("/about", "Το γραφείο", "Η ομάδα του γραφείου.", [
      b("TextImage", { eyebrow: "Το γραφείο", title: "Απλότητα, φως και σεβασμός στον τόπο", text: "Ιδρύσαμε το γραφείο το 2010 με μια ιδέα: σπίτια που δένουν με το κλίμα και τον τρόπο ζωής της Κύπρου.", image: img("photo-1600880292203-757bb62b4baf", 1200), imagePosition: "left", buttonLabel: "", buttonLink: "" }),
      b("Team", { title: "Η ομάδα", columns: 3, members: [{ photo: img("photo-1507003211169-0a1dd7228f2d", 700), name: "Αλέξης Λάμπρου", role: "Αρχιτέκτονας, ιδρυτής", bio: "Μέλος ΕΤΕΚ, MArch Bartlett." }, { photo: img("photo-1544005313-94ddf0286df2", 700), name: "Δήμητρα Λάμπρου", role: "Αρχιτέκτονας εσωτερικών χώρων", bio: "Ανακαινίσεις και επαγγελματικοί χώροι." }, { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Στέλιος Ηλία", role: "Πολιτικός μηχανικός", bio: "Στατικές μελέτες και επίβλεψη." }] }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνήστε με το γραφείο.", [
      b("Contact", { eyebrow: "Επικοινωνία", title: "Πείτε μας για το έργο σας", subtitle: "Σας απαντάμε μέσα σε δύο εργάσιμες.", address: "Οδός Στασικράτους 20, Λευκωσία", phone: "+357 22 445566", email: "studio@lambrou-architects.cy", hours: "Δευ - Παρ: 09:00 - 18:00", extraFields: [{ label: "Είδος έργου", type: "select", options: "Νέα κατοικία, Ανακαίνιση, Επαγγελματικός χώρος, Άλλο", required: "yes" }, { label: "Περιοχή", type: "text", options: "", required: "no" }] }),
    ]),
  ],
};
