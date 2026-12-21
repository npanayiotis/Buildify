import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("cns");

export const consultant: Template = {
  id: "consultant",
  name: "Σύμβουλος & Coach",
  category: "Σύμβουλοι",
  description: "Για συμβούλους, coaches και θεραπευτές: πακέτα συνεδριών, online ραντεβού, κριτικές και blog.",
  plan: "pro",
  theme: {
    siteName: "Μαρία Αντωνίου Coaching",
    language: "el",
    announcement: {},
    brand: "#7c3aed",
    accent: "#f59e0b",
    mode: "warm",
    headingFont: "Literata",
    bodyFont: "Inter",
    radius: "large",
    header: { style: "solid", ctaLabel: "Δωρεάν γνωριμία", ctaLink: "/booking" },
    footer: {
      tagline: "Career & business coaching, δια ζώσης και online.",
      address: "Λεμεσός, Κύπρος",
      phone: "+357 99 112233",
      email: "hello@maria-coaching.cy",
      social: { instagram: "https://instagram.com", linkedin: "https://linkedin.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Career και business coaching.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Career & business coach",
        title: "Βρείτε καθαρότητα για το επόμενο βήμα σας",
        subtitle: "Συνεδρίες ένας-προς-έναν για επαγγελματίες που θέλουν αλλαγή, ανάπτυξη ή ισορροπία.",
        primaryLabel: "Δωρεάν γνωριμία 20'",
        primaryLink: "/booking",
        secondaryLabel: "Πακέτα",
        secondaryLink: "/services",
        image: img("photo-1544005313-94ddf0286df2", 1200),
        imageAlt: "Η Μαρία Αντωνίου χαμογελά",
        height: "normal",
      }),
      b("Features", {
        title: "Με τι μπορώ να σας βοηθήσω",
        columns: 3,
        style: "cards",
        items: [
          { icon: "target", title: "Αλλαγή καριέρας", text: "Ποια δουλειά σας ταιριάζει και πώς θα φτάσετε εκεί." },
          { icon: "trending", title: "Ηγεσία", text: "Για νέους managers και ιδιοκτήτες επιχειρήσεων." },
          { icon: "heart", title: "Ισορροπία", text: "Λιγότερο άγχος, καλύτερα όρια, περισσότερη ενέργεια." },
        ],
      }),
      b("Testimonials", {
        title: "Ιστορίες πελατών",
        background: "surface",
        items: [
          { quote: "Σε τρεις μήνες άλλαξα δουλειά και κατάλαβα τι θέλω πραγματικά.", name: "Χ. Παναγιώτου", role: "Marketing manager", avatar: "", rating: 5 },
          { quote: "Η καλύτερη επένδυση που έκανα για την ομάδα μου.", name: "Α. Γεωργίου", role: "Ιδιοκτήτης επιχείρησης", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", { title: "Ας γνωριστούμε", text: "Μια δωρεάν συνάντηση 20 λεπτών, χωρίς δέσμευση.", buttonLabel: "Κλείστε ώρα", buttonLink: "/booking", background: "brand" }),
    ]),
    page("/services", "Πακέτα", "Πακέτα συνεδριών και τιμές.", [
      b("Pricing", {
        eyebrow: "Πακέτα",
        title: "Επιλέξτε τον ρυθμό σας",
        subtitle: "Συνεδρίες 60 λεπτών, δια ζώσης στη Λεμεσό ή online.",
        plans: [
          { name: "Μία συνεδρία", price: "€80", period: "", description: "Για ένα συγκεκριμένο θέμα.", features: "60 λεπτά\nΓραπτή περίληψη", highlighted: "no", buttonLabel: "Κλείστε", buttonLink: "/booking" },
          { name: "Πρόγραμμα 6 συνεδριών", price: "€420", period: "", description: "Το πιο δημοφιλές.", features: "6 συνεδρίες σε 3 μήνες\nΑσκήσεις ανάμεσα\nΥποστήριξη με μηνύματα", highlighted: "yes", buttonLabel: "Ξεκινήστε", buttonLink: "/booking" },
          { name: "Για ομάδες", price: "Κατόπιν συζήτησης", period: "", description: "Workshops για εταιρείες.", features: "Ανάλυση αναγκών\nΠροσαρμοσμένο πρόγραμμα", highlighted: "no", buttonLabel: "Επικοινωνία", buttonLink: "/contact" },
        ],
      }),
      b("Steps", { title: "Πώς δουλεύουμε", columns: 3, background: "surface", steps: [{ title: "Γνωριμία", text: "Δωρεάν συνάντηση 20 λεπτών." }, { title: "Στόχοι", text: "Ορίζουμε μαζί τι θέλετε να πετύχετε." }, { title: "Συνεδρίες", text: "Βήμα-βήμα, με μετρήσιμη πρόοδο." }] }),
    ]),
    page("/about", "Σχετικά", "Ποια είμαι.", [
      b("TextImage", { eyebrow: "Σχετικά", title: "Γεια, είμαι η Μαρία", text: "Πιστοποιημένη coach (ICF) με 12 χρόνια εμπειρίας σε ανθρώπινο δυναμικό. Βοηθώ επαγγελματίες να παίρνουν αποφάσεις με σιγουριά.", bullets: [{ text: "Πιστοποίηση ICF PCC" }, { text: "MSc Οργανωσιακής Ψυχολογίας" }, { text: "500+ ώρες coaching" }], image: img("photo-1494790108377-be9c29b29330", 1200), imagePosition: "right", buttonLabel: "", buttonLink: "" }),
    ]),
    page("/booking", "Ραντεβού", "Κλείστε συνεδρία online.", [
      b("BookingWidget", { eyebrow: "Ραντεβού", title: "Κλείστε την ώρα σας", subtitle: "Για online συνεδρίες θα λάβετε σύνδεσμο βιντεοκλήσης με το email επιβεβαίωσης." }),
      b("FAQ", { title: "Πριν κλείσετε", background: "surface", items: [{ question: "Μπορώ να ακυρώσω;", answer: "Ναι, έως 24 ώρες πριν, από τον σύνδεσμο στο email." }, { question: "Είναι εμπιστευτικό;", answer: "Απόλυτα. Ό,τι συζητάμε μένει μεταξύ μας." }] }),
    ]),
    page("/blog", "Άρθρα", "Σκέψεις και εργαλεία για την καριέρα σας.", [
      b("BlogList", { eyebrow: "Blog", title: "Σκέψεις και εργαλεία", subtitle: "Πρακτικές ιδέες για την καριέρα και την καθημερινότητα.", count: 0 }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνία.", [
      b("Contact", { eyebrow: "Επικοινωνία", title: "Γράψτε μου", subtitle: "Απαντώ μέσα σε 24 ώρες.", address: "Λεμεσός, Κύπρος", phone: "+357 99 112233", email: "hello@maria-coaching.cy", hours: "Δευ - Παρ: 09:00 - 19:00", showMap: "no" }),
    ]),
  ],
  seed: {
    posts: [
      {
        title: "Πώς να καταλάβετε ότι ήρθε η ώρα για αλλαγή καριέρας",
        slug: "allagi-karieras",
        excerpt: "Πέντε σημάδια ότι η δουλειά σας δεν σας ταιριάζει πια, και τι να κάνετε.",
        category: "Καριέρα",
        coverImage: img("photo-1522071820081-009f0129c71c", 1200),
        content: "<p>Νιώθετε κούραση από την Κυριακή το απόγευμα; Δεν είστε οι μόνοι.</p><h2>Τα σημάδια</h2><ul><li>Δεν μαθαίνετε πια κάτι καινούριο</li><li>Οι αξίες σας δεν ταιριάζουν με της εταιρείας</li><li>Ζηλεύετε τη δουλειά των άλλων</li></ul><h2>Το πρώτο βήμα</h2><p>Γράψτε τι σας δίνει ενέργεια και τι σας την παίρνει. Είναι η αρχή κάθε αλλαγής.</p>",
      },
      {
        title: "Τρία εργαλεία για λιγότερο άγχος στη δουλειά",
        slug: "ligotero-agxos",
        excerpt: "Μικρές συνήθειες που κάνουν μεγάλη διαφορά.",
        category: "Ισορροπία",
        coverImage: img("photo-1517248135467-4c7edcad34c4", 1200),
        content: "<p>Το άγχος δεν φεύγει με μια απόφαση, μειώνεται με συνήθειες.</p><ol><li><strong>Ένα ξεκάθαρο τέλος ημέρας</strong>: κλείστε τη μέρα γράφοντας τις 3 προτεραιότητες της αυριανής.</li><li><strong>Όρια στα μηνύματα</strong>: όχι email μετά τις 8.</li><li><strong>Κίνηση</strong>: 10 λεπτά περπάτημα μετά το μεσημεριανό.</li></ol>",
      },
    ],
    booking: {
      enabled: true,
      services: [
        { id: "intro", name: "Γνωριμία (δωρεάν)", duration: 20, price: "Δωρεάν" },
        { id: "session", name: "Συνεδρία coaching", duration: 60, price: "€80" },
        { id: "online", name: "Online συνεδρία", duration: 60, price: "€75" },
      ],
      hours: {
        "0": [],
        "1": [["09:00", "19:00"]],
        "2": [["09:00", "19:00"]],
        "3": [["09:00", "19:00"]],
        "4": [["09:00", "19:00"]],
        "5": [["09:00", "15:00"]],
        "6": [],
      },
      interval: 30,
      capacity: 1,
      maxPeople: 1,
      leadMinutes: 720,
      daysAhead: 45,
      autoConfirm: true,
    },
  },
};
