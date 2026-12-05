import type { Language } from '../types/portfolio.ts';

export interface ContextualCtaContent {
  eyebrow: string;
  heading: string;
  description: string;
  ctaLabel: string;
}

export interface SiteContent {
  seo: {
    home: { title: string; description: string };
    work: { title: string; description: string };
    services: { title: string; description: string };
    studio: { title: string; description: string };
    contact: { title: string; description: string };
    privacy: { title: string; description: string };
    notFound: { title: string; description: string };
  };
  nav: {
    home: string;
    work: string;
    services: string;
    studio: string;
    contact: string;
    cta: string;
    /** Accessible label of the Work products disclosure toggle. */
    workMenuToggle: string;
    /** Last item of the Work products menu, leading to /work. */
    allWork: string;
    appearance: string;
    languageLabel: string;
    themeModes: {
      light: string;
      dark: string;
      system: string;
    };
  };
  contactCtaByView: {
    home: ContextualCtaContent;
    work: ContextualCtaContent;
    services: ContextualCtaContent;
    studio: ContextualCtaContent;
    project: ContextualCtaContent;
  };
  home: {
    hero: {
      eyebrow: string;
      locationTag: string;
      headline: string;
      supportingText: string;
      primaryCta: string;
      secondaryCta: string;
      featuredLabel: string;
      featuredCardTitle: string;
    };
    disciplinesStrip: {
      title: string;
      subtitle: string;
    }[];
    intro: {
      eyebrow: string;
      heading: string;
      body1: string;
      body2: string;
      cta: string;
    };
    selectedWork: {
      eyebrow: string;
      heading: string;
      description: string;
      viewAllCta: string;
    };
    capabilities: {
      eyebrow: string;
      heading: string;
      intro: string;
      gamesSpotlightDescription: string;
      exploreAllCta: string;
      learnMoreLabel: string;
    };
    philosophy: {
      eyebrow: string;
      heading: string;
      body1: string;
      body2: string;
      beyondExpectedEyebrow: string;
      beyondExpectedHeading: string;
      beyondExpectedText: string;
      studioLinkCta: string;
      pillars: {
        number: string;
        title: string;
        description: string;
      }[];
    };
  };
  studio: {
    header: {
      eyebrow: string;
      heading: string;
      intro: string;
    };
    whoWeAre: {
      eyebrow: string;
      p1: string;
      p2: string;
      p3: string;
    };
    approach: {
      eyebrow: string;
      heading: string;
      intro: string;
      note: string;
      /** Studio uses its own product (Yillee) daily; owner-confirmed 2026-12-04. */
      ownProduct: {
        text: string;
        linkLabel: string;
      };
      stages: {
        number: string;
        title: string;
        description: string;
      }[];
    };
    beliefs: {
      eyebrow: string;
      heading: string;
      intro: string;
    };
    collaboration: {
      eyebrow: string;
      heading: string;
      p1: string;
      p2: string;
      pillars: {
        title: string;
        description: string;
      }[];
    };
    founder: {
      roleLabel: string;
      name: string;
      location: string;
      bio: string;
    };
  };
  servicesPage: {
    header: {
      eyebrow: string;
      heading: string;
      intro: string;
    };
    labels: {
      keyCapabilities: string;
      clientValue: string;
      deliverables: string;
      relatedWork: string;
      idealFor: string;
      supportEmailLabel: string;
    };
    engagementModels: {
      eyebrow: string;
      heading: string;
      intro: string;
      studioProcessLinkLabel: string;
      models: {
        number: string;
        title: string;
        description: string;
      }[];
    };
  };
  workPage: {
    eyebrow: string;
    heading: string;
    description: string;
    behanceArchiveLabel: string;
    filters: {
      all: string;
      web: string;
      branding: string;
      applications: string;
      interactive: string;
    };
    searchPlaceholder: string;
    clearSearchLabel: string;
    quickViewLabel: string;
    viewProjectLabel: string;
    viewFullProjectLabel: string;
    showingCountPrefix: string;
    showingCountOf: string;
    showingCountSuffix: string;
    activeFilterResetLabel: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    resetFiltersLabel: string;
    attributionTitle: string;
    attributionBody: string;
  };
  projectDetail: {
    backToWork: string;
    backToAllProjects: string;
    verifiedBadge: string;
    clientLabel: string;
    yearLabel: string;
    locationLabel: string;
    disciplineLabel: string;
    categoriesHeading: string;
    sourceLabel: string;
    visitWebsiteLabel: string;
    behanceCaseStudyLabel: string;
    introductionHeading: string;
    clientContextHeading: string;
    creativeObjectiveHeading: string;
    designApproachHeading: string;
    deliverablesHeading: string;
    relevantServicesHeading: string;
    authoritativeSourceHeading: string;
    authoritativeSourceBody: string;
    openBehanceLabel: string;
    galleryEyebrow: string;
    galleryHeading: string;
    inspectFrameLabel: string;
    previousProjectEyebrow: string;
    nextProjectEyebrow: string;
    continueReadingLabel: string;
    relatedEyebrow: string;
    relatedHeading: string;
    relatedEmptyDescription: string;
    viewAllWorkLabel: string;
  };
  contactPage: {
    eyebrow: string;
    heading: string;
    description: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      serviceLabel: string;
      budgetLabel: string;
      messageLabel: string;
      messagePlaceholder: string;
      securityTitle: string;
      securityQuestionPrefix: string;
      securityPlaceholder: string;
      submitLabel: string;
      submittingLabel: string;
      recipientPrefix: string;
      openEmailClientLabel: string;
      successTitle: string;
      successBodyPrefix: string;
      successBodyNote: string;
      sendAnotherLabel: string;
      errors: {
        nameRequired: string;
        emailInvalid: string;
        messageShort: string;
        mathIncorrectPrefix: string;
      };
      serviceOptions: { value: string; label: string }[];
      budgetOptions: { value: string; label: string }[];
    };
    sidebar: {
      emailEyebrow: string;
      emailBody: string;
      supportEyebrow: string;
      supportBody: string;
      locationEyebrow: string;
      locationTitle: string;
      locationTimezone: string;
      locationBody: string;
      athensTimeFallback: string;
      channelsEyebrow: string;
      channelsTitle: string;
      channelsBody: string;
    };
  };
  footer: {
    studioBio: string;
    availabilityNote: string;
    navTitle: string;
    /** Footer column with external links to the studio's own products. */
    productsTitle: string;
    privacyLink: string;
    inquiriesTitle: string;
    generalEmailLabel: string;
    supportEmailLabel: string;
    behanceLinkLabel: string;
    locationNote: string;
    rightsReserved: string;
  };
  orb: {
    tooltipLabel: string;
    triggerOpenLabel: string;
    triggerCloseLabel: string;
    menuAriaLabel: string;
    actions: {
      startProject: string;
      exploreWork: string;
      contactUs: string;
    };
  };
}

export const SITE_CONTENT: Record<Language, SiteContent> = {
  en: {
    seo: {
      home: {
        title: 'Rainbyte Studio — Independent Creative & Digital Development Studio in Greece',
        description:
          'An independent creative & digital studio in Greece building brands, websites, applications, games and interactive experiences.',
      },
      work: {
        title: 'Work: Digital Products by Rainbyte Studio',
        description:
          'Digital products designed and built in-house by Rainbyte Studio: Yillee, Heyroq and Alongby, each shown through an animated product preview.',
      },
      services: {
        title: 'Services: Web Design, Branding, Digital Products, Games & Interactive — Rainbyte Studio',
        description:
          'Creative and technical capabilities across Web Design & Development, Branding & Visual Identity, Digital Products & Applications, Games & Interactive Experiences, Digital Strategy, and Hosting.',
      },
      studio: {
        title: 'Studio Philosophy, Approach & Collaboration — Rainbyte Studio',
        description:
          'Independent by nature, creative by design. Learn how Rainbyte Studio connects visual design, digital technology, and interactive experimentation.',
      },
      contact: {
        title: 'Start a Project or Get in Touch — Rainbyte Studio',
        description:
          'Building a brand, website, application, or interactive experience? Start a conversation with Rainbyte Studio in Athens, Greece.',
      },
      privacy: {
        title: 'Privacy & Cookies | Rainbyte Studio',
        description:
          'What personal data rainbyte.studio collects, why, where it goes, which cookies it uses and how to exercise your rights.',
      },
      notFound: {
        title: 'Page not found | Rainbyte Studio',
        description: 'This page does not exist. Explore the work, services and studio of Rainbyte Studio.',
      },
    },
    nav: {
      home: 'Home',
      work: 'Work',
      services: 'Services',
      studio: 'Studio',
      contact: 'Contact',
      cta: "Let's Talk",
      workMenuToggle: 'Show products',
      allWork: 'All work',
      appearance: 'Appearance',
      languageLabel: 'Language',
      themeModes: {
        light: 'Light',
        dark: 'Dark',
        system: 'System',
      },
    },
    contactCtaByView: {
      home: {
        eyebrow: 'Start a Conversation',
        heading: 'Have something in mind?',
        description:
          "Whether you're building a new brand, rethinking your website, developing a digital product or exploring an interactive concept, we'd love to hear about it.",
        ctaLabel: "Let's Talk",
      },
      work: {
        eyebrow: 'New Commissions',
        heading: 'Planning your next digital project?',
        description:
          'Every project in our archive began with a focused conversation around goals, audience, and craft. Tell us what you are building.',
        ctaLabel: 'Start a Project',
      },
      services: {
        eyebrow: 'Tailored Scope',
        heading: 'Not sure where your project fits?',
        description:
          'Many engagements combine disciplines—such as a new visual identity paired with a custom website, an interactive prototype, or managed hosting. Share your goals and we will outline a clear direction.',
        ctaLabel: 'Discuss Your Brief',
      },
      studio: {
        eyebrow: 'Collaborate with Rainbyte',
        heading: 'Looking for a dedicated creative and technical partner?',
        description:
          'We take on a focused number of engagements to ensure every brand, website, and interactive system receives direct senior attention.',
        ctaLabel: "Let's Talk",
      },
      project: {
        eyebrow: 'Project Inquiries',
        heading: 'Interested in a similar collaboration?',
        description:
          'If this project resonates with what you are planning for your organization or product, let’s discuss how we can approach your brief.',
        ctaLabel: 'Start a Conversation',
      },
    },
    home: {
      hero: {
        eyebrow: 'INDEPENDENT CREATIVE & DIGITAL STUDIO',
        locationTag: 'Athens, Greece · Design, Technology & Interactivity',
        headline: 'Where creativity meets technology.',
        supportingText:
          'We bring design, strategy and development together to create distinctive brands, thoughtful digital products and meaningful interactive experiences.',
        primaryCta: 'Explore Our Work',
        secondaryCta: 'Start a Project',
        featuredLabel: 'Featured Product',
        featuredCardTitle: 'Products designed and built by Rainbyte Studio',
      },
      disciplinesStrip: [
        {
          title: 'Web Design & Development',
          subtitle: 'Corporate Sites · E-Commerce · UX/UI',
        },
        {
          title: 'Branding & Visual Identity',
          subtitle: 'Visual Systems · Logos · Print',
        },
        {
          title: 'Digital Products & Apps',
          subtitle: 'Web Applications · Custom Interfaces',
        },
        {
          title: 'Games & Interactive',
          subtitle: 'Game Design · Mechanics · Playful UX',
        },
      ],
      intro: {
        eyebrow: 'Studio Introduction',
        heading: 'Ideas deserve exceptional execution.',
        body1:
          'At Rainbyte Studio, we believe effective digital experiences begin with a clear idea and thoughtful design. By connecting visual creativity with technical expertise, we create work that looks distinctive, feels intuitive and serves a real purpose.',
        body2:
          'Our approach brings together strategy, design, development and interactive thinking to turn challenges into practical, engaging solutions.',
        cta: 'Discover Our Studio',
      },
      selectedWork: {
        eyebrow: 'Selected Work',
        heading: 'Selected work. Different challenges. Distinctive solutions.',
        description:
          'Digital products we design and build in-house, from studio operations to social discovery. Each one is shaped around a real workflow and its own audience. Watch them in action below.',
        viewAllCta: 'Explore Full Portfolio',
      },
      capabilities: {
        eyebrow: 'Capabilities',
        heading: 'Creative thinking. Technical execution.',
        intro:
          'From the first concept to the final implementation, we connect complementary disciplines to build coherent digital experiences and identities.',
        gamesSpotlightDescription:
          'Play, interaction and experimentation open new ways to connect with people. We explore game design, interactive systems and engaging digital experiences that go beyond conventional interfaces.',
        exploreAllCta: 'Explore All Services',
        learnMoreLabel: 'Service Details',
      },
      philosophy: {
        eyebrow: 'Philosophy',
        heading: 'Good design is more than what you see.',
        body1:
          'We believe design should do more than attract attention. It should communicate clearly, simplify complexity and make interactions feel effortless.',
        body2:
          'Technology gives those ideas the tools to become useful, reliable digital experiences.',
        beyondExpectedEyebrow: 'Interactive Thinking',
        beyondExpectedHeading: 'Beyond the expected.',
        beyondExpectedText:
          'Not every experience needs to follow the familiar path. We explore the creative possibilities of interaction, experimentation and play to build experiences that feel engaging, intuitive and memorable.',
        studioLinkCta: 'Read Our Studio Philosophy',
        pillars: [
          {
            number: '01',
            title: 'Visual & Structural Clarity',
            description:
              'Typography, proportion, and layout hierarchy work together so visitors understand who you are and what you offer without friction.',
          },
          {
            number: '02',
            title: 'Dependable Engineering',
            description:
              'Clean code, responsive resilience, and fast performance ensure that strong visual ideas hold up in real-world production.',
          },
          {
            number: '03',
            title: 'Interactive Curiosity',
            description:
              'Thoughtful motion, tactile feedback, and game design thinking turn passive screens into memorable, participatory experiences.',
          },
        ],
      },
    },
    studio: {
      header: {
        eyebrow: 'Who We Are · Athens, Greece',
        heading: 'Independent by nature. Creative by design.',
        intro:
          'Rainbyte Studio operates at the intersection of creativity and technology. Our work spans visual identities, websites, user experiences, games and digital development, connecting thoughtful design with practical implementation.',
      },
      whoWeAre: {
        eyebrow: 'The Studio Practice',
        p1: "Our work moves between visual design, digital technology and interactive experimentation. Whether we're shaping a brand, building a digital product or exploring a game concept, we approach each challenge with curiosity, purpose and attention to detail.",
        p2: 'At Rainbyte Studio, strategy, visual design, interactive systems, and software development belong to a single continuous conversation. Every decision—from a geometric logomark or a bilingual corporate website to gameplay mechanics and specialized hardware interfaces—is guided by both aesthetic clarity and technical soundness.',
        p3: 'Based in Athens, Greece, we operate as an independent studio collaborating across diverse domains: education, sports and rehabilitation, agricultural retail, legal practice, maritime shipyards, industrial automation, and mobile interactive entertainment.',
      },
      approach: {
        eyebrow: 'Our Approach',
        heading: 'From understanding to execution.',
        intro:
          'Every project brings its own context, timeline, and priorities. Rather than forcing clients through a rigid bureaucracy, we guide engagements through four adaptable stages:',
        note: 'This framework outlines our general working approach—each engagement is tailored to the specific scope, maturity, and needs of the project.',
        ownProduct: {
          text: 'We run the studio itself on Yillee, the CRM we build for web studios: our leads, quotes and projects are organised there every day.',
          linkLabel: 'See Yillee',
        },
        stages: [
          {
            number: '01',
            title: 'Discover',
            description:
              'Understand the business, audience, challenges and objectives before making visual or technical assumptions.',
          },
          {
            number: '02',
            title: 'Define',
            description:
              'Translate insights into a clear creative, interactive, and technical direction, establishing structure and scope.',
          },
          {
            number: '03',
            title: 'Design',
            description:
              'Develop visual systems, typographic hierarchy, and interactive experiences centered around real user needs.',
          },
          {
            number: '04',
            title: 'Develop & Refine',
            description:
              'Build, test, and refine the final solution across devices to ensure dependable performance and clarity.',
          },
        ],
      },
      beliefs: {
        eyebrow: 'What We Believe',
        heading: 'Three principles that guide our work.',
        intro:
          'Regardless of medium or industry, these three convictions shape how we design, prototype, write code, and evaluate every deliverable.',
      },
      collaboration: {
        eyebrow: 'Collaboration',
        heading: 'Direct communication. Built for the long term.',
        p1: 'Productive creative work relies on clear dialogue and mutual trust. We keep communication straightforward and transparent—sharing early visual directions and interactive prototypes, explaining the reasoning behind design and technical choices, and incorporating feedback constructively at each milestone.',
        p2: 'Just as importantly, we build with long-term maintainability in mind. Whether delivering brand guidelines, a custom website, an interactive prototype, or ongoing hosting and technical care, our goal is to leave you with assets and systems that remain reliable and practical to evolve over time.',
        pillars: [
          {
            title: 'Transparent Exploration',
            description:
              'We share concepts and prototypes early, discussing trade-offs openly so decisions are grounded in your goals.',
          },
          {
            title: 'Structured Feedback',
            description:
              'Review cycles focus on clarity, usability, interaction feel, and alignment with your audience rather than guesswork.',
          },
          {
            title: 'Long-Term Maintainability',
            description:
              'Clean code structure, organized brand assets, and optional managed hosting keep your platform dependable after launch.',
          },
        ],
      },
      founder: {
        roleLabel: 'Creative Direction & Development',
        name: 'Nikolaos Kalogerogiannis',
        location: 'Athens, Greece',
        bio: 'Designer and creative developer leading Rainbyte Studio’s work across brand identity, web design and development, digital products, and games & interactive experiences.',
      },
    },
    servicesPage: {
      header: {
        eyebrow: 'Services & Capabilities',
        heading: 'Creative thinking. Technical execution.',
        intro:
          'Rainbyte Studio works across six connected disciplines—combining visual design, software engineering, and interactive thinking to build brands, websites, applications, games, and enduring digital platforms.',
      },
      labels: {
        keyCapabilities: 'Key Capabilities',
        clientValue: 'Why It Matters',
        deliverables: 'Representative Deliverables',
        relatedWork: 'Verified Related Projects',
        idealFor: 'Well Suited For',
        supportEmailLabel: 'Customer & Technical Support',
      },
      engagementModels: {
        eyebrow: 'How We Work Together',
        heading: 'Flexible ways to collaborate.',
        intro:
          'Whether you need a single focused deliverable or a complete digital ecosystem, we structure engagements around practical outcomes.',
        studioProcessLinkLabel: 'Explore Our 4-Stage Studio Methodology',
        models: [
          {
            number: '01',
            title: 'Focused Discipline Projects',
            description:
              'Dedicated engagements for a specific need—such as a standalone brand identity, a custom website redesign, or an interactive prototype.',
          },
          {
            number: '02',
            title: 'Integrated Brand & Digital Launches',
            description:
              'Coordinated projects combining visual identity, copywriting, custom web development, and SEO foundations into one unified launch.',
          },
          {
            number: '03',
            title: 'Ongoing Hosting & Technical Evolution',
            description:
              'Continued care after launch through managed hosting, Cloudflare security, scheduled maintenance, and iterative feature updates.',
          },
        ],
      },
    },
    workPage: {
      eyebrow: 'Portfolio Archive',
      heading: 'Selected work. Different challenges. Distinctive solutions.',
      description:
        'Digital products we design and build in-house, from studio operations to social discovery. Each one is shaped around a real workflow and its own audience. Watch them in action below.',
      behanceArchiveLabel: 'View Behance Portfolio',
      filters: {
        all: 'All Projects',
        web: 'Web Design',
        branding: 'Branding',
        applications: 'Digital Products',
        interactive: 'Games & Interactive',
      },
      searchPlaceholder: 'Search by project, category, service, or description...',
      clearSearchLabel: 'Clear search',
      quickViewLabel: 'Quick View',
      viewProjectLabel: 'View Project',
      viewFullProjectLabel: 'View Full Project',
      showingCountPrefix: 'Showing',
      showingCountOf: 'of',
      showingCountSuffix: 'projects',
      activeFilterResetLabel: 'Reset filters',
      emptyStateTitle: 'No projects match your current filter',
      emptyStateDescription:
        'Try clearing your search term or selecting another category above to explore more projects.',
      resetFiltersLabel: 'Show All Projects',
      attributionTitle: 'Verified Portfolio & Case Studies',
      attributionBody:
        'All projects represent real creative and technical work by Rainbyte Studio and Nikolaos Kalogerogiannis.',
    },
    projectDetail: {
      backToWork: 'Back to Work',
      backToAllProjects: 'All Projects',
      verifiedBadge: 'Verified Studio Project',
      clientLabel: 'Client',
      yearLabel: 'Year',
      locationLabel: 'Location',
      disciplineLabel: 'Category',
      categoriesHeading: 'Project Categories',
      sourceLabel: 'Reference Source',
      visitWebsiteLabel: 'Visit Live Website',
      behanceCaseStudyLabel: 'View on Behance',
      introductionHeading: 'Project Introduction',
      clientContextHeading: 'Client & Brand Context',
      creativeObjectiveHeading: 'Creative Objective',
      designApproachHeading: 'Design & Technical Approach',
      deliverablesHeading: 'Final Deliverables',
      relevantServicesHeading: 'Relevant Services',
      authoritativeSourceHeading: 'Portfolio Reference',
      authoritativeSourceBody:
        'Documented in the official Rainbyte Studio and Behance portfolio archives.',
      openBehanceLabel: 'View Original Behance Entry',
      galleryEyebrow: 'Project Visuals',
      galleryHeading: 'Visual Archive',
      inspectFrameLabel: 'Enlarge Image',
      previousProjectEyebrow: 'Previous Project',
      nextProjectEyebrow: 'Next Project',
      continueReadingLabel: 'View Project',
      relatedEyebrow: 'Explore More Work',
      relatedHeading: 'Related Projects',
      relatedEmptyDescription:
        'Explore the complete Rainbyte Studio portfolio archive to discover more creative and technical work.',
      viewAllWorkLabel: 'Back to Work →',
    },
    contactPage: {
      eyebrow: 'Contact Rainbyte Studio · Athens, Greece',
      heading: 'Start a conversation.',
      description:
        "Whether you're building a new brand, rethinking your website, developing a digital product or exploring an interactive experience, tell us about your project and goals.",
      form: {
        nameLabel: 'Your Name or Company *',
        namePlaceholder: 'e.g. Elena Papadopoulou',
        emailLabel: 'Email Address *',
        emailPlaceholder: 'e.g. hello@company.gr',
        serviceLabel: 'Area of Interest',
        budgetLabel: 'Estimated Budget (Optional)',
        messageLabel: 'Project Details & Goals *',
        messagePlaceholder:
          'Tell us a bit about your project, goals, timeline, or any existing links...',
        securityTitle: 'Spam Protection Verification',
        securityQuestionPrefix: 'What is',
        securityPlaceholder: 'Answer',
        submitLabel: 'Send Project Inquiry',
        submittingLabel: 'Preparing Email...',
        recipientPrefix: 'Directed to:',
        openEmailClientLabel: 'Open in Email App',
        successTitle: 'Your inquiry draft is ready.',
        successBodyPrefix:
          'Your email client has been opened addressed to',
        successBodyNote:
          'Please send the prepared message from your email app, or use the button below to open it again. Replies will be sent to',
        sendAnotherLabel: 'Prepare Another Message',
        errors: {
          nameRequired: 'Please enter your name or company.',
          emailInvalid: 'Please enter a valid email address.',
          messageShort: 'Please include a brief summary of your project (at least 15 characters).',
          mathIncorrectPrefix: 'Please complete the simple math check',
        },
        serviceOptions: [
          { value: 'web-design-dev', label: 'Web Design & Development' },
          { value: 'branding-identity', label: 'Branding & Visual Identity' },
          { value: 'web-applications', label: 'Digital Products & Applications' },
          { value: 'games-interactive', label: 'Games & Interactive Experiences' },
          { value: 'digital-strategy-growth', label: 'Digital Strategy & Growth' },
          { value: 'hosting-maintenance-support', label: 'Hosting & Technical Support' },
        ],
        budgetOptions: [
          { value: 'flexible', label: 'To be discussed / Open scope' },
          { value: '1.5k-3k', label: '€1,500 – €3,000' },
          { value: '3k-7k', label: '€3,000 – €7,000' },
          { value: '7k-15k', label: '€7,000 – €15,000' },
          { value: '15k+', label: '€15,000+' },
        ],
      },
      sidebar: {
        emailEyebrow: 'General Inquiries & New Projects',
        emailBody:
          'For new project requests, business partnerships, and general inquiries.',
        supportEyebrow: 'Customer & Technical Support',
        supportBody:
          'For existing client support, website maintenance requests, and technical assistance.',
        locationEyebrow: 'Studio Base',
        locationTitle: 'Athens, Greece',
        locationTimezone: 'Monday – Friday · Athens time (UTC+2, UTC+3 in summer)',
        locationBody:
          'Collaborating with clients across Greece and internationally through direct remote sessions and scheduled consultations.',
        athensTimeFallback: 'ATHENS TIME',
        channelsEyebrow: 'Official Profiles',
        channelsTitle: 'Portfolio & Social Channels',
        channelsBody:
          'Follow our latest visual work, case studies, and studio updates.',
      },
    },
    footer: {
      studioBio:
        'An independent creative & digital studio building brands, websites, applications, games and interactive experiences.',
      availabilityNote: 'Athens, Greece · Available for select projects & ongoing partnerships',
      navTitle: 'Explore',
      productsTitle: 'Our products',
      privacyLink: 'Privacy & cookies',
      inquiriesTitle: 'Connect',
      generalEmailLabel: 'General Inquiries',
      supportEmailLabel: 'Customer & Technical Support',
      behanceLinkLabel: 'Behance Portfolio',
      locationNote: 'Athens, Greece (UTC+2, UTC+3 in summer)',
      rightsReserved: 'Rainbyte Studio. All rights reserved.',
    },
    orb: {
      tooltipLabel: 'Quick Actions',
      triggerOpenLabel: 'Quick Actions — Open Rainbyte menu',
      triggerCloseLabel: 'Close Quick Actions menu',
      menuAriaLabel: 'Quick Actions',
      actions: {
        startProject: 'Start a Project',
        exploreWork: 'Explore Work',
        contactUs: 'Contact Us',
      },
    },
  },
  el: {
    seo: {
      home: {
        title: 'Rainbyte Studio — Ανεξάρτητο Δημιουργικό & Ψηφιακό Studio στην Ελλάδα',
        description:
          'Ανεξάρτητο δημιουργικό και ψηφιακό studio στην Ελλάδα που δημιουργεί brands, ιστοσελίδες, εφαρμογές, παιχνίδια και διαδραστικές εμπειρίες.',
      },
      work: {
        title: 'Έργα: Ψηφιακά Προϊόντα του Rainbyte Studio',
        description:
          'Ψηφιακά προϊόντα που σχεδίασε και ανέπτυξε εσωτερικά το Rainbyte Studio: Yillee, Heyroq και Alongby, το καθένα με κινούμενη προεπισκόπηση.',
      },
      services: {
        title: 'Υπηρεσίες: Ιστοσελίδες, Branding, Εφαρμογές, Παιχνίδια & Interactive — Rainbyte Studio',
        description:
          'Ολοκληρωμένες υπηρεσίες: Σχεδιασμός & Ανάπτυξη Ιστοσελίδων, Branding & Οπτική Ταυτότητα, Ψηφιακά Προϊόντα, Παιχνίδια & Διαδραστικές Εμπειρίες, Στρατηγική και Φιλοξενία.',
      },
      studio: {
        title: 'Το Studio, η Φιλοσοφία & η Προσέγγισή μας — Rainbyte Studio',
        description:
          'Ανεξάρτητοι από τη φύση μας, δημιουργικοί στον πυρήνα μας. Γνωρίστε πώς το Rainbyte Studio συνδέει το οπτικό design, την ψηφιακή τεχνολογία και τον διαδραστικό πειραματισμό.',
      },
      contact: {
        title: 'Επικοινωνία & Έναρξη Συνεργασίας — Rainbyte Studio',
        description:
          'Έχετε κάποια ιδέα για το brand, την ιστοσελίδα, την εφαρμογή ή το διαδραστικό σας project; Επικοινωνήστε με το Rainbyte Studio στην Αθήνα.',
      },
      privacy: {
        title: 'Απόρρητο & Cookies | Rainbyte Studio',
        description:
          'Ποια προσωπικά δεδομένα συλλέγει το rainbyte.studio, γιατί, πού καταλήγουν, ποια cookies χρησιμοποιεί και πώς ασκείτε τα δικαιώματά σας.',
      },
      notFound: {
        title: 'Η σελίδα δεν βρέθηκε | Rainbyte Studio',
        description: 'Αυτή η σελίδα δεν υπάρχει. Δείτε τα έργα, τις υπηρεσίες και το studio της Rainbyte Studio.',
      },
    },
    nav: {
      home: 'Αρχική',
      work: 'Έργα',
      services: 'Υπηρεσίες',
      studio: 'Studio',
      contact: 'Επικοινωνία',
      cta: 'Ας Μιλήσουμε',
      workMenuToggle: 'Εμφάνιση προϊόντων',
      allWork: 'Όλα τα έργα',
      appearance: 'Εμφάνιση',
      languageLabel: 'Γλώσσα',
      themeModes: {
        light: 'Φωτεινό',
        dark: 'Σκοτεινό',
        system: 'Σύστημα',
      },
    },
    contactCtaByView: {
      home: {
        eyebrow: 'Επικοινωνία',
        heading: 'Έχετε κάτι στο μυαλό σας;',
        description:
          'Είτε δημιουργείτε ένα νέο brand, είτε επανασχεδιάζετε την ιστοσελίδα σας, είτε εξερευνάτε μια εφαρμογή ή ένα διαδραστικό concept, θα χαρούμε να το συζητήσουμε.',
        ctaLabel: 'Ας Μιλήσουμε',
      },
      work: {
        eyebrow: 'Νέες Συνεργασίες',
        heading: 'Σχεδιάζετε το επόμενο ψηφιακό σας βήμα;',
        description:
          'Κάθε έργο στο αρχείο μας ξεκίνησε από μια ουσιαστική συζήτηση γύρω από τους στόχους, το κοινό και την αισθητική κατεύθυνση. Πείτε μας τι ετοιμάζετε.',
        ctaLabel: 'Ξεκινήστε ένα Έργο',
      },
      services: {
        eyebrow: 'Εξατομικευμένη Πρόταση',
        heading: 'Δεν είστε σίγουροι ποιος συνδυασμός υπηρεσιών σας ταιριάζει;',
        description:
          'Πολλά έργα συνδυάζουν περισσότερα από ένα πεδία—όπως ο σχεδιασμός νέας οπτικής ταυτότητας μαζί με την κατασκευή ιστοσελίδας, ένα διαδραστικό πρωτότυπο ή τη φιλοξενία της. Μοιραστείτε τους στόχους σας και θα διαμορφώσουμε την κατάλληλη προσέγγιση.',
        ctaLabel: 'Συζητήστε το Έργο σας',
      },
      studio: {
        eyebrow: 'Συνεργασία με το Rainbyte',
        heading: 'Αναζητάτε έναν αφοσιωμένο δημιουργικό και τεχνικό συνεργάτη;',
        description:
          'Αναλαμβάνουμε επιλεγμένο αριθμό έργων ώστε κάθε brand, ιστοσελίδα και διαδραστικό σύστημα να λαμβάνει άμεση, προσωπική φροντίδα.',
        ctaLabel: 'Ας Μιλήσουμε',
      },
      project: {
        eyebrow: 'Συζήτηση Έργου',
        heading: 'Ενδιαφέρεστε για μια αντίστοιχη υλοποίηση;',
        description:
          'Αν το συγκεκριμένο έργο ταιριάζει με αυτό που σχεδιάζετε για την επιχείρηση ή το προϊόν σας, ας συζητήσουμε πώς μπορούμε να προσεγγίσουμε τις δικές σας ανάγκες.',
        ctaLabel: 'Επικοινωνήστε Μαζί μας',
      },
    },
    home: {
      hero: {
        eyebrow: 'ΑΝΕΞΑΡΤΗΤΟ ΔΗΜΙΟΥΡΓΙΚΟ & ΨΗΦΙΑΚΟ STUDIO',
        locationTag: 'Αθήνα, Ελλάδα · Σχεδιασμός, Τεχνολογία & Διαδραστικότητα',
        headline: 'Εκεί όπου η δημιουργικότητα συναντά την τεχνολογία.',
        supportingText:
          'Συνδυάζουμε τον σχεδιασμό, τη στρατηγική και την ανάπτυξη κώδικα για να δημιουργήσουμε ξεχωριστά brands, προσεγμένα ψηφιακά προϊόντα και ουσιαστικές διαδραστικές εμπειρίες.',
        primaryCta: 'Δείτε τα Έργα μας',
        secondaryCta: 'Ξεκινήστε ένα Έργο',
        featuredLabel: 'Επιλεγμένο Προϊόν',
        featuredCardTitle: 'Προϊόντα που σχεδίασε και ανέπτυξε το Rainbyte Studio',
      },
      disciplinesStrip: [
        {
          title: 'Σχεδιασμός & Ανάπτυξη Web',
          subtitle: 'Εταιρικές Ιστοσελίδες · E-Shop · UX/UI',
        },
        {
          title: 'Branding & Οπτική Ταυτότητα',
          subtitle: 'Οπτικά Συστήματα · Λογότυπα · Έντυπα',
        },
        {
          title: 'Ψηφιακά Προϊόντα & Apps',
          subtitle: 'Web Εφαρμογές · Εξειδικευμένες Διεπαφές',
        },
        {
          title: 'Παιχνίδια & Interactive',
          subtitle: 'Game Design · Μηχανισμοί · Playful UX',
        },
      ],
      intro: {
        eyebrow: 'Γνωρίστε το Studio',
        heading: 'Οι ιδέες αξίζουν εξαιρετική υλοποίηση.',
        body1:
          'Στο Rainbyte Studio πιστεύουμε ότι οι αποτελεσματικές ψηφιακές εμπειρίες ξεκινούν από μια ξεκάθαρη ιδέα και έναν προσεγμένο σχεδιασμό. Συνδέοντας την οπτική δημιουργικότητα με την τεχνική τεχνογνωσία, δημιουργούμε έργα που ξεχωρίζουν αισθητικά, λειτουργούν διαισθητικά και εξυπηρετούν έναν πραγματικό σκοπό.',
        body2:
          'Η προσέγγισή μας ενώνει τη στρατηγική, το design, το development και τη διαδραστική σκέψη, μετατρέποντας σύνθετες προκλήσεις σε πρακτικές, ελκυστικές λύσεις.',
        cta: 'Περισσότερα για το Studio',
      },
      selectedWork: {
        eyebrow: 'Επιλεγμένα Έργα',
        heading: 'Επιλεγμένα έργα. Διαφορετικές προκλήσεις. Ξεχωριστές λύσεις.',
        description:
          'Ψηφιακά προϊόντα που σχεδιάζουμε και αναπτύσσουμε εσωτερικά, από τη λειτουργία ενός studio έως την κοινωνική ανακάλυψη τόπων. Καθένα διαμορφώνεται γύρω από μια πραγματική ανάγκη και το δικό του κοινό. Δείτε τα σε λειτουργία παρακάτω.',
        viewAllCta: 'Δείτε Όλο το Portfolio',
      },
      capabilities: {
        eyebrow: 'Δυνατότητες & Υπηρεσίες',
        heading: 'Δημιουργική σκέψη. Τεχνική αρτιότητα.',
        intro:
          'Από την πρώτη ιδέα έως την τελική υλοποίηση, συνδυάζουμε συμπληρωματικά πεδία για να χτίσουμε συνεκτικές ψηφιακές εμπειρίες και ταυτότητες.',
        gamesSpotlightDescription:
          'Το παιχνίδι, η αλληλεπίδραση και ο πειραματισμός ανοίγουν νέους δρόμους επικοινωνίας με τους ανθρώπους. Εξερευνούμε το game design, τα διαδραστικά συστήματα και τις ψηφιακές εμπειρίες που ξεπερνούν τις συμβατικές διεπαφές.',
        exploreAllCta: 'Όλες οι Υπηρεσίες',
        learnMoreLabel: 'Αναλυτικά',
      },
      philosophy: {
        eyebrow: 'Φιλοσοφία',
        heading: 'Ο καλός σχεδιασμός είναι πολλά περισσότερα από όσα φαίνονται.',
        body1:
          'Πιστεύουμε ότι ο σχεδιασμός δεν πρέπει απλώς να τραβά την προσοχή. Οφείλει να επικοινωνεί καθαρά, να απλοποιεί την πολυπλοκότητα και να κάνει κάθε αλληλεπίδραση να μοιάζει αβίαστη.',
        body2:
          'Η τεχνολογία δίνει σε αυτές τις ιδέες τα εργαλεία για να μετατραπούν σε χρήσιμες, αξιόπιστες ψηφιακές εμπειρίες.',
        beyondExpectedEyebrow: 'Διαδραστική Φιλοσοφία',
        beyondExpectedHeading: 'Πέρα από τα αναμενόμενα.',
        beyondExpectedText:
          'Δεν χρειάζεται κάθε ψηφιακή εμπειρία να ακολουθεί την πεπατημένη. Εξερευνούμε τις δημιουργικές δυνατότητες της αλληλεπίδρασης, του πειραματισμού και του παιχνιδιού για να χτίσουμε εμπειρίες που μένουν αξέχαστες.',
        studioLinkCta: 'Διαβάστε τη Φιλοσοφία του Studio',
        pillars: [
          {
            number: '01',
            title: 'Οπτική & Δομική Καθαρότητα',
            description:
              'Η τυπογραφία, οι αναλογίες και η ιεραρχία περιεχομένου συνεργάζονται ώστε ο επισκέπτης να κατανοεί άμεσα την ταυτότητα και την αξία σας.',
          },
          {
            number: '02',
            title: 'Αξιόπιστη Τεχνική Υλοποίηση',
            description:
              'Καθαρός κώδικας, responsive προσαρμογή και υψηλή ταχύτητα φόρτωσης διασφαλίζουν ότι κάθε σχεδιαστική ιδέα αποδίδει στην πράξη.',
          },
          {
            number: '03',
            title: 'Διαδραστική Περιέργεια',
            description:
              'Η προσεγμένη κίνηση, η άμεση απόκριση και η λογική του game design μετατρέπουν τις στατικές οθόνες σε ζωντανές εμπειρίες συμμετοχής.',
          },
        ],
      },
    },
    studio: {
      header: {
        eyebrow: 'Ποιοι Είμαστε · Αθήνα, Ελλάδα',
        heading: 'Ανεξάρτητοι από τη φύση μας. Δημιουργικοί στον πυρήνα μας.',
        intro:
          'Το Rainbyte Studio δραστηριοποιείται στο σημείο τομής της δημιουργικότητας και της τεχνολογίας. Το έργο μας καλύπτει οπτικές ταυτότητες, ιστοσελίδες, εφαρμογές, παιχνίδια και διαδραστικές εμπειρίες, συνδέοντας τον προσεγμένο σχεδιασμό με την πρακτική υλοποίηση.',
      },
      whoWeAre: {
        eyebrow: 'Η Ταυτότητα του Studio',
        p1: 'Η δουλειά μας κινείται ανάμεσα στον οπτικό σχεδιασμό, την ψηφιακή τεχνολογία και τον διαδραστικό πειραματισμό. Είτε διαμορφώνουμε ένα brand, είτε χτίζουμε ένα ψηφιακό προϊόν, είτε εξερευνούμε ένα concept παιχνιδιού, προσεγγίζουμε κάθε πρόκληση με περιέργεια, σκοπό και προσοχή στη λεπτομέρεια.',
        p2: 'Στο Rainbyte Studio, η στρατηγική, το οπτικό design, τα διαδραστικά συστήματα και το development αποτελούν μέρη μιας ενιαίας διαδικασίας. Κάθε επιλογή—από ένα γεωμετρικό λογότυπο ή μια δίγλωσση εταιρική ιστοσελίδα έως τους μηχανισμούς gameplay και τις διεπαφές εξοπλισμού—υπηρετεί ταυτόχρονα την αισθητική καθαρότητα και την τεχνική αξιοπιστία.',
        p3: 'Με έδρα την Αθήνα, λειτουργούμε ως ανεξάρτητο studio συνεργαζόμενοι με επιχειρήσεις και οργανισμούς από διαφορετικούς κλάδους—από την εκπαίδευση και την υγεία έως το λιανικό εμπόριο, τις νομικές υπηρεσίες, τη ναυτιλία, τους βιομηχανικούς αυτοματισμούς και τις διαδραστικές mobile εφαρμογές.',
      },
      approach: {
        eyebrow: 'Η Προσέγγισή μας',
        heading: 'Από την κατανόηση στην υλοποίηση.',
        intro:
          'Κάθε έργο έχει τις δικές του ανάγκες, προτεραιότητες και ιδιαιτερότητες. Αντί για τυποποιημένες διαδικασίες, οργανώνουμε τη συνεργασία μας μέσα από τέσσερα ευέλικτα στάδια:',
        note: 'Τα στάδια αυτά αποτυπώνουν τη γενική μεθοδολογία εργασίας μας και προσαρμόζονται στις πραγματικές απαιτήσεις κάθε έργου.',
        ownProduct: {
          text: 'Το ίδιο το studio λειτουργεί με το Yillee, το CRM που αναπτύσσουμε για web studios: εκεί οργανώνουμε καθημερινά τα leads, τις προσφορές και τα έργα μας.',
          linkLabel: 'Δείτε το Yillee',
        },
        stages: [
          {
            number: '01',
            title: 'Ανακάλυψη (Discover)',
            description:
              'Κατανοούμε την επιχείρηση, το κοινό, τις προκλήσεις και τους στόχους πριν προχωρήσουμε σε σχεδιαστικές ή τεχνικές προτάσεις.',
          },
          {
            number: '02',
            title: 'Ορισμός (Define)',
            description:
              'Μεταφράζουμε τα δεδομένα σε μια ξεκάθαρη δημιουργική, διαδραστική και τεχνική κατεύθυνση, ορίζοντας τη δομή.',
          },
          {
            number: '03',
            title: 'Σχεδιασμός (Design)',
            description:
              'Αναπτύσσουμε οπτικά συστήματα, τυπογραφική ιεραρχία και διαδραστικές εμπειρίες γύρω από πραγματικές ανάγκες.',
          },
          {
            number: '04',
            title: 'Ανάπτυξη & Βελτιστοποίηση (Develop & Refine)',
            description:
              'Υλοποιούμε, ελέγχουμε και τελειοποιούμε την τελική λύση ώστε να λειτουργεί αξιόπιστα σε κάθε περιβάλλον.',
          },
        ],
      },
      beliefs: {
        eyebrow: 'Τι Πιστεύουμε',
        heading: 'Τρεις αρχές που καθοδηγούν τη δουλειά μας.',
        intro:
          'Ανεξάρτητα από το μέσο ή τον κλάδο, αυτές οι τρεις αξίες καθορίζουν τον τρόπο με τον οποίο σχεδιάζουμε, πειραματιζόμαστε, γράφουμε κώδικα και αξιολογούμε κάθε αποτέλεσμα.',
      },
      collaboration: {
        eyebrow: 'Συνεργασία',
        heading: 'Άμεση επικοινωνία. Σχεδιασμός με διάρκεια.',
        p1: 'Η ουσιαστική δημιουργική εργασία βασίζεται στον καθαρό διάλογο και την αμοιβαία εμπιστοσύνη. Διατηρούμε την επικοινωνία άμεση και κατανοητή—παρουσιάζοντας έγκαιρα τις σχεδιαστικές κατευθύνσεις και τα διαδραστικά πρωτότυπα, τεκμηριώνοντας τις επιλογές μας και ενσωματώνοντας την ανατροφοδότησή σας σε κάθε βήμα.',
        p2: 'Παράλληλα, χτίζουμε κάθε έργο με γνώμονα τη μακροχρόνια συντηρησιμότητά του. Είτε παραδίδουμε έναν οδηγό οπτικής ταυτότητας, είτε μια δυναμική ιστοσελίδα, είτε ένα διαδραστικό σύστημα, στόχος μας είναι να έχετε στα χέρια σας εργαλεία που εξελίσσονται εύκολα στον χρόνο.',
        pillars: [
          {
            title: 'Καθαρή Διερεύνηση',
            description:
              'Παρουσιάζουμε concepts και πρωτότυπα με διαφάνεια, ώστε κάθε απόφαση να συνδέεται με τους στόχους σας.',
          },
          {
            title: 'Δομημένη Ανατροφοδότηση',
            description:
              'Τα στάδια αξιολόγησης εστιάζουν στη λειτουργικότητα, την αίσθηση αλληλεπίδρασης και την εμπειρία του χρήστη.',
          },
          {
            title: 'Μακροχρόνια Βιωσιμότητα',
            description:
              'Καθαρή δομή κώδικα, οργανωμένα αρχεία ταυτότητας και δυνατότητα συνεχούς τεχνικής φροντίδας μετά την παράδοση.',
          },
        ],
      },
      founder: {
        roleLabel: 'Δημιουργική Κατεύθυνση & Ανάπτυξη',
        name: 'Νικόλαος Καλογερόγιαννης',
        location: 'Αθήνα, Ελλάδα',
        bio: 'Designer και creative developer, υπεύθυνος για τον σχεδιασμό οπτικής ταυτότητας, την αρχιτεκτονική UX/UI, την ανάπτυξη ιστοσελίδων και τις διαδραστικές εμπειρίες & παιχνίδια του Rainbyte Studio.',
      },
    },
    servicesPage: {
      header: {
        eyebrow: 'Υπηρεσίες & Δυνατότητες',
        heading: 'Δημιουργική σκέψη. Τεχνική αρτιότητα.',
        intro:
          'Το Rainbyte Studio δραστηριοποιείται σε έξι συνδεδεμένα πεδία—ενώνοντας τον οπτικό σχεδιασμό, την ανάπτυξη λογισμικού και τη διαδραστική σκέψη για τη δημιουργία brands, ιστοσελίδων, εφαρμογών, παιχνιδιών και ψηφιακών εμπειριών.',
      },
      labels: {
        keyCapabilities: 'Κύριες Δυνατότητες',
        clientValue: 'Γιατί Έχει Σημασία',
        deliverables: 'Ενδεικτικά Παραδοτέα',
        relatedWork: 'Σχετικά Έργα από το Portfolio',
        idealFor: 'Ιδανικό Για',
        supportEmailLabel: 'Υποστήριξη Πελατών & Τεχνική Βοήθεια',
      },
      engagementModels: {
        eyebrow: 'Τρόποι Συνεργασίας',
        heading: 'Ευέλικτα μοντέλα συνεργασίας.',
        intro:
          'Είτε χρειάζεστε μια μεμονωμένη υπηρεσία είτε ένα ολοκληρωμένο ψηφιακό οικοσύστημα, προσαρμόζουμε τη συνεργασία μας στις πραγματικές σας ανάγκες.',
        studioProcessLinkLabel: 'Δείτε τη Μεθοδολογία 4 Σταδίων του Studio',
        models: [
          {
            number: '01',
            title: 'Εστιασμένα Έργα Ανά Πεδίο',
            description:
              'Αυτοτελείς συνεργασίες για μια συγκεκριμένη ανάγκη—όπως ο σχεδιασμός λογοτύπου, η ανανέωση μιας ιστοσελίδας ή ένα διαδραστικό πρωτότυπο.',
          },
          {
            number: '02',
            title: 'Ολοκληρωμένα Ψηφιακά Λανσαρίσματα',
            description:
              'Συνδυασμός οπτικής ταυτότητας, κειμενογράφησης, custom ανάπτυξης ιστοσελίδας και τεχνικού SEO σε μια ενιαία, συνεκτική υλοποίηση.',
          },
          {
            number: '03',
            title: 'Συνεχής Φιλοξενία & Τεχνική Υποστήριξη',
            description:
              'Μακροχρόνια φροντίδα μετά την παράδοση με οργανωμένη φιλοξενία (Plesk/Cloudflare), τακτικές ενημερώσεις ασφαλείας και προσθήκες λειτουργιών.',
          },
        ],
      },
    },
    workPage: {
      eyebrow: 'Αρχείο Έργων',
      heading: 'Επιλεγμένα έργα. Διαφορετικές προκλήσεις. Ξεχωριστές λύσεις.',
      description:
        'Ψηφιακά προϊόντα που σχεδιάζουμε και αναπτύσσουμε εσωτερικά, από τη λειτουργία ενός studio έως την κοινωνική ανακάλυψη τόπων. Καθένα διαμορφώνεται γύρω από μια πραγματική ανάγκη και το δικό του κοινό. Δείτε τα σε λειτουργία παρακάτω.',
      behanceArchiveLabel: 'Προφίλ στο Behance',
      filters: {
        all: 'Όλα τα έργα',
        web: 'Σχεδιασμός Ιστοσελίδων',
        branding: 'Εταιρική Ταυτότητα',
        applications: 'Ψηφιακά Προϊόντα',
        interactive: 'Παιχνίδια & Διαδραστικές Εμπειρίες',
      },
      searchPlaceholder: 'Αναζήτηση με όνομα έργου, κατηγορία, υπηρεσία ή περιγραφή...',
      clearSearchLabel: 'Καθαρισμός αναζήτησης',
      quickViewLabel: 'Γρήγορη Προβολή',
      viewProjectLabel: 'Προβολή Έργου',
      viewFullProjectLabel: 'Προβολή Πλήρους Έργου',
      showingCountPrefix: 'Εμφάνιση',
      showingCountOf: 'από',
      showingCountSuffix: 'έργα',
      activeFilterResetLabel: 'Επαναφορά φίλτρων',
      emptyStateTitle: 'Δεν βρέθηκαν έργα με αυτά τα κριτήρια',
      emptyStateDescription:
        'Δοκιμάστε να καθαρίσετε την αναζήτηση ή να επιλέξετε διαφορετική κατηγορία έργων.',
      resetFiltersLabel: 'Όλα τα έργα',
      attributionTitle: 'Επιβεβαιωμένο Αρχείο Έργων',
      attributionBody:
        'Όλα τα έργα αποτελούν πραγματικές υλοποιήσεις και δημοσιευμένες μελέτες του Rainbyte Studio και του Νικολάου Καλογερόγιαννη.',
    },
    projectDetail: {
      backToWork: 'Επιστροφή στα Έργα',
      backToAllProjects: 'Όλα τα έργα',
      verifiedBadge: 'Επιβεβαιωμένο Έργο Studio',
      clientLabel: 'Πελάτης',
      yearLabel: 'Έτος',
      locationLabel: 'Τοποθεσία',
      disciplineLabel: 'Κατηγορία',
      categoriesHeading: 'Κατηγορίες Έργου',
      sourceLabel: 'Πηγή Τεκμηρίωσης',
      visitWebsiteLabel: 'Επίσκεψη Ιστοσελίδας',
      behanceCaseStudyLabel: 'Προβολή στο Behance',
      introductionHeading: 'Εισαγωγή Έργου',
      clientContextHeading: 'Πλαίσιο Πελάτη & Brand',
      creativeObjectiveHeading: 'Δημιουργικός Στόχος',
      designApproachHeading: 'Σχεδιαστική & Τεχνική Προσέγγιση',
      deliverablesHeading: 'Τελικά Παραδοτέα',
      relevantServicesHeading: 'Σχετικές Υπηρεσίες',
      authoritativeSourceHeading: 'Τεκμηρίωση Χαρτοφυλακίου',
      authoritativeSourceBody:
        'Καταγεγραμμένο στο επίσημο χαρτοφυλάκιο του Rainbyte Studio και στο Behance.',
      openBehanceLabel: 'Άνοιγμα Παρουσίασης στο Behance',
      galleryEyebrow: 'Οπτικό Υλικό',
      galleryHeading: 'Συλλογή Εικόνων Έργου',
      inspectFrameLabel: 'Μεγέθυνση Εικόνας',
      previousProjectEyebrow: 'Προηγούμενο Έργο',
      nextProjectEyebrow: 'Επόμενο Έργο',
      continueReadingLabel: 'Προβολή Έργου',
      relatedEyebrow: 'Περισσότερα Έργα',
      relatedHeading: 'Σχετικά Έργα',
      relatedEmptyDescription:
        'Εξερευνήστε το πλήρες αρχείο έργων του Rainbyte Studio για να ανακαλύψετε περισσότερες δημιουργικές και τεχνικές υλοποιήσεις.',
      viewAllWorkLabel: 'Επιστροφή στα Έργα →',
    },
    contactPage: {
      eyebrow: 'Επικοινωνία · Αθήνα, Ελλάδα',
      heading: 'Ας ξεκινήσουμε μια συζήτηση.',
      description:
        'Είτε δημιουργείτε ένα νέο brand, είτε επανασχεδιάζετε την ιστοσελίδα σας, είτε εξερευνάτε μια εφαρμογή ή μια διαδραστική εμπειρία, πείτε μας λίγα λόγια για το έργο και τους στόχους σας.',
      form: {
        nameLabel: 'Ονοματεπώνυμο ή Επωνυμία *',
        namePlaceholder: 'π.χ. Ελένη Παπαδοπούλου',
        emailLabel: 'Διεύθυνση Email *',
        emailPlaceholder: 'π.χ. info@company.gr',
        serviceLabel: 'Τομέας Ενδιαφέροντος',
        budgetLabel: 'Εκτιμώμενος Προϋπολογισμός (Προαιρετικό)',
        messageLabel: 'Περιγραφή Έργου & Στόχοι *',
        messagePlaceholder:
          'Πείτε μας λίγα λόγια για το έργο σας, τους στόχους, το επιθυμητό χρονοδιάγραμμα ή τυχόν συνδέσμους...',
        securityTitle: 'Επαλήθευση Ασφαλείας (Προστασία Spam)',
        securityQuestionPrefix: 'Πόσο κάνει',
        securityPlaceholder: 'Απάντηση',
        submitLabel: 'Αποστολή Μηνύματος',
        submittingLabel: 'Προετοιμασία Email...',
        recipientPrefix: 'Παραλήπτης:',
        openEmailClientLabel: 'Άνοιγμα στην Εφαρμογή Email',
        successTitle: 'Το προσχέδιο του μηνύματός σας είναι έτοιμο.',
        successBodyPrefix:
          'Ανοίξαμε την εφαρμογή email σας με παραλήπτη το',
        successBodyNote:
          'Ολοκληρώστε την αποστολή από την εφαρμογή email σας ή πατήστε παρακάτω για να την ανοίξετε ξανά. Η απάντησή μας θα σταλεί στο',
        sendAnotherLabel: 'Προετοιμασία Νέου Μηνύματος',
        errors: {
          nameRequired: 'Παρακαλούμε συμπληρώστε το όνομα ή την επωνυμία σας.',
          emailInvalid: 'Παρακαλούμε συμπληρώστε μια έγκυρη διεύθυνση email.',
          messageShort: 'Παρακαλούμε γράψτε μια σύντομη περιγραφή του έργου σας (τουλάχιστον 15 χαρακτήρες).',
          mathIncorrectPrefix: 'Παρακαλούμε απαντήστε σωστά στην επαλήθευση',
        },
        serviceOptions: [
          { value: 'web-design-dev', label: 'Σχεδιασμός & Ανάπτυξη Ιστοσελίδων' },
          { value: 'branding-identity', label: 'Branding & Οπτική Ταυτότητα' },
          { value: 'web-applications', label: 'Ψηφιακά Προϊόντα & Εφαρμογές' },
          { value: 'games-interactive', label: 'Παιχνίδια & Διαδραστικές Εμπειρίες' },
          { value: 'digital-strategy-growth', label: 'Ψηφιακή Στρατηγική & Ανάπτυξη' },
          { value: 'hosting-maintenance-support', label: 'Φιλοξενία & Τεχνική Υποστήριξη' },
        ],
        budgetOptions: [
          { value: 'flexible', label: 'Προς συζήτηση / Ανοιχτό εύρος' },
          { value: '1.5k-3k', label: '€1.500 – €3.000' },
          { value: '3k-7k', label: '€3.000 – €7.000' },
          { value: '7k-15k', label: '€7.000 – €15.000' },
          { value: '15k+', label: '€15.000+' },
        ],
      },
      sidebar: {
        emailEyebrow: 'Γενική Επικοινωνία & Νέα Έργα',
        emailBody:
          'Για νέα έργα, επιχειρηματικές συνεργασίες και γενικές ερωτήσεις.',
        supportEyebrow: 'Υποστήριξη Πελατών & Τεχνική Βοήθεια',
        supportBody:
          'Για υποστήριξη υφιστάμενων πελατών, αιτήματα συντήρησης ιστοσελίδων και τεχνική βοήθεια.',
        locationEyebrow: 'Έδρα Studio',
        locationTitle: 'Αθήνα, Ελλάδα',
        locationTimezone: 'Δευτέρα – Παρασκευή · Ώρα Ελλάδας (UTC+2, UTC+3 το καλοκαίρι)',
        locationBody:
          'Συνεργαζόμαστε με επιχειρήσεις σε όλη την Ελλάδα και το εξωτερικό μέσω απευθείας συναντήσεων και βιντεοκλήσεων.',
        athensTimeFallback: 'ΩΡΑ ΑΘΗΝΑΣ',
        channelsEyebrow: 'Επίσημα Προφίλ',
        channelsTitle: 'Χαρτοφυλάκιο & Δίκτυα',
        channelsBody:
          'Δείτε αναλυτικές παρουσιάσεις έργων και νέα του studio στις επίσημες πλατφόρμες μας.',
      },
    },
    footer: {
      studioBio:
        'Ένα ανεξάρτητο δημιουργικό & ψηφιακό studio που δημιουργεί brands, ιστοσελίδες, εφαρμογές, παιχνίδια και διαδραστικές εμπειρίες.',
      availabilityNote: 'Αθήνα, Ελλάδα · Διαθέσιμοι για επιλεγμένα έργα & μακροχρόνιες συνεργασίες',
      navTitle: 'Πλοήγηση',
      productsTitle: 'Τα προϊόντα μας',
      privacyLink: 'Απόρρητο & cookies',
      inquiriesTitle: 'Επικοινωνία',
      generalEmailLabel: 'Γενική Επικοινωνία',
      supportEmailLabel: 'Τεχνική Υποστήριξη',
      behanceLinkLabel: 'Χαρτοφυλάκιο Behance',
      locationNote: 'Αθήνα, Ελλάδα (UTC+2, UTC+3 το καλοκαίρι)',
      rightsReserved: 'Rainbyte Studio. Με επιφύλαξη παντός δικαιώματος.',
    },
    orb: {
      tooltipLabel: 'Γρήγορες ενέργειες',
      triggerOpenLabel: 'Γρήγορες ενέργειες — Άνοιγμα μενού Rainbyte',
      triggerCloseLabel: 'Κλείσιμο μενού γρήγορων ενεργειών',
      menuAriaLabel: 'Γρήγορες ενέργειες',
      actions: {
        startProject: 'Ξεκίνα ένα έργο',
        exploreWork: 'Δες τα έργα μας',
        contactUs: 'Επικοινώνησε μαζί μας',
      },
    },
  },
};
