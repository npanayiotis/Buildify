/**
 * A ready-made privacy policy for a customer's own website. The owner is the controller for
 * their visitors' data; Syrvane is the processor. Owners should read it and adapt it.
 */
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export function privacyPolicyHtml(o: { name: string; email?: string; address?: string; lang: "el" | "en" }) {
  const name = esc(o.name || (o.lang === "en" ? "[Business name]" : "[Όνομα επιχείρησης]"));
  const email = esc(o.email || (o.lang === "en" ? "[your email]" : "[το email σας]"));
  const address = esc(o.address || (o.lang === "en" ? "[your address]" : "[η διεύθυνσή σας]"));
  if (o.lang === "en") {
    return `<h2>Who we are</h2><p>This website belongs to <strong>${name}</strong>, ${address}. For any question about your data, write to ${email}.</p>
<h2>What data we collect and why</h2><ul><li><strong>Contact form:</strong> your name, email, phone and message, to reply to you.</li><li><strong>Bookings:</strong> your details and the time you chose, to confirm and remind you of your appointment.</li><li><strong>Orders:</strong> your details, delivery address and order, to deliver it and issue a receipt.</li><li><strong>Withdrawals:</strong> if you withdraw from a purchase, your statement with its date and time, to process the return and refund.</li></ul><p>The legal basis is the performance of our agreement with you or steps you ask for before it, and our legal obligations (e.g. tax records).</p>
<h2>Who processes it</h2><p>The website runs on the Syrvane platform, which stores the data for us under a data processing agreement. Card payments are handled by Stripe; we never see your card details. We do not sell your data.</p>
<h2>Cookies and visits</h2><p>We use statistics or advertising cookies (e.g. Google Analytics, Meta Pixel) only if you accept them in the cookie message. You can change your choice from the "Cookies" link at the bottom of the page. We also count how many times each page is opened, without a cookie and without keeping any of your details. Fonts load from Bunny Fonts in the EU, without cookies, and photos from the platform's own servers.</p>
<h2>How long we keep it</h2><p>For as long as needed for the purpose, and receipts for as long as tax law requires.</p>
<h2>Your rights</h2><p>You can ask to see, correct or delete your data, to get a copy, or to object to its use, by writing to ${email}. You can also complain to the Office of the Commissioner for Personal Data Protection of Cyprus (www.dataprotection.gov.cy) or to the authority of your country.</p>`;
  }
  return `<h2>Ποιοι είμαστε</h2><p>Η ιστοσελίδα ανήκει στην επιχείρηση <strong>${name}</strong>, ${address}. Για οποιοδήποτε θέμα σχετικά με τα δεδομένα σας, γράψτε μας στο ${email}.</p>
<h2>Τι δεδομένα συλλέγουμε και γιατί</h2><ul><li><strong>Φόρμα επικοινωνίας:</strong> όνομα, email, τηλέφωνο και μήνυμα, για να σας απαντήσουμε.</li><li><strong>Κρατήσεις:</strong> τα στοιχεία σας και την ώρα που διαλέξατε, για να επιβεβαιώσουμε και να σας υπενθυμίσουμε το ραντεβού.</li><li><strong>Παραγγελίες:</strong> τα στοιχεία σας, τη διεύθυνση αποστολής και την παραγγελία, για να την παραδώσουμε και να εκδώσουμε απόδειξη.</li><li><strong>Υπαναχωρήσεις:</strong> αν υπαναχωρήσετε από μια αγορά, τη δήλωσή σας με την ημερομηνία και την ώρα, για να γίνει η επιστροφή και η επιστροφή χρημάτων.</li></ul><p>Νομική βάση είναι η εκτέλεση της συμφωνίας μαζί σας ή όσα ζητάτε πριν από αυτήν, και οι νομικές μας υποχρεώσεις (π.χ. φορολογικά αρχεία).</p>
<h2>Ποιος τα επεξεργάζεται</h2><p>Η ιστοσελίδα λειτουργεί στην πλατφόρμα Syrvane, που αποθηκεύει τα δεδομένα για λογαριασμό μας με σύμβαση επεξεργασίας. Οι πληρωμές με κάρτα γίνονται μέσω Stripe και δεν βλέπουμε ποτέ τα στοιχεία της κάρτας σας. Δεν πουλάμε τα δεδομένα σας.</p>
<h2>Cookies και επισκέψεις</h2><p>Cookies στατιστικών ή διαφήμισης (π.χ. Google Analytics, Meta Pixel) χρησιμοποιούμε μόνο αν τα αποδεχτείτε στο σχετικό μήνυμα. Μπορείτε να αλλάξετε την επιλογή σας από τον σύνδεσμο «Cookies» στο κάτω μέρος της σελίδας. Μετράμε επίσης πόσες φορές ανοίγει κάθε σελίδα, χωρίς cookie και χωρίς να κρατάμε στοιχεία σας. Οι γραμματοσειρές φορτώνουν από το Bunny Fonts στην ΕΕ, χωρίς cookies, και οι φωτογραφίες από τους servers της πλατφόρμας.</p>
<h2>Πόσο καιρό τα κρατάμε</h2><p>Για όσο χρειάζεται για τον σκοπό τους, και τις αποδείξεις για όσο ορίζει η φορολογική νομοθεσία.</p>
<h2>Τα δικαιώματά σας</h2><p>Μπορείτε να ζητήσετε να δείτε, να διορθώσετε ή να διαγράψετε τα δεδομένα σας, να πάρετε αντίγραφο ή να αντιταχθείτε στη χρήση τους, γράφοντάς μας στο ${email}. Μπορείτε επίσης να υποβάλετε καταγγελία στο Γραφείο Επιτρόπου Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (www.dataprotection.gov.cy).</p>`;
}
