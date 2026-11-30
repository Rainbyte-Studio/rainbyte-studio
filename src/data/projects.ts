import type { Project, ServiceDetail } from '../types/portfolio.ts';

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/nkalogerogiannis';
export const STUDIO_DOMAIN = 'https://rainbyte.studio';

export const CONTACT_EMAILS = {
  general: 'hello@rainbyte.studio',
  support: 'help@rainbyte.studio',
} as const;

export const STUDIO_EMAIL = CONTACT_EMAILS.general;
export const SUPPORT_EMAIL = CONTACT_EMAILS.support;

export const LOGO_WHITE_PATH = '/assets/brand/rainbyte_logo_white.png';
export const LOGO_BLACK_PATH = '/assets/brand/rainbyte_logo_black.png';

export const PROJECTS: Project[] = [
  {
    id: 'playlab',
    slug: 'playlab',
    title: 'PlayLab',
    subtitle: 'Center for Children’s Creativity, Expression, and Entertainment web platform',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'Web Design & Development',
    year: '2023',
    client: 'PlayLab',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/162769499/PlayLab-Web-Design',
    projectUrl: 'https://playlab.gr',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/playlab/ & Behance 162769499',
    coverImage: '/assets/projects/playlab/cover.png',
    galleryImages: [
      '/assets/projects/playlab/screenshot_001.png',
      '/assets/projects/playlab/screenshot_002.png',
      '/assets/projects/playlab/screenshot_003.png',
      '/assets/projects/playlab/screenshot_004.png',
      '/assets/projects/playlab/screenshot_005.png',
      '/assets/projects/playlab/screenshot_006.png',
      '/assets/projects/playlab/screenshot_007.png',
    ],
    overview:
      'The digital presence of PlayLab—a Center for Children’s Creativity, Expression, and Entertainment—combines visual warmth with clear editorial structure. The website serves as the primary digital gateway for an organization offering a structured creative curriculum for children aged ten months to twelve years.',
    clientContext:
      'PlayLab is an educational and creative center in Greece focused on helping children cultivate their innate talents through structured workshops, expressive play, and age-appropriate developmental programs.',
    challenge:
      'Create an inviting digital environment that captures childhood curiosity and creative energy while giving parents clear, trustworthy access to curriculum details, age groups, and enrollment information.',
    solution:
      'We designed a bright, structured interface with intuitive navigation across developmental stages, expressive visual storytelling, and responsive layouts that bridge playful aesthetics with institutional credibility.',
    deliverables: [
      'Information Architecture & Content Structure',
      'Custom Responsive Web Design',
      'Curriculum & Workshop Presentation',
      'Parent Inquiry & Contact Flows',
      'Frontend Development & Optimization',
    ],
    technologies: ['Web Design', 'Web Development', 'Art Direction', 'UX/UI Design', 'Project Management'],
    themeColor: '#38bdf8',
    artKey: 'playlab',
    el: {
      subtitle: 'Ψηφιακή πλατφόρμα Κέντρου Δημιουργικότητας, Έκφρασης και Ψυχαγωγίας Παιδιών',
      categoryLabel: 'Σχεδιασμός & Ανάπτυξη Ιστοσελίδας',
      overview:
        'Η ψηφιακή παρουσία του PlayLab—ενός Κέντρου Δημιουργικότητας, Έκφρασης και Ψυχαγωγίας Παιδιών—συνδυάζει τη ζωντάνια της παιδικής δημιουργίας με την επαγγελματική αξιοπιστία. Η ιστοσελίδα αποτελεί την κύρια ψηφιακή πύλη ενός οργανισμού που προσφέρει δομημένα προγράμματα για παιδιά ηλικίας δέκα μηνών έως δώδεκα ετών.',
      clientContext:
        'Το PlayLab δραστηριοποιείται στον χώρο της δημιουργικής απασχόλησης και ανάπτυξης παιδιών, προσφέροντας προγράμματα που ενθαρρύνουν την αυτοέκφραση και την καλλιέργεια δεξιοτήτων.',
      creativeObjective:
        'Η εξισορρόπηση της δημιουργικής ενέργειας του κέντρου με μια ξεκάθαρη, αξιόπιστη δομή ενημέρωσης για τους γονείς που αναζητούν προγράμματα ανά ηλικιακή ομάδα.',
      designApproach:
        'Σχεδιάσαμε ένα φωτεινό, φιλικό και πλήρως responsive περιβάλλον με καθαρή ιεραρχία περιεχομένου, αναδεικνύοντας τη φιλοσοφία και τις δράσεις του κέντρου.',
      deliverables: [
        'Αρχιτεκτονική Πληροφορίας & Δομή Περιεχομένου',
        'Custom Responsive Σχεδιασμός Ιστοσελίδας',
        'Παρουσίαση Εκπαιδευτικών Προγραμμάτων',
        'Φόρμες Επικοινωνίας & Ενδιαφέροντος Γονέων',
        'Ανάπτυξη Κώδικα & Βελτιστοποίηση Απόδοσης',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Art Direction', 'UX/UI Design', 'Project Management'],
    },
  },
  {
    id: 'physiathlon',
    slug: 'physiathlon',
    title: 'Physiathlon',
    subtitle: 'Multi-purpose health, physiotherapy, and sports center website',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'Web Design & Development',
    year: '2020',
    client: 'Physiathlon',
    location: 'Athens, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    projectUrl: 'https://physiathlon.gr',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/physiathlon/',
    coverImage: '/assets/projects/physiathlon/cover.jpg',
    galleryImages: [
      '/assets/projects/physiathlon/screenshot_001.png',
      '/assets/projects/physiathlon/screenshot_002.png',
      '/assets/projects/physiathlon/screenshot_003.png',
      '/assets/projects/physiathlon/screenshot_004.png',
      '/assets/projects/physiathlon/screenshot_005.png',
    ],
    overview:
      'A versatile, responsive website crafted for Physiathlon, a modern multi-purpose health and sports center in Athens. Spanning 850 sqm of facilities, Physiathlon brings together clinical rehabilitation, athletic training, and cultural movement disciplines under one roof.',
    clientContext:
      'Physiathlon operates specialized physiotherapy and ergometry departments alongside dedicated studios for Pilates, yoga, classical dance, and karate, as well as three 7×7 football fields.',
    challenge:
      'Organizing a diverse range of clinical physiotherapy services, studio classes, and outdoor sports facilities into a cohesive, easy-to-navigate digital presence.',
    solution:
      'We structured the website around clear service pillars that mirror the physical center, allowing visitors and patients to explore clinical treatments, studio schedules, and facility details with ease.',
    deliverables: [
      'Website Architecture & Navigation Structure',
      'Responsive UI/UX Design',
      'Clinical & Sports Department Pages',
      'Facility Showcase & Inquiry Flows',
      'Frontend Implementation',
    ],
    technologies: ['Web Design', 'Web Development', 'Art Direction', 'Creative Design', 'Project Management'],
    themeColor: '#10b981',
    artKey: 'physiathlon',
    el: {
      subtitle: 'Ιστοσελίδα πολυχώρου υγείας, φυσικοθεραπείας, αθλητισμού και πολιτισμού',
      categoryLabel: 'Σχεδιασμός & Ανάπτυξη Ιστοσελίδας',
      overview:
        'Μια ευέλικτη, σύγχρονη και responsive ιστοσελίδα για το Physiathlon—έναν πρότυπο πολυχώρο υγείας, αθλητισμού και πολιτισμού 850 τ.μ. στην Αθήνα.',
      clientContext:
        'Το Physiathlon συνδυάζει εξειδικευμένα τμήματα φυσικοθεραπείας και εργομετρίας με αίθουσες Pilates, yoga, κλασικού χορού και καράτε, καθώς και τρία γήπεδα ποδοσφαίρου 7×7.',
      creativeObjective:
        'Η ενιαία και κατανοητή παρουσίαση ενός μεγάλου εύρους υπηρεσιών υγείας, αποκατάστασης και αθλητικών εγκαταστάσεων σε ένα καθαρό ψηφιακό περιβάλλον.',
      designApproach:
        'Δημιουργήσαμε μια δομημένη εμπειρία πλοήγησης που αντικατοπτρίζει τους φυσικούς χώρους του κέντρου, διευκολύνοντας τους επισκέπτες να βρουν άμεσα το τμήμα που τους ενδιαφέρει.',
      deliverables: [
        'Αρχιτεκτονική Πληροφορίας & Πλοήγησης',
        'Responsive UI/UX Σχεδιασμός',
        'Σελίδες Τμημάτων Φυσικοθεραπείας & Άθλησης',
        'Παρουσίαση Εγκαταστάσεων & Επικοινωνίας',
        'Ανάπτυξη & Τεχνική Υλοποίηση',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Art Direction', 'Creative Design', 'Project Management'],
    },
  },
  {
    id: 'agricare',
    slug: 'agricare',
    title: 'Agricare',
    subtitle: 'Brand identity and logo design for agricultural retail and plant care',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Logo Design',
    year: '2023',
    client: 'Agricare',
    location: 'Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    projectUrl: 'https://agricare.gr',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/agricare/',
    coverImage: '/assets/projects/agricare/cover.png',
    galleryImages: ['/assets/projects/agricare/logo_primary.png'],
    overview:
      'Visual identity and logo design for Agricare, a company specializing in the retail sale of plants, agricultural supplies, and crop care products. The identity bridges natural growth with technical agronomic expertise.',
    clientContext:
      'Agricare serves both everyday plant enthusiasts and agricultural customers looking for reliable guidance, healthy plants, and specialized cultivation supplies.',
    challenge:
      'Establish a visual identity that communicates scientific stability and authority in the agricultural sector while remaining warm and approachable for retail consumers.',
    solution:
      'The logo pairs a solid geometric green square—from which an organic branch emerges to symbolize growth and crop health—with custom lowercase serif typography that balances reliability with a welcoming retail character.',
    deliverables: [
      'Brand Identity Concept',
      'Geometric Emblem & Logotype Design',
      'Custom Lowercase Serif Typography Pairing',
      'Color Palette & Brand Application Guidelines',
    ],
    technologies: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design', 'Typography'],
    themeColor: '#84cc16',
    artKey: 'agricare',
    el: {
      subtitle: 'Οπτική ταυτότητα και σχεδιασμός λογοτύπου για εταιρεία γεωπονικών ειδών και φυτών',
      categoryLabel: 'Οπτική Ταυτότητα & Σχεδιασμός Λογοτύπου',
      overview:
        'Σχεδιασμός οπτικής ταυτότητας και λογοτύπου για την Agricare, μια εταιρεία που δραστηριοποιείται στη λιανική πώληση φυτών και γεωπονικών εφοδίων, γεφυρώνοντας τη φύση με την επιστημονική τεχνογνωσία.',
      clientContext:
        'Η Agricare απευθύνεται τόσο σε ιδιώτες που αγαπούν τη φροντίδα των φυτών όσο και σε παραγωγούς που αναζητούν αξιόπιστα γεωργικά εφόδια.',
      creativeObjective:
        'Η δημιουργία ενός σήματος που αποπνέει κύρος και αξιοπιστία στον γεωπονικό κλάδο, διατηρώντας παράλληλα έναν φιλικό, σύγχρονο χαρακτήρα για το λιανικό κοινό.',
      designApproach:
        'Το έμβλημα συνδυάζει ένα στιβαρό γεωμετρικό πράσινο τετράγωνο από το οποίο αναδύεται ένα οργανικό κλαδί—σύμβολο ανάπτυξης και φροντίδας—με custom πεζή Serif τυπογραφία.',
      deliverables: [
        'Στρατηγική Οπτικής Ταυτότητας',
        'Σχεδιασμός Εμβλήματος & Λογοτύπου',
        'Τυπογραφικό Σύστημα',
        'Χρωματική Παλέτα & Εφαρμογές Ταυτότητας',
      ],
      servicesProvided: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design', 'Typography'],
    },
  },
  {
    id: 'the-lock-game',
    slug: 'the-lock',
    title: 'The Lock. The Game.',
    subtitle: 'Fast-paced mobile game and interactive experience built with Unity',
    category: 'interactive',
    categories: ['interactive'],
    categoryLabel: 'Games & Interactive',
    year: '2016',
    client: 'Rainbyte Studio',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/41066647/The-Lock-The-Game',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/the-lock/ & Behance 41066647',
    coverImage: '/assets/projects/the-lock/cover.jpg',
    galleryImages: [],
    overview:
      'A captivating, fast-paced mobile game built with Unity. Marking Rainbyte Studio’s debut on both the iOS App Store and Google Play Store, this project demonstrates our ability to design and deliver intuitive, engaging gameplay experiences across mobile platforms.',
    clientContext:
      'Developed as an original studio title by Rainbyte Studio, combining game design, interactive mechanics, and minimalist UI/UX direction.',
    challenge:
      'Create an immediately intuitive gameplay experience that invites players to interact, focus, and test their timing across mobile touchscreens.',
    solution:
      'Designed around clean visual geometry, responsive gameplay mechanics, and streamlined UI/UX built with Unity for cross-platform mobile devices.',
    deliverables: [
      'Game Design & Concept Development',
      'Gameplay Mechanics & Systems',
      'UI/UX for Games',
      'Cross-Platform Unity Development',
    ],
    technologies: ['Game Design', 'Game Development', 'UI/UX Design', 'Unity', 'Art Direction'],
    themeColor: '#e11d48',
    artKey: 'thelock',
    el: {
      subtitle: 'Fast-paced mobile παιχνίδι και διαδραστική εμπειρία σε Unity',
      categoryLabel: 'Παιχνίδια & Interactive',
      overview:
        'Ένα γρήγορο και ελκυστικό mobile παιχνίδι που αναπτύχθηκε σε Unity. Αποτελώντας το ντεμπούτο του Rainbyte Studio στο iOS App Store και στο Google Play Store, το έργο αναδεικνύει την ικανότητα σχεδιασμού και υλοποίησης διαδραστικών εμπειριών παιχνιδιού.',
      clientContext:
        'Πρωτότυπη δημιουργία του Rainbyte Studio που συνδυάζει τον σχεδιασμό παιχνιδιών (Game Design), τους μηχανισμούς αλληλεπίδρασης και το UI/UX.',
      creativeObjective:
        'Η δημιουργία μιας άμεσα κατανοητής εμπειρίας gameplay που προσκαλεί τον χρήστη να αλληλεπιδράσει με ακρίβεια και ρυθμό.',
      designApproach:
        'Σχεδιάστηκε με καθαρή γεωμετρική αισθητική, άμεσους μηχανισμούς gameplay και λειτουργικό UI/UX σε περιβάλλον Unity.',
      deliverables: [
        'Σχεδιασμός Παιχνιδιού & Concept (Game Design)',
        'Μηχανισμοί Gameplay & Συστήματα',
        'Σχεδιασμός UI/UX για Παιχνίδια',
        'Ανάπτυξη σε Unity',
      ],
      servicesProvided: ['Game Design', 'Game Development', 'UI/UX Design', 'Unity', 'Art Direction'],
    },
  },
  {
    id: 'adaptiveclima',
    slug: 'adaptiveclima',
    title: 'adaptiveClima',
    subtitle: 'UI redesign concept for precision culinary dry-aging microclimate software',
    category: 'applications',
    categories: ['applications'],
    categoryLabel: 'Application UI/UX Design',
    year: '2020',
    client: 'adaptiveLab',
    location: 'Athens, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    projectUrl: 'https://adaptivelab.gr',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/adaptiveclima/',
    coverImage: '/assets/projects/adaptiveclima/cover.jpg',
    galleryImages: [],
    overview:
      'A UI redesign concept for adaptiveClima, the proprietary operating software developed by adaptiveLab to manage state-of-the-art meat dry-aging cabinets engineered for demanding gastronomic standards.',
    clientContext:
      'adaptiveLab is a pioneering Greek engineering company developing specialized automation hardware and culinary technology systems requiring exact microclimate regulation.',
    challenge:
      'Translate the hardware’s structural precision and microclimate control software into a clear, dependable digital interface for monitoring temperature, humidity, and maturation stages.',
    solution:
      'We crafted a high-contrast control interface that prioritizes real-time environmental telemetry, intuitive parameter adjustments, and unambiguous status indicators.',
    deliverables: [
      'Application UI Redesign Concept',
      'Microclimate Telemetry Dashboard Layout',
      'Control & Status Indicator System',
      'Dark-Mode Interface Specifications',
    ],
    technologies: ['App UI/UX Design', 'Interface Architecture', 'Art Direction', 'Creative Design'],
    themeColor: '#06b6d4',
    artKey: 'clima',
    el: {
      subtitle: 'Σχεδιασμός διεπαφής (UI) για εξειδικευμένο λογισμικό ελέγχου μικροκλίματος ωρίμανσης',
      categoryLabel: 'Σχεδιασμός Διεπαφών Εφαρμογών (UI/UX)',
      overview:
        'Ένα concept επανασχεδιασμού UI για το adaptiveClima, το εξειδικευμένο λογισμικό της adaptiveLab που ελέγχει θαλάμους ξηρής ωρίμανσης κρέατος (dry-aging) υψηλής γαστρονομικής ακρίβειας.',
      clientContext:
        'Η adaptiveLab αναπτύσσει καινοτόμα συστήματα αυτοματισμού και τεχνολογίας τροφίμων στην Ελλάδα, όπου ο απόλυτος έλεγχος θερμοκρασίας και υγρασίας είναι κρίσιμος.',
      creativeObjective:
        'Η μεταφορά της κατασκευαστικής ακρίβειας του εξοπλισμού σε μια εξίσου αξιόπιστη και ευανάγνωστη ψηφιακή διεπαφή ελέγχου.',
      designApproach:
        'Δημιουργήσαμε ένα καθαρό, υψηλής αντίθεσης περιβάλλον ελέγχου που αναδεικνύει τις μετρήσεις μικροκλίματος και επιτρέπει τον άμεσο χειρισμό των παραμέτρων ωρίμανσης.',
      deliverables: [
        'Concept Επανασχεδιασμού Διεπαφής (UI)',
        'Οθόνες Παρακολούθησης Μικροκλίματος',
        'Σύστημα Ενδείξεων & Χειριστηρίων',
        'Οπτικές Προδιαγραφές Διεπαφής',
      ],
      servicesProvided: ['App UI/UX Design', 'Interface Architecture', 'Art Direction', 'Creative Design'],
    },
  },
  {
    id: 'adaptivelab',
    slug: 'adaptivelab',
    title: 'adaptiveLab',
    subtitle: 'Bilingual corporate website for industrial automation and custom fabrication',
    category: 'web',
    categories: ['web', 'branding'],
    categoryLabel: 'Web Design & Branding',
    year: '2020',
    client: 'adaptiveLab',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/94021509/adaptivelab-Web-Design',
    projectUrl: 'https://adaptivelab.gr',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/adaptivelab-2/ & Behance 94021509',
    coverImage: '/assets/projects/adaptivelab/cover.jpg',
    galleryImages: ['/assets/projects/adaptivelab/gallery_01.jpg'],
    overview:
      'A responsive web design for adaptiveLab, an innovative Greek company operating in industrial automation and custom fabrication. Connecting digital engineering with physical manufacturing, adaptiveLab combines creative initiative with mathematical precision as a B2B partner.',
    clientContext:
      'Serving industrial and commercial clients across Greece and international markets, adaptiveLab required a bilingual digital platform in Greek and English to present its engineering capabilities.',
    challenge:
      'Present complex industrial automation services and custom physical structures in a clean, contemporary format that appeals to technical B2B decision-makers.',
    solution:
      'Designed and developed a structured, fully bilingual (Greek & English) responsive website that highlights technical expertise, custom fabrication projects, and direct B2B consultation pathways.',
    deliverables: [
      'Bilingual Website Architecture (EL / EN)',
      'Responsive Web Design & Development',
      'Industrial Capability & Project Showcase',
      'B2B Inquiry & Consultation Flow',
    ],
    technologies: ['Web Design', 'Web Development', 'Bilingual Architecture', 'Branding', 'Art Direction'],
    themeColor: '#6366f1',
    artKey: 'adaptivelab',
    el: {
      subtitle: 'Δίγλωσση εταιρική ιστοσελίδα για βιομηχανικούς αυτοματισμούς και ειδικές κατασκευές',
      categoryLabel: 'Σχεδιασμός Ιστοσελίδας & Branding',
      overview:
        'Σχεδιασμός και ανάπτυξη responsive ιστοσελίδας για την adaptiveLab, μια καινοτόμο ελληνική εταιρεία στον χώρο των βιομηχανικών αυτοματισμών και των ειδικών κατασκευών.',
      clientContext:
        'Ενώνοντας τον ψηφιακό σχεδιασμό με την απτή παραγωγή, η adaptiveLab λειτουργεί ως εξειδικευμένος B2B συνεργάτης με παρουσία στην ελληνική και διεθνή αγορά.',
      creativeObjective:
        'Η καθαρή και σύγχρονη παρουσίαση σύνθετων υπηρεσιών αυτοματισμού και ειδικών κατασκευών με πλήρη δίγλωσση υποστήριξη (Ελληνικά και Αγγλικά).',
      designApproach:
        'Αναπτύξαμε μια δομημένη εταιρική πλατφόρμα με έμφαση στην τεχνική σαφήνεια, την ταχύτητα πλοήγησης και την αξιόπιστη παρουσίαση έργων.',
      deliverables: [
        'Δίγλωσση Αρχιτεκτονική Ιστοσελίδας (EL / EN)',
        'Responsive Web Design & Development',
        'Παρουσίαση Υπηρεσιών Αυτοματισμού & Κατασκευών',
        'Ροή Επικοινωνίας B2B Συνεργατών',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Bilingual Architecture', 'Branding', 'Art Direction'],
    },
  },
  {
    id: 'adaptivelab-logo-design',
    slug: 'adaptivelab-logo',
    title: 'adaptiveLab Logo Design',
    subtitle: 'Visual identity and logo design for industrial automation company',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Logo Design',
    year: '2020',
    client: 'adaptiveLab',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/94021509/adaptivelab-Web-Design',
    projectUrl: 'https://adaptivelab.gr',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/adaptivelab/',
    coverImage: '/assets/projects/adaptivelab-logo/cover.jpg',
    galleryImages: ['/assets/projects/adaptivelab-logo/gallery_01.jpg'],
    overview:
      'Logo design and core visual identity for adaptiveLab, a Greek engineering company specializing in industrial automation and custom structures.',
    clientContext:
      'As a technical B2B company bridging software logic and physical fabrication, adaptiveLab needed a mark that reflects precision, adaptability, and modern engineering.',
    challenge:
      'Distill the dual nature of digital automation and structural fabrication into a memorable, versatile geometric emblem.',
    solution:
      'Created a balanced geometric mark and clean wordmark capable of scaling across digital interfaces, technical documentation, and physical hardware plates.',
    deliverables: [
      'Logo Design & Geometric Symbol',
      'Wordmark & Typographic Lockup',
      'Digital & Industrial Application Guidelines',
    ],
    technologies: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design'],
    themeColor: '#8b5cf6',
    artKey: 'adaptivelab-logo',
    el: {
      subtitle: 'Σχεδιασμός λογοτύπου και οπτικής ταυτότητας για εταιρεία βιομηχανικών αυτοματισμών',
      categoryLabel: 'Οπτική Ταυτότητα & Σχεδιασμός Λογοτύπου',
      overview:
        'Σχεδιασμός λογοτύπου για την adaptiveLab, μια ελληνική εταιρεία που δραστηριοποιείται στον τομέα των βιομηχανικών αυτοματισμών και των ειδικών κατασκευών.',
      clientContext:
        'Η εταιρεία χρειαζόταν μια σύγχρονη οπτική ταυτότητα που να εκφράζει την τεχνική ακρίβεια και την προσαρμοστικότητα των λύσεών της.',
      creativeObjective:
        'Η δημιουργία ενός αναγνωρίσιμου γεωμετρικού σήματος κατάλληλου τόσο για ψηφιακές εφαρμογές όσο και για βιομηχανικό εξοπλισμό.',
      designApproach:
        'Σχεδιάσαμε ένα καθαρό, γεωμετρικό έμβλημα και τυπογραφικό σύστημα με υψηλή ευκρίνεια σε κάθε κλίμακα εφαρμογής.',
      deliverables: [
        'Σχεδιασμός Λογοτύπου & Εμβλήματος',
        'Τυπογραφική Σύνθεση Σήματος',
        'Οδηγίες Εφαρμογής σε Ψηφιακά & Φυσικά Μέσα',
      ],
      servicesProvided: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design'],
    },
  },
  {
    id: 'nemep-shipyard',
    slug: 'nemep-shipyard',
    title: 'NEMEP Shipyard',
    subtitle: 'Bilingual corporate website for ship construction, repairs, and conversions',
    category: 'web',
    categories: ['web', 'branding'],
    categoryLabel: 'Web Design & Branding',
    year: '2020',
    client: 'NEMEP Shipyard – A. Kourakos & CO.',
    location: 'Athens / Perama, Greece',
    behanceUrl: 'https://www.behance.net/gallery/31625349/NEMEP-Shipyard-Web-Design',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/nemep-2/ & Behance 31625349',
    coverImage: '/assets/projects/nemep/cover.jpg',
    galleryImages: ['/assets/projects/nemep/gallery_01.jpg'],
    overview:
      'A minimalist, structured corporate website for NEMEP Shipyard – A. Kourakos & CO., an internal enterprise within NikoPal S.A. (Nafsi Shipyard) dedicated to general ship construction, marine repairs, and vessel conversions in Athens, Greece.',
    clientContext:
      'Operating within Greece’s historic maritime repair zone, NEMEP required a professional digital presence in both Greek and English to communicate its naval capabilities to international shipowners and technical superintendents.',
    challenge:
      'Deliver a complete corporate website and visual identity—including full Greek-to-English localization—within a focused six-week schedule.',
    solution:
      'We designed a clean, high-clarity maritime web platform that organizes shipyard capabilities, repair services, and direct contact channels without visual clutter.',
    deliverables: [
      'Corporate Website Design & Development',
      'Bilingual Content Localization (EL / EN)',
      'Naval Repair & Conversion Service Presentation',
    ],
    technologies: ['Web Design', 'Branding', 'Bilingual Localization', 'Art Direction'],
    themeColor: '#f59e0b',
    artKey: 'nemep',
    el: {
      subtitle: 'Δίγλωσση εταιρική ιστοσελίδα ναυπηγικών εργασιών, επισκευών και μετασκευών πλοίων',
      categoryLabel: 'Σχεδιασμός Ιστοσελίδας & Branding',
      overview:
        'Μια λιτή και λειτουργική εταιρική ιστοσελίδα για τη «NEMEP Shipyard – A. Kourakos & CO.», επιχείρηση γενικών ναυπηγικών κατασκευών, επισκευών και μετασκευών πλοίων στην Αθήνα (εντός της NikoPal Α.Ε. / Ναυπηγεία Ναυσί).',
      clientContext:
        'Η NEMEP εξυπηρετεί τη ναυτιλιακή αγορά σε Ελλάδα και εξωτερικό, απαιτώντας μια αξιόπιστη δίγλωσση παρουσία σε Ελληνικά και Αγγλικά.',
      creativeObjective:
        'Η ολοκλήρωση της ιστοσελίδας, της οπτικής ταυτότητας και της δίγλωσσης απόδοσης του τεχνικού περιεχομένου μέσα σε έξι εβδομάδες.',
      designApproach:
        'Δημιουργήσαμε ένα καθαρό εταιρικό περιβάλλον που παρουσιάζει με σαφήνεια τις ναυπηγικές υπηρεσίες και διευκολύνει την άμεση επικοινωνία.',
      deliverables: [
        'Σχεδιασμός & Ανάπτυξη Εταιρικής Ιστοσελίδας',
        'Δίγλωσση Προσαρμογή Περιεχομένου (EL / EN)',
        'Παρουσίαση Ναυπηγικών Υπηρεσιών',
      ],
      servicesProvided: ['Web Design', 'Branding', 'Bilingual Localization', 'Art Direction'],
    },
  },
  {
    id: 'nemep-shipyard-logo-design',
    slug: 'nemep-logo',
    title: 'NEMEP Shipyard Logo Design',
    subtitle: 'Minimalist maritime logo inspired by nature and the sea',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Graphic Design',
    year: '2015',
    client: 'NEMEP Shipyard – A. Kourakos & CO.',
    location: 'Athens / Perama, Greece',
    behanceUrl: 'https://www.behance.net/gallery/31628145/NEMEP-Shipyard-Logo-Design',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/nemep/ & Behance 31628145',
    coverImage: '/assets/projects/nemep-logo/cover.jpg',
    galleryImages: ['/assets/projects/nemep-logo/gallery_01.jpg'],
    overview:
      'A minimalist logo design for NEMEP Shipyard – A. Kourakos & CO., an enterprise specializing in general ship construction, repairs, and conversions in Athens, Greece.',
    clientContext:
      'Born as an internal venture within NikoPal S.A. (Nafsi Shipyard), NEMEP sought a contemporary maritime identity distinct from traditional heavy-industry clichés.',
    challenge:
      'Design a clean, enduring emblem that draws subtle inspiration from nature and the sea while maintaining industrial authority.',
    solution:
      'Developed a balanced geometric mark with marine and organic references that reproduces cleanly across shipyard signage, technical documents, and digital media.',
    deliverables: [
      'Minimalist Maritime Logo Design',
      'Brand Color & Typography System',
      'Corporate Stationery & Signage Specifications',
    ],
    technologies: ['Branding', 'Graphic Design', 'Logo Design', 'Art Direction'],
    themeColor: '#d97706',
    artKey: 'nemep-logo',
    el: {
      subtitle: 'Μινιμαλιστικός σχεδιασμός λογοτύπου με επιρροές από τη φύση και τη θάλασσα',
      categoryLabel: 'Οπτική Ταυτότητα & Γραφιστική',
      overview:
        'Σχεδιασμός μινιμαλιστικού λογοτύπου για τη ναυπηγική επιχείρηση «NEMEP Shipyard – A. Kourakos & CO.» στην Αθήνα.',
      clientContext:
        'Ως σύγχρονη επιχείρηση κατασκευής, επισκευής και μετασκευής πλοίων, η NEMEP χρειαζόταν ένα καθαρό και αναγνωρίσιμο εταιρικό σήμα.',
      creativeObjective:
        'Ο σχεδιασμός ενός λογοτύπου με αναφορές στη φύση και τη θάλασσα που να συνδυάζει τη λιτότητα με τη ναυτιλιακή αξιοπιστία.',
      designApproach:
        'Αναπτύξαμε ένα ισορροπημένο γεωμετρικό σήμα που λειτουργεί άψογα τόσο σε εταιρικά έντυπα όσο και σε βιομηχανικές εφαρμογές σήμανσης.',
      deliverables: [
        'Σχεδιασμός Λογοτύπου & Εμβλήματος',
        'Χρωματικό & Τυπογραφικό Σύστημα',
        'Εφαρμογές Εταιρικής Ταυτότητας',
      ],
      servicesProvided: ['Branding', 'Graphic Design', 'Logo Design', 'Art Direction'],
    },
  },
  {
    id: 'microlab',
    slug: 'microlab',
    title: 'Microlab',
    subtitle: 'Brand concept and logo design for electronic repair company',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Logo Design',
    year: '2020',
    client: 'Microlab',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/92677407/Microlab-Logo-Design',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/microlab/ & Behance 92677407',
    coverImage: '/assets/projects/microlab/cover.jpg',
    galleryImages: ['/assets/projects/microlab/symbol.png'],
    overview:
      'A focused brand concept and visual identity created for Microlab, a specialized electronic repair company.',
    clientContext:
      'Operating in the consumer and technical electronics repair sector, Microlab needed an identity that conveys micro-level technical care, reliability, and modern service standards.',
    challenge:
      'Create a distinctive symbol and wordmark that immediately communicate precision electronics servicing without relying on generic repair icons.',
    solution:
      'Designed a clean geometric symbol paired with modern typography that highlights technical accuracy and builds immediate customer trust.',
    deliverables: [
      'Brand Concept & Visual Direction',
      'Symbol & Logotype Construction',
      'Digital & Print Brand Assets',
    ],
    technologies: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design'],
    themeColor: '#0ea5e9',
    artKey: 'microlab',
    el: {
      subtitle: 'Σχεδιασμός οπτικής ταυτότητας και λογοτύπου για εταιρεία επισκευής ηλεκτρονικών',
      categoryLabel: 'Οπτική Ταυτότητα & Σχεδιασμός Λογοτύπου',
      overview:
        'Δημιουργία brand concept και οπτικής ταυτότητας για τη Microlab, μια σύγχρονη εταιρεία επισκευής ηλεκτρονικών συσκευών.',
      clientContext:
        'Η Microlab χρειαζόταν μια καθαρή, τεχνικά αξιόπιστη εικόνα που να εμπνέει εμπιστοσύνη στους πελάτες της.',
      creativeObjective:
        'Η απόδοση της τεχνικής ακρίβειας και της εξειδίκευσης μέσα από ένα σύγχρονο, μινιμαλιστικό σήμα.',
      designApproach:
        'Σχεδιάσαμε ένα γεωμετρικό σύμβολο και λογότυπο με καθαρές γραμμές που εφαρμόζεται εύκολα σε ψηφιακά μέσα και υλικά σήμανσης.',
      deliverables: [
        'Concept Οπτικής Ταυτότητας',
        'Σχεδιασμός Συμβόλου & Λογοτύπου',
        'Ψηφιακές & Έντυπες Εφαρμογές',
      ],
      servicesProvided: ['Branding', 'Logo Design', 'Art Direction', 'Creative Design'],
    },
  },
  {
    id: 'emi-zaimi',
    slug: 'emi-zaimi',
    title: 'Emi Zaimi',
    subtitle: 'Responsive website and branding for legal and financial practice',
    category: 'web',
    categories: ['web', 'branding'],
    categoryLabel: 'Web Design & Branding',
    year: '2016',
    client: 'Emira Zaimi – Laja',
    location: 'Athens, Greece',
    behanceUrl: 'https://www.behance.net/gallery/41103553/Emi-Zaimi-Architect-Logo-Design',
    projectUrl: 'https://emizaimi.gr',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/emi-zaimi/ & Behance 41103553',
    coverImage: '/assets/projects/emi-zaimi/cover.jpg',
    galleryImages: ['/assets/projects/emi-zaimi/identity.jpg'],
    overview:
      'A fully responsive website and cohesive brand identity for lawyer Emira Zaimi – Laja. Built with a sleek, understated layout suited for legal and financial advisory services, combining editorial clarity with fast loading performance and SEO-friendly structure.',
    clientContext:
      'Emira Zaimi – Laja provides specialized legal and financial representation, requiring an authoritative digital presence that communicates discretion, clarity, and professional standing.',
    challenge:
      'Present legal practice areas and advisory services in an approachable, modern format while maintaining formal professional gravitas.',
    solution:
      'Crafted a refined monogram identity and a clean, fast-loading responsive website optimized for search visibility and effortless client contact.',
    deliverables: [
      'Monogram & Visual Identity Design',
      'Responsive Website Design & Development',
      'SEO-Friendly Content Structure',
      'High-Speed Frontend Optimization',
    ],
    technologies: ['Web Design', 'Web Development', 'Branding', 'SEO Structure', 'Art Direction'],
    themeColor: '#a855f7',
    artKey: 'emizaimi',
    el: {
      subtitle: 'Responsive ιστοσελίδα και οπτική ταυτότητα για νομικές και χρηματοοικονομικές υπηρεσίες',
      categoryLabel: 'Σχεδιασμός Ιστοσελίδας & Branding',
      overview:
        'Πλήρως responsive ιστοσελίδα και οπτική ταυτότητα για τη δικηγόρο Emira Zaimi – Laja, με λιτό, κομψό σχεδιασμό κατάλληλο για νομικές και χρηματοοικονομικές δραστηριότητες, φιλικό προς το SEO και με υψηλή ταχύτητα φόρτωσης.',
      clientContext:
        'Το γραφείο παρέχει νομικές και συμβουλευτικές υπηρεσίες, απαιτώντας μια σοβαρή, καθαρή και αξιόπιστη ψηφιακή εικόνα.',
      creativeObjective:
        'Η δημιουργία μιας σύγχρονης, ευανάγνωστης διαδικτυακής παρουσίας που αναδεικνύει το κύρος και την αμεσότητα επικοινωνίας του γραφείου.',
      designApproach:
        'Συνδυάσαμε μια διακριτική οπτική ταυτότητα με μια γρήγορη, SEO-friendly ιστοσελίδα που προσαρμόζεται άψογα σε κάθε συσκευή.',
      deliverables: [
        'Σχεδιασμός Μονογράμματος & Οπτικής Ταυτότητας',
        'Responsive Σχεδιασμός & Ανάπτυξη Ιστοσελίδας',
        'Δομή Περιεχομένου Φιλική προς τις Μηχανές Αναζήτησης (SEO)',
        'Βελτιστοποίηση Ταχύτητας Φόρτωσης',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Branding', 'SEO Structure', 'Art Direction'],
    },
  },
  {
    id: 'stelios-makris-photography',
    slug: 'studio-makris',
    title: 'Studio Makris',
    subtitle: 'Minimalist website and branding for Stelios Makris Photography studio',
    category: 'web',
    categories: ['web', 'branding'],
    categoryLabel: 'Web Design & Branding',
    year: '2019',
    client: 'Stelios Makris Photography',
    location: 'Athens, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    projectUrl: 'https://studiomakris.gr',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/studio-makris/',
    coverImage: '/assets/projects/studio-makris/cover.jpg',
    galleryImages: [],
    overview:
      'A minimalist, image-led website and branding design for Stelios Makris Photography (Studio Makris), a photography studio based in Athens, Greece.',
    clientContext:
      'Studio Makris produces professional photography across portraits, events, and editorial assignments, requiring a digital portfolio where visual work takes center stage.',
    challenge:
      'Deliver both the visual branding and a fast, distraction-free photography portfolio website within a focused three-week timeline.',
    solution:
      'Designed a restrained, gallery-first layout with balanced whitespace and responsive image presentation so every photograph is viewed with maximum clarity.',
    deliverables: [
      'Studio Branding & Visual Identity',
      'Minimalist Portfolio Website Design',
      'Responsive Image Galleries',
      'Client Inquiry Integration',
    ],
    technologies: ['Web Design', 'Web Development', 'Branding', 'Art Direction', 'Creative Design'],
    themeColor: '#ec4899',
    artKey: 'steliosmakris',
    el: {
      subtitle: 'Μινιμαλιστική ιστοσελίδα και branding για το φωτογραφείο Stelios Makris Photography',
      categoryLabel: 'Σχεδιασμός Ιστοσελίδας & Branding',
      overview:
        'Μια μινιμαλιστική και ακριβής ιστοσελίδα καθώς και σχεδιασμός ταυτότητας για το φωτογραφικό στούντιο «Stelios Makris Photography» (Studio Makris) στην Αθήνα.',
      clientContext:
        'Το Studio Makris δραστηριοποιείται στην επαγγελματική φωτογραφία, αναζητώντας ένα ψηφιακό χαρτοφυλάκιο που να αναδεικνύει τις λήψεις χωρίς οπτικούς περισπασμούς.',
      creativeObjective:
        'Η ολοκλήρωση της οπτικής ταυτότητας και της ιστοσελίδας παρουσίασης έργων μέσα σε τρεις εβδομάδες.',
      designApproach:
        'Επιλέξαμε καθαρή τυπογραφία, ισορροπημένο λευκό χώρο και γρήγορη φόρτωση εικόνων ώστε το φωτογραφικό υλικό να πρωταγωνιστεί σε κάθε οθόνη.',
      deliverables: [
        'Σχεδιασμός Ταυτότητας Φωτογραφείου',
        'Μινιμαλιστικός Σχεδιασμός Ιστοσελίδας',
        'Responsive Φωτογραφικές Συλλογές',
        'Ανάπτυξη & Τεχνική Υλοποίηση',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Branding', 'Art Direction', 'Creative Design'],
    },
  },
  {
    id: 'manolias-art',
    slug: 'manolias-art',
    title: "Manolia's Art",
    subtitle: 'E-commerce website design for handcrafted jewelry and artistic creations',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'E-Commerce & Web Design',
    year: '2020',
    client: "Manolia's Art",
    location: 'Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    projectUrl: 'https://manoliasart.com',
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/manolias-art/',
    coverImage: '/assets/projects/manolias-art/cover.jpg',
    galleryImages: [],
    overview:
      "An e-commerce website design and digital storefront for Manolia's Art, presenting handcrafted creations and artistic pieces in an inviting online shopping environment.",
    clientContext:
      "Manolia's Art needed an online store that reflects the personal craft behind its products while offering customers a straightforward, reliable purchasing flow.",
    challenge:
      'Combine the warm, tactile feel of an independent artisan studio with a clear, trustworthy e-commerce catalog and checkout journey.',
    solution:
      'Built a clean e-commerce experience with structured product categories, detailed imagery views, and intuitive mobile shopping navigation.',
    deliverables: [
      'E-Commerce Storefront Design',
      'Product Catalog & Category Architecture',
      'Responsive Mobile Shopping Experience',
      'Web Development & Store Configuration',
    ],
    technologies: ['E-Commerce Development', 'Web Design', 'Web Development', 'Art Direction', 'UX/UI Design'],
    themeColor: '#f43f5e',
    artKey: 'manolia',
    el: {
      subtitle: 'Σχεδιασμός και ανάπτυξη ηλεκτρονικού καταστήματος (e-shop) χειροποίητων δημιουργιών',
      categoryLabel: 'Ηλεκτρονικό Εμπόριο & Web Design',
      overview:
        "Σχεδιασμός και ανάπτυξη ηλεκτρονικού καταστήματος (e-commerce) για το Manolia's Art, αναδεικνύοντας χειροποίητες καλλιτεχνικές δημιουργίες μέσα από ένα φιλόξενο ψηφιακό περιβάλλον αγορών.",
      clientContext:
        "Το Manolia's Art χρειαζόταν ένα σύγχρονο e-shop που να αποτυπώνει τη μοναδικότητα των χειροποίητων έργων του και να προσφέρει εύκολη πλοήγηση στους επισκέπτες.",
      creativeObjective:
        'Ο συνδυασμός της καλλιτεχνικής αισθητικής με μια ξεκάθαρη, λειτουργική δομή ηλεκτρονικού καταστήματος.',
      designApproach:
        'Δημιουργήσαμε έναν φωτεινό κατάλογο προϊόντων με καθαρή κατηγοριοποίηση και απρόσκοπτη εμπειρία αγορών από κινητές συσκευές και υπολογιστές.',
      deliverables: [
        'Σχεδιασμός Ηλεκτρονικού Καταστήματος (E-Shop)',
        'Δομή Καταλόγου & Κατηγοριών Προϊόντων',
        'Responsive Εμπειρία Αγορών',
        'Ανάπτυξη & Τεχνική Παραμετροποίηση',
      ],
      servicesProvided: ['E-Commerce Development', 'Web Design', 'Web Development', 'Art Direction', 'UX/UI Design'],
    },
  },
  {
    id: 'konstantina-mamali',
    slug: 'konstantina-mamali',
    title: 'Konstantina Mamali',
    subtitle: 'Scrabble-inspired business card and print identity design',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Print Design',
    year: '2024',
    client: 'Konstantina Mamali',
    location: 'Athens, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    featured: false,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'rainbyte.studio/en/project/konstantina-mamali/',
    coverImage: '/assets/projects/konstantina-mamali/cover.jpg',
    galleryImages: [
      '/assets/projects/konstantina-mamali/gallery_01.jpg',
      '/assets/projects/konstantina-mamali/gallery_02.jpg',
    ],
    overview:
      'A Scrabble-inspired business card design that turns standard contact information into a memorable tactile piece. By arranging key details across a miniature letter-tile board complete with point values, the design creates an engaging networking impression.',
    clientContext:
      'Created for Konstantina Mamali, the project sought to replace conventional disposable business cards with a distinctive personal print identity.',
    challenge:
      'Incorporate a playful board-game concept into a compact business card format without sacrificing typographic legibility or professional clarity.',
    solution:
      'Developed a custom grid of letter tiles with balanced color accents and crisp print specifications that blend nostalgic warmth with structured graphic design.',
    deliverables: [
      'Concept & Art Direction',
      'Custom Tile Grid & Typography Layout',
      'Print-Ready Production Specifications',
    ],
    technologies: ['Print Design', 'Branding', 'Art Direction', 'Creative Design'],
    themeColor: '#f97316',
    artKey: 'konstantina',
    el: {
      subtitle: 'Σχεδιασμός επαγγελματικής κάρτας και έντυπης ταυτότητας με έμπνευση από το Scrabble',
      categoryLabel: 'Οπτική Ταυτότητα & Έντυπος Σχεδιασμός',
      overview:
        'Ένας ξεχωριστός σχεδιασμός επαγγελματικής κάρτας εμπνευσμένος από το Scrabble. Μετατρέποντας τα στοιχεία επικοινωνίας σε ένα μίνι ταμπλό με πλακίδια γραμμάτων και πόντους, η κάρτα δημιουργεί μια αξέχαστη πρώτη εντύπωση.',
      clientContext:
        'Το έργο σχεδιάστηκε για την Κωνσταντίνα Μαμάλη με στόχο μια προσωπική έντυπη ταυτότητα που ξεφεύγει από τις τυπικές επαγγελματικές κάρτες.',
      creativeObjective:
        'Η ενσωμάτωση μιας παιχνιδιάρικης, νοσταλγικής ιδέας σε ένα απόλυτα ευανάγνωστο και επαγγελματικό έντυπο αποτέλεσμα.',
      designApproach:
        'Σχεδιάσαμε έναν ακριβή κάνναβο γραμμάτων με προσαρμοσμένη τυπογραφία και χρωματική ισορροπία, έτοιμο για ποιοτική εκτύπωση.',
      deliverables: [
        'Δημιουργικό Concept & Art Direction',
        'Σχεδιασμός Καννάβου & Τυπογραφίας',
        'Προδιαγραφές Έντυπης Παραγωγής',
      ],
      servicesProvided: ['Print Design', 'Branding', 'Art Direction', 'Creative Design'],
    },
  },
  {
    id: 'nafsi-shipyard',
    slug: 'nafsi-shipyard',
    title: 'NAFSI Shipyard',
    subtitle: 'Corporate web presence for heavy marine repair and shipyard enterprise',
    category: 'web',
    categories: ['web'],
    categoryLabel: 'Web Design & Development',
    client: 'NAFSI S.A. Marine Repairs',
    location: 'Perama, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    featured: false,
    visibility: 'draft',
    published: false,
    importStatus: 'manual_asset_needed',
    sourceAttribution: 'Behance Portfolio Archive',
    galleryImages: [],
    overview:
      'Corporate web design and digital service presentation for NAFSI Shipyard, an established marine repair and vessel conversion enterprise in the Perama naval industrial zone of Piraeus.',
    clientContext:
      'NAFSI S.A. provides heavy mechanical, hull, and ship repair services in Greece, requiring a clear digital catalog of its facilities and engineering capabilities.',
    challenge:
      'Structure extensive industrial and marine repair information into an accessible, authoritative corporate website.',
    solution:
      'Designed a straightforward corporate layout highlighting shipyard facilities, technical divisions, and direct inquiry channels.',
    deliverables: [
      'Corporate Website Design',
      'Service & Facility Architecture',
      'Responsive Layout System',
    ],
    technologies: ['Web Design', 'Web Development', 'Art Direction'],
    themeColor: '#3b82f6',
    artKey: 'nafsi',
    el: {
      subtitle: 'Εταιρική διαδικτυακή παρουσία για ναυπηγική και επισκευαστική επιχείρηση',
      categoryLabel: 'Σχεδιασμός & Ανάπτυξη Ιστοσελίδας',
      overview:
        'Σχεδιασμός εταιρικής ιστοσελίδας και παρουσίασης υπηρεσιών για τα Ναυπηγεία Ναυσί (NAFSI S.A.) στη ναυπηγοεπισκευαστική ζώνη Περάματος.',
      clientContext:
        'Η NAFSI S.A. δραστηριοποιείται στις επισκευές και μετασκευές πλοίων, χρειαζόμενη μια καθαρή ψηφιακή παρουσίαση των εγκαταστάσεων και του εξοπλισμού της.',
      creativeObjective:
        'Η οργάνωση του τεχνικού εύρους των ναυπηγικών υπηρεσιών σε ένα εύχρηστο εταιρικό περιβάλλον.',
      designApproach:
        'Δημιουργήσαμε μια λιτή, επαγγελματική δομή πλοήγησης που αναδεικνύει τις τεχνικές δυνατότητες και διευκολύνει την επικοινωνία.',
      deliverables: [
        'Σχεδιασμός Εταιρικής Ιστοσελίδας',
        'Δομή Παρουσίασης Εγκαταστάσεων & Υπηρεσιών',
        'Responsive Προσαρμογή',
      ],
      servicesProvided: ['Web Design', 'Web Development', 'Art Direction'],
    },
  },
  {
    id: 'creative-pencil',
    slug: 'creative-pencil',
    title: 'Creative Pencil',
    subtitle: 'Visual identity and logo design celebrating craft and illustration',
    category: 'branding',
    categories: ['branding'],
    categoryLabel: 'Brand Identity & Graphic Design',
    client: 'Creative Pencil',
    location: 'Athens, Greece',
    behanceUrl: `${BEHANCE_PROFILE_URL}`,
    featured: false,
    visibility: 'draft',
    published: false,
    importStatus: 'manual_asset_needed',
    sourceAttribution: 'Behance Portfolio Archive',
    galleryImages: [],
    overview:
      'Visual identity and logo design for Creative Pencil, combining traditional drawing craft with clean contemporary graphic design.',
    clientContext:
      'Developed as a distinctive creative identity centered on illustration, sketching, and visual communication.',
    challenge:
      'Express creativity and hand-drawn craft within a refined, scalable vector mark.',
    solution:
      'Constructed a balanced emblem and typographic lockup suitable for both digital profiles and printed stationery.',
    deliverables: [
      'Logo & Emblem Design',
      'Typographic Pairing',
      'Stationery & Digital Assets',
    ],
    technologies: ['Branding', 'Logo Design', 'Graphic Design'],
    themeColor: '#eab308',
    artKey: 'pencil',
    el: {
      subtitle: 'Οπτική ταυτότητα και σχεδιασμός λογοτύπου με έμφαση στη δημιουργικότητα',
      categoryLabel: 'Οπτική Ταυτότητα & Γραφιστική',
      overview:
        'Σχεδιασμός οπτικής ταυτότητας και λογοτύπου για το Creative Pencil, συνδυάζοντας την τέχνη του σχεδίου με τη σύγχρονη γραφιστική.',
      clientContext:
        'Μια δημιουργική ταυτότητα με επίκεντρο την εικονογράφηση και την οπτική επικοινωνία.',
      creativeObjective:
        'Η απόδοση της χειροποίητης δημιουργικότητας μέσα από ένα καθαρό και ευέλικτο διανυσματικό σήμα.',
      designApproach:
        'Σχεδιάσαμε ένα ισορροπημένο έμβλημα και τυπογραφικό σύνολο για ψηφιακές και έντυπες εφαρμογές.',
      deliverables: [
        'Σχεδιασμός Λογοτύπου & Συμβόλου',
        'Τυπογραφική Σύνθεση',
        'Εφαρμογές Ταυτότητας',
      ],
      servicesProvided: ['Branding', 'Logo Design', 'Graphic Design'],
    },
  },
];

export const PUBLISHED_PROJECTS: Project[] = PROJECTS.filter(
  (project) => project.visibility === 'published' && project.published !== false
);

export const SERVICES: ServiceDetail[] = [
  {
    id: 'web-design-dev',
    number: '01',
    title: 'Web Design & Development',
    headline: 'Websites shaped by strategy, visual clarity and dependable code.',
    description:
      'A website is often the clearest reflection of how an organization thinks and works. We bring together information architecture, user experience design, visual direction, and custom development to build responsive corporate websites and e-commerce platforms that communicate clearly and perform reliably across every device.',
    capabilities: [
      'Corporate websites',
      'Custom website development',
      'Responsive design',
      'User experience and interface design',
      'E-commerce development',
      'Website optimization',
    ],
    clientValue:
      'By aligning strategy, content structure, interface design, and technical execution from the start, your website avoids generic template limitations—resulting in a faster, clearer experience for your audience and a maintainable platform for your team.',
    deliverables: [
      'Information Architecture & User Journeys',
      'Custom Responsive UI/UX Design',
      'Corporate & Bilingual Website Development',
      'E-Commerce Storefront Architecture',
      'Technical Performance & Accessibility Optimization',
    ],
    technologies: ['Custom Web Development', 'Responsive UI/UX', 'WordPress & Modern Web Stacks', 'E-Commerce', 'Technical SEO Structure'],
    idealFor:
      'Organizations, growing businesses, cultural spaces, and brands looking for a custom website or e-shop built around their actual goals.',
    ctaLabel: 'Discuss a Website Project',
    relatedProjects: [
      { id: 'playlab', title: 'PlayLab', categoryLabel: 'Web Design' },
      { id: 'physiathlon', title: 'Physiathlon', categoryLabel: 'Web Design' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Bilingual Web' },
      { id: 'manolias-art', title: "Manolia's Art", categoryLabel: 'E-Commerce' },
    ],
  },
  {
    id: 'branding-identity',
    number: '02',
    title: 'Branding & Visual Identity',
    headline: 'Visual identities built for recognition, consistency and longevity.',
    description:
      'Strong branding does more than decorate—it establishes who you are and makes your communication unmistakable. We design logos, visual identity systems, print materials, and digital brand assets rooted in clear positioning, balanced geometry, and purposeful typography.',
    capabilities: [
      'Brand identity',
      'Logo design',
      'Visual identity systems',
      'Brand guidelines',
      'Print design',
      'Digital brand assets',
    ],
    clientValue:
      'Cohesive visual communication builds immediate trust. Whether a customer encounters your brand on a retail package, a business card, industrial signage, or a mobile screen, a structured identity system ensures clarity and recognition at every touchpoint.',
    deliverables: [
      'Logomark & Wordmark Design',
      'Visual Identity Systems & Color Palettes',
      'Typography Selection & Hierarchy Rules',
      'Business Cards, Stationery & Print Design',
      'Brand Guidelines & Digital Asset Kits',
    ],
    technologies: ['Brand Strategy', 'Logo Design', 'Typography Systems', 'Print Production Specs', 'Visual Guidelines'],
    idealFor:
      'New ventures establishing their visual foundation and existing businesses refining how they present themselves in print and digital media.',
    ctaLabel: 'Start a Branding Conversation',
    relatedProjects: [
      { id: 'agricare', title: 'Agricare', categoryLabel: 'Brand Identity' },
      { id: 'konstantina-mamali', title: 'Konstantina Mamali', categoryLabel: 'Print Design' },
      { id: 'nemep-shipyard-logo-design', title: 'NEMEP Shipyard Logo', categoryLabel: 'Logo Design' },
      { id: 'microlab', title: 'Microlab', categoryLabel: 'Brand Concept' },
    ],
  },
  {
    id: 'web-applications',
    number: '03',
    title: 'Digital Products & Applications',
    headline: 'Intuitive interfaces and digital products designed around real workflows.',
    description:
      'When a project requires more than a standard website, we design and develop custom web applications, specialized control interfaces, interactive prototypes, and digital product experiences. Our focus is on simplifying complex interactions so software feels natural to use.',
    capabilities: [
      'Web applications',
      'Custom platforms',
      'Internal business tools',
      'UX/UI design',
      'Interactive prototypes',
      'Digital product experiences',
    ],
    clientValue:
      'Clear product interfaces reduce friction and cognitive overload. Whether designing an operating interface for specialized hardware or architecting a custom web application, we translate technical requirements into structured, human-centered user experiences.',
    capabilityNote:
      'Verified portfolio work includes specialized hardware/microclimate UI design concepts (adaptiveClima) alongside custom web application architecture for modern browser platforms.',
    deliverables: [
      'Application UX/UI Architecture',
      'Interactive Wireframes & Functional Prototypes',
      'Custom Web Application Frontend Development',
      'Specialized Hardware & Dashboard Interfaces',
      'Design Systems & Component Libraries',
    ],
    technologies: ['UX/UI Design', 'Interactive Prototyping', 'React & TypeScript Web Apps', 'Interface Architecture'],
    idealFor:
      'Technology companies, hardware innovators, and teams developing custom digital tools, dashboards, or web applications.',
    ctaLabel: 'Explore a Product Brief',
    relatedProjects: [
      { id: 'adaptiveclima', title: 'adaptiveClima', categoryLabel: 'App UI/UX Concept' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Digital Platform' },
    ],
  },
  {
    id: 'games-interactive',
    number: '04',
    title: 'Games & Interactive Experiences',
    headline: 'Play, interaction and experimentation that go beyond conventional interfaces.',
    description:
      'We explore the space where creativity, technology and play come together. From game concepts and interactive prototypes to engaging digital experiences, we design systems that invite people to explore, interact and participate.',
    capabilities: [
      'Game Design & Concept Development',
      'Gameplay Mechanics & Systems',
      'Interactive Digital Experiences',
      'Gamification',
      'UI/UX for Games',
      'Interactive Prototypes',
      'Creative Technology Experiments',
    ],
    clientValue:
      'Play, interaction and experimentation open new ways to connect with people. By combining game design thinking, responsive mechanics, and visual craft, we create interactive experiences that engage curiosity and encourage active participation.',
    capabilityNote:
      'Presented as a core area of creative expertise and exploration, grounded in verified studio work including "The Lock. The Game." (built with Unity for iOS and Android).',
    deliverables: [
      'Game Design & Concept Development',
      'Gameplay Mechanics & Interactive Systems',
      'UI/UX Direction for Games & Playful Media',
      'Interactive Prototypes & Creative Experiments',
      'Cross-Platform Unity & Web Interactive Builds',
    ],
    technologies: ['Game Design', 'Interactive Systems', 'UI/UX for Games', 'Unity', 'Interactive Prototyping'],
    idealFor:
      'Original game concepts, interactive brand experiences, gamified digital products, and creative technology collaborations.',
    ctaLabel: 'Discuss an Interactive Concept',
    relatedProjects: [
      { id: 'the-lock-game', title: 'The Lock. The Game.', categoryLabel: 'Games & Interactive' },
    ],
  },
  {
    id: 'digital-strategy-growth',
    number: '05',
    title: 'Digital Strategy & Growth',
    headline: 'Structured content, search foundations and measurable digital outreach.',
    description:
      'A well-crafted website or brand reaches its potential when the right audience can find and understand it. We support our design and development work with search engine optimization (SEO) foundations, content strategy, editorial copywriting, analytics configuration, and targeted digital campaigns.',
    capabilities: [
      'SEO (On-page structure & technical foundations)',
      'Digital marketing & campaign planning',
      'Analytics and measurement setup',
      'Content strategy & information architecture',
      'Brand & website copywriting',
    ],
    clientValue:
      'Instead of relying on disconnected marketing tactics or exaggerated promises, we align your message, site structure, and measurement tools with your business objectives—helping you communicate value clearly and evaluate performance with accurate data.',
    deliverables: [
      'On-Page & Technical SEO Architecture',
      'Editorial Copywriting & Key Messaging',
      'Content Hierarchy & Audience Alignment',
      'Analytics & Conversion Tracking Setup',
      'Search & Social Campaign Creative Direction',
    ],
    technologies: ['Technical SEO', 'Content Strategy', 'Editorial Copywriting', 'Analytics & Measurement', 'Digital Campaigns'],
    idealFor:
      'Businesses launching a new digital presence or refining their existing content, search visibility, and marketing messaging.',
    ctaLabel: 'Discuss Strategy & Content',
    relatedProjects: [
      { id: 'playlab', title: 'PlayLab', categoryLabel: 'Content & Web Strategy' },
      { id: 'emi-zaimi', title: 'Emi Zaimi', categoryLabel: 'SEO-Friendly Web' },
    ],
  },
  {
    id: 'hosting-maintenance-support',
    number: '06',
    title: 'Hosting & Technical Support',
    headline: 'Dependable infrastructure, regular upkeep and ongoing technical care.',
    description:
      'Digital platforms require consistent care after launch to remain fast, secure, and up to date. We provide managed web hosting environments, routine maintenance, Cloudflare protection and acceleration, performance monitoring, and direct technical assistance as your needs evolve.',
    capabilities: [
      'Website hosting (Plesk-managed environments)',
      'Website maintenance & software updates',
      'Direct technical support',
      'Performance monitoring & caching',
      'Security-focused maintenance & Cloudflare integration',
      'Ongoing iterative improvements',
    ],
    clientValue:
      'Having the studio that designed and built your website also care for its hosting and maintenance eliminates finger-pointing between providers and ensures updates, security practices, and improvements are handled thoughtfully.',
    deliverables: [
      'Managed Web & Application Hosting Setup',
      'Cloudflare CDN & Security Configuration',
      'Scheduled Core, Plugin & Dependency Updates',
      'Backup Routines & Performance Checks',
      'Iterative Feature & Content Updates',
    ],
    technologies: ['Plesk Managed Hosting', 'Cloudflare CDN & Security', 'Performance Monitoring', 'Scheduled Maintenance'],
    idealFor:
      'Clients seeking a single, accountable technical partner to host, maintain, and evolve their website after launch.',
    ctaLabel: 'Inquire About Hosting & Support',
    relatedProjects: [
      { id: 'physiathlon', title: 'Physiathlon', categoryLabel: 'Web Platform' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Corporate Web' },
    ],
  },
];

export const SERVICES_EL: ServiceDetail[] = [
  {
    id: 'web-design-dev',
    number: '01',
    title: 'Σχεδιασμός & Ανάπτυξη Ιστοσελίδων',
    headline: 'Ιστοσελίδες βασισμένες στη στρατηγική, την καθαρή αισθητική και τον αξιόπιστο κώδικα.',
    description:
      'Μια ιστοσελίδα αποτελεί συχνά την πιο άμεση αντανάκλαση της αξίας και της φιλοσοφίας μιας επιχείρησης. Συνδυάζουμε την αρχιτεκτονική πληροφορίας, τον σχεδιασμό εμπειρίας χρήστη (UX/UI), την οπτική κατεύθυνση και την ανάπτυξη κώδικα για να δημιουργήσουμε εταιρικές ιστοσελίδες και ηλεκτρονικά καταστήματα (e-shops) που επικοινωνούν ξεκάθαρα και λειτουργούν απρόσκοπτα σε κάθε συσκευή.',
    capabilities: [
      'Εταιρικές ιστοσελίδες',
      'Custom ανάπτυξη ιστοσελίδων',
      'Responsive σχεδιασμός για όλες τις οθόνες',
      'Σχεδιασμός εμπειρίας και διεπαφής χρήστη (UX/UI)',
      'Ανάπτυξη ηλεκτρονικών καταστημάτων (E-commerce)',
      'Βελτιστοποίηση ταχύτητας και απόδοσης',
    ],
    clientValue:
      'Ενώνοντας τη στρατηγική, τη δομή περιεχομένου, τον σχεδιασμό και την τεχνική υλοποίηση από την πρώτη στιγμή, η ιστοσελίδα σας ξεφεύγει από τους περιορισμούς έτοιμων προτύπων—προσφέροντας μια γρήγορη, ουσιαστική εμπειρία στους επισκέπτες σας.',
    deliverables: [
      'Αρχιτεκτονική Πληροφορίας & Ροές Πλοήγησης',
      'Custom Responsive UX/UI Σχεδιασμός',
      'Ανάπτυξη Εταιρικών & Δίγλωσσων Ιστοσελίδων',
      'Σχεδιασμός & Υλοποίηση E-Shop',
      'Τεχνική Βελτιστοποίηση Ταχύτητας & Προσβασιμότητας',
    ],
    technologies: ['Custom Web Development', 'Responsive UX/UI', 'WordPress & Modern Web Stacks', 'E-Commerce', 'Τεχνική Δομή SEO'],
    idealFor:
      'Επιχειρήσεις, οργανισμούς και brands που αναζητούν μια προσεγμένη εταιρική ιστοσελίδα ή ένα αξιόπιστο ηλεκτρονικό κατάστημα.',
    ctaLabel: 'Συζητήστε για την Ιστοσελίδα σας',
    relatedProjects: [
      { id: 'playlab', title: 'PlayLab', categoryLabel: 'Web Design' },
      { id: 'physiathlon', title: 'Physiathlon', categoryLabel: 'Web Design' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Δίγλωσση Ιστοσελίδα' },
      { id: 'manolias-art', title: "Manolia's Art", categoryLabel: 'E-Commerce' },
    ],
  },
  {
    id: 'branding-identity',
    number: '02',
    title: 'Branding & Οπτική Ταυτότητα',
    headline: 'Οπτικές ταυτότητες σχεδιασμένες για αναγνωρισιμότητα, συνέπεια και διάρκεια.',
    description:
      'Η οπτική ταυτότητα δεν είναι απλή διακόσμηση—καθορίζει τον τρόπο με τον οποίο το κοινό αντιλαμβάνεται και θυμάται την επιχείρησή σας. Σχεδιάζουμε λογότυπα, ολοκληρωμένα συστήματα εταιρικής ταυτότητας, έντυπα υλικά και ψηφιακές εφαρμογές με βάση τη σαφήνεια, τη γεωμεμετρική ισορροπία και την τυπογραφία.',
    capabilities: [
      'Εταιρική & οπτική ταυτότητα (Brand identity)',
      'Σχεδιασμός λογοτύπου (Logo design)',
      'Συστήματα οπτικής επικοινωνίας',
      'Οδηγοί εφαρμογής ταυτότητας (Brand guidelines)',
      'Έντυπος σχεδιασμός & επαγγελματικές κάρτες',
      'Ψηφιακά υλικά & πρότυπα για το brand',
    ],
    clientValue:
      'Η συνέπεια στην οπτική επικοινωνία χτίζει άμεση εμπιστοσύνη. Είτε ο πελάτης συναντά το brand σας σε μια συσκευασία, μια επαγγελματική κάρτα, μια επιγραφή ή μια οθόνη κινητού, ένα δομημένο σύστημα ταυτότητας εξασφαλίζει καθαρότητα και αναγνωρισιμότητα.',
    deliverables: [
      'Σχεδιασμός Λογοτύπου & Εμβλήματος',
      'Σύστημα Χρωμάτων & Οπτικής Ταυτότητας',
      'Επιλογή & Ιεραρχία Τυπογραφίας',
      'Επαγγελματικές Κάρτες, Επιστολόχαρτα & Έντυπα',
      'Οδηγός Εφαρμογής (Brand Guidelines) & Ψηφιακά Αρχεία',
    ],
    technologies: ['Στρατηγική Brand', 'Σχεδιασμός Λογοτύπου', 'Τυπογραφικά Συστήματα', 'Προδιαγραφές Εκτύπωσης', 'Brand Guidelines'],
    idealFor:
      'Νέα εγχειρήματα που χτίζουν την εικόνα τους από την αρχή, αλλά και εδραιωμένες επιχειρήσεις που ανανεώνουν την οπτική τους παρουσία.',
    ctaLabel: 'Ξεκινήστε ένα Έργο Branding',
    relatedProjects: [
      { id: 'agricare', title: 'Agricare', categoryLabel: 'Οπτική Ταυτότητα' },
      { id: 'konstantina-mamali', title: 'Konstantina Mamali', categoryLabel: 'Έντυπος Σχεδιασμός' },
      { id: 'nemep-shipyard-logo-design', title: 'NEMEP Shipyard Logo', categoryLabel: 'Σχεδιασμός Λογοτύπου' },
      { id: 'microlab', title: 'Microlab', categoryLabel: 'Brand Concept' },
    ],
  },
  {
    id: 'web-applications',
    number: '03',
    title: 'Ψηφιακά Προϊόντα & Εφαρμογές',
    headline: 'Λειτουργικές διεπαφές και ψηφιακά προϊόντα γύρω από πραγματικές ανάγκες.',
    description:
      'Όταν ένα έργο απαιτεί κάτι περισσότερο από μια τυπική ιστοσελίδα, σχεδιάζουμε και αναπτύσσουμε διαδικτυακές εφαρμογές (web apps), εξειδικευμένες διεπαφές ελέγχου, διαδραστικά πρωτότυπα και ψηφιακά προϊόντα. Στόχος μας είναι να απλοποιούμε σύνθετες λειτουργίες ώστε η τεχνολογία να γίνεται άμεσα κατανοητή.',
    capabilities: [
      'Διαδικτυακές εφαρμογές (Web applications)',
      'Εξειδικευμένες ψηφιακές πλατφόρμες',
      'Εσωτερικά εργαλεία επιχειρήσεων',
      'Σχεδιασμός UX/UI για εφαρμογές',
      'Διαδραστικά πρωτότυπα (Interactive prototypes)',
      'Εμπειρίες ψηφιακών προϊόντων',
    ],
    clientValue:
      'Οι καθαρές διεπαφές μειώνουν την πολυπλοκότητα στην καθημερινή χρήση. Είτε πρόκειται για το περιβάλλον ελέγχου μιας εξειδικευμένης συσκευής είτε για μια διαδικτυακή εφαρμογή, μεταφράζουμε τις τεχνικές απαιτήσεις σε εύχρηστες εμπειρίες.',
    capabilityNote:
      'Τα επιβεβαιωμένα έργα του χαρτοφυλακίου περιλαμβάνουν τον σχεδιασμό διεπαφής (UI concept) για εξειδικευμένο εξοπλισμό ελέγχου μικροκλίματος (adaptiveClima) καθώς και την αρχιτεκτονική σύγχρονων web εφαρμογών.',
    deliverables: [
      'Αρχιτεκτονική UX/UI Ψηφιακών Προϊόντων',
      'Διαδραστικά Wireframes & Πρωτότυπα',
      'Ανάπτυξη Frontend Διαδικτυακών Εφαρμογών',
      'Διεπαφές Ελέγχου Εξοπλισμού & Dashboards',
      'Συστήματα Σχεδιασμού (Design Systems)',
    ],
    technologies: ['UX/UI Design', 'Interactive Prototyping', 'React & TypeScript Web Apps', 'Interface Architecture'],
    idealFor:
      'Εταιρείες τεχνολογίας, κατασκευαστές εξοπλισμού και ομάδες που αναπτύσσουν ψηφιακά εργαλεία, dashboards ή εφαρμογές.',
    ctaLabel: 'Συζητήστε για μια Εφαρμογή',
    relatedProjects: [
      { id: 'adaptiveclima', title: 'adaptiveClima', categoryLabel: 'App UI/UX Concept' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Ψηφιακή Πλατφόρμα' },
    ],
  },
  {
    id: 'games-interactive',
    number: '04',
    title: 'Παιχνίδια & Διαδραστικές Εμπειρίες',
    headline: 'Παιχνίδι, αλληλεπίδραση και πειραματισμός πέρα από τις συμβατικές διεπαφές.',
    description:
      'Εξερευνούμε τον χώρο όπου η δημιουργικότητα, η τεχνολογία και το παιχνίδι συναντιούνται. Από concepts παιχνιδιών και διαδραστικά πρωτότυπα έως ελκυστικές ψηφιακές εμπειρίες, σχεδιάζουμε συστήματα που προσκαλούν τους ανθρώπους να εξερευνήσουν, να αλληλεπιδράσουν και να συμμετάσχουν.',
    capabilities: [
      'Σχεδιασμός Παιχνιδιών & Ανάπτυξη Concept (Game Design)',
      'Μηχανισμοί Gameplay & Συστήματα Παιχνιδιού',
      'Διαδραστικές Ψηφιακές Εμπειρίες',
      'Gamification (Παιχνιδοποίηση)',
      'UI/UX για Παιχνίδια',
      'Διαδραστικά Πρωτότυπα (Interactive Prototypes)',
      'Πειραματισμοί Δημιουργικής Τεχνολογίας',
    ],
    clientValue:
      'Το παιχνίδι, η αλληλεπίδραση και ο πειραματισμός ανοίγουν νέους δρόμους επικοινωνίας με το κοινό. Συνδυάζοντας τη λογική του game design με την αισθητική φροντίδα, δημιουργούμε διαδραστικές εμπειρίες που κεντρίζουν το ενδιαφέρον και ενθαρρύνουν την ενεργή συμμετοχή.',
    capabilityNote:
      'Παρουσιάζεται ως βασικό πεδίο δημιουργικής εξειδίκευσης και πειραματισμού του studio, τεκμηριωμένο από το έργο «The Lock. The Game.» (σε Unity για iOS και Android).',
    deliverables: [
      'Game Design & Ανάπτυξη Κεντρικής Ιδέας',
      'Σχεδιασμός Μηχανισμών Gameplay & Αλληλεπίδρασης',
      'Σχεδιασμός UI/UX για Παιχνίδια',
      'Διαδραστικά Πρωτότυπα & Πειραματικές Εφαρμογές',
      'Ανάπτυξη σε Unity & Διαδραστικά Web Περιβάλλοντα',
    ],
    technologies: ['Game Design', 'Interactive Systems', 'UI/UX for Games', 'Unity', 'Interactive Prototyping'],
    idealFor:
      'Πρωτότυπα concepts παιχνιδιών, διαδραστικές εμπειρίες brands, gamified ψηφιακά προϊόντα και δημιουργικά τεχνολογικά projects.',
    ctaLabel: 'Συζητήστε ένα Διαδραστικό Concept',
    relatedProjects: [
      { id: 'the-lock-game', title: 'The Lock. The Game.', categoryLabel: 'Παιχνίδια & Interactive' },
    ],
  },
  {
    id: 'digital-strategy-growth',
    number: '05',
    title: 'Ψηφιακή Στρατηγική & Ανάπτυξη',
    headline: 'Δομημένο περιεχόμενο, τεχνικό SEO και στοχευμένη ψηφιακή επικοινωνία.',
    description:
      'Μια καλοσχεδιασμένη ιστοσελίδα ή ταυτότητα αποδίδει όταν φτάνει στο κατάλληλο κοινό με το σωστό μήνυμα. Υποστηρίζουμε τα έργα μας με τεχνικές βάσεις βελτιστοποίησης για μηχανές αναζήτησης (SEO), στρατηγική περιεχομένου, κειμενογράφηση (copywriting), ρύθμιση εργαλείων μέτρησης (analytics) και στοχευμένες ψηφιακές καμπάνιες.',
    capabilities: [
      'SEO (Δομή περιεχομένου & τεχνικές βάσεις)',
      'Ψηφιακό μάρκετινγκ & σχεδιασμός καμπανιών',
      'Ρύθμιση Analytics & παρακολούθηση δεδομένων',
      'Στρατηγική περιεχομένου & αρχιτεκτονική πληροφορίας',
      'Κειμενογράφηση (Copywriting) για brands & ιστοσελίδες',
    ],
    clientValue:
      'Αντί για αποσπασματικές ενέργειες ή υπερβολικές υποσχέσεις, ευθυγραμμίζουμε το μήνυμα, τη δομή της ιστοσελίδας και τα εργαλεία μέτρησης με τους πραγματικούς στόχους της επιχείρησής σας.',
    deliverables: [
      'Τεχνική Δομή On-Page SEO & Metadata',
      'Κειμενογράφηση (Copywriting) & Βασικά Μηνύματα',
      'Οργάνωση & Ιεραρχία Περιεχομένου',
      'Εγκατάσταση & Παραμετροποίηση Analytics',
      'Δημιουργική Κατεύθυνση Ψηφιακών Καμπανιών',
    ],
    technologies: ['Τεχνικό SEO', 'Στρατηγική Περιεχομένου', 'Copywriting', 'Analytics & Μετρήσεις', 'Ψηφιακές Καμπάνιες'],
    idealFor:
      'Επιχειρήσεις που λανσάρουν νέα ψηφιακή παρουσία ή επιθυμούν να βελτιώσουν το περιεχόμενο, την οργανική τους εμφάνιση και την επικοινωνία τους.',
    ctaLabel: 'Συζητήστε για Στρατηγική & Περιεχόμενο',
    relatedProjects: [
      { id: 'playlab', title: 'PlayLab', categoryLabel: 'Δομή Περιεχομένου' },
      { id: 'emi-zaimi', title: 'Emi Zaimi', categoryLabel: 'SEO-Friendly Ιστοσελίδα' },
    ],
  },
  {
    id: 'hosting-maintenance-support',
    number: '06',
    title: 'Φιλοξενία & Τεχνική Υποστήριξη',
    headline: 'Αξιόπιστη υποδομή φιλοξενίας, τακτική συντήρηση και συνεχής τεχνική φροντίδα.',
    description:
      'Κάθε ψηφιακή πλατφόρμα χρειάζεται συστηματική φροντίδα μετά την έναρξη λειτουργίας της ώστε να παραμένει γρήγορη, ασφαλής και ενημερωμένη. Παρέχουμε οργανωμένα περιβάλλοντα φιλοξενίας (μέσω Plesk), προστασία και επιτάχυνση μέσω Cloudflare, τακτική συντήρηση, παρακολούθηση απόδοσης και άμεση τεχνική υποστήριξη.',
    capabilities: [
      'Φιλοξενία ιστοσελίδων (Plesk-managed περιβάλλοντα)',
      'Τακτική συντήρηση & ενημερώσεις λογισμικού',
      'Τεχνική υποστήριξη & επίλυση ζητημάτων',
      'Παρακολούθηση απόδοσης & βελτιστοποίηση φόρτωσης',
      'Συντήρηση ασφαλείας & ενσωμάτωση Cloudflare',
      'Συνεχείς βελτιώσεις & προσθήκες λειτουργιών',
    ],
    clientValue:
      'Έχοντας το ίδιο studio που σχεδίασε και ανέπτυξε την ιστοσελίδα σας υπεύθυνο και για τη φιλοξενία και τη συντήρησή της, εξασφαλίζετε άμεση συνεννόηση, σωστές ενημερώσεις και μακροχρόνια σταθερότητα.',
    deliverables: [
      'Ρύθμιση Φιλοξενίας Ιστοσελίδων & Εφαρμογών',
      'Παραμετροποίηση Cloudflare CDN & Ασφαλείας',
      'Προγραμματισμένες Ενημερώσεις Συστήματος & Προσθέτων',
      'Αντίγραφα Ασφαλείας (Backups) & Έλεγχοι Απόδοσης',
      'Υποστήριξη για Ανανεώσεις Περιεχομένου & Λειτουργιών',
    ],
    technologies: ['Plesk Managed Hosting', 'Cloudflare CDN & Security', 'Παρακολούθηση Απόδοσης', 'Τακτική Συντήρηση'],
    idealFor:
      'Πελάτες που επιθυμούν έναν σταθερό, αξιόπιστο τεχνικό συνεργάτη για τη φιλοξενία, την ασφάλεια και την εξέλιξη της ιστοσελίδας τους.',
    ctaLabel: 'Ενδιαφέρομαι για Φιλοξενία & Υποστήριξη',
    relatedProjects: [
      { id: 'physiathlon', title: 'Physiathlon', categoryLabel: 'Web Platform' },
      { id: 'adaptivelab', title: 'adaptiveLab', categoryLabel: 'Εταιρική Ιστοσελίδα' },
    ],
  },
];

export const STUDIO_PRINCIPLES = [
  {
    number: '01',
    title: 'Clarity over complexity',
    description:
      'Digital products and brand identities succeed when they are immediately understood. We strip away visual noise, convoluted navigation, and unnecessary technical layers so your core message reaches your audience without friction. Every layout decision serves legibility, intuitive structure, and effortless human comprehension.',
  },
  {
    number: '02',
    title: 'Design with purpose',
    description:
      'Visual distinction means very little if it does not solve a real problem. Before choosing typefaces, color palettes, or motion transitions, we examine the context of your business and the expectations of your users—ensuring every aesthetic choice has a clear functional reason behind it.',
  },
  {
    number: '03',
    title: 'Technology in service of people',
    description:
      'Code and engineering tools exist to make human experiences smoother, faster, and more dependable. We select proven web technologies, accessible markup, and maintainable architectures not to chase fleeting trends, but to deliver digital platforms that remain stable and easy to use over time.',
  },
];

export const STUDIO_PRINCIPLES_EL = [
  {
    number: '01',
    title: 'Σαφήνεια αντί πολυπλοκότητας',
    description:
      'Τα ψηφιακά προϊόντα και οι οπτικές ταυτότητες πετυχαίνουν τον στόχο τους όταν γίνονται άμεσα κατανοητά. Αφαιρούμε τον περιττό οπτικό θόρυβο και τις περίπλοκες διαδρομές πλοήγησης, ώστε το μήνυμά σας να φτάνει στο κοινό με καθαρότητα. Κάθε σχεδιαστική επιλογή υπηρετεί την αναγνωσιμότητα και τη φυσική ροή.',
  },
  {
    number: '02',
    title: 'Σχεδιασμός με ουσία και σκοπό',
    description:
      'Η αισθητική υπεροχή έχει αξία μόνο όταν απαντά σε πραγματικές ανάγκες. Πριν επιλέξουμε τυπογραφία, χρώματα ή διαδραστικά στοιχεία, μελετάμε το πλαίσιο της επιχείρησής σας και τις προσδοκίες των χρηστών σας—διασφαλίζοντας ότι κάθε σχεδιαστική λεπτομέρεια επιτελεί έναν ξεκάθαρο, πρακτικό ρόλο.',
  },
  {
    number: '03',
    title: 'Η τεχνολογία στην υπηρεσία του ανθρώπου',
    description:
      'Ο κώδικας και η τεχνολογία υπάρχουν για να κάνουν την ανθρώπινη εμπειρία πιο γρήγορη, αξιόπιστη και προσιτή. Επιλέγουμε σύγχρονες τεχνολογίες, προσβάσιμη δομή και καθαρή αρχιτεκτονική όχι για να ακολουθήσουμε εφήμερες τάσεις, αλλά για να παραδίδουμε ψηφιακές λύσεις που αντέχουν στον χρόνο.',
  },
];
