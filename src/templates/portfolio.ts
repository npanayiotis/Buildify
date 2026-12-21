import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("port");

export const portfolio: Template = {
  id: "portfolio",
  name: "Portfolio Φωτογράφου",
  category: "Portfolio / Φωτογράφος",
  description: "Σκούρο, μινιμαλιστικό template που αφήνει τις φωτογραφίες να μιλήσουν.",
  theme: {
    siteName: "Άλεξ Μιχαήλ",
    language: "el",
    announcement: {},
    brand: "#e5e5e5",
    accent: "#f59e0b",
    mode: "dark",
    headingFont: "Literata",
    bodyFont: "Manrope",
    radius: "none",
    header: { style: "transparent", ctaLabel: "Κράτηση", ctaLink: "/contact" },
    footer: {
      tagline: "Φωτογράφος γάμου, πορτρέτου και τοπίου. Κύπρος & Ελλάδα.",
      address: "Λεμεσός, Κύπρος",
      phone: "+357 99 123456",
      email: "studio@alexmichael.cy",
      social: { instagram: "https://instagram.com", youtube: "https://youtube.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Φωτογράφος γάμου και πορτρέτου στη Λεμεσό.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Φωτογραφία · Λεμεσός",
        title: "Ιστορίες που ζουν για πάντα σε μια εικόνα",
        subtitle: "Γάμοι, πορτρέτα και τοπία, με φυσικό φως και χωρίς στημένες πόζες.",
        primaryLabel: "Δείτε τη δουλειά μου",
        primaryLink: "/work",
        secondaryLabel: "Κράτηση ημερομηνίας",
        secondaryLink: "/contact",
        image: img("photo-1469474968028-56623f02e42e"),
        height: "full",
        overlay: 35,
      }),
      b("Gallery", {
        eyebrow: "Επιλεγμένη δουλειά",
        title: "Πρόσφατα έργα",
        columns: 3,
        aspect: "portrait",
        images: [
          { url: img("photo-1506905925346-21bda4d32df4", 900), caption: "Τρόοδος, χειμώνας" },
          { url: img("photo-1534528741775-53994a69daeb", 900), caption: "Πορτρέτο στούντιο" },
          { url: img("photo-1470071459604-3b5ec3a7fe05", 900), caption: "Ομίχλη το πρωί" },
          { url: img("photo-1438761681033-6461ffad8d80", 900), caption: "Φυσικό φως" },
          { url: img("photo-1441974231531-c6227db76b6e", 900), caption: "Δάσος Πάφου" },
          { url: img("photo-1500648767791-00dcc994a43e", 900), caption: "Editorial" },
        ],
      }),
      b("TextImage", {
        eyebrow: "Σχετικά με μένα",
        title: "Γεια, είμαι ο Άλεξ",
        text: "Φωτογραφίζω εδώ και 10 χρόνια. Μου αρέσουν οι αληθινές στιγμές: το γέλιο πριν τη φωτογραφία, το βλέμμα όταν κανείς δεν κοιτάει. Δουλεύω σε όλη την Κύπρο και την Ελλάδα.",
        image: img("photo-1507003211169-0a1dd7228f2d", 1000),
        imagePosition: "left",
        buttonLabel: "Γνωρίστε με",
        buttonLink: "/about",
      }),
      b("Cards", {
        eyebrow: "Υπηρεσίες",
        title: "Πώς μπορώ να βοηθήσω",
        columns: 3,
        items: [
          { image: img("photo-1438761681033-6461ffad8d80", 900), title: "Πορτρέτα", text: "Προσωπικά και επαγγελματικά πορτρέτα, σε στούντιο ή εξωτερικό χώρο.", price: "από €150", linkLabel: "", link: "" },
          { image: img("photo-1469474968028-56623f02e42e", 900), title: "Γάμοι", text: "Ολοήμερη κάλυψη, άλμπουμ και online γκαλερί για τους καλεσμένους.", price: "από €1.200", linkLabel: "", link: "" },
          { image: img("photo-1497366216548-37526070297c", 900), title: "Εταιρικά", text: "Φωτογραφίες ομάδας, χώρων και προϊόντων για site και social.", price: "από €300", linkLabel: "", link: "" },
        ],
      }),
      b("Testimonials", {
        title: "Καλά λόγια",
        background: "surface",
        items: [
          { quote: "Ο Άλεξ αποτύπωσε τον γάμο μας ακριβώς όπως τον ζήσαμε. Κλαίμε κάθε φορά που βλέπουμε το άλμπουμ.", name: "Χριστίνα & Μιχάλης", role: "Γάμος, Πάφος", avatar: "", rating: 5 },
          { quote: "Επαγγελματίας, ήρεμος και με απίστευτο μάτι.", name: "Ραφαέλα Κ.", role: "Πορτρέτο", avatar: "", rating: 5 },
          { quote: "Οι φωτογραφίες της ομάδας μας είναι πλέον το καλύτερο κομμάτι του site μας.", name: "Loizou Design", role: "Εταιρικά", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", {
        title: "Ας δημιουργήσουμε κάτι όμορφο",
        text: "Οι ημερομηνίες για γάμους κλείνουν έως και έναν χρόνο πριν.",
        buttonLabel: "Ελέγξτε διαθεσιμότητα",
        buttonLink: "/contact",
        image: img("photo-1506905925346-21bda4d32df4"),
      }),
    ]),
    page("/work", "Δουλειά", "Portfolio φωτογραφίας.", [
      b("Hero", { variant: "centered", eyebrow: "Portfolio", title: "Επιλεγμένη δουλειά", subtitle: "Μια μικρή συλλογή από αγαπημένες στιγμές.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Gallery", {
        title: "Τοπία",
        columns: 3,
        aspect: "landscape",
        images: [
          { url: img("photo-1506905925346-21bda4d32df4", 900), caption: "" },
          { url: img("photo-1469474968028-56623f02e42e", 900), caption: "" },
          { url: img("photo-1470071459604-3b5ec3a7fe05", 900), caption: "" },
          { url: img("photo-1441974231531-c6227db76b6e", 900), caption: "" },
        ],
      }),
      b("Gallery", {
        title: "Πορτρέτα",
        columns: 4,
        aspect: "portrait",
        images: [
          { url: img("photo-1534528741775-53994a69daeb", 700), caption: "" },
          { url: img("photo-1500648767791-00dcc994a43e", 700), caption: "" },
          { url: img("photo-1438761681033-6461ffad8d80", 700), caption: "" },
          { url: img("photo-1472099645785-5658abf4ff4e", 700), caption: "" },
        ],
      }),
      b("Video", { title: "Showreel", url: "" }),
    ]),
    page("/about", "Σχετικά", "Λίγα λόγια για τον φωτογράφο.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Σχετικά",
        title: "Φωτογραφίζω ανθρώπους και τόπους εδώ και 10 χρόνια",
        subtitle: "Σπούδασα φωτογραφία στην Αθήνα και δούλεψα σε περιοδικά πριν ανοίξω το δικό μου στούντιο στη Λεμεσό.",
        primaryLabel: "Επικοινωνία",
        primaryLink: "/contact",
        secondaryLabel: "",
        image: img("photo-1507003211169-0a1dd7228f2d", 1000),
        height: "normal",
      }),
      b("Stats", { background: "surface", items: [{ value: "10+", label: "Χρόνια" }, { value: "300+", label: "Γάμοι" }, { value: "40k", label: "Followers" }] }),
      b("FAQ", {
        title: "Συχνές ερωτήσεις",
        items: [
          { question: "Πότε παραλαμβάνω τις φωτογραφίες;", answer: "Μέσα σε 4-6 εβδομάδες, σε online γκαλερί υψηλής ανάλυσης." },
          { question: "Ταξιδεύετε εκτός Κύπρου;", answer: "Ναι, σε Ελλάδα και Ευρώπη. Τα έξοδα ταξιδιού υπολογίζονται ξεχωριστά." },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Κλείστε φωτογράφιση.", [
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Πείτε μου για την ιστορία σας",
        subtitle: "Ημερομηνία, τοποθεσία και τι έχετε στο μυαλό σας. Απαντώ μέσα σε 24 ώρες.",
        address: "Λεμεσός, Κύπρος",
        phone: "+357 99 123456",
        email: "studio@alexmichael.cy",
        hours: "",
        showMap: "no",
      }),
    ]),
    page("/pricing", "Πακέτα", "Πακέτα φωτογράφισης και τιμές.", [
      b("Pricing", {
        eyebrow: "Πακέτα",
        title: "Φωτογράφιση για κάθε περίσταση",
        subtitle: "Όλα τα πακέτα περιλαμβάνουν επεξεργασία και online γκαλερί.",
        plans: [
          { name: "Πορτρέτο", price: "€180", period: "", description: "1 ώρα, εξωτερικός χώρος ή studio.", features: "30 επεξεργασμένες φωτογραφίες\nΠαράδοση σε 7 ημέρες", highlighted: "no", buttonLabel: "Κλείστε", buttonLink: "/contact" },
          { name: "Γάμος", price: "€1.200", period: "", description: "Όλη η μέρα, από την προετοιμασία μέχρι το πάρτι.", features: "500+ φωτογραφίες\nΆλμπουμ 30x30\nΔεύτερος φωτογράφος", highlighted: "yes", buttonLabel: "Κλείστε", buttonLink: "/contact" },
          { name: "Επιχειρήσεις", price: "από €350", period: "", description: "Προϊόντα, χώροι, ομάδα.", features: "Άδεια εμπορικής χρήσης\nΠαράδοση σε 5 ημέρες", highlighted: "no", buttonLabel: "Ζητήστε προσφορά", buttonLink: "/contact" },
        ],
      }),
      b("FAQ", { title: "Συχνές ερωτήσεις", background: "surface", items: [{ question: "Πόσο νωρίς να κλείσω για γάμο;", answer: "Ιδανικά 6 έως 12 μήνες πριν." }, { question: "Ταξιδεύετε;", answer: "Ναι, σε όλη την Κύπρο και στο εξωτερικό." }] }),
    ]),
  ],
};
