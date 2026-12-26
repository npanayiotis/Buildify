/**
 * The platform's legal documents, in Greek and English.
 * Tokens in braces are filled in at render time from src/lib/legal/company.ts:
 * {brand} {company} {address} {reg} {vat} {email} {app} {fee} {date}.
 * A line starting with "- " is a bullet. **bold** works inside lines.
 * When the wording changes in a way users must accept again, bump LEGAL_VERSION.
 */

import { addRussian } from "@/lib/i18n/content";
import { LEGAL_RU } from "./docs.ru";

export const LEGAL_VERSION = "2026-12-26";

type L = { el: string; en: string; ru?: string };
export type LegalSection = { h: L; el: string[]; en: string[]; ru?: string[] };
export type LegalDoc = { slug: string; title: L; summary: L; sections: LegalSection[] };

const terms: LegalDoc = {
  slug: "terms",
  title: { el: "Όροι χρήσης", en: "Terms of service" },
  summary: {
    el: "Οι κανόνες για τη χρήση της {brand}: συνδρομές, πληρωμές, το περιεχόμενό σας και οι υποχρεώσεις και των δύο μας.",
    en: "The rules for using {brand}: subscriptions, payments, your content and what each of us is responsible for.",
  },
  sections: [
    {
      h: { el: "1. Ποιοι είμαστε", en: "1. Who we are" },
      el: [
        "Την υπηρεσία {brand} παρέχει: **{company}**, {address}{ids} («εμείς»). Επικοινωνία: {email}.",
        "Οι όροι αυτοί ισχύουν για κάθε χρήση της πλατφόρμας {app} και των sites που φτιάχνονται με αυτήν. Με τη δημιουργία λογαριασμού τους αποδέχεστε.",
        "Η υπηρεσία απευθύνεται κυρίως σε επιχειρήσεις και επαγγελματίες. Αν τη χρησιμοποιείτε ως καταναλωτής, έχετε επιπλέον όλα τα δικαιώματα που σας δίνει υποχρεωτικά ο νόμος, και τίποτα σε αυτούς τους όρους δεν τα περιορίζει.",
      ],
      en: [
        "{brand} is provided by **{company}**, {address}{ids} (\"we\"). Contact: {email}.",
        "These terms apply to any use of the {app} platform and the websites made with it. By creating an account you accept them.",
        "The service is mainly for businesses and professionals. If you use it as a consumer, you also have every right the law gives you, and nothing in these terms limits them.",
      ],
    },
    {
      h: { el: "2. Η υπηρεσία", en: "2. The service" },
      el: [
        "Σας παρέχουμε έτοιμα templates, εργαλεία επεξεργασίας και φιλοξενία για να έχετε τη δική σας ιστοσελίδα, με κρατήσεις και e-shop ανάλογα με το πακέτο.",
        "Ουσιαστικά «νοικιάζετε» ένα έτοιμο site με μηνιαία ή ετήσια συνδρομή. Εσείς το διαχειρίζεστε πλήρως: το περιεχόμενο, οι πελάτες, οι πωλήσεις και τα έσοδα είναι δικά σας.",
        "Πρέπει να είστε τουλάχιστον 18 ετών και να μας δίνετε αληθινά στοιχεία. Μπορείτε να συνδέεστε με email και κωδικό ή με τον λογαριασμό σας Google. Είστε υπεύθυνοι για την ασφάλεια του κωδικού σας και για ό,τι γίνεται από τον λογαριασμό σας, και από τα μέλη της ομάδας σας.",
      ],
      en: [
        "We provide ready-made templates, editing tools and hosting so you can have your own website, with bookings and an online shop depending on your plan.",
        "In short, you \"rent\" a ready-made website for a monthly or yearly subscription. You run it fully: the content, customers, sales and income are yours.",
        "You must be at least 18 and give us accurate details. You can sign in with an email and password or with your Google account. You are responsible for keeping your password safe and for everything done from your account, including by your team members.",
      ],
    },
    {
      h: { el: "3. Συνδρομές και πληρωμές", en: "3. Subscriptions and payments" },
      el: [
        "- Οι τιμές των πακέτων φαίνονται στη σελίδα τιμών και είναι τελικές: περιλαμβάνουν ΦΠΑ όπου οφείλεται.",
        "- Η συνδρομή χρεώνεται προκαταβολικά, κάθε μήνα ή κάθε χρόνο, και **ανανεώνεται αυτόματα** μέχρι να την ακυρώσετε.",
        "- Οι πληρωμές γίνονται μέσω Stripe. Δεν βλέπουμε ούτε αποθηκεύουμε τα στοιχεία της κάρτας σας.",
        "- Μπορείτε να αλλάξετε πακέτο ή να ακυρώσετε οποιαδήποτε στιγμή από το dashboard. Η ακύρωση ισχύει στο τέλος της περιόδου που έχετε πληρώσει.",
        "- Αν αλλάξουμε τις τιμές, θα σας ενημερώσουμε με email τουλάχιστον 30 ημέρες πριν. Η νέα τιμή ισχύει από την επόμενη ανανέωση και μπορείτε να ακυρώσετε πριν από αυτήν.",
        "- Για πληρωμές με κάρτα στο e-shop σας κρατάμε προμήθεια {fee}% ανά πληρωμή, που αφαιρείται αυτόματα από το Stripe. Σε επιστροφή χρημάτων επιστρέφεται και η προμήθεια.",
        "- Η υπηρεσία **«Με εκπρόσωπο»** (στήνουμε εμείς τη σελίδα σας) χρεώνεται εφάπαξ, με βάση την προσφορά που αποδέχεστε πριν ξεκινήσουμε, και δεν αντικαθιστά τη συνδρομή. Τη στήνουμε με τα ίδια templates και εργαλεία που έχει η πλατφόρμα. Δεν περιλαμβάνει προγραμματισμό ή λειτουργίες κατά παραγγελία.",
        "- Για το **πρόγραμμα συνεργατών** (προμήθεια για πελάτες που φέρνετε) ισχύουν επιπλέον οι όροι στη σελίδα [Πρόγραμμα συνεργατών](/partners#terms).",
        "- **Δωρεάν εβδομάδα:** μία φορά ανά λογαριασμό και με επιβεβαιωμένο email, μπορείτε να βγάλετε μία σελίδα online για 7 ημέρες χωρίς πληρωμή. Αν δεν διαλέξετε πακέτο μέχρι τότε, η σελίδα βγαίνει offline. Το περιεχόμενό της κρατιέται για άλλες 30 ημέρες, ώστε να μπορείτε ακόμα να διαλέξετε πακέτο και να την επαναφέρετε. Μετά διαγράφεται οριστικά. Σας ενημερώνουμε με email πριν λήξει η εβδομάδα, όταν η σελίδα βγει offline, και 3 ημέρες πριν από τη διαγραφή. Στη δωρεάν εβδομάδα η σελίδα λειτουργεί μόνο στη διεύθυνση της Syrvane. Δικό σας domain συνδέεται μόνο με πληρωμένη συνδρομή.",
      ],
      en: [
        "- Plan prices are shown on the pricing page and are final: they include VAT where it is due.",
        "- Subscriptions are charged in advance, monthly or yearly, and **renew automatically** until you cancel.",
        "- Payments are handled by Stripe. We never see or store your card details.",
        "- You can change plan or cancel at any time from your dashboard. Cancellation takes effect at the end of the period you have paid for.",
        "- If we change prices, we will email you at least 30 days in advance. The new price applies from your next renewal, and you can cancel before it.",
        "- For card payments in your online shop we keep a {fee}% fee per payment, deducted automatically by Stripe. If you refund a payment, the fee is refunded too.",
        "- The **\"With a representative\"** service (we set up your website for you) is charged once, based on the quote you accept before we start, and does not replace the subscription. We build it with the same templates and tools the platform offers. It does not include custom programming or custom features.",
        "- The **partner programme** (a share for customers you bring) is also governed by the terms on the [Partner programme](/partners#terms) page.",
        "- **Free week:** once per account and with a confirmed email address, you can put one website online for 7 days without paying. If you don't choose a plan by then, the website goes offline. Its content is kept for 30 more days so you can still choose a plan and bring it back; after that it is deleted for good. We email you before the week ends, when it goes offline, and 3 days before deletion. During the free week the website works only on its Syrvane address. Your own domain can be connected only with a paid subscription.",
      ],
    },
    {
      h: { el: "4. Δικαίωμα υπαναχώρησης και επιστροφές", en: "4. Right of withdrawal and refunds" },
      el: [
        "Μέσα σε **14 ημέρες** από την πρώτη πληρωμή μιας νέας συνδρομής μπορείτε να υπαναχωρήσετε χωρίς να δώσετε λόγο και να πάρετε **πίσω όλο το ποσό**. Δεν σας χρεώνουμε τις ημέρες που χρησιμοποιήσατε την υπηρεσία.",
        "**Πώς:** στις Ρυθμίσεις της σελίδας, στην ενότητα του πακέτου, πατήστε **«Υπαναχώρηση από τη σύμβαση εδώ»** και μετά **«Επιβεβαίωση υπαναχώρησης»**. Ο σύνδεσμος υπάρχει σε όλη τη διάρκεια των 14 ημερών. Η συνδρομή σταματά αμέσως και σας στέλνουμε αμέσως email με τη δήλωσή σας, την ημερομηνία και την ώρα που την κάνατε.",
        "Μπορείτε επίσης να μας στείλετε οποιαδήποτε σαφή δήλωση στο {email}, για παράδειγμα με αυτό το υπόδειγμα: «Προς {company}, {address}, {email}: Δηλώνω ότι υπαναχωρώ από τη σύμβαση για τη συνδρομή [πακέτο] της σελίδας [όνομα σελίδας], που ξεκίνησε στις [ημερομηνία]. Ονοματεπώνυμο: […]. Email λογαριασμού: […]. Ημερομηνία: […].»",
        "Επιστρέφουμε τα χρήματα μέσα σε 14 ημέρες από τη δήλωσή σας, με τον ίδιο τρόπο πληρωμής και χωρίς καμία χρέωση. Η σελίδα βγαίνει offline, αλλά το περιεχόμενό της κρατιέται όπως ορίζει η ενότητα 5, αν αλλάξετε γνώμη.",
        "Για την υπηρεσία «Με εκπρόσωπο»: αν μας ζητήσετε να ξεκινήσουμε μέσα στις 14 ημέρες και υπαναχωρήσετε, πληρώνετε μόνο το μέρος της δουλειάς που έγινε ως τότε. Αν η δουλειά ολοκληρωθεί πλήρως μέσα στις 14 ημέρες, με δική σας ρητή συγκατάθεση, το δικαίωμα υπαναχώρησης για αυτήν παύει.",
        "Μετά τις 14 ημέρες, η ακύρωση σταματά τις επόμενες χρεώσεις, αλλά δεν επιστρέφουμε το ποσό της τρέχουσας περιόδου, εκτός αν το προβλέπει ο νόμος. Η δωρεάν εβδομάδα δεν χρεώνεται, οπότε δεν χρειάζεται υπαναχώρηση.",
      ],
      en: [
        "Within **14 days** of the first payment for a new subscription you can withdraw without giving a reason and get a **full refund**. We don't charge for the days you used the service.",
        "**How:** in your website's Settings, in the plan section, press **\"Withdraw from contract here\"** and then **\"Confirm withdrawal\"**. The link is there for the whole 14 days. The subscription stops at once and we immediately email you your statement with the date and time you made it.",
        "You can also send any clear statement to {email}, for example using this model: \"To {company}, {address}, {email}: I hereby give notice that I withdraw from the contract for the [plan] subscription of the website [website name], started on [date]. Full name: […]. Account email: […]. Date: […].\"",
        "We refund you within 14 days of your statement, by the same payment method and without any charge. The website goes offline, but its content is kept as section 5 sets out, in case you change your mind.",
        "For the \"With a representative\" service: if you ask us to start within the 14 days and then withdraw, you pay only for the part of the work done until then. If the work is fully completed within the 14 days, with your express consent, the right of withdrawal for it ends.",
        "After 14 days, cancelling stops future charges, but we do not refund the current period unless the law requires it. The free week is not charged, so no withdrawal is needed.",
      ],
    },
    {
      h: { el: "5. Αν η πληρωμή δεν ολοκληρωθεί", en: "5. If a payment fails" },
      el: [
        "Αν μια χρέωση αποτύχει, σας ειδοποιούμε με email και το Stripe ξαναδοκιμάζει τη χρέωση. Μπορείτε να αλλάξετε κάρτα από το dashboard.",
        "Αν η πληρωμή δεν ολοκληρωθεί ή ακυρώσετε, το site σας τίθεται εκτός λειτουργίας και σας ενημερώνουμε ξανά. **Το περιεχόμενό σας δεν διαγράφεται**: επανέρχεται μόλις ξαναενεργοποιήσετε τη συνδρομή.",
        "Διατηρούμε τα δεδομένα ενός site που είχε συνδρομή και έγινε ανενεργό για τουλάχιστον 90 ημέρες. Πριν διαγράψουμε οτιδήποτε, θα σας στείλουμε email τουλάχιστον 30 ημέρες νωρίτερα, ώστε να κατεβάσετε ό,τι χρειάζεστε. Για σελίδες που ήταν online μόνο στη δωρεάν εβδομάδα ισχύει ο όρος της ενότητας 3.",
      ],
      en: [
        "If a charge fails, we email you and Stripe retries the payment. You can update your card from your dashboard.",
        "If payment is not completed or you cancel, your website is switched off and we notify you again. **Your content is not deleted**: it comes back as soon as you reactivate your subscription.",
        "We keep the data of a website that had a subscription and became inactive for at least 90 days. Before deleting anything, we will email you at least 30 days in advance so you can download what you need. Websites that were online only during the free week follow the rule in section 3.",
      ],
    },
    {
      h: { el: "6. Το περιεχόμενό σας", en: "6. Your content" },
      el: [
        "Ό,τι ανεβάζετε (κείμενα, φωτογραφίες, προϊόντα, άρθρα) **παραμένει δικό σας**. Μας δίνετε μόνο την άδεια να το αποθηκεύουμε, να το επεξεργαζόμαστε τεχνικά και να το εμφανίζουμε στο site σας, για όσο χρησιμοποιείτε την υπηρεσία.",
        "Εσείς ευθύνεστε για το περιεχόμενο και τη λειτουργία του site σας. Ειδικά:",
        "- να έχετε τα δικαιώματα για ό,τι δημοσιεύετε (φωτογραφίες, λογότυπα, κείμενα)",
        "- να έχετε δική σας πολιτική απορρήτου για τους επισκέπτες και τους πελάτες σας (σας δίνουμε έτοιμο πρότυπο)",
        "- να τηρείτε τη νομοθεσία για τους καταναλωτές στο e-shop σας: τιμές, ΦΠΑ, όροι πώλησης, δικαίωμα επιστροφής 14 ημερών, αποδείξεις",
        "- να απαντάτε στους πελάτες σας για τις κρατήσεις, τις παραγγελίες και τις επιστροφές τους",
        "- να δέχεστε τις υπαναχωρήσεις των αγοραστών σας: η πλατφόρμα βάζει μόνη της σε κάθε e-shop τον σύνδεσμο «Υπαναχώρηση από τη σύμβαση εδώ», στέλνει στον αγοραστή την επιβεβαίωση και σας ειδοποιεί, αλλά την επιστροφή των χρημάτων την κάνετε εσείς",
        "- στις εκπτώσεις, η διαγραμμένη τιμή να είναι η χαμηλότερη τιμή των 30 ημερών πριν από την έκπτωση (στις «Προσφορές» το κάνει μόνη της η πλατφόρμα)",
        "- να δείχνετε στους αγοραστές την εναρμονισμένη ειδοποίηση της ΕΕ για τη νόμιμη εγγύηση, όταν πουλάτε προϊόντα",
        "- να τηρείτε τις φορολογικές σας υποχρεώσεις (ΦΠΑ, αποδείξεις, τιμολόγια)",
        "Τα εργαλεία και τα πρότυπα κείμενα της πλατφόρμας σάς βοηθούν, αλλά δεν αντικαθιστούν νομική συμβουλή για τη δική σας επιχείρηση.",
        "Τα templates, ο κώδικας, το design και το όνομα {brand} ανήκουν σε εμάς. Δεν επιτρέπεται να τα αντιγράψετε ή να τα μεταπωλήσετε.",
      ],
      en: [
        "Everything you upload (text, photos, products, articles) **stays yours**. You only give us permission to store it, process it technically and show it on your website for as long as you use the service.",
        "You are responsible for the content and operation of your website. In particular:",
        "- you must have the rights to what you publish (photos, logos, text)",
        "- you need your own privacy policy for your visitors and customers (we give you a ready-made template)",
        "- you must follow consumer law in your online shop: prices, VAT, terms of sale, the 14-day right of return, receipts",
        "- you answer your own customers about their bookings, orders and returns",
        "- you accept your buyers' withdrawals: the platform adds the \"Withdraw from contract here\" link to every online shop by itself, sends the buyer the acknowledgement and notifies you, but you make the refund",
        "- in price reductions, the crossed-out price must be the lowest price of the 30 days before the reduction (in \"Sales\" the platform does this for you)",
        "- you show buyers the EU harmonised notice on the legal guarantee when you sell goods",
        "- you meet your tax obligations (VAT, receipts, invoices)",
        "The platform's tools and model texts help you, but they don't replace legal advice for your own business.",
        "The templates, code, design and the {brand} name belong to us. You may not copy or resell them.",
      ],
    },
    {
      h: { el: "7. Επιτρεπόμενη χρήση και αφαίρεση περιεχομένου", en: "7. Acceptable use and content removal" },
      el: [
        "Απαγορεύεται η χρήση της {brand} για παράνομο περιεχόμενο ή δραστηριότητα. Οι αναλυτικοί κανόνες είναι στη σελίδα [Κανόνες χρήσης και αναφορά περιεχομένου](/legal/acceptable-use).",
        "Δεν ελέγχουμε από πριν τι δημοσιεύετε. Αν μας αναφερθεί ή μάθουμε ότι κάτι είναι παράνομο ή παραβιάζει αυτούς τους όρους, μπορεί να το αφαιρέσουμε ή να περιορίσουμε το site. Θα σας εξηγήσουμε γραπτώς τον λόγο και μπορείτε να ζητήσετε επανεξέταση.",
        "Σε σοβαρές ή επαναλαμβανόμενες παραβάσεις μπορούμε να κλείσουμε τον λογαριασμό. Αν η παράβαση δεν είναι δική σας ευθύνη, επιστρέφουμε το ποσό για την περίοδο που δεν χρησιμοποιήσατε.",
        "Κάθε απόφαση την παίρνει άνθρωπος: δεν χρησιμοποιούμε αυτόματα συστήματα για να ελέγχουμε ή να αφαιρούμε περιεχόμενο. Μπορείτε να ζητήσετε επανεξέταση μέσα σε 6 μήνες από την απόφαση, γράφοντας στο {email}, και έχετε πάντα το δικαίωμα να προσφύγετε στα δικαστήρια.",
      ],
      en: [
        "You may not use {brand} for illegal content or activity. The detailed rules are on the [Acceptable use and content reports](/legal/acceptable-use) page.",
        "We do not check what you publish in advance. If something is reported to us, or we learn that it is illegal or breaks these terms, we may remove it or restrict the website. We will explain the reason in writing and you can ask us to review the decision.",
        "For serious or repeated breaches we may close the account. If the breach is not your fault, we refund the period you did not use.",
        "Every decision is made by a person: we don't use automated systems to review or remove content. You can ask for a review within 6 months of a decision by writing to {email}, and you can always go to court.",
      ],
    },
    {
      h: { el: "8. Domains και άλλες υπηρεσίες", en: "8. Domains and other services" },
      el: [
        "Το δικό σας domain (π.χ. www.epixeirisi.com) το αγοράζετε και το κατέχετε εσείς, από όποιον πάροχο θέλετε. Εμείς απλώς το συνδέουμε με το site σας και, αν το ζητήσετε, σας καθοδηγούμε, χωρίς να μας δώσετε ποτέ τους κωδικούς σας.",
        "Συνδέετε μόνο domain που σας ανήκει. Αν οι ρυθμίσεις DNS δεν δείχνουν στη σελίδα σας μέσα σε 3 ημέρες, το domain αποσυνδέεται αυτόματα. Αν ο κάτοχος ενός domain αποδείξει με εγγραφή DNS ότι του ανήκει, το domain περνά στη δική του σελίδα και σας ενημερώνουμε με email. Η σελίδα σας συνεχίζει να λειτουργεί στη διεύθυνση της Syrvane.",
        "Κάποιες λειτουργίες βασίζονται σε άλλες εταιρείες, όπως το Stripe για πληρωμές και τα Google Analytics και Meta Pixel αν τα ενεργοποιήσετε. Για αυτές ισχύουν και οι δικοί τους όροι.",
      ],
      en: [
        "You buy and own your own domain (e.g. www.yourbusiness.com) from any provider you like. We only connect it to your website and, if you ask, guide you through it, without you ever giving us your passwords.",
        "Connect only a domain that belongs to you. If its DNS settings don't point to your website within 3 days, the domain is disconnected automatically. If the owner of a domain proves with a DNS record that it is theirs, the domain moves to their website and we tell you by email. Your website keeps working on its Syrvane address.",
        "Some features rely on other companies, such as Stripe for payments, and Google Analytics and Meta Pixel if you turn them on. Their own terms also apply to those.",
      ],
    },
    {
      h: { el: "9. Διαθεσιμότητα και υποστήριξη", en: "9. Availability and support" },
      el: [
        "Προσπαθούμε η υπηρεσία να λειτουργεί συνεχώς, αλλά μπορεί να υπάρξουν σύντομες διακοπές για συντήρηση ή λόγω τρίτων παρόχων. Για προγραμματισμένες διακοπές σας ειδοποιούμε από πριν όπου είναι δυνατό.",
        "Υποστήριξη παρέχουμε μέσω της σελίδας Επικοινωνία, με email και με τον βοηθό μέσα στην πλατφόρμα. Ο βοηθός είναι αυτόματος: απαντά με έτοιμες απαντήσεις από τους οδηγούς μας και δεν είναι άνθρωπος. Για να μιλήσετε με άνθρωπο, γράψτε στην Υποστήριξη.",
      ],
      en: [
        "We aim to keep the service running at all times, but there may be short interruptions for maintenance or because of third-party providers. We announce planned interruptions in advance where possible.",
        "Support is available through the Contact page, by email and through the assistant in the platform. The assistant is automated: it answers with ready-made answers from our guides and is not a person. To reach a person, write to Support.",
      ],
    },
    {
      h: { el: "10. Ευθύνη", en: "10. Liability" },
      el: [
        "Η συνολική μας ευθύνη για οποιαδήποτε ζημιά περιορίζεται στο ποσό που μας πληρώσατε τους τελευταίους 12 μήνες. Δεν ευθυνόμαστε για διαφυγόντα κέρδη ή έμμεσες ζημιές, ούτε για το περιεχόμενο των sites ή τις συναλλαγές σας με τους πελάτες σας.",
        "Οι περιορισμοί αυτοί δεν ισχύουν για δόλο ή βαριά αμέλεια, για θάνατο ή σωματική βλάβη, ούτε περιορίζουν δικαιώματα που σας δίνει υποχρεωτικά ο νόμος ως καταναλωτή.",
      ],
      en: [
        "Our total liability for any damage is limited to the amount you paid us in the last 12 months. We are not liable for lost profits or indirect damage, or for the content of websites or your dealings with your customers.",
        "These limits do not apply to intent or gross negligence, death or personal injury, and do not limit rights the law gives you as a consumer.",
      ],
    },
    {
      h: { el: "11. Αλλαγή παρόχου και εξαγωγή δεδομένων", en: "11. Switching provider and exporting your data" },
      el: [
        "Μπορείτε οποιαδήποτε στιγμή να σταματήσετε τη συνδρομή και να πάτε σε άλλον πάροχο. Δεν υπάρχει ελάχιστη διάρκεια ούτε περίοδος προειδοποίησης: η ακύρωση ισχύει στο τέλος της περιόδου που έχετε πληρώσει, ή αμέσως αν κλείσετε τον λογαριασμό.",
        "Από τις Ρυθμίσεις κάθε σελίδας, στην ενότητα «Τα δεδομένα σας», κατεβάζετε όποτε θέλετε, δωρεάν:",
        "- **όλα τα δεδομένα της σελίδας σε ένα αρχείο JSON:** σελίδες και κείμενα, εμφάνιση, ρυθμίσεις, προϊόντα, άρθρα, παραγγελίες, κρατήσεις, μηνύματα και τις διευθύνσεις όλων των φωτογραφιών, ώστε να τις κατεβάσετε κι αυτές",
        "- **πελάτες, παραγγελίες, κρατήσεις και μηνύματα σε αρχεία CSV**, που ανοίγουν στο Excel",
        "Δεν χρεώνουμε τίποτα για την αλλαγή παρόχου ή την εξαγωγή. Αν το ζητήσετε, σας βοηθάμε στη μεταφορά και συνεργαζόμαστε καλόπιστα με τον νέο πάροχο, ενώ η σελίδα σας συνεχίζει να λειτουργεί κανονικά μέχρι το τέλος της πληρωμένης περιόδου.",
        "Μετά τη λήξη της συνδρομής ή το κλείσιμο του λογαριασμού, τα δεδομένα σας μένουν διαθέσιμα για εξαγωγή τουλάχιστον 90 ημέρες (30 ημέρες για σελίδες που ήταν online μόνο στη δωρεάν εβδομάδα). Για κλειστό λογαριασμό, γράψτε μας και σας τα δίνουμε ή τον επαναφέρουμε. Μετά διαγράφονται οριστικά, και σας ενημερώνουμε πριν.",
        "Δεν μεταφέρονται τα templates, ο κώδικας και το design της πλατφόρμας, που ανήκουν σε εμάς (ενότητα 6). Το domain σας είναι δικό σας και το συνδέετε όπου θέλετε.",
      ],
      en: [
        "You can stop your subscription and move to another provider at any time. There is no minimum term and no notice period: cancelling takes effect at the end of the period you have paid for, or at once if you close your account.",
        "From each website's Settings, in the \"Your data\" section, you can download at any time, free of charge:",
        "- **all of the website's data in one JSON file:** pages and texts, design, settings, products, articles, orders, bookings, messages and the addresses of every photo, so you can download them too",
        "- **customers, orders, bookings and messages as CSV files**, which open in Excel",
        "We charge nothing for switching provider or exporting. If you ask, we help with the move and cooperate in good faith with the new provider, while your website keeps working normally until the end of the paid period.",
        "After the subscription ends or the account is closed, your data stays available for export for at least 90 days (30 days for websites that were online only during the free week). For a closed account, write to us and we give it to you or restore the account. After that it is deleted for good, and we tell you beforehand.",
        "The platform's templates, code and design, which belong to us (section 6), are not transferred. Your domain is yours to connect wherever you like.",
      ],
    },
    {
      h: { el: "12. Αλλαγές στους όρους και λήξη", en: "12. Changes and termination" },
      el: [
        "Αν αλλάξουμε ουσιαστικά τους όρους, θα σας ενημερώσουμε με email τουλάχιστον 30 ημέρες πριν ισχύσουν. Αν δεν συμφωνείτε, μπορείτε να ακυρώσετε πριν από αυτή την ημερομηνία.",
        "Μπορείτε να κλείσετε τον λογαριασμό σας οποιαδήποτε στιγμή, από τη σελίδα «Λογαριασμός» με το κουμπί «Κλείσιμο λογαριασμού». Με το κλείσιμο ακυρώνονται αμέσως οι συνδρομές (δεν υπάρχει άλλη χρέωση), οι σελίδες βγαίνουν offline, τα μέλη της ομάδας σας χάνουν την πρόσβαση και ο λογαριασμός μπαίνει σε αρχείο για 90 ημέρες. Ως τότε μπορείτε να τον επαναφέρετε γράφοντας στην Υποστήριξη ή στο {email}. Μετά, οι σελίδες και τα προσωπικά σας δεδομένα διαγράφονται οριστικά. Πριν το κλείσιμο μπορείτε να κατεβάσετε τα μηνύματα, τις παραγγελίες, τις κρατήσεις και τους πελάτες σας σε αρχεία CSV, που ανοίγουν και στο Excel.",
      ],
      en: [
        "If we change these terms substantially, we will email you at least 30 days before they take effect. If you do not agree, you can cancel before that date.",
        "You can close your account at any time, from the Account page with the Close account button. Closing cancels your subscriptions at once (no further charges), takes your websites offline, removes your team members' access and moves the account to an archive for 90 days. Until then you can restore it by writing to Support or to {email}. After that, your websites and personal data are deleted for good. Before closing it you can download your messages, orders, bookings and customers as CSV files, which also open in Excel.",
      ],
    },
    {
      h: { el: "13. Δίκαιο και επικοινωνία", en: "13. Law and contact" },
      el: [
        "Οι όροι διέπονται από το δίκαιο της Κυπριακής Δημοκρατίας. Αρμόδια είναι τα δικαστήρια της Κύπρου, χωρίς να περιορίζεται το δικαίωμα ενός καταναλωτή να προσφύγει στα δικαστήρια της χώρας του.",
        "Αν είστε καταναλωτής και δεν βρούμε λύση μαζί, μπορείτε να απευθυνθείτε στην Υπηρεσία Προστασίας του Καταναλωτή του Υπουργείου Ενέργειας, Εμπορίου και Βιομηχανίας ή σε φορέα εναλλακτικής επίλυσης καταναλωτικών διαφορών στην Κύπρο.",
        "Για οποιοδήποτε θέμα, και ως ενιαίο σημείο επικοινωνίας για χρήστες και αρχές βάσει της Πράξης για τις Ψηφιακές Υπηρεσίες (DSA), γράψτε μας στο {email}, στα ελληνικά ή στα αγγλικά.",
        "Ισχύουν από {date}.",
      ],
      en: [
        "These terms are governed by the law of the Republic of Cyprus. The courts of Cyprus have jurisdiction, without limiting a consumer's right to go to the courts of their own country.",
        "If you are a consumer and we can't find a solution together, you can turn to the Consumer Protection Service of the Ministry of Energy, Commerce and Industry or to an alternative consumer dispute resolution body in Cyprus.",
        "For any matter, and as the single point of contact for users and authorities under the Digital Services Act (DSA), write to {email}, in Greek or English.",
        "Effective from {date}.",
      ],
    },
  ],
};

const privacy: LegalDoc = {
  slug: "privacy",
  title: { el: "Πολιτική απορρήτου", en: "Privacy policy" },
  summary: {
    el: "Ποια προσωπικά δεδομένα συλλέγουμε, γιατί, με ποιους τα μοιραζόμαστε και ποια δικαιώματα έχετε σύμφωνα με τον GDPR.",
    en: "What personal data we collect, why, who we share it with and what rights you have under the GDPR.",
  },
  sections: [
    {
      h: { el: "1. Υπεύθυνος επεξεργασίας", en: "1. Data controller" },
      el: [
        "Υπεύθυνος για τα δεδομένα των χρηστών της πλατφόρμας είναι: **{company}**, {address}. Επικοινωνία για θέματα απορρήτου: {email}.",
        "Για τα δεδομένα των **επισκεπτών και πελατών των sites** (μηνύματα, κρατήσεις, παραγγελίες) υπεύθυνος είναι ο ιδιοκτήτης κάθε site. Εμείς τα επεξεργαζόμαστε μόνο για λογαριασμό του, σύμφωνα με τη [Σύμβαση επεξεργασίας δεδομένων](/legal/dpa). Για αυτά απευθυνθείτε πρώτα στον ιδιοκτήτη του site.",
      ],
      en: [
        "The controller for the data of platform users is **{company}**, {address}. Privacy contact: {email}.",
        "For the data of **website visitors and customers** (messages, bookings, orders) the controller is the owner of each website. We only process it on their behalf, under the [Data processing agreement](/legal/dpa). For that data, please contact the website owner first.",
      ],
    },
    {
      h: { el: "2. Τι δεδομένα συλλέγουμε", en: "2. What data we collect" },
      el: [
        "- **Λογαριασμός:** όνομα, email, κωδικός (αποθηκεύεται μόνο κρυπτογραφημένος), γλώσσα, μέλη ομάδας που προσκαλείτε.",
        "- **Σύνδεση με Google:** αν τη διαλέξετε, η Google μάς δίνει μόνο το όνομα, το email σας, ότι το email είναι επιβεβαιωμένο και έναν αριθμό λογαριασμού. Δεν παίρνουμε τον κωδικό σας ούτε πρόσβαση σε άλλα δεδομένα σας στη Google.",
        "- **Χρέωση:** πακέτο, ιστορικό συνδρομής, στοιχεία τιμολόγησης, και η δήλωσή σας αν υπαναχωρήσετε από συνδρομή. Τα στοιχεία κάρτας τα έχει μόνο το Stripe.",
        "- **Περιεχόμενο:** ό,τι βάζετε στα sites σας (κείμενα, φωτογραφίες, προϊόντα, άρθρα).",
        "- **Επικοινωνία:** μηνύματα υποστήριξης και αιτήματα που μας στέλνετε.",
        "- **Τεχνικά:** διεύθυνση IP, τύπος συσκευής και αρχεία καταγραφής του server, για ασφάλεια και εντοπισμό σφαλμάτων.",
        "- **Από πού ήρθατε:** αν φτάσατε από διαφήμιση, από σύνδεσμο συνεργάτη ή από άλλο site, κρατάμε μαζί με τον λογαριασμό σας την πηγή (ετικέτες καμπάνιας, κωδικό συνεργάτη, το site που σας έστειλε), για να μετράμε ποιες προωθήσεις δουλεύουν και να πληρώνουμε τους συνεργάτες.",
        "- **Πρόγραμμα συνεργατών:** για τους συνεργάτες, το ονοματεπώνυμο του δικαιούχου και το IBAN για τις πληρωμές, και ποιοι πελάτες ήρθαν από τον σύνδεσμό τους με τα ποσά της προμήθειας.",
        "- **Επισκέψεις στα sites:** μόνο πόσες φορές ανοίχτηκε κάθε σελίδα ανά ημέρα, χωρίς cookie και χωρίς IP ή άλλο στοιχείο του επισκέπτη.",
        "Δεν πουλάμε δεδομένα, δεν τα χρησιμοποιούμε για διαφημίσεις και δεν βάζουμε διαφημιστικά cookies στην πλατφόρμα.",
      ],
      en: [
        "- **Account:** name, email, password (stored only in encrypted form), language, team members you invite.",
        "- **Sign-in with Google:** if you choose it, Google gives us only your name, your email, that the email is verified and an account number. We don't get your password or access to any other data of yours at Google.",
        "- **Billing:** plan, subscription history, invoicing details, and your statement if you withdraw from a subscription. Only Stripe holds card details.",
        "- **Content:** what you put on your websites (text, photos, products, articles).",
        "- **Communication:** support messages and requests you send us.",
        "- **Technical:** IP address, device type and server logs, for security and troubleshooting.",
        "- **Where you came from:** if you arrived from an ad, a partner's link or another website, we keep the source with your account (campaign tags, partner code, the referring site), to measure which promotions work and to pay partners.",
        "- **Partner programme:** for partners, the account holder's name and IBAN for payouts, and which customers came through their link with the commission amounts.",
        "- **Visits to websites:** only how many times each page was opened per day, without a cookie and without the visitor's IP or any other detail.",
        "We do not sell data, do not use it for advertising and do not set advertising cookies on the platform.",
      ],
    },
    {
      h: { el: "3. Γιατί και με ποια νομική βάση", en: "3. Why, and on what legal basis" },
      el: [
        "- **Εκτέλεση σύμβασης:** για να λειτουργεί ο λογαριασμός και τα sites σας, να χρεώνεται η συνδρομή και να σας εξυπηρετούμε.",
        "- **Νομική υποχρέωση:** για τιμολόγηση, φορολογικά αρχεία και αιτήματα αρχών.",
        "- **Έννομο συμφέρον:** για την ασφάλεια (π.χ. κλείδωμα μετά από πολλές λάθος συνδέσεις), την πρόληψη απάτης, τη βελτίωση της υπηρεσίας, τη μέτρηση των προωθήσεων, και για χρήσιμα email για τις σελίδες σας (υπενθύμιση για σελίδα που δεν τελειώσατε, μηνιαία αναφορά). Τα email αυτά τα σταματάτε με ένα κλικ από τον σύνδεσμο στο κάτω μέρος τους.",
        "- **Συγκατάθεση:** για ό,τι προαιρετικό, όπως ενημερωτικά email και το cookie που θυμάται ποιος σας σύστησε (syr_src). Μπορείτε να την ανακαλέσετε οποιαδήποτε στιγμή.",
        "Δεν παίρνουμε αποφάσεις για εσάς μόνο με αυτόματα μέσα, που να έχουν νομικές ή παρόμοια σημαντικές συνέπειες.",
      ],
      en: [
        "- **Performance of a contract:** to run your account and websites, charge your subscription and support you.",
        "- **Legal obligation:** for invoicing, tax records and requests from authorities.",
        "- **Legitimate interest:** for security (e.g. locking sign-in after many wrong attempts), fraud prevention, improving the service, measuring promotions, and for useful emails about your websites (a reminder about a site you didn't finish, a monthly report). You can stop these emails with one click from the link at their bottom.",
        "- **Consent:** for anything optional, such as newsletters and the cookie that remembers who recommended us (syr_src). You can withdraw it at any time.",
        "We don't make decisions about you by automated means alone that have legal or similarly significant effects.",
      ],
    },
    {
      h: { el: "4. Με ποιους τα μοιραζόμαστε", en: "4. Who we share it with" },
      el: [
        "Χρησιμοποιούμε αξιόπιστους παρόχους που επεξεργάζονται δεδομένα μόνο για λογαριασμό μας, με σύμβαση επεξεργασίας:",
        "- **Vercel Inc.:** φιλοξενία της πλατφόρμας και των sites, και αποθήκευση φωτογραφιών. Η πλατφόρμα τρέχει στη Φρανκφούρτη. Οι σελίδες και οι φωτογραφίες διανέμονται από το παγκόσμιο δίκτυο της Vercel, για να ανοίγουν γρήγορα.",
        "- **Neon:** βάση δεδομένων, σε servers στη Φρανκφούρτη (ΕΕ).",
        "- **Stripe:** πληρωμές συνδρομών και e-shop.",
        "- **Resend:** αποστολή email (επιβεβαιώσεις, ειδοποιήσεις, επαναφορά κωδικού).",
        "- **Bunny Fonts (BunnyWay d.o.o., Σλοβενία, ΕΕ):** γραμματοσειρές για την πλατφόρμα και τα sites, χωρίς cookies και χωρίς καταγραφή επισκεπτών.",
        "- **Namecheap, Inc. (Private Email):** η θυρίδα email της υποστήριξης. Τα email που μας στέλνετε αποθηκεύονται εκεί.",
        "- **Google Ireland Ltd:** μόνο αν συνδεθείτε με Google. Για τον λογαριασμό σας Google η Google είναι ξεχωριστός υπεύθυνος επεξεργασίας, με τη δική της πολιτική απορρήτου.",
        "Οι φωτογραφίες των templates (από το Unsplash) φορτώνουν μέσα από τους δικούς μας servers, οπότε ο browser σας δεν επικοινωνεί με το Unsplash.",
        "Όπου δεδομένα μεταφέρονται εκτός ΕΟΧ (π.χ. σε εταιρείες με έδρα τις ΗΠΑ), προστατεύονται από το Πλαίσιο Προστασίας Δεδομένων ΕΕ-ΗΠΑ ή από Τυποποιημένες Συμβατικές Ρήτρες της Ευρωπαϊκής Επιτροπής.",
        "Δίνουμε δεδομένα σε αρχές μόνο όταν το απαιτεί ο νόμος.",
      ],
      en: [
        "We use trusted providers that process data only on our behalf, under a data processing agreement:",
        "- **Vercel Inc.:** hosting of the platform and websites, and photo storage. The platform runs in Frankfurt. Pages and photos are delivered from Vercel's global network so they open quickly.",
        "- **Neon:** database, on servers in Frankfurt (EU).",
        "- **Stripe:** subscription and online shop payments.",
        "- **Resend:** sending email (confirmations, notifications, password resets).",
        "- **Bunny Fonts (BunnyWay d.o.o., Slovenia, EU):** web fonts for the platform and websites, without cookies and without logging visitors.",
        "- **Namecheap, Inc. (Private Email):** the support mailbox. Emails you send us are stored there.",
        "- **Google Ireland Ltd:** only if you sign in with Google. For your Google account, Google is a separate controller with its own privacy policy.",
        "Template photos (from Unsplash) load through our own servers, so your browser never contacts Unsplash.",
        "Where data is transferred outside the EEA (e.g. to companies based in the US), it is protected by the EU-US Data Privacy Framework or the European Commission's Standard Contractual Clauses.",
        "We give data to authorities only when the law requires it.",
      ],
    },
    {
      h: { el: "5. Πόσο καιρό τα κρατάμε", en: "5. How long we keep it" },
      el: [
        "- Τα δεδομένα του λογαριασμού και των sites, για όσο είναι ενεργός ο λογαριασμός. Μετά το κλείσιμο μένουν σε αρχείο για 90 ημέρες, ώστε να μπορείτε να επαναφέρετε τον λογαριασμό, και μετά διαγράφονται. Οι εγγραφές πληρωμών μένουν χωρίς τα προσωπικά σας στοιχεία, για τα λογιστικά. Οι σελίδες της δωρεάν εβδομάδας χωρίς πακέτο διαγράφονται 30 ημέρες μετά τη λήξη της.",
        "- Η πηγή από την οποία ήρθατε (cookie syr_src) κρατιέται στον browser σας έως 90 ημέρες, μόνο αν το επιτρέψετε. Τα στοιχεία των προμηθειών συνεργατών, για όσο απαιτεί η φορολογική νομοθεσία.",
        "- Τα στοιχεία χρέωσης και τιμολόγησης, οι δηλώσεις υπαναχώρησης και οι επιστροφές χρημάτων, για όσο απαιτεί η φορολογική και η καταναλωτική νομοθεσία.",
        "- Τα αρχεία καταγραφής ασφαλείας, έως 12 μήνες. Οι αποτυχημένες συνδέσεις, έως 24 ώρες.",
      ],
      en: [
        "- Account and website data, for as long as the account is active. After closing, it stays in an archive for 90 days so you can restore the account, and is then deleted. Payment records stay, without your personal details, for the accounts. Free-week websites without a plan are deleted 30 days after the week ends.",
        "- Where you came from (cookie syr_src) stays in your browser for up to 90 days, only if you allow it. Partner commission records, for as long as tax law requires.",
        "- Billing and invoicing records, withdrawal statements and refunds, for as long as tax and consumer law require.",
        "- Security logs, up to 12 months. Failed sign-in attempts, up to 24 hours.",
      ],
    },
    {
      h: { el: "6. Τα δικαιώματά σας", en: "6. Your rights" },
      el: [
        "Έχετε δικαίωμα **πρόσβασης**, **διόρθωσης**, **διαγραφής**, **περιορισμού**, **φορητότητας** (λήψη των δεδομένων σας σε αρχείο) και **εναντίωσης** στην επεξεργασία, καθώς και να ανακαλέσετε μια συγκατάθεση.",
        "Γράψτε μας στο {email}. Απαντάμε μέσα σε έναν μήνα. Πολλά από αυτά μπορείτε να τα κάνετε και μόνοι σας από το dashboard.",
        "Αν θεωρείτε ότι παραβιάζονται τα δικαιώματά σας, μπορείτε να υποβάλετε καταγγελία στο **Γραφείο Επιτρόπου Προστασίας Δεδομένων Προσωπικού Χαρακτήρα**, Κυπράνορος 15, 1061 Λευκωσία (Τ.Θ. 23378, 1682 Λευκωσία), τηλ. +357 22 818456, commissioner@dataprotection.gov.cy, www.dataprotection.gov.cy.",
      ],
      en: [
        "You have the right of **access**, **rectification**, **erasure**, **restriction**, **portability** (getting your data in a file) and to **object** to processing, and to withdraw any consent.",
        "Write to {email}. We reply within one month. You can do many of these yourself from your dashboard.",
        "If you believe your rights are being breached, you can complain to the **Office of the Commissioner for Personal Data Protection**, 15 Kypranoros Street, 1061 Nicosia (P.O. Box 23378, 1682 Nicosia), Cyprus, tel. +357 22 818456, commissioner@dataprotection.gov.cy, www.dataprotection.gov.cy.",
      ],
    },
    {
      h: { el: "7. Ασφάλεια", en: "7. Security" },
      el: [
        "Όλη η επικοινωνία γίνεται κρυπτογραφημένα (HTTPS). Οι κωδικοί αποθηκεύονται με bcrypt, η πρόσβαση στα δεδομένα κάθε site επιτρέπεται μόνο στον ιδιοκτήτη και την ομάδα του, και η σύνδεση κλειδώνει μετά από επαναλαμβανόμενες λάθος προσπάθειες.",
        "Αν συμβεί παραβίαση δεδομένων που σας αφορά, θα ενημερώσουμε την αρμόδια αρχή και εσάς, όπως ορίζει ο GDPR.",
      ],
      en: [
        "All communication is encrypted (HTTPS). Passwords are stored with bcrypt, each website's data is accessible only to its owner and their team, and sign-in locks after repeated wrong attempts.",
        "If a data breach affects you, we will notify the supervisory authority and you, as the GDPR requires.",
      ],
    },
    {
      h: { el: "8. Ανήλικοι και αλλαγές", en: "8. Children and changes" },
      el: [
        "Η πλατφόρμα απευθύνεται σε ενήλικες και δεν συλλέγουμε εν γνώσει μας δεδομένα ανηλίκων κάτω των 16.",
        "Αν αλλάξουμε ουσιαστικά αυτή την πολιτική, θα σας ενημερώσουμε με email. Ισχύει από {date}.",
      ],
      en: [
        "The platform is meant for adults and we do not knowingly collect data from children under 16.",
        "If we change this policy substantially, we will email you. Effective from {date}.",
      ],
    },
  ],
};

const cookies: LegalDoc = {
  slug: "cookies",
  title: { el: "Πολιτική cookies", en: "Cookie policy" },
  summary: {
    el: "Η πλατφόρμα χρησιμοποιεί cookies που χρειάζονται για τη λειτουργία της και, μόνο αν το επιτρέψετε, ένα cookie που θυμάται ποιος σας σύστησε. Κανένα cookie διαφήμισης ή παρακολούθησης. Τα sites των πελατών μας ζητούν συγκατάθεση πριν από οποιοδήποτε cookie στατιστικών ή διαφήμισης.",
    en: "The platform uses cookies it needs to work and, only if you allow it, one cookie that remembers who recommended us to you. No advertising or tracking cookies. Our customers' websites ask for consent before any analytics or advertising cookie.",
  },
  sections: [
    {
      h: { el: "1. Cookies της πλατφόρμας", en: "1. Platform cookies" },
      el: [
        "Στο {app} τα παρακάτω cookies είναι απαραίτητα για τη λειτουργία, γι' αυτό δεν χρειάζονται συγκατάθεση:",
        "- **bf_session:** σας κρατά συνδεδεμένους. Διαρκεί έως 30 ημέρες ή μέχρι την αποσύνδεση.",
        "- **mn-lang:** θυμάται τη γλώσσα που διαλέξατε. Διαρκεί 1 χρόνο.",
        "- **syr_google:** μπαίνει μόνο όταν πατήσετε «Συνέχεια με Google», για να ολοκληρωθεί η σύνδεση με ασφάλεια. Σβήνεται μόλις τελειώσει, το αργότερο σε 10 λεπτά.",
        "- **syr_consent:** θυμάται την απάντησή σας (ναι ή όχι) για το syr_src, ώστε να μη σας ξαναρωτάμε. Διαρκεί 6 μήνες.",
        "Μόνο με τη συγκατάθεσή σας:",
        "- **syr_src:** αν φτάσετε από σύνδεσμο συνεργάτη ή διαφήμισης, σας ρωτάμε αν θέλετε να το θυμόμαστε. Μόνο αν πατήσετε «Ναι», κρατά την πηγή (π.χ. τον κωδικό του συνεργάτη ή τις ετικέτες της καμπάνιας), ώστε αν φτιάξετε λογαριασμό μέσα σε 90 ημέρες να πληρωθεί αυτός που σας σύστησε. Δεν το μοιραζόμαστε με κανέναν και δεν σας ακολουθεί σε άλλα sites. Διαρκεί 90 ημέρες. Αλλάζετε γνώμη όποτε θέλετε από τις **Ρυθμίσεις cookies** σε αυτή τη σελίδα.",
        "Χωρίς συγκατάθεση δεν κρατάμε τίποτα στη συσκευή σας. Αν φτιάξετε λογαριασμό στην ίδια επίσκεψη, η φόρμα εγγραφής στέλνει την πηγή μαζί με τα στοιχεία σας.",
        "Χρησιμοποιούμε επίσης την προσωρινή μνήμη του browser (sessionStorage) για μικρές ρυθμίσεις, όπως το ιστορικό του βοηθού, που σβήνονται όταν κλείσετε την καρτέλα, και τη μόνιμη μνήμη του browser (localStorage) για να θυμάται αν θέλετε ήχο στις ειδοποιήσεις.",
        "Δεν χρησιμοποιούμε cookies διαφήμισης ή εργαλεία στατιστικών τρίτων (όπως Google Analytics) στην πλατφόρμα. Οι γραμματοσειρές φορτώνουν από το Bunny Fonts στην ΕΕ, χωρίς cookies.",
      ],
      en: [
        "On {app} these cookies are essential for the service to work, so they need no consent:",
        "- **bf_session:** keeps you signed in. Lasts up to 30 days or until you sign out.",
        "- **mn-lang:** remembers the language you chose. Lasts 1 year.",
        "- **syr_google:** set only when you press \"Continue with Google\", so the sign-in completes safely. Removed as soon as it's done, at the latest after 10 minutes.",
        "- **syr_consent:** remembers your answer (yes or no) about syr_src, so we don't ask again. Lasts 6 months.",
        "Only with your consent:",
        "- **syr_src:** if you arrive from a partner's or campaign link, we ask whether you want us to remember it. Only if you press \"Yes\" does it keep the source (e.g. the partner's code or the campaign tags), so that if you create an account within 90 days the person who recommended us gets paid. We don't share it and it doesn't follow you to other websites. Lasts 90 days. Change your mind at any time under **Cookie settings** on this page.",
        "Without consent we store nothing on your device. If you create an account during the same visit, the sign-up form sends the source along with your details.",
        "We also use the browser's temporary storage (sessionStorage) for small settings, such as the assistant's history, which are cleared when you close the tab, and its permanent storage (localStorage) to remember whether you want sound for notifications.",
        "We don't use advertising cookies or third-party analytics tools (such as Google Analytics) on the platform. Fonts load from Bunny Fonts in the EU, without cookies.",
      ],
    },
    {
      h: { el: "2. Cookies στα sites των πελατών μας", en: "2. Cookies on our customers' websites" },
      el: [
        "Τα sites που φτιάχνονται με τη {brand} δεν βάζουν cookies από μόνα τους. Το καλάθι του e-shop αποθηκεύεται μόνο στον browser του επισκέπτη (localStorage) για να μη χαθούν τα προϊόντα, και εκεί κρατιέται και η επιλογή του στο μήνυμα για τα cookies. Οι γραμματοσειρές φορτώνουν από το Bunny Fonts στην ΕΕ, χωρίς cookies και χωρίς καταγραφή, και οι φωτογραφίες των templates από τους δικούς μας servers.",
        "Για να βλέπει ο ιδιοκτήτης πόσες φορές ανοίχτηκαν οι σελίδες του, κάθε άνοιγμα σελίδας προσθέτει ένα στον μετρητή της ημέρας. Δεν χρησιμοποιείται cookie και δεν κρατάμε διεύθυνση IP ή άλλο στοιχείο του επισκέπτη.",
        "Αν ο ιδιοκτήτης ενός site ενεργοποιήσει Google Analytics ή Meta Pixel, το site **εμφανίζει μήνυμα συγκατάθεσης** και φορτώνει αυτά τα εργαλεία **μόνο αν ο επισκέπτης πατήσει «Αποδοχή»**. Η «Απόρριψη» έχει την ίδια θέση και το ίδιο μέγεθος, και ο επισκέπτης μπορεί να αλλάξει γνώμη από τον σύνδεσμο «Cookies» στο κάτω μέρος κάθε σελίδας.",
        "Για αυτά τα cookies υπεύθυνος είναι ο ιδιοκτήτης του site και ισχύουν και οι πολιτικές της Google και της Meta.",
      ],
      en: [
        "Websites made with {brand} do not set cookies on their own. The online shop cart is stored only in the visitor's browser (localStorage) so the products are not lost, and the visitor's answer to the cookie message is kept there too. Fonts load from Bunny Fonts in the EU, without cookies or logging, and template photos from our own servers.",
        "So owners can see how often their pages are opened, each page view adds one to that day's counter. No cookie is used and we keep no IP address or other detail about the visitor.",
        "If a website owner turns on Google Analytics or Meta Pixel, the website **shows a consent message** and loads those tools **only if the visitor clicks \"Accept\"**. \"Reject\" has the same place and size, and visitors can change their mind from the \"Cookies\" link at the bottom of every page.",
        "The website owner is responsible for those cookies, and Google's and Meta's policies also apply.",
      ],
    },
    {
      h: { el: "3. Πώς τα ελέγχετε", en: "3. How to control them" },
      el: [
        "Τη συγκατάθεση για το syr_src τη δίνετε ή την ανακαλείτε από τις **Ρυθμίσεις cookies** στην αρχή αυτής της σελίδας. Μπορείτε επίσης να διαγράψετε ή να μπλοκάρετε cookies από τις ρυθμίσεις του browser σας. Αν μπλοκάρετε τα απαραίτητα cookies της πλατφόρμας, δεν θα μπορείτε να συνδεθείτε. Ισχύει από {date}.",
      ],
      en: [
        "You give or withdraw consent for syr_src under **Cookie settings** at the top of this page. You can also delete or block cookies in your browser settings. If you block the platform's essential cookies, you will not be able to sign in. Effective from {date}.",
      ],
    },
  ],
};

const dpa: LegalDoc = {
  slug: "dpa",
  title: { el: "Σύμβαση επεξεργασίας δεδομένων", en: "Data processing agreement" },
  summary: {
    el: "Για τους ιδιοκτήτες sites: πώς επεξεργαζόμαστε τα δεδομένα των πελατών σας για λογαριασμό σας, σύμφωνα με το άρθρο 28 του GDPR.",
    en: "For website owners: how we process your customers' data on your behalf, under Article 28 of the GDPR.",
  },
  sections: [
    {
      h: { el: "1. Ρόλοι", en: "1. Roles" },
      el: [
        "Η σύμβαση αυτή είναι μέρος των [Όρων χρήσης](/legal/terms) και ισχύει αυτόματα για κάθε ιδιοκτήτη site («Υπεύθυνος επεξεργασίας»). Ο πάροχος της υπηρεσίας, **{company}**, είναι ο «Εκτελών την επεξεργασία».",
        "Αφορά τα προσωπικά δεδομένα που συλλέγει το site σας: μηνύματα φορμών, κρατήσεις, παραγγελίες, στοιχεία αποστολής, δηλώσεις υπαναχώρησης των αγοραστών σας, λίστες πελατών και email που στέλνονται στους πελάτες σας.",
        "Υποκείμενα των δεδομένων είναι οι επισκέπτες και οι πελάτες σας. Κατηγορίες δεδομένων: όνομα, email, τηλέφωνο, διεύθυνση, μηνύματα, στοιχεία κράτησης και παραγγελίας. Τα στοιχεία κάρτας τα επεξεργάζεται μόνο το Stripe. Για τις επισκέψεις μετράμε μόνο πόσες φορές ανοίχτηκε κάθε σελίδα, χωρίς προσωπικά δεδομένα.",
      ],
      en: [
        "This agreement is part of the [Terms of service](/legal/terms) and applies automatically to every website owner (\"Controller\"). **{company}** is the \"Processor\".",
        "It covers the personal data your website collects: form messages, bookings, orders, delivery details, your buyers' withdrawal statements, customer lists and emails sent to your customers.",
        "The data subjects are your visitors and customers. Categories of data: name, email, phone, address, messages, booking and order details. Only Stripe processes card details. For visits we only count how many times each page was opened, with no personal data.",
      ],
    },
    {
      h: { el: "2. Οι υποχρεώσεις μας", en: "2. Our obligations" },
      el: [
        "- Επεξεργαζόμαστε τα δεδομένα **μόνο** για να λειτουργεί η υπηρεσία και σύμφωνα με τις οδηγίες σας, όπως τις δίνετε μέσα από τις ρυθμίσεις της πλατφόρμας.",
        "- Όσοι έχουν πρόσβαση δεσμεύονται για εμπιστευτικότητα.",
        "- Εφαρμόζουμε κατάλληλα τεχνικά και οργανωτικά μέτρα: κρυπτογράφηση σε μετάδοση, έλεγχο πρόσβασης ανά ρόλο, κρυπτογραφημένους κωδικούς, περιορισμό προσπαθειών, αντίγραφα ασφαλείας.",
        "- Σας βοηθάμε να απαντάτε σε αιτήματα των πελατών σας (πρόσβαση, διαγραφή, φορητότητα). Μπορείτε να εξάγετε ή να διαγράψετε δεδομένα από το dashboard.",
        "- Σας ενημερώνουμε για παραβίαση δεδομένων **χωρίς αδικαιολόγητη καθυστέρηση και το αργότερο σε 48 ώρες** από τη στιγμή που τη μάθουμε, με όσες πληροφορίες έχουμε.",
        "- Στη λήξη της υπηρεσίας διαγράφουμε τα δεδομένα μέσα σε 90 ημέρες, αφού σας δοθεί η δυνατότητα να τα κατεβάσετε, εκτός αν ο νόμος απαιτεί να τα κρατήσουμε. Σελίδες της δωρεάν εβδομάδας χωρίς πακέτο διαγράφονται 30 ημέρες μετά τη λήξη της, όπως ορίζουν οι Όροι χρήσης.",
        "- Σας δίνουμε τις πληροφορίες που χρειάζονται για να αποδείξετε ότι τηρείται ο GDPR, και δεχόμαστε εύλογους ελέγχους με προειδοποίηση 30 ημερών.",
      ],
      en: [
        "- We process the data **only** to run the service and according to your instructions, as given through the platform's settings.",
        "- Everyone with access is bound by confidentiality.",
        "- We apply appropriate technical and organisational measures: encryption in transit, role-based access control, hashed passwords, rate limiting, backups.",
        "- We help you answer your customers' requests (access, erasure, portability). You can export or delete data from your dashboard.",
        "- We notify you of a data breach **without undue delay and at most within 48 hours** of becoming aware of it, with the information we have.",
        "- When the service ends we delete the data within 90 days, after giving you the chance to download it, unless the law requires us to keep it. Free-week websites without a plan are deleted 30 days after the week ends, as the Terms of service set out.",
        "- We give you the information you need to show GDPR compliance, and accept reasonable audits with 30 days' notice.",
      ],
    },
    {
      h: { el: "3. Υπεκτελούντες", en: "3. Sub-processors" },
      el: [
        "Μας δίνετε γενική άδεια να χρησιμοποιούμε τους παρακάτω υπεκτελούντες, με συμβάσεις που τους δεσμεύουν με τις ίδιες υποχρεώσεις:",
        "- **Vercel Inc.:** φιλοξενία και αποθήκευση αρχείων (Φρανκφούρτη)",
        "- **Neon:** βάση δεδομένων (Φρανκφούρτη)",
        "- **Stripe:** πληρωμές με κάρτα",
        "- **Resend:** αποστολή email",
        "- **Bunny Fonts (BunnyWay d.o.o., ΕΕ):** γραμματοσειρές για τα sites, χωρίς cookies και χωρίς καταγραφή επισκεπτών",
        "- **Namecheap, Inc. (Private Email):** η θυρίδα της υποστήριξης, μόνο αν μας στείλετε δεδομένα πελατών σας σε μήνυμα",
        "Θα σας ενημερώσουμε με email τουλάχιστον 30 ημέρες πριν προσθέσουμε ή αλλάξουμε υπεκτελούντα. Μπορείτε να διαφωνήσετε για εύλογο λόγο και, αν δεν βρεθεί λύση, να ακυρώσετε με επιστροφή χρημάτων για την περίοδο που δεν χρησιμοποιήσατε.",
        "Μεταφορές εκτός ΕΟΧ γίνονται μόνο με το Πλαίσιο Προστασίας Δεδομένων ΕΕ-ΗΠΑ ή με Τυποποιημένες Συμβατικές Ρήτρες.",
      ],
      en: [
        "You give us general authorisation to use the following sub-processors, under contracts that bind them to the same obligations:",
        "- **Vercel Inc.:** hosting and file storage (Frankfurt)",
        "- **Neon:** database (Frankfurt)",
        "- **Stripe:** card payments",
        "- **Resend:** sending email",
        "- **Bunny Fonts (BunnyWay d.o.o., EU):** web fonts for websites, without cookies or logging of visitors",
        "- **Namecheap, Inc. (Private Email):** the support mailbox, only if you send us your customers' data in a message",
        "We will email you at least 30 days before adding or replacing a sub-processor. You may object on reasonable grounds and, if no solution is found, cancel with a refund for the unused period.",
        "Transfers outside the EEA take place only under the EU-US Data Privacy Framework or Standard Contractual Clauses.",
      ],
    },
    {
      h: { el: "4. Οι δικές σας υποχρεώσεις", en: "4. Your obligations" },
      el: [
        "Ως υπεύθυνος επεξεργασίας, εσείς αποφασίζετε τι δεδομένα συλλέγει το site σας και πρέπει να έχετε νόμιμη βάση γι' αυτό. Πρέπει επίσης να ενημερώνετε τους επισκέπτες σας με πολιτική απορρήτου: η πλατφόρμα σάς δίνει έτοιμη σελίδα «Πολιτική απορρήτου» που μπορείτε να προσθέσετε και να προσαρμόσετε. Ισχύει από {date}.",
      ],
      en: [
        "As controller, you decide what data your website collects and must have a lawful basis for it. You must also inform your visitors with a privacy policy: the platform gives you a ready-made \"Privacy policy\" page you can add and adapt. Effective from {date}.",
      ],
    },
  ],
};

const acceptableUse: LegalDoc = {
  slug: "acceptable-use",
  title: { el: "Κανόνες χρήσης και αναφορά περιεχομένου", en: "Acceptable use and content reports" },
  summary: {
    el: "Τι δεν επιτρέπεται στα sites της {brand} και πώς μπορείτε να μας αναφέρετε παράνομο περιεχόμενο.",
    en: "What is not allowed on {brand} websites, and how to report illegal content to us.",
  },
  sections: [
    {
      h: { el: "1. Τι δεν επιτρέπεται", en: "1. What is not allowed" },
      el: [
        "- Παράνομο περιεχόμενο ή πώληση παράνομων προϊόντων και υπηρεσιών",
        "- Παραβίαση πνευματικών δικαιωμάτων ή σημάτων άλλων",
        "- Απάτη, phishing, ψεύτικα καταστήματα ή παραπλανητικές προσφορές",
        "- Κακόβουλο λογισμικό, spam ή επιθέσεις σε άλλα συστήματα",
        "- Υλικό σεξουαλικής κακοποίησης παιδιών, ρητορική μίσους, υποκίνηση βίας ή τρομοκρατίας",
        "- Δημοσίευση προσωπικών δεδομένων άλλων χωρίς νόμιμη βάση",
        "- Προσπάθεια παράκαμψης των ορίων, της ασφάλειας ή των χρεώσεων της πλατφόρμας",
      ],
      en: [
        "- Illegal content, or selling illegal products and services",
        "- Infringing other people's copyright or trademarks",
        "- Fraud, phishing, fake shops or misleading offers",
        "- Malware, spam or attacks on other systems",
        "- Child sexual abuse material, hate speech, incitement to violence or terrorism",
        "- Publishing other people's personal data without a lawful basis",
        "- Trying to get around the platform's limits, security or charges",
      ],
    },
    {
      h: { el: "2. Πώς να αναφέρετε περιεχόμενο", en: "2. How to report content" },
      el: [
        "Αν βρείτε σε site της {brand} περιεχόμενο που θεωρείτε παράνομο, στείλτε μας αναφορά από τη [φόρμα αναφοράς](/contact?topic=report) ή στο {email}, με:",
        "- την ακριβή διεύθυνση (URL) της σελίδας",
        "- τι ακριβώς είναι το πρόβλημα και γιατί το θεωρείτε παράνομο",
        "- το όνομα και το email σας (εκτός αν πρόκειται για υλικό κακοποίησης παιδιών, όπου η αναφορά μπορεί να είναι ανώνυμη)",
        "- μια δήλωση ότι οι πληροφορίες είναι ακριβείς και την κάνετε καλόπιστα",
        "Σας στέλνουμε επιβεβαίωση παραλαβής και, όταν αποφασίσουμε, σας ενημερώνουμε για το αποτέλεσμα.",
      ],
      en: [
        "If you find content on a {brand} website that you believe is illegal, send us a report from the [report form](/contact?topic=report) or to {email}, with:",
        "- the exact address (URL) of the page",
        "- what exactly the problem is and why you believe it is illegal",
        "- your name and email (except for child sexual abuse material, where reports may be anonymous)",
        "- a statement that the information is accurate and given in good faith",
        "We confirm receipt and, once we decide, we let you know the outcome.",
      ],
    },
    {
      h: { el: "3. Πώς αποφασίζουμε", en: "3. How we decide" },
      el: [
        "Εξετάζουμε κάθε αναφορά έγκαιρα, αντικειμενικά και με ανθρώπινο έλεγχο. Αν κρίνουμε ότι κάτι είναι παράνομο ή παραβιάζει τους όρους, μπορεί να το αφαιρέσουμε, να περιορίσουμε το site ή, σε σοβαρές περιπτώσεις, να κλείσουμε τον λογαριασμό.",
        "Ο ιδιοκτήτης του site λαμβάνει γραπτή αιτιολόγηση: τι έγινε, γιατί, σε ποια βάση και πώς μπορεί να ζητήσει επανεξέταση. Μπορεί να απαντήσει στο {email} μέσα σε 6 μήνες και θα εξετάσουμε ξανά την απόφαση, με άλλο άτομο από αυτό που την πήρε όπου είναι δυνατό. Όποιος έκανε την αναφορά μπορεί επίσης να ζητήσει επανεξέταση.",
        "Δεν χρησιμοποιούμε αυτόματα συστήματα για να εντοπίζουμε ή να αφαιρούμε περιεχόμενο: κάθε απόφαση την παίρνει άνθρωπος.",
        "Αν υποψιαστούμε αδίκημα που απειλεί τη ζωή ή την ασφάλεια ανθρώπων, ενημερώνουμε τις αρμόδιες αρχές. Δεν ελέγχουμε γενικά από πριν τα sites, σύμφωνα με την Πράξη για τις Ψηφιακές Υπηρεσίες (DSA).",
      ],
      en: [
        "We review every report promptly, objectively and with human review. If we find that something is illegal or breaks our terms, we may remove it, restrict the website or, in serious cases, close the account.",
        "The website owner receives a written statement of reasons: what was done, why, on what basis and how to ask for a review. They can reply to {email} within 6 months and we will reconsider the decision, by a different person from the one who made it where possible. Whoever made the report can also ask for a review.",
        "We don't use automated systems to detect or remove content: every decision is made by a person.",
        "If we suspect a criminal offence that threatens people's life or safety, we inform the competent authorities. In line with the Digital Services Act (DSA), we do not generally monitor websites in advance.",
      ],
    },
    {
      h: { el: "4. Σημείο επικοινωνίας", en: "4. Point of contact" },
      el: ["Ενιαίο σημείο επικοινωνίας για χρήστες και αρχές: {email}, στα ελληνικά ή στα αγγλικά. Ισχύει από {date}."],
      en: ["Single point of contact for users and authorities: {email}, in Greek or English. Effective from {date}."],
    },
  ],
};

// Russian (a convenience translation) filled in from ./docs.ru.ts.
export const LEGAL_DOCS: LegalDoc[] = addRussian([terms, privacy, cookies, dpa, acceptableUse], LEGAL_RU);

export const legalDoc = (slug: string) => LEGAL_DOCS.find((d) => d.slug === slug);
