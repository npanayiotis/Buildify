/** Fixed texts shown on customers' sites, in the site's own language. */
export type SiteLang = "el" | "en";

const STRINGS = {
  pages: { el: "Σελίδες", en: "Pages" },
  contact: { el: "Επικοινωνία", en: "Contact" },
  menu: { el: "Μενού", en: "Menu" },
  madeWith: { el: "Φτιαγμένο με Monderna", en: "Made with Monderna" },
  sent: { el: "Ευχαριστούμε! Το μήνυμά σας στάλθηκε.", en: "Thank you! Your message has been sent." },
  failed: { el: "Κάτι πήγε στραβά. Δοκιμάστε ξανά ή καλέστε μας.", en: "Something went wrong. Please try again or call us." },
  notFound: { el: "Η σελίδα δεν βρέθηκε.", en: "Page not found." },
  unavailable: { el: "Η σελίδα δεν είναι διαθέσιμη αυτή τη στιγμή.", en: "This website is currently unavailable." },
  name: { el: "Ονοματεπώνυμο", en: "Full name" },
  phone: { el: "Τηλέφωνο", en: "Phone" },
  email: { el: "Email", en: "Email" },
  message: { el: "Το μήνυμά σας", en: "Your message" },
  send: { el: "Αποστολή", en: "Send" },
  address: { el: "Διεύθυνση", en: "Address" },
  hours: { el: "Ωράριο", en: "Opening hours" },
  map: { el: "Χάρτης", en: "Map" },
  day: { el: "Ημέρα", en: "Day" },
  time: { el: "Ώρα", en: "Time" },
  what: { el: "Τι", en: "What" },
  info: { el: "Πληροφορίες", en: "Details" },
  video: { el: "Βίντεο", en: "Video" },
  videoHint: { el: "Βάλτε έναν σύνδεσμο YouTube ή Vimeo", en: "Add a YouTube or Vimeo link" },
  stars: { el: "αστέρια", en: "stars" },
  close: { el: "Κλείσιμο", en: "Close" },
  prev: { el: "Προηγούμενη", en: "Previous" },
  next: { el: "Επόμενη", en: "Next" },
  whatsapp: { el: "Στείλτε μας μήνυμα στο WhatsApp", en: "Message us on WhatsApp" },
  choose: { el: "Επιλέξτε...", en: "Choose..." },
  readMore: { el: "Διαβάστε περισσότερα", en: "Read more" },
  allPosts: { el: "Όλα τα άρθρα", en: "All posts" },
  noPosts: { el: "Δεν υπάρχουν άρθρα ακόμα.", en: "No posts yet." },
  addToCart: { el: "Στο καλάθι", en: "Add to cart" },
  soldOut: { el: "Εξαντλήθηκε", en: "Sold out" },
  noProducts: { el: "Δεν υπάρχουν προϊόντα ακόμα.", en: "No products yet." },
  cart: { el: "Καλάθι", en: "Cart" },
  bookNow: { el: "Κλείστε ραντεβού", en: "Book now" },
  bookingOff: { el: "Οι online κρατήσεις δεν είναι ενεργές ακόμα.", en: "Online booking isn't active yet." },
} as const;

export type SiteStringKey = keyof typeof STRINGS;

export function siteText(lang: SiteLang | undefined, key: SiteStringKey) {
  return STRINGS[key][lang === "en" ? "en" : "el"];
}
