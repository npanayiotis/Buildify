import { privacyPolicyHtml } from "./privacy-page";
import { makeBlocks, page, type Template, type TemplatePage } from "./types";

/** Terms of sale for an online shop: what EU/Cyprus consumer law expects the shop to tell buyers. Owners adapt it. */
function termsOfSaleHtml(name: string, email: string, address: string) {
  return `<h2>Ο πωλητής</h2><p>Πωλητής είναι η επιχείρηση <strong>${name}</strong>, ${address}, email ${email}.</p>
<h2>Τιμές και πληρωμή</h2><p>Οι τιμές είναι σε ευρώ και είναι τελικές, με ΦΠΑ όπου οφείλεται. Τα μεταφορικά φαίνονται στο καλάθι πριν την πληρωμή. Πληρώνετε με κάρτα μέσω Stripe ή, όπου προσφέρεται, με αντικαταβολή ή κατά την παραλαβή από το κατάστημα. Στις προσφορές, η διαγραμμένη τιμή είναι η χαμηλότερη τιμή των 30 ημερών πριν από την έκπτωση.</p>
<h2>Αποστολή</h2><p>Στέλνουμε την παραγγελία συνήθως μέσα σε 1 έως 3 εργάσιμες ημέρες. Θα λάβετε email όταν φύγει ή όταν είναι έτοιμη για παραλαβή.</p>
<h2>Δικαίωμα υπαναχώρησης (14 ημέρες)</h2><p>Μπορείτε να υπαναχωρήσετε από την αγορά μέσα σε 14 ημέρες από την παραλαβή, χωρίς να δώσετε λόγο. Ο πιο απλός τρόπος είναι ο σύνδεσμος <strong>«Υπαναχώρηση από τη σύμβαση εδώ»</strong> στο κάτω μέρος κάθε σελίδας: συμπληρώνετε το όνομα, το email και τον αριθμό της παραγγελίας, πατάτε «Επιβεβαίωση υπαναχώρησης» και λαμβάνετε αμέσως επιβεβαίωση με email. Μπορείτε επίσης να μας γράψετε στο ${email} με μια σαφή δήλωση, π.χ.: «Δηλώνω ότι υπαναχωρώ από την αγορά των προϊόντων […] της παραγγελίας […], που παρέλαβα στις […]. Ονοματεπώνυμο, διεύθυνση, ημερομηνία.»</p><p>Στείλτε τα προϊόντα πίσω μέσα σε 14 ημέρες από την υπαναχώρηση, σε καλή κατάσταση. Επιστρέφουμε όλο το ποσό, μαζί με τα αρχικά μεταφορικά της φθηνότερης αποστολής, μέσα σε 14 ημέρες από την υπαναχώρηση, με τον ίδιο τρόπο πληρωμής. Μπορούμε να περιμένουμε μέχρι να πάρουμε πίσω τα προϊόντα ή απόδειξη ότι τα στείλατε. Τα έξοδα επιστροφής τα πληρώνει ο αγοραστής, εκτός αν το προϊόν είναι ελαττωματικό. Εξαιρούνται προϊόντα που φτιάχνονται κατά παραγγελία, που αλλοιώνονται γρήγορα ή σφραγισμένα προϊόντα υγιεινής που ανοίχτηκαν.</p>
<h2>Νόμιμη εγγύηση</h2><p>Όλα τα προϊόντα καλύπτονται από τη νόμιμη εγγύηση συμμόρφωσης τουλάχιστον 2 ετών, σε όλη την ΕΕ. Αν ένα προϊόν έχει ελάττωμα ή δεν είναι όπως περιγράφεται, έχετε δικαίωμα να ζητήσετε δωρεάν επισκευή ή αντικατάσταση, και αν αυτό δεν γίνεται, μείωση της τιμής ή επιστροφή των χρημάτων. Γράψτε μας στο ${email}.</p>
<h2>Παράπονα</h2><p>Για οποιοδήποτε πρόβλημα γράψτε μας στο ${email}. Απαντάμε μέσα σε 2 εργάσιμες ημέρες. Μπορείτε επίσης να απευθυνθείτε στην Υπηρεσία Προστασίας του Καταναλωτή ή σε φορέα εναλλακτικής επίλυσης καταναλωτικών διαφορών στην Κύπρο.</p>`;
}

/**
 * Every template gets a privacy policy page (hidden from the menu, linked in the footer, not counted
 * toward the page allowance), filled with the template's sample details. Shops also get terms of sale.
 */
export function withLegalPages(t: Template): Template {
  const b = makeBlocks(`${t.id}-legal`);
  const name = t.theme.siteName;
  const email = t.theme.footer.email ?? "";
  const address = t.theme.footer.address ?? "";
  const extra: TemplatePage[] = [
    {
      ...page("/privacy", "Πολιτική απορρήτου", `Πώς η επιχείρηση ${name} προστατεύει τα προσωπικά σας δεδομένα.`, [
        b("RichText", { content: privacyPolicyHtml({ name, email, address, lang: "el" }), width: "narrow" }),
      ]),
      showInNav: false,
    },
  ];
  if (t.plan === "business") {
    extra.push({
      ...page("/terms-of-sale", "Όροι πώλησης", "Τιμές, αποστολή, επιστροφές και εγγύηση.", [b("RichText", { content: termsOfSaleHtml(name, email, address), width: "narrow" })]),
      showInNav: false,
    });
  }
  // Contact (or the booking/contact page at that path) reads best as the last menu item.
  const content = t.pages.filter((p) => !extra.some((e) => e.path === p.path));
  const ordered = [...content.filter((p) => p.path !== "/contact"), ...content.filter((p) => p.path === "/contact")];
  return { ...t, pages: [...ordered, ...extra] };
}
