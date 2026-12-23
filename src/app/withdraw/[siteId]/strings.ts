/** Texts of the withdrawal page shown to a shop's buyers, in the shop's language. */
export const WITHDRAW_TEXT = {
  el: {
    title: "Υπαναχώρηση από τη σύμβαση",
    intro:
      "Μπορείτε να υπαναχωρήσετε από μια αγορά μέσα σε 14 ημέρες από την παραλαβή, χωρίς να δώσετε λόγο. Συμπληρώστε τα στοιχεία σας και πατήστε «Επιβεβαίωση υπαναχώρησης». Θα λάβετε αμέσως επιβεβαίωση με email.",
    name: "Ονοματεπώνυμο",
    email: "Email για την επιβεβαίωση",
    order: "Αριθμός παραγγελίας",
    orderHint: "Τον βρίσκετε στο email της παραγγελίας, π.χ. 1024.",
    note: "Ποια προϊόντα επιστρέφετε (αν όχι όλα)",
    optional: "προαιρετικό",
    confirm: "Επιβεβαίωση υπαναχώρησης",
    sending: "Αποστολή…",
    doneTitle: "Η υπαναχώρησή σας καταχωρίστηκε",
    doneBody: "Σας στείλαμε επιβεβαίωση στο {email}. Η επιχείρηση θα επικοινωνήσει μαζί σας για την επιστροφή των προϊόντων και των χρημάτων.",
    statement: "Η δήλωσή σας",
    when: "Ημερομηνία και ώρα",
    missing: "Συμπληρώστε ονοματεπώνυμο, ένα σωστό email και τον αριθμό της παραγγελίας.",
    rate: "Πάρα πολλές προσπάθειες. Δοκιμάστε ξανά σε λίγο.",
    notShop: "Αυτή η σελίδα δεν έχει e-shop.",
    back: "Πίσω στο κατάστημα",
    after: "Μετά την υπαναχώρηση, στείλτε πίσω τα προϊόντα μέσα σε 14 ημέρες. Τα χρήματα επιστρέφονται μέσα σε 14 ημέρες, με τον ίδιο τρόπο πληρωμής.",
  },
  en: {
    title: "Withdraw from the contract",
    intro:
      "You can withdraw from a purchase within 14 days of receiving it, without giving a reason. Fill in your details and press “Confirm withdrawal”. You will get a confirmation by email right away.",
    name: "Full name",
    email: "Email for the confirmation",
    order: "Order number",
    orderHint: "You'll find it in your order email, e.g. 1024.",
    note: "Which products you are returning (if not all)",
    optional: "optional",
    confirm: "Confirm withdrawal",
    sending: "Sending…",
    doneTitle: "Your withdrawal has been recorded",
    doneBody: "We sent a confirmation to {email}. The business will contact you about returning the products and your refund.",
    statement: "Your statement",
    when: "Date and time",
    missing: "Please fill in your full name, a valid email and the order number.",
    rate: "Too many attempts. Please try again shortly.",
    notShop: "This website has no online shop.",
    back: "Back to the shop",
    after: "After withdrawing, send the products back within 14 days. The money is refunded within 14 days, by the same payment method.",
  },
} as const;

export type WithdrawLang = keyof typeof WITHDRAW_TEXT;
