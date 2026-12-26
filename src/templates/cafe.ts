import { img, makeBlocks, page, type Template } from "./types";

const b = makeBlocks("cafe");

export const cafe: Template = {
  id: "cafe",
  name: "Καφέ & Ζαχαροπλαστείο",
  category: "Καφέ",
  description: "Ζεστό template για καφέ, φούρνο ή ζαχαροπλαστείο, με μενού, ωράριο και blog.",
  plan: "basic",
  theme: {
    siteName: "Μέλι & Κανέλα",
    language: "el",
    announcement: { text: "Νέο! Σπιτικά κρουασάν κάθε πρωί από τις 7:00", link: "/menu" },
    brand: "#b45309",
    accent: "#f59e0b",
    mode: "light",
    headingFont: "Alegreya",
    bodyFont: "Open Sans",
    radius: "large",
    header: { style: "transparent", ctaLabel: "Δείτε το μενού", ctaLink: "/menu" },
    footer: {
      tagline: "Φρεσκοκαβουρδισμένος καφές και γλυκά της ημέρας, στην καρδιά της Λευκωσίας.",
      address: "Λήδρας 145, Λευκωσία",
      phone: "+357 22 765432",
      email: "hello@melikanela.cy",
      social: { instagram: "https://instagram.com", facebook: "https://facebook.com" },
    },
  },
  pages: [
    page("/", "Αρχική", "Καφέ και ζαχαροπλαστείο στη Λευκωσία με σπιτικά γλυκά και specialty καφέ.", [
      b("Hero", {
        variant: "image",
        eyebrow: "Καφέ · Ζαχαροπλαστείο · Λευκωσία",
        title: "Ο καφές της γειτονιάς σας, με γλυκά της ημέρας",
        subtitle: "Καβουρδίζουμε μόνοι μας τον καφέ και ψήνουμε κάθε πρωί. Ελάτε για ένα espresso ή μείνετε για όλο το απόγευμα.",
        primaryLabel: "Δείτε το μενού",
        primaryLink: "/menu",
        secondaryLabel: "Πού θα μας βρείτε",
        secondaryLink: "/contact",
        image: img("photo-1501339847302-ac426a4a7cbb"),
        height: "full",
        overlay: 50,
      }),
      b("Features", {
        eyebrow: "Γιατί μας αγαπούν",
        title: "Μικρά πράγματα, φτιαγμένα σωστά",
        columns: 3,
        style: "plain",
        items: [
          { icon: "coffee", title: "Specialty καφές", text: "Κόκκοι από μικρές φάρμες, καβουρδισμένοι κάθε εβδομάδα." },
          { icon: "croissant", title: "Ψήνουμε κάθε πρωί", text: "Κρουασάν, τάρτες και κέικ, χωρίς έτοιμες ζύμες." },
          { icon: "wifi", title: "Χώρος για δουλειά", text: "Γρήγορο Wi-Fi, πρίζες σε κάθε τραπέζι και ήσυχη αυλή." },
        ],
      }),
      b("Menu", {
        note: "Ενημερώστε μας για τυχόν αλλεργίες ή διατροφικές προτιμήσεις. Πληροφορίες για αλλεργιογόνα θα βρείτε στο κατάστημα.",
        eyebrow: "Οι αγαπημένοι μας",
        title: "Από τη βιτρίνα",
        background: "surface",
        categories: [
          {
            name: "Καφέδες",
            items: [
              { name: "Freddo espresso", description: "Διπλό espresso, χτυπημένο με πάγο", price: "€3.20", tag: "" },
              { name: "Flat white", description: "Με γάλα ή φυτικό ρόφημα", price: "€3.80", tag: "" },
              { name: "Κυπριακός καφές", description: "Στη χόβολη, με λουκούμι", price: "€2.50", tag: "Παράδοση" },
            ],
          },
          {
            name: "Γλυκά",
            items: [
              { name: "Κρουασάν βουτύρου", description: "Ψημένο το πρωί", price: "€2.40", tag: "" },
              { name: "Cheesecake φράουλα", description: "Με σπιτική μαρμελάδα", price: "€4.80", tag: "Αγαπημένο" },
              { name: "Γαλακτομπούρεκο", description: "Συνταγή της γιαγιάς", price: "€3.90", tag: "" },
            ],
          },
        ],
      }),
      b("TextImage", {
        eyebrow: "Η ιστορία μας",
        title: "Από ένα μικρό πάγκο στη Λήδρας",
        text: "Ξεκινήσαμε το 2015 με μια μηχανή espresso και τις συνταγές της γιαγιάς Ελένης. Σήμερα ψήνουμε 30 είδη γλυκών κάθε μέρα, αλλά ο καφές μένει το ίδιο προσεγμένος.",
        bullets: [{ text: "Καβούρδισμα στο εργαστήριό μας" }, { text: "Βούτυρο και αυγά από κυπριακές φάρμες" }, { text: "Χωρίς συντηρητικά" }],
        image: img("photo-1509440159596-0249088772ff", 1200),
        imagePosition: "right",
        buttonLabel: "Γνωρίστε μας",
        buttonLink: "/about",
      }),
      b("Hours", {
        title: "Ωράριο",
        note: "Παραγγελίες για τούρτες: 2 μέρες πριν, στο τηλέφωνο.",
        rows: [
          { day: "Δευτέρα - Παρασκευή", hours: "07:00 - 20:00" },
          { day: "Σάββατο", hours: "08:00 - 21:00" },
          { day: "Κυριακή", hours: "08:00 - 14:00" },
        ],
        image: img("photo-1554118811-1e0d58224f24", 1200),
      }),
      b("BlogList", { eyebrow: "Από το blog", title: "Συνταγές & νέα", count: 3, columns: 3 }),
      b("CTA", {
        title: "Τούρτα για γενέθλια ή γιορτή;",
        text: "Φτιάχνουμε τούρτες κατά παραγγελία, με το σχέδιο και τη γεύση που θέλετε.",
        buttonLabel: "Παραγγελία τούρτας",
        buttonLink: "/contact",
        background: "brand",
      }),
    ]),
    page("/menu", "Μενού", "Ο πλήρης κατάλογος με καφέδες, ροφήματα, γλυκά και πρωινά.", [
      b("Hero", { variant: "centered", eyebrow: "Μενού", title: "Τι θα πάρετε σήμερα;", subtitle: "Όλα φτιάχνονται την ώρα που τα παραγγέλνετε.", primaryLabel: "", secondaryLabel: "", height: "normal" }),
      b("Menu", {
        note: "Ενημερώστε μας για τυχόν αλλεργίες ή διατροφικές προτιμήσεις. Πληροφορίες για αλλεργιογόνα θα βρείτε στο κατάστημα.",
        title: "",
        categories: [
          {
            name: "Καφέδες",
            items: [
              { name: "Espresso", description: "Μονό ή διπλό", price: "€2.20", tag: "" },
              { name: "Cappuccino", description: "Με αφρόγαλα", price: "€3.50", tag: "" },
              { name: "Freddo cappuccino", description: "Με κρύο αφρόγαλα", price: "€3.60", tag: "" },
              { name: "Filter της ημέρας", description: "Ρωτήστε μας για τον κόκκο", price: "€3.00", tag: "" },
            ],
          },
          {
            name: "Ροφήματα",
            items: [
              { name: "Ζεστή σοκολάτα", description: "Βέλγικη σοκολάτα 54%", price: "€3.80", tag: "" },
              { name: "Τσάι του βουνού", description: "Από το Τρόοδος", price: "€2.80", tag: "" },
              { name: "Φρέσκος χυμός πορτοκάλι", description: "Κυπριακά πορτοκάλια", price: "€3.90", tag: "" },
            ],
          },
          {
            name: "Πρωινό",
            items: [
              { name: "Αυγά μάτια με χαλλούμι", description: "Με ψωμί προζύμι", price: "€7.50", tag: "" },
              { name: "Γιαούρτι με μέλι", description: "Καρύδια και φρούτα εποχής", price: "€5.50", tag: "" },
              { name: "Τοστ με λούντζα", description: "Χαλλούμι και ντομάτα", price: "€5.20", tag: "Αγαπημένο" },
            ],
          },
          {
            name: "Γλυκά",
            items: [
              { name: "Κρουασάν σοκολάτας", description: "Ψημένο το πρωί", price: "€2.80", tag: "" },
              { name: "Τάρτα λεμονιού", description: "Με μαρέγκα", price: "€4.50", tag: "", diet: "vegetarian" },
              { name: "Brownie", description: "Χωρίς γλουτένη", price: "€3.50", tag: "", diet: "glutenfree" },
            ],
          },
        ],
      }),
    ]),
    page("/about", "Ο χώρος μας", "Η ιστορία και ο χώρος του Μέλι & Κανέλα.", [
      b("Hero", {
        variant: "split",
        eyebrow: "Ο χώρος μας",
        title: "Μια αυλή με λεμονιές στο κέντρο της πόλης",
        subtitle: "Εσωτερικός χώρος για 30 άτομα και αυλή για άλλα 40. Ιδανικό και για μικρές εκδηλώσεις.",
        primaryLabel: "Κλείστε τραπέζι",
        primaryLink: "/contact",
        secondaryLabel: "",
        image: img("photo-1554118811-1e0d58224f24", 1200),
        height: "tall",
      }),
      b("Gallery", {
        title: "Μια ματιά μέσα",
        columns: 3,
        aspect: "square",
        background: "surface",
        images: [
          { url: img("photo-1495474472287-4d71bcdd2085", 900), caption: "Ο καφές μας" },
          { url: img("photo-1509440159596-0249088772ff", 900), caption: "Το εργαστήριο" },
          { url: img("photo-1501339847302-ac426a4a7cbb", 900), caption: "Ο χώρος" },
          { url: img("photo-1509042239860-f550ce710b93", 900), caption: "" },
          { url: img("photo-1517248135467-4c7edcad34c4", 900), caption: "" },
          { url: img("photo-1554118811-1e0d58224f24", 900), caption: "" },
        ],
      }),
      b("Testimonials", {
        title: "Τι λένε οι θαμώνες μας",
        items: [
          { quote: "Το καλύτερο flat white στη Λευκωσία, και τα κρουασάν είναι απίστευτα.", name: "Άντρη Χ.", role: "Θαμώνας", avatar: "", rating: 5 },
          { quote: "Δουλεύω από εδώ δύο φορές την εβδομάδα. Ήσυχα, φιλικά, τέλειος καφές.", name: "Νίκος Π.", role: "Freelancer", avatar: "", rating: 5 },
          { quote: "Η τούρτα για τα γενέθλια της κόρης μου ήταν ακριβώς όπως τη ζήτησα.", name: "Μαρίνα Σ.", role: "Πελάτισσα", avatar: "", rating: 5 },
        ],
      }),
    ]),
    page("/contact", "Επικοινωνία", "Επικοινωνία και παραγγελίες τούρτας.", [
      b("Hours", { title: "Ωράριο", rows: [{ day: "Δευτέρα - Παρασκευή", hours: "07:00 - 20:00" },
          { day: "Σάββατο", hours: "08:00 - 21:00" },
          { day: "Κυριακή", hours: "08:00 - 14:00" },], background: "surface" }),
      b("Contact", {
        eyebrow: "Επικοινωνία",
        title: "Ελάτε να μας δείτε",
        subtitle: "Για τούρτες και παραγγελίες για εκδηλώσεις, στείλτε μας μήνυμα και θα σας καλέσουμε.",
        address: "Λήδρας 145, Λευκωσία",
        phone: "+357 22 765432",
        email: "hello@melikanela.cy",
        hours: "Δευ - Παρ: 07:00 - 20:00\nΣάβ: 08:00 - 21:00\nΚυρ: 08:00 - 14:00",
        formTitle: "Παραγγελία ή μήνυμα",
        extraFields: [
          { label: "Ημερομηνία παραλαβής", type: "date", options: "", required: "no" },
          { label: "Τι θέλετε", type: "select", options: "Τούρτα, Γλυκά για εκδήλωση, Κάτι άλλο", required: "no" },
        ],
        buttonLabel: "Αποστολή",
      }),
    ]),
    page("/cakes", "Τούρτες", "Τούρτες και γλυκά κατά παραγγελία.", [
      b("Hero", { variant: "centered", eyebrow: "Κατά παραγγελία", title: "Τούρτες για κάθε γιορτή", subtitle: "Γενέθλια, βαπτίσεις, γάμοι. Μας λέτε τι ονειρεύεστε και το φτιάχνουμε.", primaryLabel: "Παραγγείλετε", primaryLink: "#order", secondaryLabel: "", height: "normal" }),
      b("Cards", {
        title: "Οι αγαπημένες",
        columns: 3,
        items: [
          { image: img("photo-1509440159596-0249088772ff", 900), title: "Σοκολάτα & φουντούκι", text: "Η πιο δημοφιλής μας.", price: "από €32", linkLabel: "", link: "" },
          { image: img("photo-1495474472287-4d71bcdd2085", 900), title: "Φράουλα & σαντιγί", text: "Ελαφριά, με φρέσκα φρούτα εποχής.", price: "από €30", linkLabel: "", link: "" },
          { image: img("photo-1501339847302-ac426a4a7cbb", 900), title: "Θεματικές τούρτες", text: "Σχέδιο της επιλογής σας.", price: "από €45", linkLabel: "", link: "" },
        ],
      }),
      b("Steps", { title: "Πώς παραγγέλνετε", columns: 3, steps: [{ title: "Στείλτε μας τι θέλετε", text: "Μέγεθος, γεύση, ημερομηνία, φωτογραφία ιδέας." }, { title: "Σας στέλνουμε τιμή", text: "Μέσα στη μέρα, με όλες τις λεπτομέρειες." }, { title: "Παραλαβή ή παράδοση", text: "Από το κατάστημα ή στην πόρτα σας." }] }),
      b("Contact", { anchor: "order", eyebrow: "", title: "Παραγγελία τούρτας", subtitle: "Τουλάχιστον 3 ημέρες πριν.", showMap: "no", extraFields: [{ label: "Ημερομηνία", type: "date", options: "", required: "yes" }, { label: "Άτομα", type: "select", options: "8-10, 12-15, 20-25, 30+", required: "yes" }] }),
    ]),
  ],
  seed: {
    posts: [
      {
        title: "Πώς να φτιάξετε τον τέλειο freddo espresso στο σπίτι",
        slug: "freddo-espresso-sto-spiti",
        excerpt: "Τρία μυστικά από τους barista μας για κρεμώδη freddo κάθε φορά.",
        category: "Συνταγές",
        coverImage: img("photo-1509042239860-f550ce710b93", 1200),
        content:
          "<p>Ο freddo espresso είναι ο αγαπημένος καφές του κυπριακού καλοκαιριού. Με λίγη προσοχή βγαίνει εξίσου καλός και στο σπίτι.</p><h2>1. Φρέσκος καφές</h2><p>Αλέστε τον καφέ λίγο πριν τον φτιάξετε. Ο αλεσμένος καφές χάνει τα αρώματά του μέσα σε λίγες ώρες.</p><h2>2. Πολύ πάγος</h2><p>Χτυπήστε το διπλό espresso με 3-4 παγάκια για 10 δευτερόλεπτα, μέχρι να αφρίσει.</p><h2>3. Σερβίρετε αμέσως</h2><p>Ρίξτε τον σε ποτήρι γεμάτο πάγο και πιείτε τον όσο είναι κρεμώδης.</p>",
      },
      {
        title: "Ήρθαν τα χριστουγεννιάτικα γλυκά",
        slug: "christougenniatika-glyka",
        excerpt: "Μελομακάρονα, κουραμπιέδες και η φημισμένη μας βασιλόπιτα, από 1η Δεκεμβρίου.",
        category: "Νέα",
        coverImage: img("photo-1509440159596-0249088772ff", 1200),
        content:
          "<p>Από την 1η Δεκεμβρίου η βιτρίνα μας γεμίζει με τα γλυκά των γιορτών.</p><ul><li>Μελομακάρονα με κυπριακό μέλι</li><li>Κουραμπιέδες με βούτυρο</li><li>Βασιλόπιτα κατά παραγγελία</li></ul><p>Για παραγγελίες βασιλόπιτας καλέστε μας ή στείλτε μήνυμα από τη σελίδα επικοινωνίας.</p>",
      },
    ],
  },
};
