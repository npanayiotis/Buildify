import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("med");

export const medical: Template = {
  id: "medical",
  name: "Ιατρείο & Κλινική",
  category: "Ιατρείο",
  description: "Φιλικό και αξιόπιστο template για ιατρεία, οδοντιατρεία και φυσιοθεραπευτήρια.",
  theme: {
    siteName: "Ιατρείο Δρ. Σοφίας Ανδρέου",
    language: "el",
    announcement: {},
    brand: "#0d9488",
    accent: "#0ea5e9",
    mode: "light",
    headingFont: "Manrope",
    bodyFont: "Open Sans",
    radius: "large",
    header: { style: "solid", ctaLabel: "Κλείστε ραντεβού", ctaLink: "/contact" },
    footer: {
      tagline: "Παθολόγος - Οικογενειακή ιατρός. Φροντίδα με προσοχή και χρόνο για εσάς.",
      address: "Γρίβα Διγενή 18, Λευκωσία",
      phone: "+357 22 445566",
      email: "info@dr-andreou.cy",
      social: { facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Παθολόγος - οικογενειακή ιατρός στη Λευκωσία.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Παθολόγος · Οικογενειακή ιατρός",
        title: "Η υγεία σας, στα χέρια κάποιου που σας ακούει",
        subtitle: "Προληπτικός έλεγχος, διάγνωση και παρακολούθηση για όλη την οικογένεια. Συμβεβλημένη με το ΓεΣΥ.",
        primaryLabel: "Κλείστε ραντεβού",
        primaryLink: "/contact",
        secondaryLabel: "Υπηρεσίες",
        secondaryLink: "/services",
        image: img("photo-1576091160399-112ba8d25d1d", 1200),
        height: "tall",
      }),
      b("Features", {
        columns: 4,
        style: "plain",
        title: "",
        items: [
          { icon: "shield", title: "Συμβεβλημένη ΓεΣΥ", text: "Χωρίς επιπλέον χρέωση για δικαιούχους." },
          { icon: "clock", title: "Χωρίς αναμονή", text: "Ραντεβού στην ώρα τους." },
          { icon: "heartPulse", title: "Πλήρης έλεγχος", text: "Καρδιογράφημα και εξετάσεις στο ιατρείο." },
          { icon: "phone", title: "Κατ' οίκον επισκέψεις", text: "Για ηλικιωμένους και ασθενείς." },
        ],
      }),
      b("TextImage", {
        eyebrow: "Η ιατρός",
        title: "Δρ. Σοφία Ανδρέου",
        text: "Απόφοιτος της Ιατρικής Σχολής Αθηνών με ειδίκευση στην Παθολογία στο Λονδίνο. Με 15 χρόνια εμπειρίας σε νοσοκομεία της Κύπρου και του εξωτερικού, πιστεύει ότι η καλή ιατρική ξεκινά με την καλή επικοινωνία.",
        bullets: [{ text: "Μέλος του Παγκύπριου Ιατρικού Συλλόγου" }, { text: "Ειδίκευση στο King's College Hospital" }, { text: "Ελληνικά, Αγγλικά, Γαλλικά" }],
        image: img("photo-1494790108377-be9c29b29330", 1000),
        imagePosition: "left",
        background: "surface",
        buttonLabel: "Περισσότερα",
        buttonLink: "/about",
      }),
      b("Cards", {
        eyebrow: "Υπηρεσίες",
        title: "Πώς μπορούμε να βοηθήσουμε",
        columns: 3,
        items: [
          { image: img("photo-1505751172876-fa1923c5c528", 900), title: "Προληπτικός έλεγχος", text: "Ετήσιο check-up προσαρμοσμένο στην ηλικία και το ιστορικό σας.", price: "", linkLabel: "", link: "" },
          { image: img("photo-1519494026892-80bbd2d6fd0d", 900), title: "Χρόνια νοσήματα", text: "Παρακολούθηση διαβήτη, υπέρτασης και χοληστερίνης.", price: "", linkLabel: "", link: "" },
          { image: img("photo-1576091160399-112ba8d25d1d", 900), title: "Εμβολιασμοί", text: "Εμβόλια ενηλίκων και ταξιδιωτικά εμβόλια.", price: "", linkLabel: "", link: "" },
        ],
      }),
      b("Testimonials", {
        title: "Τι λένε οι ασθενείς μας",
        background: "surface",
        items: [
          { quote: "Η γιατρός αφιερώνει πραγματικά χρόνο. Νιώθεις ότι σε ακούει.", name: "Γεωργία Π.", role: "", avatar: "", rating: 5 },
          { quote: "Άψογη οργάνωση, κανένα περιμένει. Πολύ ευγενικό προσωπικό.", name: "Λάμπρος Κ.", role: "", avatar: "", rating: 5 },
          { quote: "Παρακολουθεί όλη μας την οικογένεια εδώ και χρόνια. Την εμπιστευόμαστε απόλυτα.", name: "Οικογένεια Ιωάννου", role: "", avatar: "", rating: 5 },
        ],
      }),
      b("Hours", {
        title: "Ώρες ιατρείου",
        note: "Για επείγοντα εκτός ωραρίου καλέστε 1400.",
        rows: [
          { day: "Δευτέρα, Τετάρτη, Παρασκευή", hours: "08:30 - 13:30" },
          { day: "Τρίτη, Πέμπτη", hours: "15:30 - 19:30" },
          { day: "Σάββατο - Κυριακή", hours: "Κλειστά" },
        ],
        background: "default",
      }),
      b("CTA", { title: "Κλείστε το ραντεβού σας σήμερα", text: "Τηλεφωνικά ή online, σε λιγότερο από ένα λεπτό.", buttonLabel: "Κλείστε ραντεβού", buttonLink: "/contact", background: "brand" }),
    ]),
    page("/services", "Υπηρεσίες", "Ιατρικές υπηρεσίες του ιατρείου.", [
      b("Hero", { variant: "centered", eyebrow: "Υπηρεσίες", title: "Ολοκληρωμένη φροντίδα υγείας", subtitle: "Από την πρόληψη μέχρι τη θεραπεία.", primaryLabel: "Κλείστε ραντεβού", primaryLink: "/contact", secondaryLabel: "", height: "normal" }),
      b("Features", {
        columns: 3,
        style: "cards",
        title: "",
        items: [
          { icon: "stethoscope", title: "Γενική παθολογία", text: "Διάγνωση και θεραπεία παθήσεων ενηλίκων." },
          { icon: "heartPulse", title: "Καρδιογράφημα", text: "Άμεσο ηλεκτροκαρδιογράφημα στο ιατρείο." },
          { icon: "microscope", title: "Αιματολογικές", text: "Αιμοληψία στο ιατρείο, αποτελέσματα σε 24 ώρες." },
          { icon: "syringe", title: "Εμβόλια", text: "Γρίπη, τέτανος, ηπατίτιδα και ταξιδιωτικά." },
          { icon: "pill", title: "Συνταγογράφηση", text: "Επανέκδοση συνταγών για χρόνια φάρμακα." },
          { icon: "file", title: "Πιστοποιητικά", text: "Ιατρικά πιστοποιητικά για εργασία και αθλητισμό." },
        ],
      }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        background: "surface",
        items: [
          { question: "Δέχεστε ασθενείς ΓεΣΥ;", answer: "Ναι, η ιατρός είναι συμβεβλημένη προσωπική ιατρός με το ΓεΣΥ." },
          { question: "Χρειάζεται ραντεβού;", answer: "Ναι, για να αποφεύγεται η αναμονή. Για επείγοντα θα σας εξυπηρετήσουμε την ίδια μέρα." },
          { question: "Πρέπει να είμαι νηστικός για εξετάσεις αίματος;", answer: "Για τις περισσότερες εξετάσεις χρειάζονται 8-12 ώρες νηστείας. Θα σας ενημερώσουμε κατά το ραντεβού." },
        ],
      }),
    ]),
    page("/about", "Η ιατρός", "Βιογραφικό της Δρ. Σοφίας Ανδρέου.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Η ιατρός",
        title: "Δρ. Σοφία Ανδρέου, MD",
        subtitle: "Ειδικός Παθολόγος με 15 χρόνια εμπειρίας.",
        primaryLabel: "Κλείστε ραντεβού",
        primaryLink: "/contact",
        secondaryLabel: "",
        image: img("photo-1494790108377-be9c29b29330", 1000),
        height: "normal",
      }),
      b("TextBlock", {
        title: "Σπουδές & εμπειρία",
        text: "2004 - 2010: Ιατρική Σχολή, Εθνικό και Καποδιστριακό Πανεπιστήμιο Αθηνών\n2011 - 2016: Ειδίκευση στην Παθολογία, King's College Hospital, Λονδίνο\n2016 - 2021: Παθολογική Κλινική, Γενικό Νοσοκομείο Λευκωσίας\n2021 - σήμερα: Ιδιωτικό ιατρείο, Λευκωσία",
        background: "surface",
      }),
    ]),
    page("/contact", "Ραντεβού", "Κλείστε ραντεβού στο ιατρείο.", [
      b("Contact", {
        eyebrow: "Ραντεβού",
        title: "Κλείστε ραντεβού",
        subtitle: "Στείλτε μας το αίτημά σας και θα σας καλέσουμε για επιβεβαίωση.",
        address: "Γρίβα Διγενή 18, Λευκωσία",
        phone: "+357 22 445566",
        email: "info@dr-andreou.cy",
        hours: "Δευ, Τετ, Παρ: 08:30 - 13:30\nΤρι, Πεμ: 15:30 - 19:30",
        formTitle: "Αίτημα ραντεβού",
        buttonLabel: "Αποστολή",
      }),
    ]),
  ],
};
