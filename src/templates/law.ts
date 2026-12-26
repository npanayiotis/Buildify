import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("law");

export const law: Template = {
  id: "law",
  name: "Δικηγορικό Γραφείο",
  category: "Δικηγόρος",
  description: "Κομψό, σοβαρό template για δικηγορικά γραφεία, με τομείς δικαίου, ομάδα, αμοιβές και online ραντεβού.",
  plan: "pro",
  theme: {
    siteName: "Χριστοδούλου & Συνεργάτες",
    language: "el",
    announcement: {},
    brand: "#1e293b",
    accent: "#b08d57",
    mode: "warm",
    headingFont: "Noto Serif",
    bodyFont: "Inter",
    radius: "none",
    header: { style: "solid", ctaLabel: "Κλείστε ραντεβού", ctaLink: "/booking" },
    footer: {
      tagline: "Δικηγορικό γραφείο στη Λευκωσία από το 1995.",
      address: "Λεωφόρος Ευαγόρου 31, 3ος όροφος, Λευκωσία",
      phone: "+357 22 667788",
      email: "office@christodoulou-law.cy",
      social: { linkedin: "https://linkedin.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Δικηγορικό γραφείο στη Λευκωσία.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Δικηγορικό γραφείο · Από το 1995",
        title: "Νομική υποστήριξη με συνέπεια, εχεμύθεια και αποτέλεσμα",
        subtitle: "Εταιρικό δίκαιο, ακίνητα, οικογενειακό και αστικό δίκαιο. Δίπλα σας σε κάθε βήμα.",
        primaryLabel: "Κλείστε συνάντηση",
        primaryLink: "/contact",
        secondaryLabel: "Τομείς δικαίου",
        secondaryLink: "/practice",
        image: img("photo-1589829545856-d10d557cf95f"),
        height: "tall",
        overlay: 60,
      }),
      b("Features", {
        eyebrow: "Τομείς δικαίου",
        title: "Εξειδίκευση εκεί που τη χρειάζεστε",
        columns: 3,
        style: "cards",
        items: [
          { icon: "building", title: "Εταιρικό δίκαιο", text: "Σύσταση εταιρειών, συμβόλαια, συγχωνεύσεις." },
          { icon: "landmark", title: "Ακίνητα", text: "Αγοραπωλησίες, έλεγχος τίτλων, μισθώσεις." },
          { icon: "users", title: "Οικογενειακό δίκαιο", text: "Διαζύγια, επιμέλεια, διατροφή, κληρονομικά." },
          { icon: "scale", title: "Αστικές διαφορές", text: "Δικαστική εκπροσώπηση και διαμεσολάβηση." },
          { icon: "briefcase", title: "Εργατικό δίκαιο", text: "Συμβάσεις εργασίας και εργατικές διαφορές." },
          { icon: "globe", title: "Μετανάστευση", text: "Άδειες διαμονής, υπηκοότητα, επενδυτικά προγράμματα." },
        ],
      }),
      b("Stats", {
        background: "brand",
        items: [
          { value: "30", label: "Χρόνια" },
          { value: "2.500+", label: "Υποθέσεις" },
          { value: "8", label: "Δικηγόροι" },
          { value: "3", label: "Γλώσσες" },
        ],
      }),
      b("TextImage", {
        eyebrow: "Το γραφείο",
        title: "Παράδοση και σύγχρονη προσέγγιση",
        text: "Το γραφείο ιδρύθηκε από τον Νίκο Χριστοδούλου το 1995. Σήμερα μια ομάδα οκτώ δικηγόρων συνεχίζει με τις ίδιες αξίες: ειλικρίνεια, εχεμύθεια και προσωπική ενασχόληση με κάθε υπόθεση.",
        image: img("photo-1505664194779-8beaceb93744", 1200),
        imagePosition: "right",
        buttonLabel: "Η ομάδα μας",
        buttonLink: "/team",
      }),
      b("Testimonials", {
        title: "Η εμπιστοσύνη των πελατών μας",
        background: "surface",
        items: [
          { quote: "Χειρίστηκαν την αγορά του σπιτιού μας με απόλυτο επαγγελματισμό. Μας εξήγησαν τα πάντα απλά.", name: "Κ. & Μ. Ευαγγέλου", role: "Ακίνητα", avatar: "", rating: 5 },
          { quote: "Δύσκολη υπόθεση που έκλεισε με τον καλύτερο τρόπο. Τους ευχαριστώ.", name: "Α. Σ.", role: "Οικογενειακό δίκαιο", avatar: "", rating: 5 },
          { quote: "Ο σταθερός νομικός μας σύμβουλος εδώ και 10 χρόνια.", name: "Theta Holdings Ltd", role: "Εταιρικό δίκαιο", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", { title: "Χρειάζεστε νομική συμβουλή;", text: "Η πρώτη τηλεφωνική ενημέρωση είναι δωρεάν.", buttonLabel: "Επικοινωνήστε μαζί μας", buttonLink: "/contact", background: "dark" }),
    ]),
    page("/practice", "Τομείς δικαίου", "Οι τομείς δικαίου του γραφείου.", [
      b("Hero", { variant: "centered", eyebrow: "Τομείς δικαίου", title: "Πώς μπορούμε να σας βοηθήσουμε", subtitle: "Ολοκληρωμένες νομικές υπηρεσίες για ιδιώτες και επιχειρήσεις.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Cards", {
        title: "",
        columns: 2,
        items: [
          { image: img("photo-1497366216548-37526070297c", 900), title: "Εταιρικό & εμπορικό δίκαιο", text: "Σύσταση και διοίκηση εταιρειών, εμπορικές συμβάσεις, due diligence, συγχωνεύσεις και εξαγορές.", price: "", linkLabel: "Συζητήστε το μαζί μας", link: "/contact" },
          { image: img("photo-1505664194779-8beaceb93744", 900), title: "Ακίνητη περιουσία", text: "Πωλητήρια έγγραφα, έλεγχος τίτλων, εγγραφή στο Κτηματολόγιο, μισθώσεις.", price: "", linkLabel: "Συζητήστε το μαζί μας", link: "/contact" },
          { image: img("photo-1589829545856-d10d557cf95f", 900), title: "Οικογενειακό δίκαιο", text: "Διαζύγια, επιμέλεια τέκνων, διατροφή, περιουσιακές διαφορές συζύγων.", price: "", linkLabel: "Συζητήστε το μαζί μας", link: "/contact" },
          { image: img("photo-1556761175-b413da4baf72", 900), title: "Δικαστική εκπροσώπηση", text: "Αστικές αγωγές, εκτελέσεις αποφάσεων, εφέσεις.", price: "", linkLabel: "Συζητήστε το μαζί μας", link: "/contact" },
        ],
      }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        background: "surface",
        items: [
          { question: "Πόσο κοστίζει μια πρώτη συνάντηση;", answer: "Η πρώτη τηλεφωνική ενημέρωση είναι δωρεάν. Για συνάντηση στο γραφείο, η αμοιβή συζητείται εκ των προτέρων." },
          { question: "Εξυπηρετείτε πελάτες από το εξωτερικό;", answer: "Ναι, συνεργαζόμαστε με πελάτες από όλη την Ευρώπη, σε Ελληνικά, Αγγλικά και Ρωσικά." },
        ],
      }),
    ]),
    page("/team", "Η ομάδα", "Οι δικηγόροι του γραφείου.", [
      b("Team", {
        eyebrow: "Η ομάδα",
        title: "Οι συνεργάτες μας",
        columns: 3,
        members: [
          { photo: img("photo-1472099645785-5658abf4ff4e", 700), name: "Νίκος Χριστοδούλου", role: "Ιδρυτής", bio: "Δικηγόρος από το 1990. Εταιρικό δίκαιο και ακίνητα." },
          { photo: img("photo-1438761681033-6461ffad8d80", 700), name: "Μαρίνα Χριστοδούλου", role: "Partner", bio: "LLM, University College London. Οικογενειακό δίκαιο." },
          { photo: img("photo-1507003211169-0a1dd7228f2d", 700), name: "Ανδρέας Πέτρου", role: "Senior Associate", bio: "Δικαστική εκπροσώπηση και εργατικό δίκαιο." },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνήστε με το γραφείο.", [
      b("Hours", { title: "Ωράριο γραφείου", note: "Ραντεβού και εκτός ωραρίου, κατόπιν συνεννόησης.", rows: [{ day: "Δευτέρα - Παρασκευή", hours: "08:30 - 17:00" }, { day: "Σάββατο & Κυριακή", hours: "Κλειστά" }], background: "surface" }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Κλείστε μια συνάντηση",
        subtitle: "Όλες οι πληροφορίες που μας δίνετε αντιμετωπίζονται με απόλυτη εχεμύθεια.",
        address: "Λεωφόρος Ευαγόρου 31, Λευκωσία",
        phone: "+357 22 667788",
        email: "office@christodoulou-law.cy",
        hours: "Δευ - Παρ: 08:00 - 17:00",
      }),
    ]),
    page("/booking", "Ραντεβού", "Κλείστε συνάντηση με δικηγόρο online.", [
      b("BookingWidget", { eyebrow: "Online ραντεβού", title: "Κλείστε συνάντηση", subtitle: "Διαλέξτε το είδος της συνάντησης και την ώρα που σας βολεύει. Θα λάβετε επιβεβαίωση με email." }),
      b("Features", {
        columns: 3,
        style: "plain",
        items: [
          { icon: "shield", title: "Απόλυτη εχεμύθεια", text: "Ό,τι μας πείτε μένει μεταξύ μας." },
          { icon: "languages", title: "Τρεις γλώσσες", text: "Ελληνικά, Αγγλικά, Ρωσικά." },
          { icon: "laptop", title: "Και online", text: "Συνάντηση μέσω βιντεοκλήσης αν δεν μπορείτε να έρθετε." },
        ],
      }),
    ]),
    page("/fees", "Αμοιβές & διαδικασία", "Πώς δουλεύουμε και πώς χρεώνουμε.", [
      b("Steps", { eyebrow: "Η διαδικασία", title: "Από την πρώτη επαφή στη λύση", columns: 4, steps: [{ title: "Πρώτη επαφή", text: "Δωρεάν τηλεφωνική ενημέρωση 15 λεπτών." }, { title: "Συνάντηση", text: "Μελετάμε την υπόθεση και τα έγγραφά σας." }, { title: "Πρόταση", text: "Γραπτή εκτίμηση κόστους και χρόνου." }, { title: "Υλοποίηση", text: "Σας ενημερώνουμε σε κάθε βήμα." }] }),
      b("Pricing", {
        eyebrow: "Αμοιβές",
        title: "Διαφάνεια από την αρχή",
        subtitle: "Ενδεικτικές τιμές χωρίς ΦΠΑ. Η τελική αμοιβή συμφωνείται γραπτώς πριν ξεκινήσουμε.",
        background: "surface",
        plans: [
          { name: "Συμβουλευτική συνάντηση", price: "€80", period: "/ ώρα", description: "Νομική γνώμη για το θέμα σας.", features: "Μελέτη εγγράφων\nΓραπτή περίληψη", highlighted: "no", buttonLabel: "Κλείστε ραντεβού", buttonLink: "/booking" },
          { name: "Σύσταση εταιρείας", price: "€650", period: "", description: "Ιδιωτική εταιρεία στην Κύπρο.", features: "Καταστατικό\nΕγγραφή στον Έφορο\nΠρώτα πρακτικά", highlighted: "yes", buttonLabel: "Ζητήστε προσφορά", buttonLink: "/contact" },
          { name: "Αγοραπωλησία ακινήτου", price: "από 0,5%", period: "", description: "Της αξίας του ακινήτου.", features: "Έλεγχος τίτλου\nΣύμβαση πώλησης\nΚατάθεση στο Κτηματολόγιο", highlighted: "no", buttonLabel: "Ζητήστε προσφορά", buttonLink: "/contact" },
        ],
      }),
    ]),
  ],
  seed: {
    booking: {
      enabled: true,
      services: [
        { id: "consult", name: "Συμβουλευτική συνάντηση", duration: 60, price: "€80" },
        { id: "phone", name: "Τηλεφωνική ενημέρωση", duration: 15, price: "Δωρεάν" },
        { id: "online", name: "Συνάντηση μέσω βιντεοκλήσης", duration: 45, price: "€70" },
      ],
        hours: {
          "0": [],
          "1": [["09:00", "17:00"]],
          "2": [["09:00", "17:00"]],
          "3": [["09:00", "17:00"]],
          "4": [["09:00", "17:00"]],
          "5": [["09:00", "14:00"]],
          "6": [],
        },
      interval: 30,
      capacity: 2,
      maxPeople: 1,
      leadMinutes: 240,
      daysAhead: 30,
      autoConfirm: false,
    },
  },
};
