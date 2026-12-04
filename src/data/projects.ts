import type { Project, ServiceDetail } from '../types/portfolio.ts';

export const BEHANCE_PROFILE_URL = 'https://www.behance.net/nkalogerogiannis';
export const STUDIO_DOMAIN = 'https://rainbyte.studio';

export const CONTACT_EMAILS = {
  general: 'hello@rainbyte.studio',
  support: 'help@rainbyte.studio',
} as const;

/** Public business registry details (GEMI, verified 2026-12-04). */
export const BUSINESS_REGISTRY = {
  gemiNumber: '153732409000',
  taxId: '137914552',
} as const;

export const STUDIO_EMAIL = CONTACT_EMAILS.general;
export const SUPPORT_EMAIL = CONTACT_EMAILS.support;

export const LOGO_WHITE_PATH = '/assets/brand/rainbyte_logo_white.png';
export const LOGO_BLACK_PATH = '/assets/brand/rainbyte_logo_black.png';

export const PROJECTS: Project[] = [
  {
    id: 'yillee',
    slug: 'yillee',
    title: 'Yillee',
    subtitle: 'A calm CRM for web studios and digital agencies',
    category: 'applications',
    categories: ['applications'],
    categoryLabel: 'Digital Products & Applications',
    year: '2026',
    client: 'Rainbyte Studio',
    location: 'Athens, Greece',
    behanceUrl: '',
    projectUrl: 'https://yillee.com',
    betaSignupUrl: 'https://app.yillee.com',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'In-house product · github.com/Rainbyte-Studio/yillee',
    galleryImages: [],
    overview:
      'Yillee brings clients, leads, quotes, projects, websites and recurring service renewals into one calm workspace. It is designed for web studios and digital agencies that manage ongoing client relationships as well as one-off projects. Yillee is currently in private beta, with access through a waitlist.',
    clientContext:
      'An in-house product designed and developed by Rainbyte Studio, shaped by the everyday operations of a studio that builds, hosts and maintains websites for its clients.',
    challenge:
      'Studio work is spread across spreadsheets, inboxes and reminders: a new lead, a quote, an active project and a hosting renewal due next month rarely live in the same place.',
    solution:
      'We built a single Liquid Glass workspace where leads become quotes, quotes become projects, and recurring services renew on time, with a client portal, time tracking and studio expenses alongside.',
    deliverables: [
      'Product Strategy & Information Architecture',
      'Leads, Quotes & Projects Workflows',
      'Recurring Services & Renewals',
      'Client Portal & Support Requests',
      'Liquid Glass UI with Light & Dark Themes',
    ],
    technologies: ['React', 'TypeScript', 'Firebase', 'Express', 'Tailwind CSS', 'Product Design'],
    themeColor: '#0066DD',
    artKey: 'yillee',
    mediaKind: 'live-demo',
    status: 'beta',
    // Owner confirmed 2026-12-04: the studio uses Yillee daily.
    studioUse:
      'Rainbyte Studio uses Yillee every day to run its own leads, quotes and projects. We develop the product on the same workflows we rely on ourselves.',
    el: {
      studioUse:
        'Το Rainbyte Studio χρησιμοποιεί καθημερινά το Yillee για τα δικά του leads, προσφορές και έργα. Αναπτύσσουμε το προϊόν πάνω στις ίδιες ροές εργασίας που χρησιμοποιούμε κι εμείς.',
      subtitle: 'Ένα ήρεμο CRM για web studios και ψηφιακές agencies',
      categoryLabel: 'Ψηφιακά Προϊόντα & Εφαρμογές',
      overview:
        'Το Yillee συγκεντρώνει πελάτες, leads, προσφορές, έργα, ιστοσελίδες και επαναλαμβανόμενες ανανεώσεις υπηρεσιών σε έναν ήρεμο χώρο εργασίας. Είναι σχεδιασμένο για web studios και ψηφιακές agencies που διαχειρίζονται τόσο συνεχείς συνεργασίες όσο και μεμονωμένα έργα. Το Yillee βρίσκεται σε ιδιωτική beta, με πρόσβαση μέσω λίστας αναμονής.',
      clientContext:
        'Ένα εσωτερικό προϊόν που σχεδιάστηκε και αναπτύχθηκε από το Rainbyte Studio, με αφετηρία την καθημερινή λειτουργία ενός studio που κατασκευάζει, φιλοξενεί και συντηρεί ιστοσελίδες για τους πελάτες του.',
      creativeObjective:
        'Η εργασία ενός studio είναι διάσπαρτη σε υπολογιστικά φύλλα, email και υπενθυμίσεις: ένα νέο lead, μια προσφορά, ένα ενεργό έργο και μια ανανέωση hosting σπάνια βρίσκονται στο ίδιο σημείο.',
      designApproach:
        'Δημιουργήσαμε έναν ενιαίο χώρο εργασίας σε ύφος Liquid Glass, όπου τα leads γίνονται προσφορές, οι προσφορές γίνονται έργα και οι υπηρεσίες ανανεώνονται έγκαιρα, μαζί με portal πελατών, καταγραφή χρόνου και έξοδα studio.',
      deliverables: [
        'Στρατηγική Προϊόντος & Αρχιτεκτονική Πληροφορίας',
        'Ροές Leads, Προσφορών & Έργων',
        'Επαναλαμβανόμενες Υπηρεσίες & Ανανεώσεις',
        'Portal Πελατών & Αιτήματα Υποστήριξης',
        'Liquid Glass UI με Φωτεινό & Σκούρο Θέμα',
      ],
      servicesProvided: ['React', 'TypeScript', 'Firebase', 'Express', 'Tailwind CSS', 'Σχεδιασμός Προϊόντος'],
    },
  },
  {
    id: 'heyroq',
    slug: 'heyroq',
    title: 'Heyroq',
    subtitle: 'Social, map-based discovery of places and hidden gems',
    category: 'applications',
    categories: ['applications', 'interactive'],
    categoryLabel: 'Digital Products & Applications',
    year: '2026',
    client: 'Rainbyte Studio',
    location: 'Athens, Greece',
    behanceUrl: '',
    projectUrl: 'https://heyroq.com',
    betaSignupUrl: 'https://heyroq.com',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'In-house product · github.com/Rainbyte-Studio/heyroq',
    galleryImages: [],
    overview:
      'Heyroq is a social, location-based discovery platform. People explore places, hidden gems and community pins on an interactive map, and share the spots worth remembering with others. The platform is currently in private beta, with access through a waitlist.',
    clientContext:
      'An in-house product designed and developed by Rainbyte Studio, exploring how a map can become a shared, community-made guide rather than a list of search results.',
    challenge:
      'Make discovery feel personal and alive: places should come with the context of the people who stood there, while the map stays fast and readable as pins multiply.',
    solution:
      'We designed a map-first experience with clustered community pins, rich pin details, likes, messaging, notifications and a light progression system that rewards exploring new places.',
    deliverables: [
      'Product Concept & Brand Identity',
      'Interactive Map & Pin Clustering',
      'Pin Creation & Place Details',
      'Social Layer: Likes, Messaging & Notifications',
      'Progression & Achievements',
    ],
    technologies: ['React', 'TypeScript', 'Google Maps Platform', 'Firebase', 'Tailwind CSS', 'UX/UI Design'],
    themeColor: '#E87924',
    artKey: 'heyroq',
    mediaKind: 'live-demo',
    status: 'beta',
    el: {
      subtitle: 'Κοινωνική ανακάλυψη τόπων και κρυμμένων θησαυρών πάνω στον χάρτη',
      categoryLabel: 'Ψηφιακά Προϊόντα & Εφαρμογές',
      overview:
        'Το Heyroq είναι μια κοινωνική πλατφόρμα ανακάλυψης βασισμένη στην τοποθεσία. Οι χρήστες εξερευνούν τόπους, κρυμμένους θησαυρούς και pins της κοινότητας σε έναν διαδραστικό χάρτη και μοιράζονται τα σημεία που αξίζει να θυμούνται. Η πλατφόρμα βρίσκεται σε ιδιωτική beta, με πρόσβαση μέσω λίστας αναμονής.',
      clientContext:
        'Ένα εσωτερικό προϊόν που σχεδιάστηκε και αναπτύχθηκε από το Rainbyte Studio, διερευνώντας πώς ένας χάρτης μπορεί να γίνει ένας κοινός οδηγός φτιαγμένος από την κοινότητα και όχι μια λίστα αποτελεσμάτων αναζήτησης.',
      creativeObjective:
        'Να γίνει η ανακάλυψη προσωπική και ζωντανή: κάθε τόπος να συνοδεύεται από την εμπειρία όσων βρέθηκαν εκεί, ενώ ο χάρτης παραμένει γρήγορος και ευανάγνωστος καθώς τα pins πληθαίνουν.',
      designApproach:
        'Σχεδιάσαμε μια εμπειρία με επίκεντρο τον χάρτη, με ομαδοποιημένα pins, αναλυτικές καρτέλες τόπων, likes, μηνύματα, ειδοποιήσεις και ένα ελαφρύ σύστημα εξέλιξης που επιβραβεύει την εξερεύνηση.',
      deliverables: [
        'Concept Προϊόντος & Οπτική Ταυτότητα',
        'Διαδραστικός Χάρτης & Ομαδοποίηση Pins',
        'Δημιουργία Pins & Καρτέλες Τόπων',
        'Κοινωνικό Επίπεδο: Likes, Μηνύματα & Ειδοποιήσεις',
        'Εξέλιξη & Επιτεύγματα',
      ],
      servicesProvided: ['React', 'TypeScript', 'Google Maps Platform', 'Firebase', 'Tailwind CSS', 'Σχεδιασμός UX/UI'],
    },
  },
  {
    id: 'alongby',
    slug: 'alongby',
    title: 'Alongby',
    subtitle: 'A curated marketplace matching clients with digital and creative professionals',
    category: 'applications',
    categories: ['applications', 'web'],
    categoryLabel: 'Digital Products & Applications',
    year: '2026',
    client: 'Rainbyte Studio',
    location: 'Athens, Greece',
    behanceUrl: '',
    projectUrl: 'https://alongby.com',
    betaSignupUrl: 'https://alongby.com',
    featured: true,
    visibility: 'published',
    published: true,
    importStatus: 'verified',
    sourceAttribution: 'In-house product · github.com/Rainbyte-Studio/alongby',
    galleryImages: [],
    overview:
      'Alongby is a curated, managed marketplace for digital and creative work. Clients describe their project once; suitable professionals are invited, and the client compares a short list of tailored quotes instead of dozens of pitches. Alongby is currently in private beta, with access through a waitlist.',
    clientContext:
      'An in-house product designed and developed by Rainbyte Studio, drawing on the studio’s own experience of how clients look for, brief and work with digital and creative professionals.',
    challenge:
      'Finding the right professional is noisy for clients and costly for professionals: vague briefs, too many pitches and unclear terms make good projects harder to start.',
    solution:
      'We designed a guided brief, a reviewed short list of two or three quotes, and a single place to agree proposals, contracts and phased milestones, with separate client, professional and admin workspaces.',
    deliverables: [
      'Product Strategy & Service Design',
      'Guided Project Brief',
      'Short List, Proposals & Contracts',
      'Milestone-Based Project Flow',
      'Client, Professional & Admin Workspaces',
    ],
    technologies: ['React', 'TypeScript', 'Firebase', 'Express', 'Tailwind CSS', 'Service Design'],
    themeColor: '#171717',
    artKey: 'alongby',
    mediaKind: 'live-demo',
    status: 'beta',
    el: {
      subtitle: 'Ένα επιμελημένο marketplace που ενώνει πελάτες με ψηφιακούς και δημιουργικούς επαγγελματίες',
      categoryLabel: 'Ψηφιακά Προϊόντα & Εφαρμογές',
      overview:
        'Το Alongby είναι ένα επιμελημένο, διαχειριζόμενο marketplace για ψηφιακά και δημιουργικά έργα. Ο πελάτης περιγράφει το έργο του μία φορά, προσκαλούνται κατάλληλοι επαγγελματίες και συγκρίνει μια σύντομη λίστα από εξατομικευμένες προσφορές αντί για δεκάδες προτάσεις. Το Alongby βρίσκεται σε ιδιωτική beta, με πρόσβαση μέσω λίστας αναμονής.',
      clientContext:
        'Ένα εσωτερικό προϊόν που σχεδιάστηκε και αναπτύχθηκε από το Rainbyte Studio, με βάση την εμπειρία του studio για το πώς οι πελάτες αναζητούν, ενημερώνουν και συνεργάζονται με ψηφιακούς και δημιουργικούς επαγγελματίες.',
      creativeObjective:
        'Η αναζήτηση του κατάλληλου επαγγελματία είναι χαοτική για τους πελάτες και κοστοβόρα για τους επαγγελματίες: ασαφή briefs, πολλές προτάσεις και θολοί όροι δυσκολεύουν την έναρξη καλών έργων.',
      designApproach:
        'Σχεδιάσαμε ένα καθοδηγούμενο brief, μια ελεγμένη σύντομη λίστα δύο ή τριών προσφορών και ένα ενιαίο σημείο για προτάσεις, συμβάσεις και τμηματικά ορόσημα, με ξεχωριστούς χώρους εργασίας για πελάτες, επαγγελματίες και διαχειριστές.',
      deliverables: [
        'Στρατηγική Προϊόντος & Σχεδιασμός Υπηρεσίας',
        'Καθοδηγούμενο Brief Έργου',
        'Σύντομη Λίστα, Προτάσεις & Συμβάσεις',
        'Ροή Έργου με Ορόσημα',
        'Χώροι Εργασίας Πελάτη, Επαγγελματία & Διαχειριστή',
      ],
      servicesProvided: ['React', 'TypeScript', 'Firebase', 'Express', 'Tailwind CSS', 'Σχεδιασμός Υπηρεσίας'],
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
      { id: 'alongby', title: 'Alongby', categoryLabel: 'Web Platform' },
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
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Product Identity' },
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
      { id: 'yillee', title: 'Yillee', categoryLabel: 'SaaS CRM' },
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Map-Based App' },
      { id: 'alongby', title: 'Alongby', categoryLabel: 'Marketplace' },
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
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Interactive Map' },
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
    relatedProjects: [],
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
    relatedProjects: [],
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
      { id: 'alongby', title: 'Alongby', categoryLabel: 'Web Πλατφόρμα' },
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
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Ταυτότητα Προϊόντος' },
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
      { id: 'yillee', title: 'Yillee', categoryLabel: 'SaaS CRM' },
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Εφαρμογή Χάρτη' },
      { id: 'alongby', title: 'Alongby', categoryLabel: 'Marketplace' },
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
      { id: 'heyroq', title: 'Heyroq', categoryLabel: 'Διαδραστικός Χάρτης' },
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
    relatedProjects: [],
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
    relatedProjects: [],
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
