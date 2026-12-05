import type { Language } from '../types/portfolio.ts';
import { GA_MEASUREMENT_ID } from '../analytics/analytics.ts';

/**
 * Privacy & cookies policy, written from what the website actually does
 * (see TECHNICAL_DOCUMENTATION.md). Keep it in step with the code: update
 * this file and LAST_UPDATED whenever data handling, storage keys, cookies
 * or providers change. EN and EL must say the same thing.
 */

export const PRIVACY_LAST_UPDATED = '2026-12-04';

export interface PrivacySection {
  id: string;
  heading: string;
  paragraphs: string[];
  items?: string[];
}

export interface StorageRow {
  name: string;
  purpose: string;
  duration: string;
  basis: string;
}

export interface PrivacyCopy {
  eyebrow: string;
  title: string;
  intro: string;
  lastUpdatedLabel: string;
  lastUpdated: string;
  sections: PrivacySection[];
  storageHeading: string;
  storageColumns: [string, string, string, string];
  storageRows: StorageRow[];
  cookieSettingsButton: string;
  contactLabel: string;
}

const gaCookie = `_ga_${GA_MEASUREMENT_ID.replace(/^G-/, '')}`;

export const PRIVACY_COPY: Record<Language, PrivacyCopy> = {
  en: {
    eyebrow: 'Legal',
    title: 'Privacy & cookies',
    intro:
      'This page explains what personal data rainbyte.studio collects, why, where it goes and what choices you have. We keep it short and only describe what the website actually does.',
    lastUpdatedLabel: 'Last updated',
    lastUpdated: '5 December 2026',
    sections: [
      {
        id: 'who-we-are',
        heading: 'Who we are',
        paragraphs: [
          'Rainbyte Studio (distinctive title RAINBYTE) is the sole proprietorship of Nikolaos Kalogerogiannis (registered name: KALOGEROGIANNIS NIKOLAOS TOU DIMITRIOU), General Commercial Registry (GEMI) no. 153732409000, Tax ID (AFM) 137914552, registered seat: 101 Fleming Street, Perama, Piraeus 18863, Greece. We are responsible (the "controller") for the personal data described here.',
          'For any privacy question or request, email hello@rainbyte.studio.',
        ],
      },
      {
        id: 'scope',
        heading: 'What this policy covers',
        paragraphs: [
          'This policy covers rainbyte.studio in English and Greek. Our products (Yillee, Heyroq, Alongby) and our profiles on Behance, LinkedIn and Instagram are separate services with their own privacy policies.',
        ],
      },
      {
        id: 'inquiries',
        heading: 'Project inquiries',
        paragraphs: [
          'When you send a project inquiry, we receive the details you enter:',
          'We use them to review your request, reply to you and, if you wish, prepare a proposal. The legal basis is taking steps at your request before a possible contract, together with the consent you give in the form.',
          'Your inquiry is saved on the website’s server database (Google Cloud Firestore) and forwarded to Yillee, the CRM we use to manage enquiries and projects, which also runs on Google Cloud. Once Yillee confirms receipt, the website deletes the content of the inquiry and keeps only a minimal technical record. If delivery fails, the inquiry is kept for up to 30 days so we can fix the problem and still reach you.',
          'If you choose to send your inquiry by email instead, it is handled by your email provider and ours like any other email.',
          'We keep inquiries for as long as we need them to handle your request and any collaboration that follows, and longer only where the law requires it (for example, accounting records for clients). You can ask us to delete an inquiry at any time.',
          'The optional box for occasional studio updates is only used if you tick it. You can withdraw that consent at any time by emailing us.',
        ],
        items: [
          'name and email address',
          'company and phone number, if you add them',
          'the services you are interested in and your project description, reference link and goals',
          'budget and timeline ranges, if you choose them',
          'the portfolio project you started from, if any, the page language and your consent choices',
        ],
      },
      {
        id: 'security',
        heading: 'Security and spam protection',
        paragraphs: [
          'To protect the inquiry form against abuse, the server uses your IP address for a short time to limit repeated submissions. It is held in memory only, for at most 10 minutes, and is not stored with your inquiry.',
          'Our hosting provider, Google Cloud, keeps standard technical request logs (such as IP address, time and requested page) to run and secure the service. Our own logs record inquiry references and technical outcomes, not the content of your inquiry.',
        ],
      },
      {
        id: 'analytics',
        heading: 'Analytics (Google Analytics)',
        paragraphs: [
          'Only if you accept analytics cookies, we use Google Analytics 4, provided by Google Ireland Limited, to understand how the site is used: which pages are visited, the page title and language, the referring site, device and browser type, how quickly the page loads and responds (Core Web Vitals), and approximate location (country or city, derived from your IP address, which Google Analytics does not store). Nothing is loaded and no analytics cookie is set before you accept.',
          'Advertising features are switched off on our side: the signals for ad storage, ad user data and ad personalization are always sent as denied, so this data is not used for advertising. Analytics data is kept for 14 months. Google may process data outside the EU, including in the United States, under the EU–US Data Privacy Framework and the European Commission’s standard contractual clauses.',
          'You can change your choice at any time with the “Cookie settings” button below or in the footer. If you withdraw consent, measurement stops and the analytics cookies are removed from your browser.',
        ],
      },
      {
        id: 'cookies',
        heading: 'Cookies and storage on your device',
        paragraphs: [
          'Besides the analytics cookies, which need your consent, the site stores a few small settings in your browser so that it works the way you chose. These are not used to track you and are not sent to us.',
        ],
      },
      {
        id: 'fonts',
        heading: 'Fonts and external links',
        paragraphs: [
          'The fonts on this site are served from our own server, so loading a page does not send your IP address to a font provider.',
          'Links to our products, Behance, LinkedIn and Instagram take you to other websites, which apply their own privacy policies.',
        ],
      },
      {
        id: 'rights',
        heading: 'Your rights',
        paragraphs: [
          'Under the GDPR you can ask us for access to your personal data, correction, deletion, restriction of processing or a copy in a portable format, and you can object to processing. Where we rely on your consent, you can withdraw it at any time; this does not affect what was done before.',
          'Email hello@rainbyte.studio and we will reply within one month. You also have the right to complain to the Hellenic Data Protection Authority (www.dpa.gr).',
        ],
      },
      {
        id: 'changes',
        heading: 'Changes to this policy',
        paragraphs: [
          'If the way the site handles personal data changes, we will update this page and the date at the top.',
        ],
      },
    ],
    storageHeading: 'What is stored',
    storageColumns: ['Name', 'Purpose', 'Duration', 'Type'],
    storageRows: [
      { name: '_ga', purpose: 'Google Analytics: distinguishes visitors', duration: '2 years', basis: 'Cookie, only with your consent' },
      { name: gaCookie, purpose: 'Google Analytics: keeps the session state', duration: '2 years', basis: 'Cookie, only with your consent' },
      { name: 'rainbyte-analytics-consent', purpose: 'Remembers your cookie choice', duration: 'Until you clear it', basis: 'Local storage, necessary' },
      { name: 'rainbyte-language, rainbyte-theme, rainbyte-demo-motion', purpose: 'Remember your language, theme and animation preference', duration: 'Until you clear them', basis: 'Local storage, preferences you set' },
      { name: 'rainbyte_inquiry_non_pii_draft_v1', purpose: 'Keeps your choices in the inquiry form (services, budget, timeline), not your contact details or description', duration: 'Until you close the tab', basis: 'Session storage, necessary' },
      { name: 'rainbyte_work_explorer_state', purpose: 'Remembers your filters and scroll position in Work', duration: 'Until you close the tab', basis: 'Session storage, necessary' },
    ],
    cookieSettingsButton: 'Cookie settings',
    contactLabel: 'Privacy contact',
  },
  el: {
    eyebrow: 'Νομικά',
    title: 'Απόρρητο & cookies',
    intro:
      'Σε αυτή τη σελίδα εξηγούμε ποια προσωπικά δεδομένα συλλέγει το rainbyte.studio, γιατί, πού καταλήγουν και ποιες επιλογές έχετε. Την κρατάμε σύντομη και περιγράφουμε μόνο ό,τι κάνει πραγματικά η ιστοσελίδα.',
    lastUpdatedLabel: 'Τελευταία ενημέρωση',
    lastUpdated: '5 Δεκεμβρίου 2026',
    sections: [
      {
        id: 'who-we-are',
        heading: 'Ποιοι είμαστε',
        paragraphs: [
          'Η Rainbyte Studio (διακριτικός τίτλος RAINBYTE) είναι ατομική επιχείρηση του Νικολάου Καλογερογιάννη (επωνυμία: ΚΑΛΟΓΕΡΟΓΙΑΝΝΗΣ ΝΙΚΟΛΑΟΣ ΤΟΥ ΔΗΜΗΤΡΙΟΥ), με αριθμό ΓΕΜΗ 153732409000, ΑΦΜ 137914552 και έδρα Φλέμινγκ 101, Πέραμα, Πειραιάς 18863. Είμαστε υπεύθυνοι επεξεργασίας για τα προσωπικά δεδομένα που περιγράφονται εδώ.',
          'Για οποιαδήποτε ερώτηση ή αίτημα σχετικά με το απόρρητο, γράψτε μας στο hello@rainbyte.studio.',
        ],
      },
      {
        id: 'scope',
        heading: 'Τι καλύπτει αυτή η πολιτική',
        paragraphs: [
          'Η πολιτική καλύπτει το rainbyte.studio στα αγγλικά και στα ελληνικά. Τα προϊόντα μας (Yillee, Heyroq, Alongby) και τα προφίλ μας σε Behance, LinkedIn και Instagram είναι ξεχωριστές υπηρεσίες με δικές τους πολιτικές απορρήτου.',
        ],
      },
      {
        id: 'inquiries',
        heading: 'Αιτήματα έργου',
        paragraphs: [
          'Όταν στέλνετε αίτημα έργου, λαμβάνουμε τα στοιχεία που συμπληρώνετε:',
          'Τα χρησιμοποιούμε για να εξετάσουμε το αίτημά σας, να σας απαντήσουμε και, αν το θέλετε, να ετοιμάσουμε πρόταση. Νομική βάση είναι η λήψη μέτρων κατόπιν αιτήματός σας πριν από ενδεχόμενη σύμβαση, μαζί με τη συγκατάθεση που δίνετε στη φόρμα.',
          'Το αίτημά σας αποθηκεύεται στη βάση δεδομένων του server της ιστοσελίδας (Google Cloud Firestore) και προωθείται στο Yillee, το CRM που χρησιμοποιούμε για τη διαχείριση αιτημάτων και έργων, το οποίο λειτουργεί επίσης στο Google Cloud. Μόλις το Yillee επιβεβαιώσει τη λήψη, η ιστοσελίδα διαγράφει το περιεχόμενο του αιτήματος και κρατά μόνο μια ελάχιστη τεχνική εγγραφή. Αν η παράδοση αποτύχει, το αίτημα διατηρείται έως 30 ημέρες, ώστε να διορθώσουμε το πρόβλημα και να σας βρούμε.',
          'Αν επιλέξετε να στείλετε το αίτημα με email, το διαχειρίζονται ο δικός σας πάροχος email και ο δικός μας, όπως κάθε άλλο μήνυμα.',
          'Κρατάμε τα αιτήματα όσο χρειάζεται για να διαχειριστούμε το αίτημά σας και τυχόν συνεργασία που θα ακολουθήσει, και περισσότερο μόνο όπου το απαιτεί ο νόμος (για παράδειγμα, λογιστικά αρχεία πελατών). Μπορείτε να ζητήσετε τη διαγραφή ενός αιτήματος οποτεδήποτε.',
          'Το προαιρετικό πεδίο για περιστασιακά νέα του studio χρησιμοποιείται μόνο αν το επιλέξετε. Μπορείτε να ανακαλέσετε αυτή τη συγκατάθεση οποτεδήποτε με ένα email.',
        ],
        items: [
          'όνομα και διεύθυνση email',
          'εταιρεία και τηλέφωνο, αν τα συμπληρώσετε',
          'τις υπηρεσίες που σας ενδιαφέρουν, την περιγραφή του έργου, τον σύνδεσμο αναφοράς και τους στόχους σας',
          'εύρος προϋπολογισμού και χρονοδιαγράμματος, αν τα επιλέξετε',
          'το έργο του portfolio από το οποίο ξεκινήσατε, αν υπάρχει, τη γλώσσα της σελίδας και τις επιλογές συγκατάθεσής σας',
        ],
      },
      {
        id: 'security',
        heading: 'Ασφάλεια και προστασία από spam',
        paragraphs: [
          'Για να προστατεύσει τη φόρμα από κατάχρηση, ο server χρησιμοποιεί για λίγο τη διεύθυνση IP σας ώστε να περιορίζει τις επαναλαμβανόμενες υποβολές. Η διεύθυνση κρατιέται μόνο στη μνήμη, για 10 λεπτά το πολύ, και δεν αποθηκεύεται μαζί με το αίτημά σας.',
          'Ο πάροχος φιλοξενίας μας, το Google Cloud, τηρεί τα συνήθη τεχνικά αρχεία καταγραφής αιτημάτων (όπως διεύθυνση IP, ώρα και σελίδα) για τη λειτουργία και την ασφάλεια της υπηρεσίας. Τα δικά μας αρχεία καταγράφουν κωδικούς αιτημάτων και τεχνικά αποτελέσματα, όχι το περιεχόμενο του αιτήματός σας.',
        ],
      },
      {
        id: 'analytics',
        heading: 'Στατιστικά (Google Analytics)',
        paragraphs: [
          'Μόνο αν αποδεχτείτε τα cookies ανάλυσης, χρησιμοποιούμε το Google Analytics 4 της Google Ireland Limited για να καταλαβαίνουμε πώς χρησιμοποιείται το site: ποιες σελίδες επισκέπτονται, τον τίτλο και τη γλώσσα της σελίδας, τον ιστότοπο προέλευσης, τον τύπο συσκευής και browser, πόσο γρήγορα φορτώνει και ανταποκρίνεται η σελίδα (Core Web Vitals) και την κατά προσέγγιση τοποθεσία (χώρα ή πόλη, από τη διεύθυνση IP, την οποία το Google Analytics δεν αποθηκεύει). Πριν από την αποδοχή δεν φορτώνεται τίποτα και δεν μπαίνει κανένα cookie ανάλυσης.',
          'Οι διαφημιστικές λειτουργίες είναι απενεργοποιημένες από την πλευρά μας: τα σήματα για αποθήκευση διαφημίσεων, δεδομένα χρήστη για διαφημίσεις και εξατομίκευση διαφημίσεων στέλνονται πάντα ως «άρνηση», οπότε τα δεδομένα αυτά δεν χρησιμοποιούνται για διαφήμιση. Τα δεδομένα στατιστικών διατηρούνται για 14 μήνες. Η Google μπορεί να επεξεργάζεται δεδομένα εκτός ΕΕ, μεταξύ άλλων στις ΗΠΑ, βάσει του Πλαισίου Προστασίας Δεδομένων ΕΕ–ΗΠΑ και των τυποποιημένων συμβατικών ρητρών της Ευρωπαϊκής Επιτροπής.',
          'Μπορείτε να αλλάξετε την επιλογή σας οποτεδήποτε με το κουμπί «Ρυθμίσεις cookies» παρακάτω ή στο footer. Αν ανακαλέσετε τη συγκατάθεση, η μέτρηση σταματά και τα cookies ανάλυσης αφαιρούνται από τον browser σας.',
        ],
      },
      {
        id: 'cookies',
        heading: 'Cookies και αποθήκευση στη συσκευή σας',
        paragraphs: [
          'Εκτός από τα cookies ανάλυσης, που χρειάζονται τη συγκατάθεσή σας, το site αποθηκεύει στον browser σας λίγες μικρές ρυθμίσεις ώστε να λειτουργεί όπως το επιλέξατε. Δεν χρησιμοποιούνται για να σας παρακολουθούν και δεν μας αποστέλλονται.',
        ],
      },
      {
        id: 'fonts',
        heading: 'Γραμματοσειρές και εξωτερικοί σύνδεσμοι',
        paragraphs: [
          'Οι γραμματοσειρές του site σερβίρονται από τον δικό μας server, οπότε η φόρτωση μιας σελίδας δεν στέλνει τη διεύθυνση IP σας σε πάροχο γραμματοσειρών.',
          'Οι σύνδεσμοι προς τα προϊόντα μας, το Behance, το LinkedIn και το Instagram σας μεταφέρουν σε άλλους ιστότοπους, που εφαρμόζουν τις δικές τους πολιτικές απορρήτου.',
        ],
      },
      {
        id: 'rights',
        heading: 'Τα δικαιώματά σας',
        paragraphs: [
          'Σύμφωνα με τον ΓΚΠΔ (GDPR) μπορείτε να ζητήσετε πρόσβαση στα προσωπικά σας δεδομένα, διόρθωση, διαγραφή, περιορισμό της επεξεργασίας ή αντίγραφο σε φορητή μορφή, καθώς και να αντιταχθείτε στην επεξεργασία. Όπου βασιζόμαστε στη συγκατάθεσή σας, μπορείτε να την ανακαλέσετε οποτεδήποτε, χωρίς να επηρεάζεται ό,τι έγινε πριν.',
          'Γράψτε μας στο hello@rainbyte.studio και θα σας απαντήσουμε εντός ενός μήνα. Έχετε επίσης δικαίωμα να υποβάλετε καταγγελία στην Αρχή Προστασίας Δεδομένων Προσωπικού Χαρακτήρα (www.dpa.gr).',
        ],
      },
      {
        id: 'changes',
        heading: 'Αλλαγές στην πολιτική',
        paragraphs: [
          'Αν αλλάξει ο τρόπος με τον οποίο το site χειρίζεται προσωπικά δεδομένα, θα ενημερώσουμε αυτή τη σελίδα και την ημερομηνία στην αρχή της.',
        ],
      },
    ],
    storageHeading: 'Τι αποθηκεύεται',
    storageColumns: ['Όνομα', 'Σκοπός', 'Διάρκεια', 'Τύπος'],
    storageRows: [
      { name: '_ga', purpose: 'Google Analytics: διακρίνει τους επισκέπτες', duration: '2 χρόνια', basis: 'Cookie, μόνο με τη συγκατάθεσή σας' },
      { name: gaCookie, purpose: 'Google Analytics: διατηρεί την κατάσταση της επίσκεψης', duration: '2 χρόνια', basis: 'Cookie, μόνο με τη συγκατάθεσή σας' },
      { name: 'rainbyte-analytics-consent', purpose: 'Θυμάται την επιλογή σας για τα cookies', duration: 'Μέχρι να τη διαγράψετε', basis: 'Τοπική αποθήκευση, απαραίτητη' },
      { name: 'rainbyte-language, rainbyte-theme, rainbyte-demo-motion', purpose: 'Θυμούνται τη γλώσσα, το θέμα και την προτίμησή σας για τα animations', duration: 'Μέχρι να τις διαγράψετε', basis: 'Τοπική αποθήκευση, προτιμήσεις που ορίζετε' },
      { name: 'rainbyte_inquiry_non_pii_draft_v1', purpose: 'Κρατά τις επιλογές σας στη φόρμα αιτήματος (υπηρεσίες, προϋπολογισμός, χρονοδιάγραμμα), όχι τα στοιχεία επικοινωνίας ή την περιγραφή', duration: 'Μέχρι να κλείσετε την καρτέλα', basis: 'Αποθήκευση συνεδρίας, απαραίτητη' },
      { name: 'rainbyte_work_explorer_state', purpose: 'Θυμάται τα φίλτρα και τη θέση σας στη σελίδα Έργα', duration: 'Μέχρι να κλείσετε την καρτέλα', basis: 'Αποθήκευση συνεδρίας, απαραίτητη' },
    ],
    cookieSettingsButton: 'Ρυθμίσεις cookies',
    contactLabel: 'Επικοινωνία για το απόρρητο',
  },
};
