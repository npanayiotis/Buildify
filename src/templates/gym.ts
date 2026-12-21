import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("gym");

export const gym: Template = {
  id: "gym",
  name: "Γυμναστήριο & Fitness",
  category: "Γυμναστήριο",
  plan: "pro",
  description: "Δυναμικό template με πρόγραμμα μαθημάτων, συνδρομές και γυμναστές.",
  theme: {
    siteName: "Pulse Fitness",
    language: "el",
    announcement: {},
    whatsapp: "35799123456",
    brand: "#84cc16",
    accent: "#facc15",
    mode: "dark",
    headingFont: "Commissioner",
    bodyFont: "Inter",
    radius: "small",
    header: { style: "transparent", ctaLabel: "Δωρεάν δοκιμή", ctaLink: "/contact#booking" },
    footer: {
      tagline: "Προπόνηση για όλους, με τους καλύτερους γυμναστές της πόλης.",
      address: "Αρχιεπισκόπου Κυπριανού 102, Λεμεσός",
      phone: "+357 25 334455",
      email: "info@pulsefitness.cy",
      social: { instagram: "https://instagram.com", facebook: "https://facebook.com", tiktok: "https://tiktok.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Γυμναστήριο στη Λεμεσό με ομαδικά προγράμματα και personal training.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Γυμναστήριο · Λεμεσός",
        title: "Γίνε η πιο δυνατή εκδοχή του εαυτού σου",
        subtitle: "Σύγχρονος εξοπλισμός, 40+ ομαδικά μαθήματα την εβδομάδα και γυμναστές που νοιάζονται για την πρόοδό σου.",
        primaryLabel: "Δωρεάν πρώτη προπόνηση",
        primaryLink: "/contact",
        secondaryLabel: "Δες τις συνδρομές",
        secondaryLink: "/pricing",
        image: img("photo-1534438327276-14e5300c3a48"),
        height: "full",
        overlay: 55,
      }),
      b("Stats", {
        items: [
          { value: "1.200m²", label: "Χώρος" },
          { value: "40+", label: "Μαθήματα / εβδομάδα" },
          { value: "15", label: "Γυμναστές" },
          { value: "06-23", label: "Ανοιχτά κάθε μέρα" },
        ],
      }),
      b("Features", {
        eyebrow: "Προγράμματα",
        title: "Βρες τη δική σου προπόνηση",
        columns: 4,
        style: "cards",
        items: [
          { icon: "dumbbell", title: "Δύναμη", text: "Ελεύθερα βάρη και μηχανήματα τελευταίας γενιάς." },
          { icon: "flame", title: "HIIT", text: "Γρήγορες, έντονες προπονήσεις 45 λεπτών." },
          { icon: "activity", title: "Pilates & Yoga", text: "Ευλυγισία, ισορροπία και ηρεμία." },
          { icon: "users", title: "Personal training", text: "Πρόγραμμα φτιαγμένο αποκλειστικά για σένα." },
        ],
      }),
      b("TextImage", {
        eyebrow: "Personal training",
        title: "Αποτελέσματα με έναν γυμναστή στο πλευρό σου",
        text: "Αξιολόγηση, πρόγραμμα διατροφής και προπόνησης, και εβδομαδιαία παρακολούθηση της προόδου σου.",
        bullets: [{ text: "Αρχική αξιολόγηση σώματος" }, { text: "Εξατομικευμένο πρόγραμμα" }, { text: "Συμβουλές διατροφής" }],
        image: img("photo-1571019613454-1cb2f99b2d8b", 1200),
        imagePosition: "right",
        buttonLabel: "Κλείσε ραντεβού",
        buttonLink: "/contact",
        background: "surface",
      }),
      b("Schedule", {
        eyebrow: "Πρόγραμμα",
        title: "Ομαδικά μαθήματα",
        rows: [
          { day: "Δευτέρα", time: "07:00", name: "HIIT", info: "Μάριος" },
          { day: "Δευτέρα", time: "19:00", name: "Pilates", info: "Ελένη" },
          { day: "Τρίτη", time: "18:00", name: "Functional", info: "Αντρέας" },
          { day: "Τετάρτη", time: "07:00", name: "Spinning", info: "Μάριος" },
          { day: "Πέμπτη", time: "19:30", name: "Yoga", info: "Ελένη" },
          { day: "Σάββατο", time: "10:00", name: "Bootcamp", info: "Αντρέας" },
        ],
      }),
      b("Testimonials", {
        title: "Οι αθλητές μας",
        background: "surface",
        items: [
          { quote: "Έχασα 14 κιλά σε 6 μήνες και νιώθω καλύτερα από ποτέ.", name: "Δημήτρης Α.", role: "Μέλος 2 χρόνια", avatar: "", rating: 5 },
          { quote: "Τα ομαδικά είναι απίστευτα. Η ενέργεια σε παρασύρει!", name: "Κατερίνα Μ.", role: "Μέλος 1 χρόνο", avatar: "", rating: 5 },
          { quote: "Καθαρός χώρος, φιλικοί άνθρωποι, εξαιρετικοί γυμναστές.", name: "Στέλιος Ν.", role: "Μέλος 3 χρόνια", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Η πρώτη προπόνηση είναι δωρεάν",
        text: "Έλα να γνωρίσεις τον χώρο και τους γυμναστές μας, χωρίς καμία υποχρέωση.",
        buttonLabel: "Κλείσε τη δοκιμή σου",
        buttonLink: "/contact",
        background: "brand",
      }),
    ]),
    page("/pricing", "Συνδρομές", "Συνδρομές και τιμές του Pulse Fitness.", [
      b("Hero", { variant: "centered", eyebrow: "Συνδρομές", title: "Απλές τιμές, χωρίς κρυφές χρεώσεις", subtitle: "Χωρίς εγγραφή. Ακύρωση όποτε θέλεις.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Pricing", {
        title: "",
        plans: [
          { name: "Basic", price: "€39", period: "/ μήνα", description: "Ελεύθερη χρήση", features: "Πρόσβαση σε όλο τον εξοπλισμό\nΑποδυτήρια & ντους\nΕφαρμογή προόδου", highlighted: "no", buttonLabel: "Εγγραφή", buttonLink: "/contact" },
          { name: "Unlimited", price: "€59", period: "/ μήνα", description: "Το πιο δημοφιλές", features: "Όλα του Basic\nΑπεριόριστα ομαδικά\n1 αξιολόγηση τον μήνα", highlighted: "yes", buttonLabel: "Εγγραφή", buttonLink: "/contact" },
          { name: "Personal", price: "€149", period: "/ μήνα", description: "Με προσωπικό γυμναστή", features: "Όλα του Unlimited\n8 personal sessions\nΠρόγραμμα διατροφής", highlighted: "no", buttonLabel: "Εγγραφή", buttonLink: "/contact" },
        ],
      }),
      b("FAQ", {
        title: "Ερωτήσεις για τις συνδρομές",
        background: "surface",
        items: [
          { question: "Υπάρχει κόστος εγγραφής;", answer: "Όχι, πληρώνεις μόνο τη μηνιαία συνδρομή." },
          { question: "Μπορώ να παγώσω τη συνδρομή μου;", answer: "Ναι, έως 2 μήνες τον χρόνο, χωρίς χρέωση." },
          { question: "Υπάρχει φοιτητική έκπτωση;", answer: "Ναι, 20% με επίδειξη φοιτητικής ταυτότητας." },
        ],
      }),
    ]),
    page("/trainers", "Γυμναστές", "Η ομάδα γυμναστών του Pulse Fitness.", [
      b("Team", {
        eyebrow: "Η ομάδα",
        title: "Οι γυμναστές μας",
        subtitle: "Πιστοποιημένοι επαγγελματίες με πάθος για την άσκηση.",
        columns: 3,
        members: [
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Μάριος Κωνσταντίνου", role: "HIIT & Δύναμη", bio: "BSc Φυσικής Αγωγής, 8 χρόνια εμπειρίας." },
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Ελένη Σάββα", role: "Pilates & Yoga", bio: "Πιστοποιημένη εκπαιδεύτρια Pilates Reformer." },
          { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Αντρέας Λαμπράκης", role: "Functional & Bootcamp", bio: "Πρώην αθλητής στίβου." },
        ],
      }),
      b("Gallery", {
        title: "Ο χώρος μας",
        columns: 3,
        aspect: "landscape",
        background: "surface",
        images: [
          { url: img("photo-1534438327276-14e5300c3a48", 900), caption: "" },
          { url: img("photo-1571019613454-1cb2f99b2d8b", 900), caption: "" },
          { url: img("photo-1517836357463-d25dfeac3438", 900), caption: "" },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνήστε με το Pulse Fitness.", [
      b("BookingWidget", {
        eyebrow: "Δωρεάν δοκιμή",
        title: "Κλείσε τη δωρεάν προπόνησή σου",
        subtitle: "Διάλεξε μέρα και ώρα. Ένας γυμναστής θα σε περιμένει για ξενάγηση και πρώτη προπόνηση.",
        background: "default",
        anchor: "booking",
      }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Έχεις απορίες;",
        subtitle: "Γράψε μας και θα σου απαντήσουμε την ίδια μέρα.",
        background: "surface",
        address: "Αρχιεπισκόπου Κυπριανού 102, Λεμεσός",
        phone: "+357 25 334455",
        email: "info@pulsefitness.cy",
        hours: "Δευ - Παρ: 06:00 - 23:00\nΣάβ - Κυρ: 08:00 - 20:00",
        formTitle: "Στείλε μήνυμα",
        buttonLabel: "Αποστολή",
      }),
    ]),
    page("/schedule", "Πρόγραμμα", "Το εβδομαδιαίο πρόγραμμα των ομαδικών.", [
      b("Schedule", {
        eyebrow: "Ομαδικά",
        title: "Εβδομαδιαίο πρόγραμμα",
        subtitle: "Κλείστε θέση από την εφαρμογή ή στη ρεσεψιόν.",
        rows: [
          { day: "Δευτέρα", time: "07:00", name: "HIIT", info: "45' · Νίκος" },
          { day: "Δευτέρα", time: "19:00", name: "Pilates", info: "50' · Μαρία" },
          { day: "Τρίτη", time: "18:00", name: "Spinning", info: "45' · Άντρη" },
          { day: "Τετάρτη", time: "07:00", name: "Functional", info: "45' · Νίκος" },
          { day: "Τετάρτη", time: "20:00", name: "Yoga", info: "60' · Μαρία" },
          { day: "Πέμπτη", time: "18:00", name: "Boxing", info: "50' · Πέτρος" },
          { day: "Παρασκευή", time: "19:00", name: "HIIT", info: "45' · Άντρη" },
          { day: "Σάββατο", time: "10:00", name: "Bootcamp", info: "60' · Όλη η ομάδα" },
        ],
      }),
    ]),
    page("/faq", "Συχνές ερωτήσεις", "Απαντήσεις για συνδρομές και προπονήσεις.", [
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        items: [
          { question: "Υπάρχει δέσμευση στη συνδρομή;", answer: "Όχι στη μηνιαία. Οι ετήσιες έχουν έκπτωση 20%." },
          { question: "Μπορώ να κάνω δοκιμή;", answer: "Ναι, η πρώτη προπόνηση είναι δωρεάν." },
          { question: "Έχετε αποδυτήρια και ντους;", answer: "Ναι, με ντουλάπια και πετσέτες." },
          { question: "Παγώνει η συνδρομή;", answer: "Ναι, έως 2 μήνες τον χρόνο, για ταξίδι ή τραυματισμό." },
        ],
      }),
    ]),
  ],
  seed: {
    booking: {
      enabled: true,
      services: [
        { id: "trial", name: "Δωρεάν δοκιμαστική προπόνηση", duration: 60, price: "Δωρεάν" },
        { id: "pt", name: "Personal training", duration: 60, price: "€35" },
      ],
      hours: {
        "0": [["09:00", "18:00"]],
        "1": [["07:00", "21:00"]],
        "2": [["07:00", "21:00"]],
        "3": [["07:00", "21:00"]],
        "4": [["07:00", "21:00"]],
        "5": [["07:00", "21:00"]],
        "6": [["09:00", "18:00"]],
      },
      interval: 60,
      capacity: 3,
      maxPeople: 1,
      leadMinutes: 180,
      daysAhead: 21,
      autoConfirm: true,
    },
  },
};
