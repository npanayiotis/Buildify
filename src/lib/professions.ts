import { addRussian } from "@/lib/i18n/content";
import { PROFESSIONS_RU } from "./professions.ru";
/**
 * Landing pages per profession (/for/<slug>): what a website does for that kind of business, the template made
 * for it, and the questions those owners ask. They bring people searching "website for a hair salon" etc.
 */
type L = { el: string; en: string; ru?: string };
type Point = { title: L; text: L };
type Faq = { q: L; a: L };

export type Profession = {
  slug: string;
  template: string;
  /** Short name for cards and links, e.g. "Κομμωτήρια". */
  name: L;
  /** The search phrase, used as title and H1. */
  title: L;
  lead: L;
  points: Point[];
  faq: Faq[];
};

const p = (el: string, en: string): L => ({ el, en });

const bookingFaq: Faq = {
  q: p("Πώς κλείνουν ραντεβού οι πελάτες;", "How do customers book?"),
  a: p(
    "Από τη σελίδα σας διαλέγουν υπηρεσία, μέρα και ώρα. Εσείς ορίζετε ωράριο, διάρκειες και κλειστές μέρες, παίρνετε email για κάθε κράτηση και ο πελάτης παίρνει επιβεβαίωση και υπενθύμιση την προηγούμενη μέρα.",
    "On your site they pick a service, a day and a time. You set your hours, durations and closed days, get an email for each booking, and the customer gets a confirmation and a reminder the day before.",
  ),
};
const domainFaq: Faq = {
  q: p("Μπορώ να έχω δικό μου domain;", "Can I use my own domain?"),
  a: p(
    "Ναι, σε όλα τα πακέτα. Το αγοράζετε από όποιον πάροχο θέλετε, μένει δικό σας, και σας βοηθάμε να το συνδέσετε.",
    "Yes, on every plan. You buy it from any provider you like, it stays yours, and we help you connect it.",
  ),
};
const buildFaq: Faq = {
  q: p("Δεν έχω χρόνο. Μπορείτε να τη φτιάξετε εσείς;", "I don't have time. Can you build it for me?"),
  a: p(
    "Ναι. Με την επιλογή «Με εκπρόσωπο» μαθαίνουμε την επιχείρησή σας και στήνουμε τη σελίδα με τα δικά σας κείμενα και φωτογραφίες, από {setup} εφάπαξ.",
    "Yes. With the “With a representative” option we learn about your business and set up the site with your own texts and photos, from {setup} one-off.",
  ),
};

const LIST: Profession[] = [
  {
    slug: "kommotiria",
    template: "salon",
    name: p("Κομμωτήρια και ομορφιά", "Hair and beauty salons"),
    title: p("Ιστοσελίδα για κομμωτήριο με online ραντεβού", "Website for a hair salon with online booking"),
    lead: p(
      "Οι πελάτες σας βλέπουν τις υπηρεσίες και τις τιμές σας και κλείνουν ραντεβού από το κινητό, ακόμα και όταν το κομμωτήριο είναι κλειστό. Εσείς σταματάτε να απαντάτε στο τηλέφωνο με το ψαλίδι στο χέρι.",
      "Clients see your services and prices and book from their phone, even when the salon is closed. You stop answering the phone with scissors in your hand.",
    ),
    points: [
      { title: p("Ραντεβού όλο το 24ωρο", "Bookings around the clock"), text: p("Υπηρεσίες με διάρκεια και τιμή, ωράριο, κλειστές μέρες και υπενθύμιση στον πελάτη.", "Services with duration and price, opening hours, closed days and a reminder for the client.") },
      { title: p("Τιμοκατάλογος που αλλάζετε μόνοι σας", "A price list you update yourself"), text: p("Κούρεμα, βαφή, νύχια, περιποίηση: αλλάζετε τιμές σε δευτερόλεπτα.", "Cuts, colour, nails, treatments: change prices in seconds.") },
      { title: p("Φωτογραφίες από τη δουλειά σας", "Photos of your work"), text: p("Γκαλερί με τα καλύτερα αποτελέσματα, ανεβασμένα από το κινητό.", "A gallery of your best results, uploaded from your phone.") },
      { title: p("WhatsApp και Instagram", "WhatsApp and Instagram"), text: p("Κουμπί WhatsApp και σύνδεσμοι στα social, για όσους προτιμούν να γράψουν.", "A WhatsApp button and social links for clients who'd rather message.") },
    ],
    faq: [bookingFaq, domainFaq, buildFaq],
  },
  {
    slug: "estiatoria",
    template: "restaurant",
    name: p("Εστιατόρια και ταβέρνες", "Restaurants and tavernas"),
    title: p("Ιστοσελίδα για εστιατόριο με μενού και κρατήσεις", "Restaurant website with menu and reservations"),
    lead: p(
      "Το μενού σας, οι φωτογραφίες, το ωράριο και ο χάρτης σε μία σελίδα που ανοίγει γρήγορα στο κινητό. Οι πελάτες κλείνουν τραπέζι online και εσείς το βλέπετε αμέσως.",
      "Your menu, photos, hours and map on one page that opens fast on a phone. Guests book a table online and you see it right away.",
    ),
    points: [
      { title: p("Μενού που αλλάζει όποτε θέλετε", "A menu you change any time"), text: p("Πιάτα, τιμές και πιάτα ημέρας, χωρίς να ξανατυπώνετε τίποτα.", "Dishes, prices and daily specials, without reprinting anything.") },
      { title: p("Κρατήσεις τραπεζιών", "Table reservations"), text: p("Ώρα, άτομα και σημειώσεις, με email για κάθε κράτηση.", "Time, party size and notes, with an email for every booking.") },
      { title: p("Σε Google και χάρτες", "On Google and maps"), text: p("Σωστά στοιχεία για την αναζήτηση Google, χάρτης και οδηγίες.", "Correct details for Google search, a map and directions.") },
      { title: p("Ελληνικά και αγγλικά", "Greek and English"), text: p("Μια δεύτερη γλώσσα για τους τουρίστες, στο πακέτο Επιχείρηση.", "A second language for tourists, on the Business plan.") },
    ],
    faq: [
      { q: p("Μπορώ να βάλω το μενού μου όπως είναι;", "Can I put my menu online as it is?"), a: p("Ναι. Γράφετε κατηγορίες, πιάτα και τιμές, ή ανεβάζετε φωτογραφίες. Αλλάζετε ό,τι θέλετε όποτε θέλετε.", "Yes. Add categories, dishes and prices, or upload photos. Change anything whenever you like.") },
      domainFaq,
      buildFaq,
    ],
  },
  {
    slug: "kafeteries",
    template: "cafe",
    name: p("Καφετέριες και ζαχαροπλαστεία", "Cafés and bakeries"),
    title: p("Ιστοσελίδα για καφετέρια ή ζαχαροπλαστείο", "Website for a café or bakery"),
    lead: p(
      "Δείξτε τον χώρο, το μενού και τα γλυκά της ημέρας. Οι περαστικοί σας βρίσκουν στο Google και ξέρουν από πριν τι θα πάρουν.",
      "Show your space, your menu and today's cakes. Passers-by find you on Google and know what to order before they arrive.",
    ),
    points: [
      { title: p("Μενού και τιμές", "Menu and prices"), text: p("Καφέδες, ροφήματα, γλυκά και πρωινά, με φωτογραφίες.", "Coffees, drinks, cakes and breakfasts, with photos.") },
      { title: p("Ωράριο και χάρτης", "Hours and map"), text: p("Πότε είστε ανοιχτά και πώς θα σας βρουν.", "When you're open and how to find you.") },
      { title: p("Παραγγελίες για τούρτες", "Cake orders"), text: p("Φόρμα για παραγγελίες γενεθλίων και εκδηλώσεων.", "A form for birthday and event orders.") },
      { title: p("Ανακοινώσεις", "Announcements"), text: p("Μια μπάρα στην κορυφή για προσφορές και νέα προϊόντα.", "A bar at the top for offers and new products.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "iatreia",
    template: "medical",
    name: p("Ιατρεία και κλινικές", "Medical practices"),
    title: p("Ιστοσελίδα για ιατρείο με online ραντεβού", "Website for a medical practice with online appointments"),
    lead: p(
      "Οι ασθενείς βλέπουν τις ειδικότητες, το ωράριο και πού βρίσκεστε, και κλείνουν ραντεβού χωρίς να περιμένουν στο τηλέφωνο. Η γραμματεία κερδίζει χρόνο.",
      "Patients see your specialities, hours and location and book without waiting on the phone. Your front desk gets time back.",
    ),
    points: [
      { title: p("Ραντεβού ανά υπηρεσία", "Appointments per service"), text: p("Εξέταση, επανέλεγχος, ειδικές πράξεις, με τη διάρκεια που ορίζετε.", "Consultation, follow-up, procedures, each with the duration you set.") },
      { title: p("Ο ιατρός και η ομάδα", "The doctor and the team"), text: p("Σπουδές, εμπειρία και φωτογραφίες, για να νιώσει ο ασθενής εμπιστοσύνη.", "Training, experience and photos, so patients feel they can trust you.") },
      { title: p("Χρήσιμες πληροφορίες", "Useful information"), text: p("Ασφαλιστικά ταμεία, τι να φέρει ο ασθενής, συχνές ερωτήσεις.", "Insurance accepted, what to bring, frequently asked questions.") },
      { title: p("Επικοινωνία σε ένα σημείο", "Contact in one place"), text: p("Τηλέφωνο, email, χάρτης και φόρμα μηνύματος.", "Phone, email, map and a message form.") },
    ],
    faq: [bookingFaq, domainFaq, buildFaq],
  },
  {
    slug: "logistika-grafeia",
    template: "accounting",
    name: p("Λογιστικά γραφεία", "Accounting firms"),
    title: p("Ιστοσελίδα για λογιστικό γραφείο", "Website for an accounting firm"),
    lead: p(
      "Παρουσιάστε τις υπηρεσίες σας καθαρά και επαγγελματικά: λογιστική, μισθοδοσία, φορολογικές δηλώσεις, σύσταση εταιρειών. Οι νέοι πελάτες σας γράφουν από τη φόρμα.",
      "Present your services clearly and professionally: bookkeeping, payroll, tax returns, company formation. New clients contact you through the form.",
    ),
    points: [
      { title: p("Υπηρεσίες και πακέτα", "Services and packages"), text: p("Τι κάνετε, για ποιους και με ποιο κόστος.", "What you do, for whom and at what cost.") },
      { title: p("Φόρμα για νέους πελάτες", "A form for new clients"), text: p("Με τα πεδία που χρειάζεστε: είδος επιχείρησης, υπηρεσία, τηλέφωνο.", "With the fields you need: type of business, service, phone.") },
      { title: p("Blog με νέα", "A news blog"), text: p("Προθεσμίες και αλλαγές στη φορολογία, που φέρνουν επισκέψεις από το Google.", "Deadlines and tax changes, which bring visits from Google.") },
      { title: p("Γίνετε και συνεργάτης μας", "Become our partner too"), text: p("Προτείνετε τη Syrvane στους πελάτες σας και κερδίζετε 20% κάθε μήνα.", "Recommend Syrvane to your clients and earn 20% every month.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "dikigorika-grafeia",
    template: "law",
    name: p("Δικηγορικά γραφεία", "Law firms"),
    title: p("Ιστοσελίδα για δικηγορικό γραφείο", "Website for a law firm"),
    lead: p(
      "Μια σοβαρή, καθαρή σελίδα με τους τομείς δικαίου, την ομάδα και τον τρόπο επικοινωνίας. Ο πελάτης καταλαβαίνει αμέσως αν μπορείτε να τον βοηθήσετε.",
      "A serious, clean site with your practice areas, your team and how to reach you. Clients see at once whether you can help them.",
    ),
    points: [
      { title: p("Τομείς δικαίου", "Practice areas"), text: p("Κάθε τομέας με σύντομη εξήγηση στα ελληνικά και στα αγγλικά.", "Each area with a short explanation, in Greek and English.") },
      { title: p("Η ομάδα", "The team"), text: p("Συνεργάτες, εμπειρία και γλώσσες.", "Partners, experience and languages.") },
      { title: p("Εμπιστευτική επικοινωνία", "Confidential contact"), text: p("Φόρμα για αρχική συνάντηση, με email σε εσάς.", "A form to request a first meeting, emailed to you.") },
      { title: p("Άρθρα", "Articles"), text: p("Blog για αλλαγές στη νομοθεσία, που δείχνει την εμπειρία σας.", "A blog on changes in the law that shows your expertise.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "gymnastiria",
    template: "gym",
    name: p("Γυμναστήρια και studios", "Gyms and studios"),
    title: p("Ιστοσελίδα για γυμναστήριο με πρόγραμμα και κρατήσεις", "Gym website with timetable and bookings"),
    lead: p(
      "Πρόγραμμα μαθημάτων, συνδρομές, γυμναστές και δοκιμαστικό μάθημα σε μία σελίδα. Οι νέοι πελάτες κλείνουν θέση χωρίς να σας πάρουν τηλέφωνο.",
      "Class timetable, memberships, trainers and a trial class on one page. New members book a spot without calling you.",
    ),
    points: [
      { title: p("Πρόγραμμα μαθημάτων", "Class timetable"), text: p("Μέρες, ώρες και γυμναστές, που αλλάζετε μόνοι σας.", "Days, times and trainers, which you update yourself.") },
      { title: p("Κράτηση θέσης", "Spot booking"), text: p("Όριο ατόμων ανά ώρα, ώστε να μη γεμίζει παραπάνω.", "A limit per time slot, so classes don't overfill.") },
      { title: p("Συνδρομές και τιμές", "Memberships and prices"), text: p("Μηνιαίες, πακέτα μαθημάτων, προσωπική προπόνηση.", "Monthly, class packs, personal training.") },
      { title: p("Δοκιμαστικό μάθημα", "Trial class"), text: p("Ένα κουμπί που φέρνει νέους πελάτες.", "One button that brings in new members.") },
    ],
    faq: [bookingFaq, domainFaq, buildFaq],
  },
  {
    slug: "katastimata",
    template: "shop",
    name: p("Καταστήματα", "Shops"),
    title: p("E-shop για το κατάστημά σας, με πληρωμή με κάρτα", "An online shop for your store, with card payments"),
    lead: p(
      "Πουλήστε online χωρίς να στήσετε μεγάλο e-shop. Προϊόντα με μεγέθη και χρώματα, καλάθι, κουπόνια, μεταφορικά, και τα χρήματα πάνε απευθείας στον λογαριασμό σας.",
      "Sell online without building a big e-shop. Products with sizes and colours, a cart, coupons, shipping, and the money goes straight to your account.",
    ),
    points: [
      { title: p("Προϊόντα και παραλλαγές", "Products and variants"), text: p("Μεγέθη, χρώματα, απόθεμα και φωτογραφίες.", "Sizes, colours, stock and photos.") },
      { title: p("Κάρτα ή αντικαταβολή", "Card or cash on delivery"), text: p("Πληρωμή με κάρτα, Apple Pay και Google Pay, ή αντικαταβολή.", "Card, Apple Pay and Google Pay, or cash on delivery.") },
      { title: p("Μεταφορικά και κουπόνια", "Shipping and coupons"), text: p("Δικά σας κόστη αποστολής, δωρεάν πάνω από ένα ποσό, εκπτώσεις.", "Your own shipping rates, free above an amount, discounts.") },
      { title: p("Παραγγελίες σε ένα σημείο", "Orders in one place"), text: p("Email για κάθε παραγγελία, κατάσταση, επιστροφές και αποδείξεις.", "An email for every order, status, refunds and receipts.") },
    ],
    faq: [
      { q: p("Τι προμήθεια κρατάτε;", "What fee do you take?"), a: p("Μόνο 1% στις πληρωμές με κάρτα. Στην αντικαταβολή τίποτα. Το Stripe έχει τις δικές του χρεώσεις για τις κάρτες.", "Only 1% on card payments, nothing on cash on delivery. Stripe has its own card fees.") },
      domainFaq,
      buildFaq,
    ],
  },
  {
    slug: "xenodoxeia",
    template: "hotel",
    name: p("Ξενοδοχεία και καταλύματα", "Hotels and rentals"),
    title: p("Ιστοσελίδα για ξενοδοχείο ή κατάλυμα", "Website for a hotel or holiday rental"),
    lead: p(
      "Δωμάτια, παροχές, φωτογραφίες και περιοχή, στα ελληνικά και στα αγγλικά. Οι επισκέπτες σας στέλνουν αίτημα κράτησης απευθείας, χωρίς προμήθεια σε πλατφόρμες.",
      "Rooms, amenities, photos and the area, in Greek and English. Guests send a booking request directly, with no platform commission.",
    ),
    points: [
      { title: p("Δωμάτια και τιμές", "Rooms and rates"), text: p("Κάθε δωμάτιο με φωτογραφίες, χωρητικότητα και παροχές.", "Each room with photos, capacity and amenities.") },
      { title: p("Αιτήματα κράτησης", "Booking requests"), text: p("Ημερομηνίες, άτομα και σημειώσεις, με email σε εσάς.", "Dates, guests and notes, emailed to you.") },
      { title: p("Δύο γλώσσες", "Two languages"), text: p("Ελληνικά και αγγλικά για τους ξένους επισκέπτες.", "Greek and English for international guests.") },
      { title: p("Η περιοχή", "The area"), text: p("Παραλίες, αξιοθέατα και οδηγίες, που ψάχνουν οι επισκέπτες.", "Beaches, sights and directions that guests look for.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "fotografoi",
    template: "portfolio",
    name: p("Φωτογράφοι και δημιουργοί", "Photographers and creatives"),
    title: p("Portfolio ιστοσελίδα για φωτογράφους", "Portfolio website for photographers"),
    lead: p(
      "Αφήστε τη δουλειά σας να μιλήσει: μεγάλες φωτογραφίες, κατηγορίες, πακέτα και φόρμα για γάμους, βαφτίσεις ή επαγγελματικά shootings.",
      "Let your work speak: large photos, categories, packages and a form for weddings, christenings or business shoots.",
    ),
    points: [
      { title: p("Γκαλερί που εντυπωσιάζει", "A striking gallery"), text: p("Φωτογραφίες σε όλη την οθόνη, με μεγέθυνση.", "Full-screen photos with zoom.") },
      { title: p("Πακέτα και τιμές", "Packages and prices"), text: p("Τι περιλαμβάνει κάθε πακέτο, ώστε να έρχονται έτοιμοι.", "What each package includes, so clients come prepared.") },
      { title: p("Φόρμα για ημερομηνία", "A form for the date"), text: p("Είδος εκδήλωσης, ημερομηνία και τοποθεσία.", "Type of event, date and location.") },
      { title: p("Instagram", "Instagram"), text: p("Σύνδεσμοι στα social και στο υπόλοιπο έργο σας.", "Links to your socials and the rest of your work.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "frontistiria",
    template: "tutoring",
    name: p("Φροντιστήρια και εκπαιδευτές", "Tutoring and lessons"),
    title: p("Ιστοσελίδα για φροντιστήριο ή ιδιαίτερα μαθήματα", "Website for tutoring or private lessons"),
    lead: p(
      "Μαθήματα, τάξεις, καθηγητές και αποτελέσματα σε μία σελίδα. Οι γονείς ζητούν πληροφορίες ή δοκιμαστικό μάθημα με μια φόρμα.",
      "Subjects, classes, teachers and results on one page. Parents ask for details or a trial lesson through a form.",
    ),
    points: [
      { title: p("Μαθήματα και τάξεις", "Subjects and classes"), text: p("Ποια μαθήματα, για ποιες τάξεις, σε ποιες ώρες.", "Which subjects, for which grades, at which times.") },
      { title: p("Οι καθηγητές", "The teachers"), text: p("Σπουδές και εμπειρία, για να εμπιστευτούν οι γονείς.", "Training and experience, so parents can trust you.") },
      { title: p("Αποτελέσματα", "Results"), text: p("Επιτυχίες και λόγια μαθητών.", "Successes and words from students.") },
      { title: p("Ραντεβού για γνωριμία", "A first meeting"), text: p("Online κράτηση για δοκιμαστικό ή ενημέρωση.", "Online booking for a trial lesson or a chat.") },
    ],
    faq: [bookingFaq, domainFaq, buildFaq],
  },
  {
    slug: "ktimatomesites",
    template: "realestate",
    name: p("Κτηματομεσιτικά γραφεία", "Real estate agencies"),
    title: p("Ιστοσελίδα για κτηματομεσίτη", "Website for a real estate agent"),
    lead: p(
      "Ακίνητα με φωτογραφίες, τιμές και περιοχές, και μια φόρμα για όσους θέλουν να πουλήσουν ή να νοικιάσουν το δικό τους. Σε δύο γλώσσες, για αγοραστές από το εξωτερικό.",
      "Listings with photos, prices and areas, plus a form for people who want to sell or rent theirs. In two languages, for buyers from abroad.",
    ),
    points: [
      { title: p("Ακίνητα", "Listings"), text: p("Κάθε ακίνητο με φωτογραφίες, τετραγωνικά και τιμή.", "Each property with photos, size and price.") },
      { title: p("Εκτίμηση ακινήτου", "Property valuation"), text: p("Φόρμα για ιδιοκτήτες που θέλουν να πουλήσουν.", "A form for owners who want to sell.") },
      { title: p("Δύο γλώσσες", "Two languages"), text: p("Ελληνικά και αγγλικά, για ξένους αγοραστές.", "Greek and English for foreign buyers.") },
      { title: p("Ραντεβού για επίσκεψη", "Viewing appointments"), text: p("Οι ενδιαφερόμενοι ζητούν μέρα και ώρα.", "Interested buyers ask for a day and time.") },
    ],
    faq: [domainFaq, buildFaq],
  },
  {
    slug: "texnikoi",
    template: "technician",
    name: p("Υδραυλικοί, ηλεκτρολόγοι και τεχνικοί", "Plumbers, electricians and technicians"),
    title: p("Ιστοσελίδα για υδραυλικό, ηλεκτρολόγο ή τεχνικό κλιματιστικών", "Website for a plumber, electrician or air-con technician"),
    lead: p(
      "Όποιος έχει βλάβη ψάχνει στο κινητό και καλεί τον πρώτο που βρίσκει. Με τη δική σας σελίδα σας βρίσκει στο Google, βλέπει τι κάνετε και πού έρχεστε, και σας καλεί με ένα πάτημα ή κλείνει μόνος του επίσκεψη.",
      "Anyone with a breakdown searches on their phone and calls the first one they find. With your own site they find you on Google, see what you do and where you go, and call you with one tap or book a visit themselves.",
    ),
    points: [
      { title: p("Κουμπί «Καλέστε τώρα»", "A “Call now” button"), text: p("Το τηλέφωνό σας παντού στη σελίδα και κουμπί WhatsApp, για τα επείγοντα.", "Your number everywhere on the site and a WhatsApp button, for emergencies.") },
      { title: p("Υπηρεσίες με ενδεικτικές τιμές", "Services with guide prices"), text: p("Ο πελάτης ξέρει από πριν τι πάνω-κάτω θα πληρώσει, κι εσείς χάνετε λιγότερο χρόνο σε τηλέφωνα.", "Customers know roughly what they'll pay beforehand, and you spend less time on the phone.") },
      { title: p("Περιοχές που καλύπτετε", "The areas you cover"), text: p("Μια σελίδα με τις πόλεις και τα χωριά όπου πηγαίνετε, για να σας βρίσκουν στο Google με την περιοχή τους.", "A page with the towns and villages you serve, so people find you on Google by their area.") },
      { title: p("Ραντεβού για επίσκεψη και προσφορές", "Visit bookings and quote requests"), text: p("Ο πελάτης κλείνει ώρα για σέρβις ή στέλνει αίτημα με το τι χρειάζεται και πού είναι.", "Customers book a slot for a service or send a request saying what they need and where they are.") },
    ],
    faq: [bookingFaq, domainFaq, buildFaq],
  },
];

/** With Russian filled in from ./professions.ru.ts. */
export const PROFESSIONS: Profession[] = addRussian(LIST, PROFESSIONS_RU);

export const professionBySlug = (slug: string) => PROFESSIONS.find((x) => x.slug === slug);
export const professionForTemplate = (template: string) => PROFESSIONS.find((x) => x.template === template);
