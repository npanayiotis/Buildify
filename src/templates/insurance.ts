import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("ins");

export const insurance: Template = {
  id: "insurance",
  name: "Ασφαλιστικό γραφείο",
  category: "Ασφάλειες",
  description: "Για ασφαλιστικούς πράκτορες και μεσίτες: προϊόντα, αίτημα προσφοράς, οδηγός αποζημίωσης και ραντεβού.",
  plan: "pro",
  theme: {
    siteName: "Σταύρου Ασφαλιστική",
    language: "el",
    announcement: {},
    brand: "#1d4ed8",
    accent: "#16a34a",
    mode: "light",
    headingFont: "Manrope",
    bodyFont: "Inter",
    radius: "medium",
    header: { style: "solid", ctaLabel: "Ζητήστε προσφορά", ctaLink: "/quote" },
    footer: {
      tagline: "Ασφάλιση αυτοκινήτου, κατοικίας, υγείας και επιχειρήσεων, με προσωπική εξυπηρέτηση.",
      address: "Οδός Αρχιεπισκόπου Κυπριανού 12, Λάρνακα",
      phone: "+357 24 556677",
      email: "info@stavrou-insurance.cy",
      social: { facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Ασφαλιστικό γραφείο στη Λάρνακα.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Ασφαλιστικό γραφείο",
        title: "Η σωστή ασφάλεια, στη σωστή τιμή",
        subtitle: "Συγκρίνουμε προσφορές από τις μεγαλύτερες ασφαλιστικές και σας εξηγούμε απλά τι καλύπτεστε.",
        primaryLabel: "Ζητήστε προσφορά",
        primaryLink: "/quote",
        secondaryLabel: "Δείτε τα προϊόντα",
        secondaryLink: "/products",
        image: img("photo-1600880292203-757bb62b4baf"),
        height: "tall",
        overlay: 55,
      }),
      b("Features", {
        eyebrow: "Τι ασφαλίζουμε",
        title: "Κάλυψη για ό,τι σας νοιάζει",
        columns: 4,
        style: "cards",
        items: [
          { icon: "car", title: "Αυτοκίνητο", text: "Τρίτου, πλήρης, οδική βοήθεια." },
          { icon: "house", title: "Κατοικία", text: "Πυρκαγιά, σεισμός, κλοπή, ευθύνη." },
          { icon: "heartPulse", title: "Υγεία", text: "Νοσοκομειακά και εξωνοσοκομειακά." },
          { icon: "briefcase", title: "Επιχειρήσεις", text: "Περιουσία, ευθύνη, εργοδοτική." },
        ],
      }),
      b("Steps", { title: "Πώς δουλεύουμε", columns: 3, background: "surface", steps: [{ title: "Μας λέτε τι χρειάζεστε", text: "Online ή στο τηλέφωνο, σε 2 λεπτά." }, { title: "Συγκρίνουμε προσφορές", text: "Από πολλές εταιρείες, με διαφάνεια." }, { title: "Είμαστε δίπλα σας", text: "Και στην ανανέωση και σε κάθε ζημιά." }] }),
      b("Testimonials", {
        title: "Πελάτες που μας εμπιστεύονται",
        items: [
          { quote: "Στο τρακάρισμα ανέλαβαν τα πάντα. Δεν χρειάστηκε να ασχοληθώ.", name: "Μ. Λοΐζου", role: "Ασφάλεια αυτοκινήτου", avatar: "", rating: 5 },
          { quote: "Μας βρήκαν καλύτερη κάλυψη υγείας με λιγότερα χρήματα.", name: "Οικογένεια Νεοφύτου", role: "Ασφάλεια υγείας", avatar: "", rating: 5 },
        ],
      }),
      b("CTA", { title: "Λήγει η ασφάλειά σας;", text: "Στείλτε μας τα στοιχεία και σας φέρνουμε προσφορές σε 24 ώρες.", buttonLabel: "Ζητήστε προσφορά", buttonLink: "/quote", background: "brand" }),
    ]),
    page("/products", "Προϊόντα", "Τα ασφαλιστικά μας προϊόντα.", [
      b("Cards", {
        eyebrow: "Προϊόντα",
        title: "Βρείτε την κάλυψη που σας ταιριάζει",
        columns: 3,
        items: [
          { image: img("photo-1556761175-b413da4baf72", 900), title: "Ασφάλεια αυτοκινήτου", text: "Από απλή κάλυψη τρίτου μέχρι πλήρη με οδική βοήθεια 24/7.", price: "από €180 / χρόνο", linkLabel: "Προσφορά", link: "/quote" },
          { image: img("photo-1600596542815-ffad4c1539a9", 900), title: "Ασφάλεια κατοικίας", text: "Κτίριο και περιεχόμενο, με κάλυψη σεισμού.", price: "από €90 / χρόνο", linkLabel: "Προσφορά", link: "/quote" },
          { image: img("photo-1576091160399-112ba8d25d1d", 900), title: "Ασφάλεια υγείας", text: "Ιδιωτικά νοσοκομεία στην Κύπρο και το εξωτερικό.", price: "από €45 / μήνα", linkLabel: "Προσφορά", link: "/quote" },
          { image: img("photo-1522071820081-009f0129c71c", 900), title: "Ασφάλεια ζωής", text: "Προστασία για την οικογένειά σας.", price: "", linkLabel: "Προσφορά", link: "/quote" },
          { image: img("photo-1497366216548-37526070297c", 900), title: "Επιχειρήσεις", text: "Περιουσία, αστική ευθύνη, εργοδοτική ευθύνη.", price: "", linkLabel: "Προσφορά", link: "/quote" },
          { image: img("photo-1507525428034-b723cf961d3e", 900), title: "Ταξιδιωτική", text: "Ιατρικά έξοδα και ακυρώσεις ταξιδιού.", price: "από €15 / ταξίδι", linkLabel: "Προσφορά", link: "/quote" },
        ],
      }),
    ]),
    page("/quote", "Προσφορά", "Ζητήστε προσφορά ασφάλισης.", [
      b("Contact", {
        eyebrow: "Χωρίς υποχρέωση",
        title: "Ζητήστε προσφορά",
        subtitle: "Συμπληρώστε τα βασικά και σας στέλνουμε συγκριτικές προσφορές μέσα σε 24 ώρες.",
        address: "",
        phone: "+357 24 556677",
        email: "info@stavrou-insurance.cy",
        hours: "",
        showMap: "no",
        formTitle: "Στοιχεία για προσφορά",
        extraFields: [
          { label: "Είδος ασφάλισης", type: "select", options: "Αυτοκίνητο, Κατοικία, Υγεία, Ζωή, Επιχείρηση, Ταξιδιωτική", required: "yes" },
          { label: "Λήξη τρέχουσας ασφάλειας", type: "date", options: "", required: "no" },
        ],
        buttonLabel: "Θέλω προσφορά",
      }),
    ]),
    page("/claims", "Αποζημιώσεις", "Τι να κάνετε σε περίπτωση ζημιάς.", [
      b("Hero", { variant: "centered", eyebrow: "Σε περίπτωση ζημιάς", title: "Είμαστε δίπλα σας", subtitle: "Καλέστε μας πρώτα εμάς: σας καθοδηγούμε και αναλαμβάνουμε την επικοινωνία με την ασφαλιστική.", primaryLabel: "Καλέστε μας", primaryLink: "tel:+35724556677", secondaryLabel: "", height: "normal" }),
      b("Steps", { title: "Τι κάνετε βήμα-βήμα", columns: 4, steps: [{ title: "Ασφάλεια πρώτα", text: "Βεβαιωθείτε ότι όλοι είναι καλά. Σε ατύχημα, καλέστε το 112." }, { title: "Φωτογραφίες", text: "Τραβήξτε φωτογραφίες της ζημιάς και του χώρου." }, { title: "Ειδοποιήστε μας", text: "Τηλεφωνικά ή με email, μέσα σε 24 ώρες." }, { title: "Αναλαμβάνουμε", text: "Υποβάλλουμε την απαίτηση και σας ενημερώνουμε." }] }),
      b("FAQ", { title: "Συχνές ερωτήσεις", background: "surface", items: [{ question: "Πόσο χρόνο παίρνει μια αποζημίωση;", answer: "Συνήθως 2 έως 6 εβδομάδες, ανάλογα με τη ζημιά." }, { question: "Τι χρειάζομαι για τρακάρισμα;", answer: "Το έντυπο φιλικού διακανονισμού ή αριθμό αναφοράς αστυνομίας, και φωτογραφίες." }] }),
    ]),
    page("/about", "Το γραφείο", "Ποιοι είμαστε.", [
      b("TextImage", { eyebrow: "Το γραφείο", title: "Οικογενειακή επιχείρηση από το 1998", text: "Εξυπηρετούμε πάνω από 3.000 οικογένειες και επιχειρήσεις στη Λάρνακα. Δεν είμαστε δεμένοι με μία εταιρεία: ψάχνουμε την καλύτερη λύση για εσάς.", image: img("photo-1556761175-b413da4baf72", 1200), imagePosition: "right", buttonLabel: "", buttonLink: "" }),
      b("Team", { title: "Η ομάδα", columns: 3, members: [{ photo: img("photo-1500648767791-00dcc994a43e", 700), name: "Γιάννης Σταύρου", role: "Ασφαλιστικός σύμβουλος", bio: "Αδειούχος διαμεσολαβητής ασφαλίσεων." }, { photo: img("photo-1494790108377-be9c29b29330", 700), name: "Ελένη Σταύρου", role: "Αποζημιώσεις", bio: "Χειρίζεται κάθε ζημιά από την αρχή ως το τέλος." }] }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνήστε μαζί μας.", [
      b("Hours", { title: "Ωράριο γραφείου", note: "Για ζημιές και ατυχήματα: γραμμή βοήθειας 24 ώρες το 24ωρο.", rows: [{ day: "Δευτέρα - Παρασκευή", hours: "08:30 - 17:00" }, { day: "Σάββατο & Κυριακή", hours: "Κλειστά" }], background: "surface" }),
      b("Contact", { eyebrow: "Επικοινωνία", title: "Περάστε από το γραφείο", subtitle: "Ή κλείστε ένα τηλεφωνικό ραντεβού.", address: "Οδός Αρχιεπισκόπου Κυπριανού 12, Λάρνακα", phone: "+357 24 556677", email: "info@stavrou-insurance.cy", hours: "Δευ - Παρ: 08:00 - 17:00, Σάβ: 09:00 - 12:00" }),
    ]),
  ],
};
