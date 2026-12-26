import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("shop");

export const shop: Template = {
  id: "shop",
  name: "Ηλεκτρονικό κατάστημα",
  category: "E-shop",
  description: "Μοντέρνο e-shop με καλάθι, πληρωμή με κάρτα ή αντικαταβολή, αποστολή ή παραλαβή. Έρχεται με 6 δείγματα προϊόντων.",
  plan: "business",
  theme: {
    siteName: "Ελιά & Θυμάρι",
    language: "el",
    announcement: { text: "Δωρεάν αποστολή σε όλη την Κύπρο για αγορές άνω των €50", link: "/shop" },
    brand: "#4d7c0f",
    accent: "#ca8a04",
    mode: "light",
    headingFont: "Literata",
    bodyFont: "Inter",
    radius: "medium",
    header: { style: "solid", ctaLabel: "Κατάστημα", ctaLink: "/shop" },
    footer: {
      tagline: "Κυπριακά προϊόντα από μικρούς παραγωγούς, στην πόρτα σας.",
      address: "Αγίου Ανδρέα 210, Λεμεσός",
      phone: "+357 25 556677",
      email: "orders@eliathymari.cy",
      social: { instagram: "https://instagram.com", facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Κυπριακά προϊόντα από μικρούς παραγωγούς, με αποστολή σε όλη την Κύπρο.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Από την κυπριακή γη",
        title: "Αγνά προϊόντα από μικρούς παραγωγούς",
        subtitle: "Ελαιόλαδο, μέλι, χαρούπι και βότανα από χωριά της Κύπρου. Παραγγελία online, αποστολή σε 1-2 εργάσιμες.",
        primaryLabel: "Ψωνίστε τώρα",
        primaryLink: "/shop",
        secondaryLabel: "Η ιστορία μας",
        secondaryLink: "/about",
        image: img("photo-1474979266404-7eaacbcd87c5", 1200),
        height: "tall",
      }),
      b("Features", {
        columns: 4,
        style: "plain",
        title: "",
        items: [
          { icon: "truck", title: "Γρήγορη αποστολή", text: "Σε 1-2 εργάσιμες σε όλη την Κύπρο." },
          { icon: "card", title: "Ασφαλής πληρωμή", text: "Κάρτα ή αντικαταβολή." },
          { icon: "leaf", title: "100% κυπριακά", text: "Απευθείας από τους παραγωγούς." },
          { icon: "returns", title: "Εύκολες επιστροφές", text: "Εντός 14 ημερών." },
        ],
      }),
      b("Products", {
        eyebrow: "Τα αγαπημένα",
        title: "Προτάσεις της εβδομάδας",
        columns: 3,
        background: "surface",
      }),
      b("TextImage", {
        eyebrow: "Οι παραγωγοί μας",
        title: "Γνωρίζουμε προσωπικά κάθε παραγωγό",
        text: "Επισκεπτόμαστε τα χωριά, δοκιμάζουμε και διαλέγουμε μόνο ό,τι θα βάζαμε στο δικό μας τραπέζι. Ο παραγωγός παίρνει δίκαιη τιμή, εσείς φρέσκο προϊόν.",
        bullets: [{ text: "Ελαιόλαδο από την Ανώγυρα" }, { text: "Μέλι θυμαριού από το Τρόοδος" }, { text: "Χαρουπόμελο από την Κάτω Δρυ" }],
        image: img("photo-1471193945509-9ad0617afabf", 1200),
        imagePosition: "right",
        buttonLabel: "Η ιστορία μας",
        buttonLink: "/about",
      }),
      b("Testimonials", {
        title: "Οι πελάτες μας λένε",
        background: "surface",
        items: [
          { quote: "Το ελαιόλαδο έχει την ίδια γεύση με του παππού μου. Παραγγέλνω κάθε μήνα.", name: "Στέλλα Α.", role: "Λευκωσία", avatar: "", rating: 5 },
          { quote: "Η παραγγελία ήρθε την επόμενη μέρα, πολύ προσεγμένη συσκευασία.", name: "Πέτρος Κ.", role: "Πάφος", avatar: "", rating: 5 },
          { quote: "Τα δώρα για τους συνεργάτες μας έγιναν ανάρπαστα.", name: "Ελίνα Δ.", role: "Λεμεσός", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Δώρα για εταιρείες",
        text: "Φτιάχνουμε καλάθια με κυπριακά προϊόντα για συνεργάτες και προσωπικό, με το λογότυπό σας.",
        buttonLabel: "Ζητήστε προσφορά",
        buttonLink: "/contact",
        background: "brand",
      }),
    ]),
    page("/shop", "Κατάστημα", "Όλα τα προϊόντα του Ελιά & Θυμάρι.", [
      b("Hero", { variant: "centered", eyebrow: "Κατάστημα", title: "Όλα τα προϊόντα", subtitle: "Προσθέστε στο καλάθι και ολοκληρώστε την παραγγελία σε ένα λεπτό.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Products", { title: "", subtitle: "", columns: 3 }),
      b("FAQ", {
        title: "Αποστολές & πληρωμές",
        background: "surface",
        items: [
          { question: "Πόσο κοστίζει η αποστολή;", answer: "€4 σε όλη την Κύπρο, δωρεάν για παραγγελίες άνω των €50." },
          { question: "Πότε θα λάβω την παραγγελία μου;", answer: "Σε 1-2 εργάσιμες. Μπορείτε επίσης να την παραλάβετε από το κατάστημά μας στη Λεμεσό." },
          { question: "Πώς μπορώ να πληρώσω;", answer: "Με κάρτα κατά την παραγγελία ή με αντικαταβολή." },
          { question: "Μπορώ να επιστρέψω ένα προϊόν;", answer: "Ναι, κλειστά προϊόντα εντός 14 ημερών. Επικοινωνήστε μαζί μας." },
        ],
      }),
    ]),
    page("/about", "Η ιστορία μας", "Ποιοι είμαστε και πώς διαλέγουμε τα προϊόντα μας.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Η ιστορία μας",
        title: "Μια οικογενειακή ιδέα από τη Λεμεσό",
        subtitle: "Θέλαμε να φτάνουν τα προϊόντα των χωριών μας σε κάθε σπίτι, χωρίς μεσάζοντες.",
        primaryLabel: "",
        secondaryLabel: "",
        image: img("photo-1471193945509-9ad0617afabf"),
        height: "tall",
        overlay: 50,
      }),
      b("Steps", {
        title: "Από τον παραγωγό σε εσάς",
        columns: 3,
        steps: [
          { title: "Διαλέγουμε", text: "Δοκιμάζουμε κάθε παρτίδα και κρατάμε μόνο τα καλύτερα." },
          { title: "Συσκευάζουμε", text: "Με χέρι, σε ανακυκλώσιμες συσκευασίες." },
          { title: "Στέλνουμε", text: "Σε 1-2 εργάσιμες, σε όλη την Κύπρο." },
        ],
      }),
      b("Stats", {
        items: [
          { value: "24", label: "Παραγωγοί" },
          { value: "11", label: "Χωριά" },
          { value: "8.000+", label: "Παραγγελίες" },
          { value: "4.9/5", label: "Αξιολόγηση" },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνία και εταιρικά δώρα.", [
      b("Hours", { title: "Ωράριο καταστήματος", note: "Το e-shop δέχεται παραγγελίες όλο το 24ωρο.", rows: [{ day: "Δευτέρα - Παρασκευή", hours: "09:00 - 19:00" }, { day: "Σάββατο", hours: "09:00 - 15:00" }, { day: "Κυριακή", hours: "Κλειστά" }], background: "surface" }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Είμαστε εδώ για ό,τι χρειαστείτε",
        subtitle: "Ερωτήσεις για παραγγελίες ή εταιρικά δώρα; Γράψτε μας και θα απαντήσουμε την ίδια μέρα.",
        address: "Αγίου Ανδρέα 210, Λεμεσός",
        phone: "+357 25 556677",
        email: "orders@eliathymari.cy",
        hours: "Δευ - Παρ: 09:00 - 18:00\nΣάβ: 09:00 - 14:00",
        formTitle: "Στείλτε μήνυμα",
        buttonLabel: "Αποστολή",
      }),
    ]),
    page("/shipping", "Αποστολές & επιστροφές", "Χρόνοι αποστολής, κόστος και επιστροφές.", [
      b("Features", {
        eyebrow: "Αγοράστε με σιγουριά",
        title: "Αποστολές & επιστροφές",
        columns: 3,
        style: "cards",
        items: [
          { icon: "truck", title: "Αποστολή σε 1-3 ημέρες", text: "Σε όλη την Κύπρο. Δωρεάν για παραγγελίες άνω των €50." },
          { icon: "returns", title: "Επιστροφή σε 14 ημέρες", text: "Χωρίς ερωτήσεις, για κάθε προϊόν που δεν σας ικανοποιεί." },
          { icon: "shield", title: "Ασφαλής πληρωμή", text: "Με κάρτα μέσω Stripe ή αντικαταβολή." },
        ],
      }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        background: "surface",
        items: [
          { question: "Πόσο κοστίζουν τα μεταφορικά;", answer: "€4 σε όλη την Κύπρο, δωρεάν άνω των €50. Μπορείτε και να παραλάβετε από το κατάστημα." },
          { question: "Πώς επιστρέφω ένα προϊόν;", answer: "Γράψτε μας μέσα σε 14 ημέρες από την παραλαβή. Σας στέλνουμε οδηγίες και επιστρέφουμε τα χρήματα μόλις το λάβουμε." },
          { question: "Πότε θα πάρω τα χρήματά μου;", answer: "Μέσα σε 14 ημέρες, στον ίδιο τρόπο πληρωμής." },
          { question: "Το προϊόν ήρθε χαλασμένο, τι κάνω;", answer: "Στείλτε μας φωτογραφία και το αντικαθιστούμε δωρεάν." },
        ],
      }),
      b("CTA", { title: "Δείτε τους όρους πώλησης", text: "Όλες οι λεπτομέρειες για πληρωμή, αποστολή και εγγύηση.", buttonLabel: "Όροι πώλησης", buttonLink: "/terms-of-sale", background: "dark" }),
    ]),
  ],
  seed: {
    products: [
      { name: "Παρθένο ελαιόλαδο 1L", description: "Ψυχρής έκθλιψης, από ελιές Κορωνέικη της Ανώγυρας. Σοδειά 2026.", price: 1450, category: "Ελαιόλαδο", images: [img("photo-1474979266404-7eaacbcd87c5", 900)], stock: 40 },
      { name: "Μέλι θυμαριού 450g", description: "Από μελίσσια στο Τρόοδος. Ακατέργαστο, χωρίς θέρμανση.", price: 1200, category: "Μέλι", images: [img("photo-1558642452-9d2a7deb7f62", 900)], stock: 25 },
      { name: "Χαρουπόμελο 500g", description: "Παραδοσιακό κυπριακό σιρόπι χαρουπιού, χωρίς ζάχαρη.", price: 750, category: "Γλυκά", images: [img("photo-1471943311424-646960669fbc", 900)], stock: 30 },
      { name: "Τσάι του βουνού", description: "Σιδερίτης από το Τρόοδος, 50g.", price: 450, category: "Βότανα", images: [img("photo-1556679343-c7306c1976bc", 900)], stock: null },
      { name: "Σουτζούκος αμυγδάλου", description: "Χειροποίητος, από την Αγία Αννα. 2 τεμάχια.", price: 650, comparePrice: 800, category: "Γλυκά", images: [img("photo-1505253716362-afaea1d3d1af", 900)], stock: 15 },
      { name: "Καλάθι δώρου «Κύπρος»", description: "Ελαιόλαδο 500ml, μέλι, χαρουπόμελο και τσάι του βουνού σε ξύλινο κουτί.", price: 4500, category: "Δώρα", images: [img("photo-1549465220-1a8b9238cd48", 900)], stock: 10 },
    ],
  },
};
