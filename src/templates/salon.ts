import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("salon");

export const salon: Template = {
  id: "salon",
  name: "Κομμωτήριο & Ομορφιά",
  category: "Ομορφιά",
  description: "Κομψό template για κομμωτήριο, κουρείο ή κέντρο αισθητικής, με online κρατήσεις και τιμοκατάλογο.",
  plan: "pro",
  theme: {
    siteName: "Studio Αλίκη",
    language: "el",
    announcement: { text: "Κλείστε ραντεβού online, 24 ώρες το 24ωρο", link: "/booking" },
    whatsapp: "35799887766",
    brand: "#be185d",
    accent: "#f9a8d4",
    mode: "light",
    headingFont: "EB Garamond",
    bodyFont: "Manrope",
    radius: "large",
    header: { style: "transparent", ctaLabel: "Κλείστε ραντεβού", ctaLink: "/booking" },
    footer: {
      tagline: "Μαλλιά, νύχια και περιποίηση, με ανθρώπους που σας ακούνε.",
      address: "Γλάδστωνος 18, Λεμεσός",
      phone: "+357 25 101010",
      email: "hello@studioaliki.cy",
      social: { instagram: "https://instagram.com", facebook: "https://facebook.com", tiktok: "https://tiktok.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Κομμωτήριο και κέντρο ομορφιάς στη Λεμεσό με online κρατήσεις.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Κομμωτήριο · Λεμεσός",
        title: "Τα μαλλιά που ονειρεύεστε, χωρίς αναμονή",
        subtitle: "Κούρεμα, χρώμα και περιποίηση από έμπειρους stylists. Διαλέξτε ώρα online και ελάτε.",
        primaryLabel: "Κλείστε ραντεβού",
        primaryLink: "/booking",
        secondaryLabel: "Τιμοκατάλογος",
        secondaryLink: "/services",
        image: img("photo-1560066984-138dadb4c035"),
        height: "full",
        overlay: 45,
      }),
      b("Features", {
        eyebrow: "Υπηρεσίες",
        title: "Όλα όσα χρειάζεστε, σε ένα μέρος",
        columns: 4,
        style: "cards",
        items: [
          { icon: "scissors", title: "Κούρεμα", text: "Γυναικείο, ανδρικό και παιδικό, με συμβουλή για το στιλ σας." },
          { icon: "paintbrush", title: "Χρώμα", text: "Balayage, ανταύγειες και βαφές χωρίς αμμωνία." },
          { icon: "sparkles", title: "Θεραπείες", text: "Κερατίνη, botox μαλλιών και θεραπείες ενυδάτωσης." },
          { icon: "gem", title: "Νύχια", text: "Μανικιούρ, πεντικιούρ και ημιμόνιμα." },
        ],
      }),
      b("TextImage", {
        eyebrow: "Η φιλοσοφία μας",
        title: "Ακούμε πρώτα, κόβουμε μετά",
        text: "Κάθε ραντεβού ξεκινά με μια σύντομη κουβέντα για το τι θέλετε και πώς ζείτε. Έτσι το αποτέλεσμα σας ταιριάζει και την επόμενη μέρα, όχι μόνο στον καθρέφτη του κομμωτηρίου.",
        bullets: [{ text: "Προϊόντα vegan και φιλικά στο περιβάλλον" }, { text: "Δωρεάν συμβουλή πριν από κάθε χρώμα" }, { text: "Online κράτηση σε 30 δευτερόλεπτα" }],
        image: img("photo-1522337360788-8b13dee7a37e", 1200),
        imagePosition: "left",
        buttonLabel: "Γνωρίστε την ομάδα",
        buttonLink: "/services#team",
        background: "surface",
      }),
      b("Gallery", {
        title: "Πρόσφατες δουλειές",
        columns: 3,
        aspect: "portrait",
        images: [
          { url: img("photo-1522337360788-8b13dee7a37e", 800), caption: "Balayage" },
          { url: img("photo-1560066984-138dadb4c035", 800), caption: "Κούρεμα bob" },
          { url: img("photo-1487412947147-5cebf100ffc2", 800), caption: "Μακιγιάζ νυφικό" },
        ],
      }),
      b("Testimonials", {
        title: "Τι λένε οι πελάτες μας",
        items: [
          { quote: "Η Αλίκη κατάλαβε ακριβώς το χρώμα που ήθελα. Πρώτη φορά φεύγω τόσο ευχαριστημένη.", name: "Κατερίνα Λ.", role: "Πελάτισσα 3 χρόνια", avatar: "", rating: 5 },
          { quote: "Κλείνω online, πάω στην ώρα μου και δεν περιμένω ποτέ. Τέλειο.", name: "Γιώργος Μ.", role: "Πελάτης", avatar: "", rating: 5 },
          { quote: "Το καλύτερο μανικιούρ στη Λεμεσό, και κρατάει πάνω από 3 εβδομάδες.", name: "Ελένη Π.", role: "Πελάτισσα", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Έτοιμη για αλλαγή;",
        text: "Δείτε τις ελεύθερες ώρες και κλείστε το ραντεβού σας τώρα.",
        buttonLabel: "Κλείστε ραντεβού",
        buttonLink: "/booking",
        background: "brand",
      }),
    ]),
    page("/services", "Υπηρεσίες & τιμές", "Τιμοκατάλογος και η ομάδα του Studio Αλίκη.", [
      b("Hero", { variant: "centered", eyebrow: "Τιμοκατάλογος", title: "Υπηρεσίες & τιμές", subtitle: "Οι τιμές για χρώμα εξαρτώνται από το μήκος των μαλλιών. Ρωτήστε μας για δωρεάν συμβουλή.", primaryLabel: "Κλείστε ραντεβού", primaryLink: "/booking", secondaryLabel: "", height: "normal" }),
      b("Menu", {
        title: "",
        layout: "two",
        categories: [
          {
            name: "Μαλλιά",
            items: [
              { name: "Γυναικείο κούρεμα", description: "Λούσιμο, κούρεμα και χτένισμα", price: "€28", tag: "" },
              { name: "Ανδρικό κούρεμα", description: "Με λούσιμο", price: "€15", tag: "" },
              { name: "Χτένισμα", description: "Brushing ή μπούκλες", price: "€18", tag: "" },
              { name: "Παιδικό κούρεμα", description: "Έως 12 ετών", price: "€12", tag: "" },
            ],
          },
          {
            name: "Χρώμα",
            items: [
              { name: "Βαφή ρίζας", description: "Χωρίς αμμωνία", price: "από €35", tag: "" },
              { name: "Balayage", description: "Με toner και θεραπεία", price: "από €90", tag: "Δημοφιλές" },
              { name: "Ανταύγειες", description: "Μερικές ή ολικές", price: "από €60", tag: "" },
            ],
          },
          {
            name: "Θεραπείες",
            items: [
              { name: "Κερατίνη", description: "Ίσια και λαμπερά μαλλιά για 3-4 μήνες", price: "από €120", tag: "" },
              { name: "Θεραπεία ενυδάτωσης", description: "Μάσκα και μασάζ κεφαλής", price: "€20", tag: "" },
            ],
          },
          {
            name: "Νύχια",
            items: [
              { name: "Μανικιούρ", description: "Κλασικό", price: "€15", tag: "" },
              { name: "Ημιμόνιμο", description: "Με αφαίρεση του παλιού", price: "€25", tag: "" },
              { name: "Πεντικιούρ", description: "Με απολέπιση", price: "€25", tag: "" },
            ],
          },
        ],
      }),
      b("Team", {
        eyebrow: "Η ομάδα",
        title: "Οι stylists μας",
        columns: 3,
        background: "surface",
        anchor: "team",
        members: [
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Αλίκη Γεωργίου", role: "Ιδρύτρια · Colorist", bio: "15 χρόνια εμπειρίας, εκπαίδευση στο Λονδίνο." },
          { photo: img("photo-1438761681033-6461ffad8d80", 700), name: "Μαρία Χαραλάμπους", role: "Hair stylist", bio: "Ειδική στα κουρέματα και τα νυφικά χτενίσματα." },
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Χρίστος Νικολάου", role: "Barber", bio: "Κλασικά και μοντέρνα ανδρικά κουρέματα." },
        ],
      }),
    ]),
    page("/booking", "Κράτηση", "Κλείστε ραντεβού online στο Studio Αλίκη.", [
      b("BookingWidget", {
        eyebrow: "Online κράτηση",
        title: "Κλείστε το ραντεβού σας",
        subtitle: "Διαλέξτε υπηρεσία, ημέρα και ώρα. Θα λάβετε email επιβεβαίωσης με σύνδεσμο ακύρωσης.",
        background: "default",
      }),
      b("FAQ", {
        title: "Πριν έρθετε",
        background: "surface",
        items: [
          { question: "Μπορώ να ακυρώσω ή να αλλάξω ώρα;", answer: "Ναι, από τον σύνδεσμο στο email επιβεβαίωσης, έως 12 ώρες πριν από το ραντεβού." },
          { question: "Πόσο κρατάει ένα balayage;", answer: "Περίπου 2,5 με 3 ώρες, ανάλογα με το μήκος. Κλείστε τη διάρκεια «Χρώμα» και θα σας ενημερώσουμε." },
          { question: "Δέχεστε κάρτες;", answer: "Ναι, όλες τις κάρτες και Apple/Google Pay." },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνία με το Studio Αλίκη.", [
      b("Hours", { title: "Ωράριο", note: "Κλείστε ραντεβού online όλο το 24ωρο.", rows: [{ day: "Τρίτη - Παρασκευή", hours: "09:00 - 19:00" }, { day: "Σάββατο", hours: "09:00 - 16:00" }, { day: "Κυριακή & Δευτέρα", hours: "Κλειστά" }], background: "surface" }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Θα χαρούμε να σας δούμε",
        subtitle: "Για ερωτήσεις ή ραντεβού για νυφικά, γράψτε μας. Για κανονικά ραντεβού χρησιμοποιήστε την online κράτηση.",
        address: "Γλάδστωνος 18, Λεμεσός",
        phone: "+357 25 101010",
        email: "hello@studioaliki.cy",
        hours: "Τρί - Παρ: 09:00 - 19:00\nΣάβ: 09:00 - 15:00\nΚυρ - Δευ: Κλειστά",
        formTitle: "Στείλτε μήνυμα",
        buttonLabel: "Αποστολή",
      }),
    ]),
    page("/team", "Η ομάδα", "Οι stylists και οι αισθητικοί μας.", [
      b("Team", {
        eyebrow: "Η ομάδα",
        title: "Τα χέρια πίσω από κάθε look",
        columns: 3,
        members: [
          { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Ελένη Γεωργίου", role: "Ιδρύτρια, hair stylist", bio: "15 χρόνια εμπειρίας, ειδίκευση στο χρώμα." },
          { photo: img("photo-1534528741775-53994a69daeb", 700), name: "Σοφία Ανδρέου", role: "Colorist", bio: "Balayage και φυσικές αποχρώσεις." },
          { photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Μάριος Κώστα", role: "Barber", bio: "Κλασικά και μοντέρνα ανδρικά κουρέματα." },
        ],
      }),
      b("CTA", { title: "Κλείστε με τον αγαπημένο σας stylist", text: "Διαλέξτε υπηρεσία και ώρα online.", buttonLabel: "Κράτηση", buttonLink: "/booking", background: "brand" }),
    ]),
    page("/gallery", "Δουλειές μας", "Πριν και μετά, χρώματα και χτενίσματα.", [
      b("BeforeAfter", { eyebrow: "Πριν και μετά", title: "Η αλλαγή φαίνεται", subtitle: "Σύρετε τη γραμμή για να δείτε τη διαφορά.", items: [{ before: img("photo-1560066984-138dadb4c035", 1200), after: img("photo-1522337360788-8b13dee7a37e", 1200), caption: "Χρώμα balayage και νέο κούρεμα" }] }),
      b("Gallery", {
        eyebrow: "Δουλειές μας",
        title: "Έμπνευση για την επόμενη επίσκεψη",
        columns: 3,
        aspect: "portrait",
        images: [
          { url: img("photo-1560066984-138dadb4c035", 800), caption: "Χρώμα & χτένισμα" },
          { url: img("photo-1522337360788-8b13dee7a37e", 800), caption: "Balayage" },
          { url: img("photo-1534528741775-53994a69daeb", 800), caption: "Νυφικό χτένισμα" },
          { url: img("photo-1494790108377-be9c29b29330", 800), caption: "Φυσικό look" },
          { url: img("photo-1487412947147-5cebf100ffc2", 800), caption: "Μακιγιάζ" },
          { url: img("photo-1544005313-94ddf0286df2", 800), caption: "Κούρεμα bob" },
        ],
      }),
    ]),
  ],
  seed: {
    booking: {
      enabled: true,
      services: [
        { id: "cut-w", name: "Γυναικείο κούρεμα", duration: 45, price: "€28" },
        { id: "cut-m", name: "Ανδρικό κούρεμα", duration: 30, price: "€15" },
        { id: "blow", name: "Χτένισμα", duration: 45, price: "€18" },
        { id: "color", name: "Χρώμα", duration: 120, price: "από €35" },
        { id: "nails", name: "Μανικιούρ", duration: 45, price: "€15" },
      ],
      hours: {
        "0": [],
        "1": [],
        "2": [["09:00", "19:00"]],
        "3": [["09:00", "19:00"]],
        "4": [["09:00", "19:00"]],
        "5": [["09:00", "19:00"]],
        "6": [["09:00", "15:00"]],
      },
      interval: 15,
      capacity: 3,
      maxPeople: 1,
      leadMinutes: 120,
      daysAhead: 45,
      autoConfirm: true,
    },
  },
};
