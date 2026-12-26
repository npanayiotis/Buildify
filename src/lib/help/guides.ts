import { addRussian } from "@/lib/i18n/content";
import { GUIDES_RU } from "./guides.ru";
/**
 * Step-by-step guides for site owners, shown at /help. Each guide describes what the platform really does.
 * Bold text uses **double asterisks**; nothing else is parsed.
 */
export type L = { el: string; en: string; ru?: string };
export type Guide = {
  slug: string;
  group: "start" | "edit" | "sell" | "manage";
  title: L;
  summary: L;
  steps: { el: string[]; en: string[]; ru?: string[] };
  tips?: { el: string[]; en: string[]; ru?: string[] };
  /** Where in the app this happens, for the "Open" button. `{site}` = the owner's first site. */
  open?: { href: string; label: L };
};

export const GROUPS: Record<Guide["group"], L> = {
  start: { el: "Ξεκινώντας", en: "Getting started" },
  edit: { el: "Αλλαγές στη σελίδα", en: "Editing your site" },
  sell: { el: "Κρατήσεις και e-shop", en: "Bookings and shop" },
  manage: { el: "Διαχείριση", en: "Running your site" },
};

export const GUIDES: Guide[] = [
  {
    slug: "first-site",
    group: "start",
    title: { el: "Η πρώτη σας σελίδα σε 15 λεπτά", en: "Your first site in 15 minutes" },
    summary: { el: "Από τον λογαριασμό μέχρι μια σελίδα online.", en: "From sign-up to a site that is online." },
    steps: {
      el: [
        "Φτιάξτε λογαριασμό με το email σας. Δεν χρειάζεται κάρτα.",
        "Πατήστε **Νέα επιχείρηση** και διαλέξτε το template που ταιριάζει στην επιχείρησή σας. Όλα έρχονται με έτοιμες σελίδες, κείμενα και φωτογραφίες.",
        "Πατήστε **Συνέχεια** και γράψτε τα στοιχεία της επιχείρησης: όνομα, τηλέφωνο, email, διεύθυνση, ωράριο, χρώμα και λογότυπο αν θέλετε. Πατήστε **Δημιουργία της σελίδας μου**: τα στοιχεία μπαίνουν αυτόματα σε όλη τη σελίδα και ανοίγει ο editor.",
        "Αλλάξτε τα κείμενα και τις τιμές με τα δικά σας (δείτε τον οδηγό «Αλλαγή κειμένων»).",
        "Βάλτε τις δικές σας φωτογραφίες (οδηγός «Φωτογραφίες»).",
        "Πατήστε **Προεπισκόπηση** για να τη δείτε όπως οι επισκέπτες, και **Δημοσίευση** όταν είστε έτοιμοι: διαλέγετε πακέτο, ή τη βγάζετε πρώτα online δωρεάν για 7 μέρες.",
      ],
      en: [
        "Create an account with your email. No card needed.",
        "Press **New business** and pick the template that fits your business. Every template comes with pages, text and photos ready.",
        "Press **Continue** and enter your business details: name, phone, email, address, opening hours, colour and a logo if you like. Press **Create my site**: the details go into the whole site and the editor opens.",
        "Change the texts and prices to your own (see the guide \"Changing text\").",
        "Add your own photos (guide \"Photos\").",
        "Press **Preview** to see it as visitors will, and **Publish** when you're ready: choose a plan, or put it online free for 7 days first.",
      ],
    },
    tips: {
      el: ["Όλες οι αλλαγές αποθηκεύονται αυτόματα λίγα δευτερόλεπτα αφού σταματήσετε να γράφετε."],
      en: ["Every change saves automatically a couple of seconds after you stop typing."],
    },
    open: { href: "/dashboard/new", label: { el: "Νέα σελίδα", en: "New site" } },
  },
  {
    slug: "edit-text",
    group: "edit",
    title: { el: "Αλλαγή κειμένων", en: "Changing text" },
    summary: { el: "Τίτλοι, περιγραφές, τιμές, ωράριο, τηλέφωνα.", en: "Headings, descriptions, prices, opening hours, phone numbers." },
    steps: {
      el: [
        "Από **Οι επιχειρήσεις μου** ανοίξτε την επιχείρησή σας και πατήστε **Επεξεργασία ιστοσελίδας**.",
        "Στα αριστερά διαλέξτε ποια σελίδα θέλετε (π.χ. Αρχική, Μενού, Επικοινωνία).",
        "Κάντε κλικ πάνω στην ενότητα που θέλετε να αλλάξετε. Στη δεξιά στήλη εμφανίζονται όλα τα κείμενά της.",
        "Γράψτε τα δικά σας. Η σελίδα στη μέση αλλάζει αμέσως.",
        "Για λίστες (π.χ. πιάτα, υπηρεσίες, κριτικές) ανοίξτε το στοιχείο από τη δεξιά στήλη, αλλάξτε το, ή πατήστε **+** για νέο και τον κάδο για διαγραφή.",
        "Για το όνομα της επιχείρησης, τα χρώματα και το μενού: κάντε κλικ σε κενό σημείο, ώστε να μην είναι επιλεγμένη καμία ενότητα. Η δεξιά στήλη δείχνει τότε τις ρυθμίσεις όλης της σελίδας.",
        "Όταν τελειώσετε, πατήστε **Δημοσίευση** για να φανούν οι αλλαγές στο κοινό.",
      ],
      en: [
        "From **My businesses** open your business and press **Edit website**.",
        "On the left, pick the page you want (e.g. Home, Menu, Contact).",
        "Click the section you want to change. The right column shows all its text.",
        "Type your own. The page in the middle updates at once.",
        "For lists (dishes, services, reviews) open the item in the right column and change it, press **+** to add one, or the bin to remove it.",
        "For the business name, colours and menu: click an empty spot so that no section is selected. The right column then shows the settings for the whole site.",
        "When you're done, press **Publish** so visitors see the changes.",
      ],
    },
    tips: {
      el: [
        "Μέχρι να πατήσετε Δημοσίευση, οι επισκέπτες βλέπουν την προηγούμενη έκδοση. Έτσι μπορείτε να δουλεύετε με την ησυχία σας.",
        "Η σελίδα αποθηκεύεται αυτόματα: δεν χάνετε τίποτα αν κλείσετε τον browser.",
      ],
      en: [
        "Until you press Publish, visitors see the previous version, so you can work at your own pace.",
        "Your work saves automatically: nothing is lost if you close the browser.",
      ],
    },
  },
  {
    slug: "photos",
    group: "edit",
    title: { el: "Φωτογραφίες", en: "Photos" },
    summary: { el: "Ανέβασμα, αλλαγή και καλές πρακτικές.", en: "Uploading, replacing and good practice." },
    steps: {
      el: [
        "Στον editor κάντε κλικ στην ενότητα με τη φωτογραφία (π.χ. η μεγάλη εικόνα στην κορυφή, γκαλερί, προϊόν).",
        "Στη δεξιά στήλη, στο πεδίο **Εικόνα**, πατήστε **Ανέβασμα εικόνας** και διαλέξτε φωτογραφία από τον υπολογιστή ή το κινητό σας.",
        "Η φωτογραφία ανεβαίνει και μπαίνει αμέσως στη σελίδα. Για να την αφαιρέσετε, πατήστε **Αφαίρεση**.",
        "Στη γκαλερί πατήστε **+** για κάθε νέα φωτογραφία και σύρετέ τες για να αλλάξετε τη σειρά.",
        "Για φωτογραφίες προϊόντων πηγαίνετε στο **E-shop**, ανοίξτε το προϊόν και προσθέστε έως 8 φωτογραφίες.",
      ],
      en: [
        "In the editor click the section with the photo (e.g. the big image at the top, a gallery, a product).",
        "In the right column, in the **Image** field, press **Upload image** and pick a photo from your computer or phone.",
        "The photo uploads and appears on the page at once. Press **Remove** to take it out.",
        "In a gallery press **+** for each new photo and drag them to reorder.",
        "For product photos go to **E-shop**, open the product and add up to 8 photos.",
      ],
    },
    tips: {
      el: [
        "Οριζόντιες φωτογραφίες για τις μεγάλες εικόνες, τετράγωνες για προϊόντα.",
        "Φωτογραφίες από κινητό είναι μια χαρά: τις μικραίνουμε αυτόματα για γρήγορη φόρτωση.",
        "Συμπληρώστε την **Περιγραφή εικόνας** όπου υπάρχει: βοηθά το Google και όσους δεν βλέπουν καλά.",
      ],
      en: [
        "Landscape photos for big images, square ones for products.",
        "Phone photos are fine: they are resized automatically so pages load fast.",
        "Fill in the **Image description** where there is one: it helps Google and people with low vision.",
      ],
    },
  },
  {
    slug: "sections",
    group: "edit",
    title: { el: "Ενότητες: προσθήκη, μετακίνηση, διαγραφή", en: "Sections: add, move, delete" },
    summary: { el: "Χτίστε τη σελίδα όπως τη θέλετε.", en: "Build the page the way you want it." },
    steps: {
      el: [
        "Στα αριστερά του editor υπάρχει η λίστα με όλες τις ενότητες (κείμενο, φωτογραφίες, υπηρεσίες, τιμές, κριτικές, χάρτης, φόρμα, κρατήσεις, προϊόντα κ.ά.).",
        "Σύρετε μια ενότητα μέσα στη σελίδα, ή πατήστε το **+** δίπλα της για να μπει στο τέλος.",
        "Για να αλλάξετε σειρά, πιάστε την ενότητα στη σελίδα και σύρετέ την πάνω ή κάτω.",
        "Για διαγραφή, επιλέξτε την ενότητα και πατήστε τον κάδο στην μπάρα της.",
        "Για αντίγραφο, πατήστε το κουμπί αντιγραφής στην ίδια μπάρα.",
      ],
      en: [
        "The editor's left column lists every section (text, photos, services, prices, reviews, map, form, bookings, products and more).",
        "Drag a section into the page, or press the **+** next to it to add it at the end.",
        "To reorder, grab the section on the page and drag it up or down.",
        "To delete, select the section and press the bin on its toolbar.",
        "To copy it, press the duplicate button on the same toolbar.",
      ],
    },
  },
  {
    slug: "pages-menu",
    group: "edit",
    title: { el: "Σελίδες και μενού", en: "Pages and menu" },
    summary: { el: "Νέες σελίδες, ονόματα στο μενού, σειρά, εξωτερικοί σύνδεσμοι.", en: "New pages, menu names, order, external links." },
    steps: {
      el: [
        "Στον editor, στη λίστα **Σελίδες**, πατήστε **Νέα σελίδα**. Μπορείτε να ξεκινήσετε από κενή ή από έτοιμη (Σχετικά, Υπηρεσίες, Γκαλερί, Επικοινωνία, Blog, Κρατήσεις, E-shop).",
        "Για να αλλάξετε το όνομα που φαίνεται στο μενού, πατήστε το μολυβάκι δίπλα στη σελίδα.",
        "Με τα βελάκια **Πάνω** / **Κάτω** αλλάζετε τη σειρά στο μενού.",
        "Αν δεν θέλετε μια σελίδα στο μενού, βγάλτε το **Εμφάνιση στο μενού**. Η σελίδα υπάρχει, απλώς δεν φαίνεται εκεί.",
        "Για σύνδεσμο προς άλλο site (π.χ. Instagram, Wolt), κάντε κλικ σε κενό σημείο και στις ρυθμίσεις, στο **Μενού πλοήγησης**, προσθέστε **Επιπλέον σύνδεσμο**.",
      ],
      en: [
        "In the editor, in the **Pages** list, press **New page**. Start blank or from a ready one (About, Services, Gallery, Contact, Blog, Bookings, Shop).",
        "To change the name shown in the menu, press the pencil next to the page.",
        "Use the **Up** / **Down** arrows to change the order in the menu.",
        "If you don't want a page in the menu, untick **Show in menu**. The page still exists, it just isn't listed there.",
        "For a link to another site (e.g. Instagram, Wolt), click an empty spot and, under **Navigation menu** in the settings, add an **Extra link**.",
      ],
    },
  },
  {
    slug: "publish",
    group: "start",
    title: { el: "Δημοσίευση και αλλαγές μετά", en: "Publishing, and changes later" },
    summary: { el: "Πώς βγαίνει online και πώς ενημερώνεται.", en: "How it goes online and how it stays up to date." },
    steps: {
      el: [
        "Πατήστε **Δημοσίευση** πάνω δεξιά στον editor. Την πρώτη φορά διαλέγετε πακέτο και πληρώνετε, ή πατάτε **Online δωρεάν για 7 μέρες** για να τη δοκιμάσετε πρώτα (μία φορά ανά λογαριασμό, αφού επιβεβαιώσετε το email σας).",
        "Σε λίγα δευτερόλεπτα η σελίδα είναι online σε μια δωρεάν διεύθυνση με https. Τη βλέπετε στην Επισκόπηση της επιχείρησής σας.",
        "Μπορείτε να αλλάζετε ό,τι θέλετε όσες φορές θέλετε, χωρίς χρέωση. Μετά από κάθε αλλαγή στον editor πατήστε ξανά **Δημοσίευση**.",
        "Προϊόντα, άρθρα blog και ρυθμίσεις κρατήσεων ενημερώνουν τη σελίδα αυτόματα, χωρίς να πατήσετε τίποτα.",
      ],
      en: [
        "Press **Publish** at the top right of the editor. The first time you choose a plan and pay, or press **Online free for 7 days** to try it first (once per account, after you confirm your email).",
        "Within seconds the site is online at a free https address, shown on its overview page.",
        "Change anything as often as you like, at no extra cost. After each change in the editor press **Publish** again.",
        "Products, blog posts and booking settings update the live site automatically.",
      ],
    },
  },
  {
    slug: "domain",
    group: "manage",
    title: { el: "Δικό σας domain", en: "Your own domain" },
    summary: { el: "π.χ. www.epixeirisi.com, σε όλα τα πακέτα.", en: "e.g. www.yourbusiness.com, on every plan." },
    steps: {
      el: [
        "Αγοράστε πρώτα ένα domain από έναν καταχωρητή της επιλογής σας (δείτε τον οδηγό «Πώς βρίσκω και αγοράζω domain»). Η Syrvane δεν πουλάει domains και δεν χρειάζεται τους κωδικούς σας.",
        "Δημοσιεύστε πρώτα τη σελίδα σας και ενεργοποιήστε τη συνδρομή. Στη δωρεάν εβδομάδα η σελίδα μένει στη διεύθυνση της Syrvane.",
        "Στις **Ρυθμίσεις** της επιχείρησής σας, στο **Δικό σας domain**, γράψτε το domain και πατήστε **Σύνδεση domain**. Ελέγχουμε ότι υπάρχει και ότι δεν το χρησιμοποιεί άλλη σελίδα.",
        "Στον πάροχό σας, στις ρυθμίσεις DNS, προσθέστε τις εγγραφές που σας δείχνουμε (συνήθως `A @ → 76.76.21.21` και `CNAME www → cname.vercel-dns.com`).",
        "Μέσα σε λίγη ώρα (έως 24 ώρες) εμφανίζεται **Συνδεδεμένο**. Το https ενεργοποιείται μόνο του, και το www και το σκέτο domain δουλεύουν και τα δύο.",
        "Βάλτε τις εγγραφές DNS μέσα σε 3 μέρες. Αλλιώς το domain αποσυνδέεται αυτόματα, ώστε κανείς να μη δεσμεύει ένα domain που δεν του ανήκει. Μπορείτε να το συνδέσετε ξανά όποτε θέλετε.",
        "Αν δείτε ότι το domain σας είναι ήδη συνδεδεμένο σε άλλη σελίδα, θα σας δείξουμε μια εγγραφή **TXT**. Προσθέστε τη στα DNS σας και πατήστε **Την πρόσθεσα, ελέγξτε**: αφού μόνο εσείς ελέγχετε τα DNS, το domain περνά σε εσάς.",
      ],
      en: [
        "First buy a domain from a registrar of your choice (see the guide \"Finding and buying a domain\"). Syrvane doesn't sell domains and never needs your passwords.",
        "Publish your site and activate your subscription first. During the free week the site stays on its Syrvane address.",
        "In your business's **Settings**, under **Your own domain**, enter it and press **Connect domain**. We check that it exists and that no other site uses it.",
        "At your provider, in the DNS settings, add the records we show you (usually `A @ → 76.76.21.21` and `CNAME www → cname.vercel-dns.com`).",
        "Within a while (up to 24 hours) it shows **Connected**. https is set up automatically, and both www and the bare domain work.",
        "Add the DNS records within 3 days. Otherwise the domain is disconnected automatically, so nobody can hold a domain that isn't theirs. You can connect it again whenever you like.",
        "If you see that your domain is already connected to another site, we show you a **TXT** record. Add it to your DNS and press **I've added it, check now**: since only you control the DNS, the domain moves to you.",
      ],
    },
  },
  {
    slug: "domain-buy",
    group: "manage",
    title: { el: "Πώς βρίσκω και αγοράζω domain", en: "Finding and buying a domain" },
    summary: { el: "Όνομα, κατάληξη, τιμή και τι να προσέξετε. Δεν προτείνουμε καμία εταιρεία.", en: "Name, ending, price and what to watch for. We don't recommend any company." },
    steps: {
      el: [
        "**Διαλέξτε όνομα.** Σύντομο, εύκολο να το πείτε στο τηλέφωνο και να το γράψει κάποιος σωστά. Συνήθως είναι το όνομα της επιχείρησης με λατινικούς χαρακτήρες, π.χ. `kommotirio-alma.com`. Αποφύγετε αριθμούς και πολλές παύλες.",
        "**Διαλέξτε κατάληξη.** Τα **.com.cy** και **.cy** δείχνουν ότι είστε στην Κύπρο. Το **.com** είναι το πιο γνωστό παντού. Το **.eu** ταιριάζει αν πουλάτε σε όλη την Ευρώπη. Αν μπορείτε, κρατήστε δύο (π.χ. .com.cy και .com) και συνδέστε το ένα.",
        "**Ελέγξτε αν είναι ελεύθερο.** Ψάξτε «καταχωρητής domain» ή «domain registrar»: όλοι έχουν αναζήτηση διαθεσιμότητας. Τα .cy και .com.cy τα διαχειρίζεται το Μητρώο .cy (nic.cy), και μπορεί να τα κατοχυρώσει οποιοσδήποτε, ακόμα κι αν δεν μένει στην Κύπρο.",
        "**Συγκρίνετε σωστά τις τιμές.** Δείτε την τιμή **ανανέωσης** και όχι μόνο του πρώτου χρόνου, που συχνά είναι προσφορά. Δεν χρειάζεστε hosting ή κατασκευή ιστοσελίδας από τον καταχωρητή: η σελίδα σας φιλοξενείται ήδη στη Syrvane. Το επαγγελματικό email (π.χ. info@epixeirisi.com) είναι ξεχωριστή, προαιρετική υπηρεσία.",
        "**Κατοχυρώστε το στο δικό σας όνομα.** Κάτοχος πρέπει να είστε εσείς ή η εταιρεία σας, με δικό σας email, ώστε το domain να μένει δικό σας ό,τι κι αν γίνει. Ανοίξτε την **αυτόματη ανανέωση**: αν λήξει, μπορεί να το πάρει κάποιος άλλος.",
        "**Συνδέστε το.** Με ενεργή συνδρομή, στις **Ρυθμίσεις** της επιχείρησής σας, στο **Δικό σας domain**, γράψτε το και ακολουθήστε τον οδηγό «Δικό σας domain». Δεν θα σας ζητήσουμε ποτέ κωδικούς.",
      ],
      en: [
        "**Pick a name.** Short, easy to say on the phone and easy to spell. Usually it's your business name in Latin letters, e.g. `alma-salon.com`. Avoid numbers and lots of hyphens.",
        "**Pick an ending.** **.com.cy** and **.cy** show you're in Cyprus. **.com** is the best known everywhere. **.eu** suits you if you sell across Europe. If you can, keep two (e.g. .com.cy and .com) and connect one.",
        "**Check it's free.** Search for \"domain registrar\": every registrar has an availability search. .cy and .com.cy are run by the .cy Registry (nic.cy), and anyone can register one, even if they don't live in Cyprus.",
        "**Compare prices properly.** Look at the **renewal** price, not just the first year, which is often a promotion. You don't need hosting or a website builder from the registrar: your site is already hosted on Syrvane. A business email (e.g. info@yourbusiness.com) is a separate, optional service.",
        "**Register it in your own name.** The owner must be you or your company, with your own email, so the domain stays yours whatever happens. Turn on **auto-renew**: if it expires, someone else can take it.",
        "**Connect it.** With an active subscription, go to your business's **Settings**, under **Your own domain**, enter it and follow the guide \"Your own domain\". We will never ask for your passwords.",
      ],
    },
    tips: {
      el: [
        "Η Syrvane δεν πουλάει domains και δεν παίρνει προμήθεια από καμία εταιρεία. Δεν προτείνουμε συγκεκριμένο καταχωρητή: διαλέγετε ελεύθερα.",
        "Μη διαλέξετε όνομα που είναι ήδη σήμα ή επωνυμία άλλης επιχείρησης: μπορεί να σας ζητήσουν να το παραδώσετε.",
        "Κολλήσατε; Στις **Ρυθμίσεις**, στο **Δικό σας domain**, πατήστε **Χρειάζεστε βοήθεια; Το κάνουμε μαζί σας**.",
      ],
      en: [
        "Syrvane doesn't sell domains and takes no commission from any company. We don't recommend a particular registrar: you choose freely.",
        "Don't choose a name that is already another business's trade mark or trading name: you may be asked to hand it over.",
        "Stuck? In **Settings**, under **Your own domain**, press **Need help? We'll do it with you**.",
      ],
    },
  },
  {
    slug: "more-customers",
    group: "manage",
    title: { el: "Περισσότεροι πελάτες: QR, κριτικές Google, ωράριο", en: "More customers: QR code, Google reviews, opening hours" },
    summary: { el: "Εργαλεία που φέρνουν κόσμο στη σελίδα και στο μαγαζί σας.", en: "Tools that bring people to your site and to your door." },
    steps: {
      el: [
        "**QR code.** Όταν η σελίδα σας είναι online, στη σελίδα της επιχείρησης στο dashboard βρίσκετε την κάρτα **Φέρτε πελάτες στη σελίδα σας**. Κατεβάστε το QR σε PNG για εκτύπωση (βιτρίνα, τραπέζια, κάρτες, αποδείξεις) ή σε SVG για το τυπογραφείο.",
        "Από την ίδια κάρτα μοιράζεστε τη σελίδα σας στο **WhatsApp** και στο **Facebook** με ένα κλικ.",
        "**Κριτικές Google.** Στο Google Business Profile σας βρείτε τον σύνδεσμο για να ζητάτε κριτικές και αντιγράψτε τον. Στις **Ρυθμίσεις**, στο **Κριτικές Google**, επικολλήστε τον: κάτω από τις κριτικές της σελίδας σας εμφανίζεται το κουμπί **Αφήστε μας κριτική στο Google**.",
        "Αν θέλετε, ανάψτε το **αυτόματο email**: την επόμενη μέρα μετά από ένα ραντεβού, ή όταν ολοκληρώνεται μια παραγγελία, ο πελάτης παίρνει ένα σύντομο email με τον σύνδεσμο. Στέλνεται μία φορά σε κάθε πελάτη, σε όλους χωρίς διάκριση, και στη φόρμα κράτησης ή παραγγελίας ο πελάτης μπορεί να διαλέξει να μην το λάβει.",
        "**Ανοιχτά τώρα.** Στην ενότητα **Ωράριο λειτουργίας**, οι επισκέπτες βλέπουν αν είστε ανοιχτά αυτή τη στιγμή και πότε κλείνετε ή ανοίγετε. Γράψτε μέρες και ώρες όπως τις λέτε, π.χ. «Δευτέρα - Παρασκευή» και «09:00 - 14:00, 17:00 - 21:00». Το κλείνετε από την ίδια ενότητα.",
        "**Μενού.** Σε εστιατόρια και καφέ, σημειώστε τα πιάτα με ετικέτες (Vegan, Χορτοφαγικό, Χωρίς γλουτένη, Πικάντικο, Σπεσιαλιτέ) και γράψτε σημείωση για τα αλλεργιογόνα κάτω από το μενού.",
      ],
      en: [
        "**QR code.** Once your site is online, your business's page in the dashboard has the card **Bring customers to your site**. Download the QR as PNG to print (shop window, tables, business cards, receipts) or as SVG for the print shop.",
        "From the same card, share your site on **WhatsApp** and **Facebook** in one click.",
        "**Google reviews.** In your Google Business Profile find the link for asking for reviews and copy it. In **Settings**, under **Google reviews**, paste it: a **Leave us a Google review** button appears under the reviews on your site.",
        "If you like, turn on the **automatic email**: the day after an appointment, or when an order is completed, the customer gets a short email with the link. It's sent once to each customer, to everyone alike, and customers can opt out on the booking or order form.",
        "**Open now.** In the **Opening hours** section, visitors see whether you're open right now and when you close or open. Write days and times the way you say them, e.g. \"Monday - Friday\" and \"09:00 - 14:00, 17:00 - 21:00\". Turn it off in the same section.",
        "**Menu.** For restaurants and cafés, mark dishes with tags (Vegan, Vegetarian, Gluten free, Spicy, Chef's special) and add a note about allergens under the menu.",
      ],
    },
    tips: {
      el: [
        "Μην προσφέρετε δώρα ή εκπτώσεις για κριτικές και μη ζητάτε κριτικές μόνο από ικανοποιημένους πελάτες: η Google το απαγορεύει.",
        "Στη σελίδα σας βάζετε μόνο αληθινές κριτικές πελατών σας. Οι επινοημένες κριτικές απαγορεύονται από τον νόμο για την προστασία των καταναλωτών.",
      ],
      en: [
        "Don't offer gifts or discounts for reviews, and don't ask only happy customers for reviews: Google forbids it.",
        "Only show real reviews from your customers on your site. Made-up reviews are against consumer protection law.",
      ],
    },
    open: { href: "/dashboard", label: { el: "Οι επιχειρήσεις μου", en: "My businesses" } },
  },
  {
    slug: "bookings",
    group: "sell",
    title: { el: "Κρατήσεις και ραντεβού", en: "Bookings and appointments" },
    summary: { el: "Υπηρεσίες, ωράριο, κλειστές μέρες, επιβεβαιώσεις. Στα πακέτα Επιχείρηση και E-shop.", en: "Services, hours, closed days, confirmations. On the Business and E-shop plans." },
    steps: {
      el: [
        "Ανοίξτε την καρτέλα **Κρατήσεις** της σελίδας σας.",
        "Ορίστε τις υπηρεσίες (όνομα, διάρκεια, τιμή), το ωράριο κάθε μέρας και πόσοι χωράνε ταυτόχρονα.",
        "Διαλέξτε αν οι κρατήσεις επιβεβαιώνονται αυτόματα ή τις εγκρίνετε εσείς.",
        "Προσθέστε κλειστές μέρες (αργίες, άδειες). Εκείνες τις μέρες δεν φαίνονται διαθέσιμες ώρες.",
        "Στον editor, βάλτε την ενότητα **Online κρατήσεις** σε όποια σελίδα θέλετε.",
        "Κάθε νέα κράτηση έρχεται με email και φαίνεται στην καρτέλα. Ο πελάτης παίρνει επιβεβαίωση και υπενθύμιση την προηγούμενη μέρα.",
        "Κρατήσεις από το τηλέφωνο τις περνάτε με **Νέα κράτηση**, ώστε να μην κλειστεί η ίδια ώρα δύο φορές.",
      ],
      en: [
        "Open your site's **Bookings** tab.",
        "Set your services (name, duration, price), each day's hours and how many people fit at once.",
        "Choose whether bookings are confirmed automatically or approved by you.",
        "Add closed days (holidays, time off). No times are offered on those days.",
        "In the editor, put the **Online bookings** section on any page.",
        "Each new booking arrives by email and shows in the tab. The customer gets a confirmation and a reminder the day before.",
        "Enter phone bookings with **New booking** so the same time can't be taken twice.",
      ],
    },
    tips: {
      el: ["Στο Basic η ίδια ενότητα γίνεται αίτημα κράτησης: σας έρχεται ως μήνυμα και απαντάτε εσείς στον πελάτη."],
      en: ["On Basic the same section becomes a booking request: it reaches you as a message and you reply to the customer."],
    },
  },
  {
    slug: "shop",
    group: "sell",
    title: { el: "E-shop: προϊόντα, μεγέθη, μεταφορικά", en: "Shop: products, sizes, shipping" },
    summary: { el: "Πώς στήνετε το κατάστημά σας. Στο πακέτο E-shop.", en: "How to set up your shop. On the E-shop plan." },
    steps: {
      el: [
        "Ανοίξτε την καρτέλα **E-shop** και πατήστε **Νέο προϊόν**: όνομα, περιγραφή, τιμή, απόθεμα, κατηγορία, φωτογραφίες.",
        "Για μεγέθη ή χρώματα, στις **Παραλλαγές** πατήστε **Προσθήκη επιλογής** (π.χ. Μέγεθος: S, M, L). Κάθε συνδυασμός έχει δικό του απόθεμα και, αν θέλετε, δική του τιμή.",
        "Στις ρυθμίσεις, στους **Τρόπους αποστολής**, ορίστε εσείς πόσο χρεώνετε (π.χ. Courier Κύπρος €5) και από ποιο ποσό η αποστολή είναι δωρεάν.",
        "Διαλέξτε αν δέχεστε αντικαταβολή, πληρωμή με κάρτα ή και τα δύο. Για κάρτα πατήστε **Σύνδεση με Stripe**: τα χρήματα πάνε κατευθείαν στον δικό σας λογαριασμό. Η Syrvane κρατά 1% μόνο στις πληρωμές με κάρτα.",
        "Στον editor βάλτε την ενότητα **Προϊόντα (e-shop)** σε μια σελίδα. Κάθε προϊόν αποκτά και δική του σελίδα.",
      ],
      en: [
        "Open the **E-shop** tab and press **New product**: name, description, price, stock, category, photos.",
        "For sizes or colours, under **Variants** press **Add option** (e.g. Size: S, M, L). Each combination has its own stock and, if you like, its own price.",
        "In the settings, under **Shipping methods**, set what you charge (e.g. Courier €5) and from what amount shipping is free.",
        "Choose cash on delivery, card payments or both. For cards press **Connect with Stripe**: the money goes straight to your own account. Syrvane keeps 1% of card payments only.",
        "In the editor put the **Products (e-shop)** section on a page. Every product also gets its own page.",
      ],
    },
  },
  {
    slug: "orders",
    group: "sell",
    title: { el: "Παραγγελίες, κουπόνια, επιστροφές", en: "Orders, coupons, refunds" },
    summary: { el: "Από τη νέα παραγγελία μέχρι την απόδειξη.", en: "From a new order to the receipt." },
    steps: {
      el: [
        "Κάθε νέα παραγγελία έρχεται με email και φαίνεται στο **E-shop** με μετρητή.",
        "Ανοίξτε την και αλλάξτε την κατάσταση (Στάλθηκε, Ολοκληρώθηκε, Ακυρώθηκε). Ο πελάτης ενημερώνεται με email.",
        "Για κουπόνι, στα **Κουπόνια έκπτωσης** πατήστε **Νέο κουπόνι** και ορίστε κωδικό, έκπτωση και όρια.",
        "Για αποδείξεις με ΦΠΑ, συμπληρώστε τα **Στοιχεία επιχείρησης και ΦΠΑ**. Ο πελάτης βλέπει την απόδειξη από το email του.",
        "Για επιστροφή χρημάτων, ανοίξτε την παραγγελία και πατήστε **Επιστροφή χρημάτων…**. Για κάρτα γίνεται μέσω του Stripe σας. Για μετρητά απλώς καταγράφεται.",
      ],
      en: [
        "Each new order arrives by email and shows in **E-shop** with a counter.",
        "Open it and change its status (Shipped, Completed, Cancelled). The customer is emailed.",
        "For a coupon, under **Discount coupons** press **New coupon** and set the code, discount and limits.",
        "For VAT receipts fill in **Business details and VAT**. The customer opens the receipt from their email.",
        "To refund, open the order and press **Refund…**. Card payments are refunded through your Stripe; cash refunds are recorded.",
      ],
    },
  },
  {
    slug: "messages",
    group: "manage",
    title: { el: "Μηνύματα και ειδοποιήσεις", en: "Messages and notifications" },
    summary: { el: "Πού έρχονται και πώς απαντάτε.", en: "Where they arrive and how to reply." },
    steps: {
      el: [
        "Κάθε φόρμα της σελίδας σας στέλνει τα μηνύματα στην καρτέλα **Μηνύματα** της επιχείρησής σας, και σας έρχεται email.",
        "Στις **Ενσωματώσεις** γράψτε το **Email της επιχείρησης** αν θέλετε οι ειδοποιήσεις να πηγαίνουν σε άλλο email από αυτό του λογαριασμού.",
        "Απαντάτε με ένα κλικ: email, κλήση ή WhatsApp.",
        "Οι πελάτες σας λαμβάνουν email με το όνομα της επιχείρησής σας, και οι απαντήσεις τους έρχονται σε εσάς.",
      ],
      en: [
        "Every form on your site sends messages to your business's **Messages** tab, and you get an email.",
        "Under **Integrations** set the **Business email** if notifications should go somewhere other than your account email.",
        "Reply with one click: email, call or WhatsApp.",
        "Your customers get emails with your business name, and their replies come to you.",
      ],
    },
  },
  {
    slug: "team",
    group: "manage",
    title: { el: "Η ομάδα σας", en: "Team members" },
    summary: { el: "Δώστε πρόσβαση χωρίς να δώσετε τον κωδικό σας.", en: "Give access without sharing your password." },
    steps: {
      el: [
        "Στις **Ρυθμίσεις** της επιχείρησής σας, στην **Ομάδα**, γράψτε το email του μέλους της ομάδας και διαλέξτε ρόλο.",
        "**Διαχειριστής**: αλλάζει τα πάντα εκτός από συνδρομή, domain και διαγραφή. **Προσωπικό**: βλέπει μόνο παραγγελίες, κρατήσεις και μηνύματα.",
        "Το μέλος της ομάδας λαμβάνει email, φτιάχνει δικό του λογαριασμό και βλέπει την επιχείρηση στο δικό του πάνελ, στο «Οι επιχειρήσεις μου».",
        "Μπορείτε να αλλάξετε ρόλο ή να τον αφαιρέσετε όποτε θέλετε.",
      ],
      en: [
        "In your business's **Settings**, under **Team**, enter their email and pick a role.",
        "**Manager**: changes everything except subscription, domain and deletion. **Staff**: only sees orders, bookings and messages.",
        "They get an email, create their own account and see the business in their own panel, under My businesses.",
        "Change their role or remove them any time.",
      ],
    },
  },
  {
    slug: "google",
    group: "manage",
    title: { el: "Να σας βρίσκουν στο Google", en: "Getting found on Google" },
    summary: { el: "Τι κάνουμε αυτόματα και τι κάνετε εσείς.", en: "What we do automatically and what you can do." },
    steps: {
      el: [
        "Κάθε σελίδα βγαίνει έτοιμη για Google: sitemap, γρήγορη φόρτωση, σωστή εμφάνιση σε κινητά και δομημένα στοιχεία για την επιχείρηση, τα προϊόντα και τα άρθρα σας.",
        "Στον editor, σε κάθε σελίδα, συμπληρώστε **Τίτλος σελίδας (Google)** και **Περιγραφή σελίδας (Google)** με λέξεις που ψάχνουν οι πελάτες σας (π.χ. «Κομμωτήριο στη Λεμεσό»).",
        "Βάλτε διεύθυνση, τηλέφωνο και ωράριο: το Google τα δείχνει στα αποτελέσματα.",
        "Στο **Google Search Console** προσθέστε τη σελίδα σας, αντιγράψτε τον κωδικό επιβεβαίωσης στις **Ενσωματώσεις** και στείλτε το sitemap (`/sitemap.xml`).",
        "Φτιάξτε δωρεάν **Google Business Profile** με τον ίδιο σύνδεσμο: είναι αυτό που εμφανίζεται στον χάρτη.",
        "Γράφετε άρθρα στο blog για ό,τι ρωτούν οι πελάτες σας. Βοηθά και το Google και τις απαντήσεις των AI.",
      ],
      en: [
        "Every site is built ready for Google: sitemap, fast loading, correct display on phones, and structured data for your business, products and posts.",
        "In the editor, on each page, fill in **Page title (Google)** and **Page description (Google)** with words your customers search for (e.g. \"Hair salon in Limassol\").",
        "Add your address, phone and hours: Google shows them in results.",
        "In **Google Search Console** add your site, paste the verification code under **Integrations** and submit the sitemap (`/sitemap.xml`).",
        "Create a free **Google Business Profile** with the same link: that's what appears on the map.",
        "Write blog posts about what your customers ask. It helps Google and AI answers alike.",
      ],
    },
    tips: {
      el: ["Κανείς δεν μπορεί να εγγυηθεί την πρώτη θέση στο Google. Η σελίδα σας όμως ξεκινά με όλα όσα χρειάζεται τεχνικά, και τα υπόλοιπα (καλά κείμενα, κριτικές, Google Business Profile) τα ελέγχετε εσείς."],
      en: ["Nobody can guarantee the top spot on Google. Your site starts with everything it needs technically; the rest (good text, reviews, a Google Business Profile) is in your hands."],
    },
  },
  {
    slug: "subscription",
    group: "manage",
    title: { el: "Συνδρομή, πακέτα και δεδομένα", en: "Subscription, plans and your data" },
    summary: { el: "Αλλαγή πακέτου, ακύρωση, εξαγωγή.", en: "Changing plan, cancelling, exporting." },
    steps: {
      el: [
        "Στις **Ρυθμίσεις** της επιχείρησής σας, στο **Πακέτο**, αλλάζετε πακέτο ή περνάτε σε **ετήσια** χρέωση (2 μήνες δώρο) όποτε θέλετε. Η διαφορά χρεώνεται αναλογικά.",
        "Με **Διαχείριση συνδρομής & τιμολόγια** ενημερώνετε κάρτα, κατεβάζετε τιμολόγια ή ακυρώνετε.",
        "Αν αποτύχει μια πληρωμή ή ακυρώσετε, σας ειδοποιούμε με email και μήνυμα στο dashboard πριν σταματήσει οτιδήποτε.",
        "Στα **Τα δεδομένα σας** κατεβάζετε πελάτες, παραγγελίες, κρατήσεις και μηνύματα σε Excel, όποτε θέλετε.",
        "Αν η συνδρομή σταματήσει, η σελίδα βγαίνει εκτός λειτουργίας αλλά τίποτα δεν σβήνεται. Ενεργοποιήστε ξανά και επιστρέφει όπως ήταν.",
        "Στη **δωρεάν εβδομάδα**, αν δεν διαλέξετε πακέτο, η σελίδα βγαίνει offline στις 7 μέρες. Κρατιέται άλλες 30 μέρες για να την επαναφέρετε με ένα πακέτο, και μετά διαγράφεται. Σας στέλνουμε email πριν από κάθε βήμα.",
      ],
      en: [
        "In your business's **Settings**, under **Plan**, switch plans or move to **yearly** billing (2 months free) whenever you like. The difference is prorated.",
        "With **Manage subscription & invoices** update your card, download invoices or cancel.",
        "If a payment fails or you cancel, we warn you by email and on your dashboard before anything stops.",
        "Under **Your data** download customers, orders, bookings and messages as Excel files at any time.",
        "If the subscription stops, the site goes offline but nothing is deleted. Reactivate and it comes back as it was.",
        "During the **free week**, if you don't choose a plan the site goes offline after 7 days. It is kept for 30 more days so you can bring it back with a plan, then deleted. We email you before each step.",
      ],
    },
  },
];

export const guideBySlug = (slug: string) => GUIDES.find((g) => g.slug === slug);

// Russian filled in from ./guides.ru.ts.
addRussian(GROUPS, GUIDES_RU);
addRussian(GUIDES, GUIDES_RU);
