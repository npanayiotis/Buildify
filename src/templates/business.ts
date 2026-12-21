import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("biz");

export const business: Template = {
  id: "business",
  name: "Επιχείρηση & Υπηρεσίες",
  category: "Επιχείρηση / Υπηρεσίες",
  description: "Καθαρό, επαγγελματικό template για εταιρείες, συμβούλους και τεχνικές υπηρεσίες.",
  theme: {
    siteName: "Nova Consulting",
    language: "el",
    announcement: {},
    brand: "#2563eb",
    accent: "#10b981",
    mode: "light",
    headingFont: "Manrope",
    bodyFont: "Inter",
    radius: "medium",
    header: { style: "solid", ctaLabel: "Δωρεάν συνάντηση", ctaLink: "/contact" },
    footer: {
      tagline: "Βοηθάμε μικρές και μεσαίες επιχειρήσεις να μεγαλώσουν με σωστή στρατηγική.",
      address: "Λεωφόρος Μακαρίου 45, Λευκωσία",
      phone: "+357 22 765432",
      email: "hello@novaconsulting.cy",
      social: { linkedin: "https://linkedin.com", facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Συμβουλευτικές υπηρεσίες για επιχειρήσεις στην Κύπρο.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Συμβουλευτική επιχειρήσεων",
        title: "Η επιχείρησή σας αξίζει να μεγαλώσει. Εμείς ξέρουμε πώς.",
        subtitle: "Στρατηγική, οικονομική διαχείριση και ψηφιακός μετασχηματισμός για επιχειρήσεις που θέλουν αποτελέσματα, όχι θεωρίες.",
        primaryLabel: "Κλείστε δωρεάν συνάντηση",
        primaryLink: "/contact",
        secondaryLabel: "Οι υπηρεσίες μας",
        secondaryLink: "/services",
        image: img("photo-1522071820081-009f0129c71c", 1200),
        height: "tall",
      }),
      b("Stats", {
        items: [
          { value: "250+", label: "Πελάτες" },
          { value: "12", label: "Χρόνια εμπειρίας" },
          { value: "€40M", label: "Χρηματοδοτήσεις" },
          { value: "98%", label: "Ικανοποίηση" },
        ],
      }),
      b("Features", {
        eyebrow: "Τι κάνουμε",
        title: "Λύσεις για κάθε στάδιο της επιχείρησης",
        subtitle: "Από την πρώτη ιδέα μέχρι την επέκταση σε νέες αγορές.",
        columns: 3,
        style: "cards",
        items: [
          { icon: "target", title: "Στρατηγική", text: "Ξεκάθαρο πλάνο ανάπτυξης με μετρήσιμους στόχους." },
          { icon: "trending", title: "Οικονομικά", text: "Budget, ταμειακές ροές και προετοιμασία για χρηματοδότηση." },
          { icon: "rocket", title: "Ψηφιακός μετασχηματισμός", text: "Εργαλεία και διαδικασίες που σας γλιτώνουν χρόνο." },
          { icon: "users", title: "Ομάδα & HR", text: "Οργανόγραμμα, προσλήψεις και εκπαίδευση προσωπικού." },
          { icon: "file", title: "Επιδοτήσεις", text: "Εντοπίζουμε και υποβάλλουμε για ευρωπαϊκά προγράμματα." },
          { icon: "handshake", title: "Συνεργασίες", text: "Σας φέρνουμε σε επαφή με τους σωστούς συνεργάτες." },
        ],
      }),
      b("TextImage", {
        eyebrow: "Πώς δουλεύουμε",
        title: "Απλή διαδικασία, πραγματικά αποτελέσματα",
        text: "Ξεκινάμε με μια δωρεάν συνάντηση για να καταλάβουμε την επιχείρησή σας. Μετά σας παρουσιάζουμε ένα συγκεκριμένο πλάνο με κόστος και χρονοδιάγραμμα.",
        bullets: [{ text: "Δωρεάν πρώτη συνάντηση" }, { text: "Σαφές πλάνο σε 7 ημέρες" }, { text: "Μηνιαία αναφορά προόδου" }],
        image: img("photo-1556761175-b413da4baf72", 1200),
        imagePosition: "left",
        background: "surface",
      }),
      b("Testimonials", {
        eyebrow: "Αποτελέσματα",
        title: "Οι πελάτες μας μιλούν",
        background: "default",
        items: [
          { quote: "Μέσα σε έναν χρόνο διπλασιάσαμε τον τζίρο μας. Η Nova μας έδωσε ξεκάθαρη κατεύθυνση.", name: "Κώστας Αντωνίου", role: "CEO, Antoniou Foods", avatar: img("photo-1472099645785-5658abf4ff4e", 200), rating: 5 },
          { quote: "Πήραμε επιδότηση €180.000 χωρίς κανένα άγχος. Επαγγελματίες σε όλα.", name: "Άννα Λοΐζου", role: "Ιδρύτρια, Loizou Design", avatar: img("photo-1438761681033-6461ffad8d80", 200), rating: 5 },
          { quote: "Οργάνωσαν όλη την ομάδα μας και τις διαδικασίες. Τους εμπιστευόμαστε πλήρως.", name: "Πέτρος Χαραλάμπους", role: "Διευθυντής, PH Logistics", avatar: img("photo-1507003211169-0a1dd7228f2d", 200), rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Ας μιλήσουμε για την επιχείρησή σας",
        text: "30 λεπτά, χωρίς υποχρέωση. Θα φύγετε με τουλάχιστον μία ιδέα που μπορείτε να εφαρμόσετε αύριο.",
        buttonLabel: "Κλείστε συνάντηση",
        buttonLink: "/contact",
        background: "brand",
      }),
    ]),
    page("/services", "Υπηρεσίες", "Οι υπηρεσίες της Nova Consulting.", [
      b("Hero", {
        variant: "centered",
        eyebrow: "Υπηρεσίες",
        title: "Ό,τι χρειάζεται η επιχείρησή σας, σε ένα σημείο",
        subtitle: "Επιλέξτε μία υπηρεσία ή ένα ολοκληρωμένο πακέτο.",
        primaryLabel: "Ζητήστε προσφορά",
        primaryLink: "/contact",
        secondaryLabel: "",
        height: "normal",
      }),
      b("Cards", {
        title: "",
        columns: 3,
        items: [
          { image: img("photo-1497366216548-37526070297c", 900), title: "Επιχειρηματικό πλάνο", text: "Ανάλυση αγοράς, οικονομικές προβλέψεις και στρατηγική εισόδου.", price: "από €900", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1556761175-b413da4baf72", 900), title: "Οικονομική διαχείριση", text: "Μηνιαία παρακολούθηση, budget και αναφορές για τη διοίκηση.", price: "από €350/μήνα", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
          { image: img("photo-1600880292203-757bb62b4baf", 900), title: "Επιδοτήσεις", text: "Εντοπισμός προγραμμάτων, φάκελος υποβολής και παρακολούθηση.", price: "με επιτυχία", linkLabel: "Ενδιαφέρομαι", link: "/contact" },
        ],
      }),
      b("Pricing", {
        eyebrow: "Πακέτα",
        title: "Συνεργασία με μηνιαία συνδρομή",
        background: "surface",
        plans: [
          { name: "Start", price: "€350", period: "/ μήνα", description: "Για νέες επιχειρήσεις", features: "Μηνιαία συνάντηση\nΟικονομική αναφορά\nΥποστήριξη μέσω email", highlighted: "no", buttonLabel: "Επιλογή", buttonLink: "/contact" },
          { name: "Growth", price: "€750", period: "/ μήνα", description: "Το πιο δημοφιλές", features: "Εβδομαδιαία συνάντηση\nΣτρατηγικό πλάνο\nΟικονομική διαχείριση\nΠροτεραιότητα στην υποστήριξη", highlighted: "yes", buttonLabel: "Επιλογή", buttonLink: "/contact" },
          { name: "Enterprise", price: "Κατόπιν", period: "συνεννόησης", description: "Για μεγάλες ομάδες", features: "Αφιερωμένος σύμβουλος\nΠλήρης υποστήριξη\nΕκπαίδευση ομάδας", highlighted: "no", buttonLabel: "Επικοινωνία", buttonLink: "/contact" },
        ],
      }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        items: [
          { question: "Υπάρχει δέσμευση χρόνου;", answer: "Όχι. Οι μηνιαίες συνεργασίες σταματούν όποτε θέλετε, με ειδοποίηση ενός μήνα." },
          { question: "Δουλεύετε και εκτός Λευκωσίας;", answer: "Ναι, εξυπηρετούμε πελάτες σε όλη την Κύπρο, δια ζώσης και online." },
          { question: "Πόσο γρήγορα βλέπω αποτελέσματα;", answer: "Τα πρώτα μετρήσιμα αποτελέσματα φαίνονται συνήθως μέσα σε 2-3 μήνες." },
        ],
      }),
    ]),
    page("/about", "Η ομάδα", "Γνωρίστε την ομάδα της Nova Consulting.", [
      b("TextBlock", {
        title: "Ποιοι είμαστε",
        text: "Η Nova ιδρύθηκε το 2013 από τρεις συμβούλους με εμπειρία σε μεγάλες εταιρείες της Ευρώπης. Θέλαμε να φέρουμε την ίδια ποιότητα συμβουλευτικής στις μικρές και μεσαίες επιχειρήσεις της Κύπρου, με τιμές που μπορούν να αντέξουν.",
        align: "center",
      }),
      b("Team", {
        title: "Η ομάδα μας",
        columns: 4,
        members: [
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Χρίστος Νικολάου", role: "Managing Partner", bio: "" },
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Ελένη Παπαδοπούλου", role: "Οικονομική σύμβουλος", bio: "" },
          { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Μάριος Ιωάννου", role: "Ψηφιακή στρατηγική", bio: "" },
          { photo: img("photo-1534528741775-53994a69daeb", 700), name: "Σοφία Κυριάκου", role: "Επιδοτήσεις", bio: "" },
        ],
      }),
      b("CTA", { title: "Θέλετε να δουλέψουμε μαζί;", text: "", buttonLabel: "Επικοινωνία", buttonLink: "/contact", background: "dark" }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνήστε με τη Nova Consulting.", [
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Κλείστε μια δωρεάν συνάντηση",
        subtitle: "Συμπληρώστε τη φόρμα και θα σας καλέσουμε μέσα σε μία εργάσιμη ημέρα.",
        address: "Λεωφόρος Μακαρίου 45, Λευκωσία",
        phone: "+357 22 765432",
        email: "hello@novaconsulting.cy",
        hours: "Δευ - Παρ: 09:00 - 18:00",
      }),
    ]),
    page("/pricing", "Πακέτα", "Πακέτα συνεργασίας και τιμές.", [
      b("Pricing", {
        eyebrow: "Πακέτα",
        title: "Ξεκάθαρες τιμές, χωρίς εκπλήξεις",
        subtitle: "Τιμές χωρίς ΦΠΑ. Προσαρμόζουμε κάθε πακέτο στις ανάγκες σας.",
        plans: [
          { name: "Βασικό", price: "€290", period: "/ μήνα", description: "Για μικρές επιχειρήσεις που ξεκινούν.", features: "Μηνιαία συνάντηση\nΑναφορά αποτελεσμάτων\nΥποστήριξη με email", highlighted: "no", buttonLabel: "Ξεκινήστε", buttonLink: "/contact" },
          { name: "Ανάπτυξη", price: "€590", period: "/ μήνα", description: "Το πιο δημοφιλές.", features: "Δύο συναντήσεις τον μήνα\nΣτρατηγική και υλοποίηση\nΤηλεφωνική υποστήριξη", highlighted: "yes", buttonLabel: "Ξεκινήστε", buttonLink: "/contact" },
          { name: "Ολοκληρωμένο", price: "Κατόπιν συζήτησης", period: "", description: "Για μεγαλύτερες ομάδες.", features: "Αφοσιωμένος σύμβουλος\nΕβδομαδιαία παρακολούθηση\nΠροτεραιότητα", highlighted: "no", buttonLabel: "Επικοινωνία", buttonLink: "/contact" },
        ],
      }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        background: "surface",
        items: [
          { question: "Υπάρχει δέσμευση;", answer: "Όχι, η συνεργασία είναι μηνιαία και σταματά όποτε θέλετε." },
          { question: "Πώς ξεκινάμε;", answer: "Με μια δωρεάν γνωριμία 30 λεπτών, για να καταλάβουμε τι χρειάζεστε." },
        ],
      }),
    ]),
  ],
};
