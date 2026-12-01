import type { Dictionary } from "@/lib/i18n/types";

export const en: Dictionary = {
  meta: {
    title: "Qodily-dz | Digital Solutions Agency",
    description:
      "Qodily-dz builds software, digital experiences and growth solutions for businesses, startups and entrepreneurs.",
    ogLocale: "en_US",
  },
  nav: {
    work: "Work",
    services: "Services",
    process: "Process",
    about: "About",
    insights: "Insights",
    faq: "Q&A",
    contact: "Contact",
    startAProject: "START A PROJECT",
    getStarted: "GET STARTED",
    talkToUs: "TALK TO US",
  },
  pillars: {
    build: "Build",
    design: "Design",
    grow: "Grow",
  },
  hero: {
    label: "QODILY-DZ",
    subLabel: "DIGITAL SOLUTIONS",
    headline1: "BUILD THE",
    headline2: "NEXT",
    headlineAccent: "MOVE.",
    supporting:
      "Your business has a next move. We turn it into software, systems and digital experiences that make it real.",
    eyebrow: "Strategy → design → engineering",
    cta1: "START A PROJECT",
    cta2: "EXPLORE OUR WORK",
    capabilities: ["Software Engineering", "Product Design", "Business Automation"],
    premiumEyebrow: "Digital products and business systems",
    premiumHeadline1: "Designed with purpose.",
    premiumHeadline2: "Engineered to",
    premiumHeadlineAccent: "last.",
    premiumSupporting:
      "We turn business friction into working software, clearer experiences and systems your team can rely on.",
    premiumCta1: "Start a project",
    premiumCta2: "View selected work",
    brand: "Qodily-dz",
  },
  story: {
    label: "What we do",
    statements: [
      { prefix: "We don't just", accent: "write code." },
      { prefix: "We", accent: "solve problems." },
      { prefix: "We", accent: "design experiences." },
      { prefix: "We", accent: "build systems." },
      { prefix: "We", accent: "help businesses grow." },
    ],
    scroll: "Scroll",
  },
  transformation: {
    label: "Operating systems",
    heading1: "Complex work.",
    heading2Accent: "Clear",
    heading2Rest: "systems.",
    body: "Qodily connects the people, data and workflows behind a business — so critical work is easier to run, measure and improve.",
    manual: "Business reality",
    digital: "System outcome",
    rows: [
      { from: "Five business domains", to: "One operational portal" },
      { from: "Stock, sales and cash", to: "One controlled daily system" },
      { from: "Follow-up across teams", to: "Visible work and decisions" },
    ],
    dragHint: "Drag to transform.",
  },
  work: {
    label: "Work",
    heading1: "Selected",
    heading2: "Work.",
    view: "View",
    viewCase: "View Case",
    concept: "Concept",
    imageNote:
      "Real production platform screenshots and conceptual interface explorations.",
    backToWork: "Back to work",
    project: "The Project",
    challenge: "The Challenge",
    design: "The Design",
    technology: "The Technology",
    solution: "The Solution",
    architecture: "The Architecture",
    result: "The Result",
    gallery: "In the product",
    nextProject: "Next project",
    prevProject: "Previous project",
    openCase: "Open case study",
    production: "Production",
    productionBadges: {
      Produit: "Product",
      "SaaS Produit": "SaaS Product",
      "Client Production": "Client Production",
      Production: "Production",
    },
    sections: {
      productionBadge: "01 / SYSTEMS IN PRODUCTION",
      productionTitle: "Realized Projects & SaaS",
      productionBody:
        "Platforms deployed in production, transactional systems and infrastructure for clients and internal products.",
      conceptBadge: "02 / QODILY LAB",
      conceptTitle: "Explorations & Concepts",
      conceptBody:
        "Conceptual systems and architectural explorations solving targeted sector challenges.",
    },
  },
  engineering: {
    label: "Engineering",
    heading1: "Engineered for",
    heading2Accent: "real-world",
    heading2Rest: "problems.",
    body: "Whether it is a product from scratch or a system that has to keep running, the same disciplines apply: architecture, engineering and systems thinking. This is the shape of how we build.",
    centerBlurb:
      "How we build — one connected system, engineered end to end. Each discipline has a role; together they form the whole.",
    hoverHint: "Explore the system — hover a node, drag the API node",
    liveLabel: "Live architecture",
    close: "Close",
    expand: "Click to expand",
    architecture: "Architecture",
  },
  process: {
    label: "Process",
    heading1: "How we turn",
    heading2: "ideas into impact.",
    whatWeDo: "What we do",
    deliverables: "Deliverables",
    technologies: "Technologies",
    subtitle:
      "A clear six-stage process designed to move from uncertainty to a working digital product and long-term growth.",
    stages: [
      {
        id: "discover",
        num: "01",
        title: "Discover",
        desc: "We start with questions, not assumptions — understanding the problem, the users and what success means before any code is written.",
        whatWeDo: ["Research", "Requirements gathering", "User understanding", "Technical discovery"],
        deliverables: ["Requirements document", "Project scope", "Technical direction"],
        technologies: [],
      },
      {
        id: "strategize",
        num: "02",
        title: "Strategize",
        desc: "We map the clearest path: goals, priorities and a plan that ties effort to real outcomes, so nothing is built on guesswork.",
        whatWeDo: ["Goal mapping", "Priority setting", "Roadmap planning", "Outcome definition"],
        deliverables: ["Strategy brief", "Project roadmap", "Success metrics"],
        technologies: [],
      },
      {
        id: "design",
        num: "03",
        title: "Design",
        desc: "We shape the experience — flows, structure and interface — so it is clear and agreed before a single line is built.",
        whatWeDo: ["User flows", "Wireframes", "Visual design", "Design systems"],
        deliverables: ["Design system", "UI prototypes", "Brand guidelines"],
        technologies: ["Figma", "Adobe XD", "Storybook", "Principle"],
      },
      {
        id: "build",
        num: "04",
        title: "Build",
        desc: "We build in focused, testable steps. You see progress as it happens and can steer it, not wait for a surprise at the end.",
        whatWeDo: ["Frontend development", "Backend architecture", "API design", "Testing & QA"],
        deliverables: ["Source code", "API endpoints", "Test suite", "Documentation"],
        technologies: ["React", "Next.js", "Laravel", "Spring", "Node.js", "TypeScript", "PostgreSQL"],
      },
      {
        id: "launch",
        num: "05",
        title: "Launch",
        desc: "We ship carefully — deployment, checks and handover — so going live is controlled, calm and reversible.",
        whatWeDo: ["Deployment", "Performance testing", "Security audit", "Handover & training"],
        deliverables: ["Production system", "Deployment pipeline", "Runbook", "Training materials"],
        technologies: ["AWS", "Vercel", "Docker", "CI/CD", "Monitoring"],
      },
      {
        id: "grow",
        num: "06",
        title: "Grow",
        desc: "We measure, refine and improve. The product keeps getting better after it is live, based on real signals.",
        whatWeDo: ["Analytics review", "A/B testing", "Content strategy", "Campaign management"],
        deliverables: ["Growth reports", "Optimization roadmap", "Campaign results"],
        technologies: ["GA4", "Meta Ads", "SEO tools", "Analytics dashboards"],
      },
    ],
  },
  growth: {
    label: "Growth",
    heading1: "Build it.",
    heading2Accent: "then make people",
    heading2Rest: "find it.",
    body: "A great digital product needs visibility, positioning and continuous growth.",
    subLabel: "How we drive this",
    funnelStages: {
      reach: "Reach",
      engagement: "Engagement",
      leads: "Leads",
      customers: "Customers",
      growth: "Growth",
    },
    bottomMessage1: "Software without adoption has",
    bottomMessage2Part1: "limited value.",
    bottomMessage2Part2: "Qodily helps businesses",
    bottomMessage2Part3: "build",
    bottomMessage2Rest:
      "and grow — so your product earns its place in the market.",
  },
  services: {
    heading1: "One system",
    heading2Accent: "Build · Design · Grow",
    heading2Rest: "",
    chooseCapability: "Choose a capability",
    footnote:
      "Engineering, design and growth — one team, one system, tuned to how your business actually moves.",
    packsLabel: "Service packs",
    packsIntro:
      "Transparent, fixed-price plans. Pick a pack that fits where you are — or tell us what you need and we'll scope it together.",
    packsNote:
      "Pricing is indicative. Every project gets a dedicated discovery call before we commit to numbers.",
    fromLabel: "From",
    customLabel: "Custom",
    choosePack: "Choose this pack",
  },
  insights: {
    label: "Insights",
    heading1: "Qodily",
    heading2: "Insights.",
    note: "Perspectives from the Qodily team on technology, software, business, design, marketing and digital transformation.",
    allArticles: "All articles written by the Qodily team.",
    viewAll: "View all insights",
    writtenBy: "All articles written by the Qodily team. No fabricated statistics or external sources.",
    backToAll: "Back to all insights",
    readTime: "min read",
    categories: {
      Technology: "Technology",
      Software: "Software",
      Business: "Business",
      Design: "Design",
      Marketing: "Marketing",
      "Digital Transformation": "Digital Transformation",
    },
  },
  lab: {
    label: "Experimental",
    heading1: "Qodily",
    heading2: "Lab.",
    note: "Experimental work built by Qodily to learn — AI experiments, SaaS concepts, automation, UI experiments, creative technology, internal tools and research. Not client projects. Nothing here is a commissioned product.",
    experimental: "Experimental",
    notClientWork: "Not client work",
    labBadge: "Qodily Lab",
    conceptBadge: "Qodily Concept",
    purposeTags: [
      "AI experiments",
      "SaaS concepts",
      "Automation",
      "UI experiments",
      "Creative technology",
      "Internal tools",
      "Research",
    ],
    footnote: "Every experiment is carried out and owned by Qodily.",
  },
  about: {
    label: "About",
    headingLines: [
      "Businesses don't need",
      "more software.",
      "They need better solutions.",
    ],
    body: "Qodily-dz bridges business problems and technology. We start with the problem and the people it affects — then bring the right technical and creative work to solve it, not the other way around.",
    disciplinesIntro: "One team, three disciplines working as a single system:",
    vision: "Vision",
    visionText:
      "To become a trusted digital partner for businesses, startups and entrepreneurs — combining technology, design and digital growth to help them build, launch and scale.",
    mission: "Mission",
    missionText:
      "Qodily-dz transforms ideas and business challenges into practical digital solutions — from software and digital experiences to marketing and growth.",
    values: "Values",
    hoverToReveal: "Hover to reveal",
    valuesList: [
      {
        name: "Precision",
        meaning:
          "We do the right things in the right order. Clarity in the details is what separates a working product from a frustrating one.",
      },
      {
        name: "Simplicity",
        meaning:
          "We remove what is not needed. The best solutions make the complex feel obvious.",
      },
      {
        name: "Quality",
        meaning:
          "We build work we are proud of — code, design and care that hold up long after launch.",
      },
      {
        name: "Transparency",
        meaning:
          "You see progress, decisions and cost as they happen. No surprises at the end.",
      },
      {
        name: "Innovation",
        meaning:
          "We look for a better way, not just a faster copy of the old one.",
      },
      {
        name: "Partnership",
        meaning:
          "We work with you as one team, invested in the outcome, not just the handoff.",
      },
    ],
  },
  contact: {
    label: "Start a project",
    heading1: "Let's Build",
    heading2Accent: "Something That Matters.",
    heading2Rest: "",
    body: "A short structured brief so we understand the project before we talk. No jargon, no obligation — just a clearer way to start.",
    stepTitles: [
      "What are you building?",
      "What is your objective?",
      "What do you need?",
      "Contact",
    ],
    buildOptions: [
      "Website",
      "Web App",
      "Mobile App",
      "Desktop App",
      "SaaS",
      "UI/UX",
      "Digital Marketing",
      "Social Media",
      "Custom Software",
      "Other",
    ],
    needOptions: [
      "Discovery & planning",
      "UI / UX design",
      "Development",
      "Product strategy",
      "Digital marketing",
      "Brand & identity",
      "Automation",
      "Ongoing support",
    ],
    objectivePlaceholder:
      "Tell us what you're trying to achieve — the outcome matters more than the tech.",
    objectiveMinHint: "Please describe your objective (10 characters min).",
    objectiveGoodHint: "Great, that gives us a clear picture.",
    back: "← Back",
    continue: "Continue →",
    sendCta: "START THE CONVERSATION",
    successMessage: "Perfect. We've got the idea.",
    successBody:
      "We've received your project request. A member of the Qodily team will get back to you shortly.",
    startNew: "Start a new request",
    name: "Name",
    company: "Company",
    email: "Email",
    phone: "Phone",
    country: "Country",
    messageLabel: "Message",
    messagePlaceholder: "Anything else we should know?",
    preferChat: "Prefer to chat instead?",
    whatsappCta: "Message us on WhatsApp",
    whatsappPrefill: "Hello Qodily-dz, I'd like to discuss a project.",
    submitError:
      "We couldn't send your request. Please try again or reach us on WhatsApp.",
    errors: {
      build: "Please choose what you're building to continue.",
      objective:
        "Please describe your objective in a few words (at least 10 characters).",
      needs: "Choose at least one need to continue.",
      name: "Please tell us your name.",
      email: "Please enter a valid email address.",
    },
    website: "Website",
  },
  pages: {
    home: {
      servicesLabel: "What we do",
      workLabel: "Selected work",
      processLabel: "How we work",
      aboutLabel: "About",
      exploreServices: "Explore all services",
      exploreWork: "View all work",
      exploreProcess: "The full process",
      exploreAbout: "More about us",
      serviceEntries: [
        { title: "Digital Products", description: "Web applications, mobile products, SaaS platforms, and e-commerce solutions.", href: "#services" },
        { title: "Experience & Design", description: "UI/UX design, product strategy, interface systems, and digital experiences.", href: "#services" },
        { title: "Software & Systems", description: "Enterprise platforms, custom business applications, integrations, and modernization.", href: "#services" },
        { title: "Intelligence & Automation", description: "AI-powered tools, workflow automation, and intelligent business systems.", href: "#services" },
      ],
      processHeading: "From idea to impact.",
      processEntries: [
        { num: "01", title: "Discover", description: "Understand the business challenge, objectives, users, and technical requirements." },
        { num: "02", title: "Design", description: "Define the product experience, architecture, and solution direction." },
        { num: "03", title: "Engineer", description: "Build, integrate, test, and refine the software." },
        { num: "04", title: "Launch & Evolve", description: "Deploy, monitor, support, and continuously improve the product." },
      ],
      aboutHeading: "Built with purpose.",
      aboutBody: "Qodily brings together design thinking, engineering expertise, and a practical understanding of business challenges to create digital solutions built for lasting value.",
      aboutStrengths: [
        { title: "Engineering Excellence", description: "Reliable systems engineered for real use, clear ownership, and long-term change." },
        { title: "Design-Led Thinking", description: "Product decisions shaped around people, context, and the work the software must support." },
        { title: "Reliable Collaboration", description: "A transparent senior team that keeps decisions visible from first brief to launch." },
      ],
      finalCtaLabel: "Start",
      finalCtaHeading: "Let's build what's next.",
      finalCtaBody: "Have an idea, a challenge, or an ambitious project? Let's turn it into something meaningful.",
      startProject: "Start a Project",
    },
    work: {
      title: "Work",
      description: "Selected projects and product work by Qodily-dz.",
      intro:
        "A selection of digital products, platforms and systems — designed and engineered end to end.",
      note: "Concept & product work",
    },
    services: {
      title: "Services",
      description: "Build, design and grow — three capabilities engineered as one.",
      intro:
        "One team, three capabilities. Everything your product needs to move from idea to impact.",
    },
    process: {
      title: "Process",
      description: "A six-step process that turns an idea into an operating system.",
      intro:
        "A transparent, six-step path — from discover to grow — that keeps every project moving and every decision visible.",
    },
    about: {
      title: "About",
      description: "The vision, mission, values and story behind Qodily-dz.",
      intro:
        "We are a small Algerian digital studio. We build software, systems and growth that ship — and keep improving after launch.",
      storyHeading: "Our story",
      story: [
        "Qodily-dz began as a two-person practice with a simple stubborn belief: small teams, clear scope and honest shipping beat endless process.",
        "That first studio survived long enough to become a studio. Today we stay deliberately small — a few senior people who can carry a project from first sketch to running system.",
        "We are proudly Algerian and proudly global. Remote since day one, we work with clients who want a partner, not a vendor.",
      ],
      approachHeading: "How we approach work",
      approach: [
        "We work in small senior teams — no hand-offs between departments that don't talk to each other.",
        "We start with the problem and the person who will use the product, not with a favourite technology.",
        "We ship early, learn from real use, and keep improving the system after launch.",
      ],
    },
    contact: {
      title: "Contact",
      description: "Start a project with Qodily-dz.",
      intro:
        "Tell us what you are trying to build. We'll get back to you within 48 hours with honest direction.",
      detailsHeading: "Direct",
      reply: "We reply within 48 hours.",
    },
  },
  footer: {
    capabilities: "Capabilities",
    company: "Company",
    getInTouch: "Get in touch",
    allRights: "All rights reserved.",
  },
  common: {
    scroll: "Scroll",
    close: "Close",
    back: "Back",
    skipToContent: "Skip to content",
    home: "Home",
    next: "Next",
    mainNav: "Main navigation",
    mainMenu: "Main menu",
    footerNav: "Footer navigation",
    openMenu: "Open menu",
    language: "Language",
    breadcrumb: "Breadcrumb",
    articleNav: "Article navigation",
    lightMode: "Switch to light mode",
    darkMode: "Switch to dark mode",
  },
  seo: {
    keywords: [
      "Qodily",
      "Qodily-dz",
      "digital solutions agency",
      "web development",
      "mobile applications",
      "UI/UX design",
      "product design",
      "digital marketing",
      "SEO",
      "software engineering",
      "Algeria",
      "Algiers",
      "software development Algeria",
      "web development Algeria",
      "mobile app development Algeria",
      "digital agency Algeria",
      "digital marketing Algeria",
      "custom software Algeria",
    ],
  },
  structuredData: {
    organizationDescription:
      "Qodily-dz is a digital solutions partner based in Algiers, Algeria, transforming ideas and business problems into practical digital products through software engineering, design, and digital growth.",
    serviceDescriptions: [
      "Custom software development",
      "Web and mobile application development",
      "UI/UX and product design",
      "Digital marketing and growth strategy",
    ],
  },
  articles: {
    "does-your-business-need-a-website-or-a-web-app": {
      title: "Does Your Business Need a Website or a Web App?",
      summary:
        "A static site and a web application solve different problems. Choosing the right one depends on what your users need to do, not what looks impressive.",
      body: [
        "Many businesses start with the assumption that they need a web application when a well-structured website would serve them better. The distinction matters: a website presents information, while a web application processes user input, manages data and delivers interactive workflows.",
        "A restaurant that needs an online menu, hours and a contact form is well served by a brochure website. A restaurant that needs online ordering, table reservations and a kitchen management dashboard needs a web application. The first costs less, launches faster and is simpler to maintain. The second requires more engineering, hosting infrastructure and ongoing development.",
        "The wrong choice creates friction. A business that builds a full web application when a five-page website would suffice spends months longer in development and pays more for hosting and maintenance. A business that tries to bolt complex functionality onto a static site ends up with slow load times, security concerns and a poor user experience.",
        "We recommend starting with the simplest version that solves the core problem. If customers need to find information — hours, services, pricing — a website is enough. If they need to log in, fill forms that route to internal systems, manage accounts, or interact with data in real time, a web application is the right direction.",
        "The good news is that both paths lead to the same technology stack in most cases. A website built with a modern framework can grow into a web application when the business is ready, without starting from scratch. The key is making the choice based on what your users actually need, not on what the latest trend suggests.",
      ],
      keywords: [
        "website vs web application",
        "business website",
        "web app development",
      ],
    },
    "how-custom-software-can-save-your-business-time": {
      title: "How Custom Software Can Save Your Business Time",
      summary:
        "Off-the-shelf tools force teams to adapt their workflow to the software. Custom software adapts to the workflow — and that difference compounds over time.",
      body: [
        "Every business develops its own way of working. The flow of information from a customer inquiry to a delivered product involves steps that are specific to your team, your market and your operations. Off-the-shelf software handles the generic version of that flow. Custom software handles yours.",
        "The time savings come from removing friction in the daily routine. When a sales team uses a spreadsheet to track leads, someone spends time each week cleaning data, merging duplicates and reconciling what is in the sheet with what is in the inbox. A custom CRM that captures leads from the same channels and routes them to the right person eliminates that manual work.",
        "Custom software also removes the cost of context switching. When a team jumps between four different tools to complete one task — a project manager, a spreadsheet, an email thread and a messaging app — every switch carries a cognitive cost. A purpose-built system keeps related actions in one place.",
        "The investment in custom software pays back in time saved, not just money saved. A team that spends thirty minutes a day on manual data entry is losing two and a half hours a week per person. Across a team of ten, that is twenty-five hours a week — more than three full work days — spent on work that a well-designed system handles automatically.",
        "The strongest argument for custom software is that it evolves with the business. As processes change, the tool changes with them. Off-the-shelf software gets a new feature every quarter. Custom software gets the feature your team needs, when they need it.",
      ],
      keywords: [
        "custom software development",
        "business automation",
        "save time with software",
      ],
    },
    "5-digital-mistakes-small-businesses-make": {
      title: "5 Digital Mistakes Small Businesses Make",
      summary:
        "Most small businesses don't fail at digital because of bad ideas. They fail because of five predictable mistakes that are easy to fix once you see them.",
      body: [
        "The first mistake is building a digital presence without a clear purpose. A business launches a website, opens accounts on three social platforms and starts posting content without defining what success looks like. Without a goal, there is no way to measure whether the work is paying off.",
        "The second mistake is trying to be everywhere at once. A small business with a team of three does not need to be active on Instagram, LinkedIn, Facebook, TikTok, YouTube and X simultaneously. Spreading effort across too many channels produces mediocre content everywhere instead of strong content on the platforms where the actual customers spend time.",
        "The third mistake is neglecting the basics. Slow websites, broken contact forms, missing Google Business profiles and inconsistent information across directories quietly erode trust. A potential customer who finds an outdated phone number or a page that takes six seconds to load does not report the problem — they move on.",
        "The fourth mistake is treating digital as a one-time project. A website launched two years ago and never updated is a website that is falling behind. Search engines reward fresh content. Customers expect current information. Security patches keep the site safe. Digital presence requires the same ongoing attention as any other part of the business.",
        "The fifth mistake is making decisions based on vanity metrics. Follower counts, page views and impressions look impressive in a report but do not tell you whether the business is growing. The metrics that matter are the ones tied to action: form submissions, phone calls, booked appointments and completed purchases.",
      ],
      keywords: [
        "small business digital mistakes",
        "digital marketing errors",
        "small business online presence",
      ],
    },
    "how-to-turn-an-idea-into-an-mvp": {
      title: "How to Turn an Idea Into an MVP",
      summary:
        "An MVP is not a smaller version of the final product. It is the smallest version that answers the most important question: will anyone actually use this?",
      body: [
        "Every product starts with an idea. The gap between the idea and the first user is where most projects stall. The Minimum Viable Product exists to close that gap as quickly and cheaply as possible, by testing the core assumption before investing in the full vision.",
        "The first step is identifying the one thing the product must do. Not five things. Not three. One. If you are building a booking system, the one thing might be: can a customer select a time slot and confirm a reservation? Everything beyond that — reminders, analytics, team dashboards — is secondary until the core action works and people want to do it.",
        "The second step is defining what done means. An MVP is done when it can answer the question you set out to test. If the question is whether people will book online, the MVP is a working booking flow — not a full business management platform. Drawing this line clearly is what separates a focused MVP from a project that expands endlessly.",
        "The third step is building the simplest version that works. This does not mean ugly or broken. It means every screen and every feature directly serves the core action. No settings page for preferences that do not exist yet. No onboarding flow for a product with one function. Every element should earn its place by contributing to the test.",
        "The final step is putting it in front of real users and listening. An MVP that lives on a staging server teaches nothing. An MVP that ten people use and give feedback on teaches what the next version should become. The goal is not to launch a finished product. The goal is to learn what the finished product should be.",
      ],
      keywords: [
        "minimum viable product",
        "MVP development",
        "startup product development",
      ],
    },
    "why-ux-matters-for-business": {
      title: "Why UX Matters for Business",
      summary:
        "User experience is not about making things look good. It is about making things work well enough that customers complete the action you designed the product for.",
      body: [
        "When a customer abandons a checkout page, the cause is rarely the price. It is usually confusion: too many fields, unclear instructions, a button that does not look clickable, or a step that does not seem necessary. Each of these is a user experience problem, and each one costs the business revenue.",
        "User experience is the sum of every interaction a person has with a product — from the moment they arrive to the moment they leave. It includes how quickly the page loads, whether the navigation makes sense, whether error messages help or frustrate, and whether the overall flow respects the user's time.",
        "The business impact is direct. A checkout flow that removes one unnecessary step can measurably increase the number of completed purchases. A form that validates input in real time reduces support requests. A clear information architecture reduces the time it takes a customer to find what they need, which increases the likelihood they will complete the action.",
        "Good UX also reduces cost. Products that are designed with clear user flows require fewer support tickets. Internal tools with intuitive interfaces need less training. Systems built around how people actually work — not how engineers assume they work — produce fewer errors and less rework.",
        "The misconception is that UX is a luxury reserved for large companies with dedicated design teams. In reality, UX thinking is a discipline that applies at every scale. A five-page website benefits from the same principle: make it obvious, make it fast, make it work the way the user expects.",
      ],
      keywords: [
        "user experience design",
        "UX for business",
        "UX importance",
      ],
    },
    "how-social-media-can-generate-real-leads": {
      title: "How Social Media Can Generate Real Leads",
      summary:
        "Social media generates leads when it is used as a channel for useful content and direct engagement — not as a broadcast tool for announcements.",
      body: [
        "Most businesses post on social media and wait. The post goes out, the likes come in and nothing changes. The problem is not the platform. The problem is that posting without a lead generation strategy is the digital equivalent of handing out flyers on a busy street and hoping someone calls.",
        "Social media generates leads when the content answers a question the target audience is already asking. A business that posts a clear explanation of a common problem — with a direct path to a solution — gives the reader a reason to engage. A business that posts a generic company update gives them nothing.",
        "The second mechanism is direct engagement. Replying to comments, joining relevant conversations, answering questions in groups and sharing genuinely useful insights creates visibility that paid advertising cannot replicate. This takes time, but the trust it builds translates directly into inquiries.",
        "The third mechanism is a clear next step. Every post should lead somewhere: a page on the website, a contact form, a phone number, a booking link. When the path from social media to the business is obvious and short, the conversion rate increases. When the path is vague — visit our website and figure it out — most people do not take it.",
        "The reality is that social media is a long game. The businesses that generate consistent leads from social platforms are the ones that show up regularly, publish content that teaches something, engage with their audience directly and make it easy to take the next step. There is no shortcut, but there is a clear formula.",
      ],
      keywords: [
        "social media lead generation",
        "social media marketing",
        "business social media strategy",
      ],
    },
  },
  projects: {
    "geststock-simple": {
      title:
        "GestStock Simple",
      category:
        "Operations · Software",
      short:
        "The same stock-and-till core, trimmed for a single counter.",
      summary:
        "A lighter edition of GestStock for a small store: the same purchase-to-cash spine, without the returns desk and per-shop configuration a larger operation needs.",
      problem:
        "A small counter needs the stock and cash discipline of a full back office, but every extra screen it will never use is training time and a place to make mistakes.",
      solution:
        "The same core — products, stock, suppliers, sales, payments, client accounts, expenses and cash closing — with the heavier modules left out rather than hidden.",
      approach:
        "Share the domain with the detailed edition and cut at the seam: drop sale returns and shop settings, keep every path that touches stock or money identical.",
      design:
        "The same dense back office with a shorter menu, so an operator moving up finds the screens where they left them.",
      product:
        "Products and stock, suppliers with purchase invoices, sales with line items, client accounts and payments, expenses, and end-of-day cash closing.",
      capabilities: [
        "Stock, suppliers and purchase invoices",
        "Sales, payments and client accounts",
        "Expenses and end-of-day cash closing",
      ],
      outcome:
        "The entry tier of a two-edition product line: a small store runs the simple build and moves to the detailed one without relearning the system.",
    },
    "geststock": {
      title:
        "GestStock",
      category:
        "Operations · Software",
      short:
        "Stock, sales and cash for a medical store, in one back office.",
      summary:
        "Running a medical store from purchase invoice to cash closing without the stock ledger, the till and the supplier account ever disagreeing.",
      problem:
        "Stock, sales and money were tracked in separate places. Nobody could say what was really in the store, what a client still owed, or whether the till matched the day's sales.",
      solution:
        "One back office where every movement is recorded once: purchases raise stock, sales lower it, payments and returns adjust the balance, and the day closes against a single figure.",
      approach:
        "Model the money trail first — sale, payment, return, cash closing — then hang products, stock and suppliers off it.",
      design:
        "A dense, keyboard-friendly back office with fast product lookup and a cash-closing screen that shows expected beside counted.",
      product:
        "Products and stock levels, suppliers with purchase invoices, sales with line items, client accounts, payments and returns, expenses, and an end-of-day cash closing.",
      capabilities: [
        "Stock levels, suppliers and purchase invoices",
        "Sales with payments, returns and client accounts",
        "Expenses and end-of-day cash closing",
      ],
      outcome:
        "A complete stock-and-till system for medical retail: the full edition, adding a returns desk and per-shop configuration on top of the shared core.",
    },
    "ecommerce-suite": {
      title:
        "E-Commerce Suite",
      category:
        "Commerce · Product",
      short:
        "One Laravel back office behind several branded storefronts.",
      summary:
        "A single catalogue and order back office serving several branded storefronts, so a new shop is a front end rather than a new system.",
      problem:
        "Every new shop meant rebuilding the same catalogue, product pages and order handling from scratch, with a different codebase per brand.",
      solution:
        "One backend owning categories, products, images and orders, with storefronts built as separate front ends against the same API.",
      approach:
        "Keep the shared domain in one place and let each storefront own only its look and copy.",
      design:
        "Catalogue-first storefronts with clear category browsing and a short order form instead of a multi-step checkout.",
      product:
        "Category and product catalogue with images, product detail pages, a quick order form, an order inbox and contact handling.",
      capabilities: [
        "Shared catalogue: categories, products and images",
        "Quick order form with an order inbox",
        "Multiple branded storefronts on one backend",
      ],
      outcome:
        "Three storefront templates running on one backend, turning each additional shop into front-end work instead of another full build.",
    },
    "fedelo": {
      title: "Fedelo",
      category: "SaaS · Loyalty & Smart Booking",
      short: "Digital loyalty cards, Apple Wallet passes, and live queue tracking for local shops.",
      summary:
        "Digitizing customer retention and live queue management for barbershops, salons, and neighborhood businesses.",
      problem:
        "Local shops lost repeat customers to misplaced paper stamp cards, unpredictable wait times, and a lack of direct re-engagement channels.",
      solution:
        "A unified SaaS platform offering digital loyalty passes (Apple Wallet compatible), live virtual queues on mobile, and frictionless online booking.",
      approach:
        "Build an ultra-lightweight, passwordless PWA accessed instantly via QR code for clients, backed by a merchant dashboard to track visits and rewards.",
      design:
        "Sophisticated dark interface with warm gold accents, engineered for glanceable clarity in busy shops, with responsive spring animations and an interactive punch card.",
      product:
        "Apple Wallet passes, live queue tracking with Web Push notifications, owner dashboard with real-time occupancy metrics and custom reward rules.",
      capabilities: [
        "Digital loyalty cards & Apple Wallet passes",
        "Live queue tracking & zero-install booking",
        "Merchant dashboard & Web Push notifications",
      ],
      outcome:
        "Production SaaS platform enabling venues to eliminate paper, increase customer retention, and balance peak-hour traffic.",
    },
    "my-voucher-booking": {
      title: "MY Voucher Booking",
      category: "Travel Platform · B2B/B2C Booking",
      short: "Hotel reservations, organized tours, and Omra packages with QR voucher generation and BaridiMob / CCP verification.",
      summary:
        "End-to-end booking platform for Algerian travel agency MY Voucher Booking (Constantine) unifying public booking, customer portal, B2B agency portal, and admin desk.",
      problem:
        "The agency relied on chaotic WhatsApp messages and paper vouchers. Offline CCP/BaridiMob transfers caused booking mismatches, and partner agencies had no direct access to negotiated rates.",
      solution:
        "An integrated booking platform managing hotels, tour packages, and Omra trips, with an enforced phone confirmation step before payment, automated QR voucher generation, and a B2B agency portal.",
      approach:
        "Align with the agency's real-world business model: mandatory human confirmation before money moves, integer centime financial calculations, and 5-language localization (FR, AR, EN, TR, ES).",
      design:
        "Inviting teal and orange visual brand, comprehensive multi-criteria search with dynamic filters, and professional printable A4 PDF vouchers.",
      product:
        "Night-by-night pricing engine, Reed-Solomon QR voucher issuer, BaridiMob & CCP payment verification pipeline, and multi-role administrative back-office.",
      capabilities: [
        "Hotels, package tours & Omra booking engine",
        "BaridiMob / CCP payment flow & verifiable QR vouchers",
        "B2B agency partner portal & 5-role back-office",
      ],
      outcome:
        "Live production system replacing manual booking with an automated, audited sales pipeline and streamlined B2B partner distribution.",
    },
    "tcs-informatique": {
      title: "TCS Informatique",
      category: "Enterprise B2B · Security & Low Current Systems",
      short: "Institutional digital overhaul, 26-table technical catalog, and structured B2B quote engine.",
      summary:
        "Enterprise web platform and technical catalog for Tiger Computer Services (TCS), accredited low/high-current integrator (Type I Video Surveillance License) in Algiers since 1995.",
      problem:
        "An outdated, vulnerable WordPress site with no structured product inventory and generic contact forms that overwhelmed sales reps with unqualified requests.",
      solution:
        "A hardened Laravel 12 architecture featuring a 26-table relational technical catalog, a pricetag-free reference basket for scoped commercial quotes, and an immutable audit trail.",
      approach:
        "Security-first design: zero online payments, mandatory 2FA on the back-office, strict rate limits, and full WCAG 2.2 AA accessibility standards.",
      design:
        "Warm paper editorial design, Newsreader serif typography with subtle brand red accents, and custom Apple-style 1:1 spring animations with zero external dependencies.",
      product:
        "Specification-driven equipment catalog, structured quote request form pre-categorized by trade, secured career portal for CV uploads, and audit logging.",
      capabilities: [
        "26-table B2B technical equipment catalog",
        "Structured quote builder & regulatory accreditations",
        "Hardened Laravel 12 core with 2FA, RBAC & audit logs",
      ],
      outcome:
        "High-credibility digital presence meeting banking and government contractor standards, eliminating spam and securing institutional client data.",
    },
    "restaurant-management": {
      title: "Restaurant Management Platform",
      category: "Operations · Software",
      short: "One system to run tables, kitchen and orders from a single screen.",
      summary:
        "Connecting floor, kitchen and back office so a busy service runs without paper, phone tag or misplaced orders.",
      problem:
        "A restaurant relied on paper notes, phone calls and separate tablets. Orders got lost between floor and kitchen, stock was a spreadsheet, and there was no single view of the day's business.",
      solution:
        "A unified platform where front-of-house, kitchen and back office work from one live source of truth — orders, tables, stock and reports in a single flow.",
      approach:
        "Start with the worst pain: the order path from guest to kitchen. Design that path first, then layer stock and reporting around it so every part reads from the same data.",
      design:
        "A calm, high-in-contrast interface built for speed — big touch targets for the kitchen screen, clear status colours for open/completed orders, and a floor view that shows tables as the team actually sees them.",
      product:
        "Table and floor management, order entry with modifiers, a kitchen queue, stock tracking and end-of-day reports — one login, one system.",
      capabilities: [
        "Table and floor management with order entry",
        "Live kitchen queue and stock tracking",
        "End-of-day reports from a single login",
      ],
      outcome:
        "Concept: the design removes the shared friction of a busy service by replacing paper and phone with one ordered workflow. To be validated with a live venue before build.",
    },
    "e-commerce": {
      title: "E-Commerce Platform",
      category: "Commerce · Product",
      short: "Catalog, cart, checkout and orders in one continuous buying flow.",
      summary:
        "Moving sales from spreadsheets and social DMs into a store with a clear, trustworthy checkout.",
      problem:
        "Products were listed in a spreadsheet and orders arrived by WhatsApp and email. Stock and shipping were tracked by hand, and the customer had no real storefront.",
      solution:
        "An online store where customers browse, buy and track, and the team manages catalog, stock and orders from one place.",
      approach:
        "Protect the checkout — the highest-leverage moment. Build a distraction-free path to purchase first, then layer discovery, product pages and the order inbox around it.",
      design:
        "Editorial product pages that let images and price breathe, a fast one-screen checkout, and clear order status so customers always know where their purchase is.",
      product:
        "Product catalog with search and filtering, cart and checkout, payment wiring, and an order management inbox for the team.",
      capabilities: [
        "Product catalog with search and filtering",
        "Cart, checkout and payment wiring",
        "Order management inbox for the team",
      ],
      outcome:
        "Concept: the flow turns a manual, chat-based sales process into a self-serve store, freeing the team to focus on products rather than re-keying orders.",
    },
    "business-crm": {
      title: "Business CRM",
      category: "Sales · Software",
      short: "Leads, deals and follow-ups tracked so nothing slips between inboxes.",
      summary:
        "Replacing notebooks and scattered inboxes with a view of every relationship and next action.",
      problem:
        "Contacts and follow-ups lived in inboxes, notebooks and memory. Deals stalled because there was no reliable place to see what was next.",
      solution:
        "A lightweight CRM where a team records leads, tracks deals through stages and never loses the next step.",
      approach:
        "Keep the data-entry bar low or salespeople won't use it. Design for quick capture and automatic next-actions rather than heavy pipeline administration.",
      design:
        "Clean list and kanban views with minimal clutter, a persistent 'next action' cue on every contact, and fast inline editing so the tool stays out of the way.",
      product:
        "Contacts, pipelines with stages, task and follow-up tracking, notes, and simple filters per owner and stage.",
      capabilities: [
        "Contacts and pipelines with stages",
        "Task and follow-up tracking with notes",
        "Simple filters by owner and stage",
      ],
      outcome:
        "Concept: focuses a sales team on follow-up consistency — a reliably recorded next step for every relationship — rather than reporting busywork.",
    },
    "medical-appointments": {
      title: "Medical Appointment Platform",
      category: "Health · Scheduling",
      short: "Online booking with reminders so less time is spent on the phone.",
      summary:
        "Moving a clinic's diary from phone calls and paper to self-service bookings with reliable reminders.",
      problem:
        "Appointments were managed by phone and paper diaries. No-shows were common, staff spent hours confirming visits, and patients had no way to book outside opening hours.",
      solution:
        "An online booking system where patients choose a time, get reminders, and staff see and manage the calendar in real time.",
      approach:
        "Design for the person least comfortable with technology on the patient side, and for speed on the staff side. Smoothness of booking and clarity of reminders come first.",
      design:
        "A friendly step-by-step booking flow, a clear monthly/weekly calendar for staff, and reminder handling built into the schedule rather than bolted on.",
      product:
        "Public booking, time-slot management, automated reminders, and a shared staff calendar with protected time slots.",
      capabilities: [
        "Public booking with time-slot management",
        "Automated appointment reminders",
        "Shared staff calendar with protected slots",
      ],
      outcome:
        "Concept: aims to reduce no-shows and phone time by shifting booking and reminders to self-service — to be measured with a pilot clinic.",
    },
    "school-management": {
      title: "School Management System",
      category: "Education · Software",
      short: "Grades, attendance and parent updates in one school-wide system.",
      summary:
        "Bringing scattered grade books, attendance lists and parent messages into a single, understandable platform.",
      problem:
        "Grades were kept in separate books, attendance on paper, and parents were updated by occasional notes. Staff had no shared, reliable record.",
      solution:
        "A school platform where teachers record, students and staff see results, and parents receive clear updates — all from one source.",
      approach:
        "Solve for teachers first — the tool must save them time or they won't use it. Grade capture and attendance should be fast, with parent visibility as a clean layer on top.",
      design:
        "A calm grade book with fast entry, dashboards for staff and parents, and role-based views so each person sees only what matters to them.",
      product:
        "Role-based accounts, grade book, attendance, timetables and parent-facing updates in a single system.",
      capabilities: [
        "Role-based accounts across staff and parents",
        "Grade book, attendance and timetables",
        "Parent-facing updates in one system",
      ],
      outcome:
        "Concept: replaces duplicated paper records with one structured source of truth for a school — to be piloted with staff feedback.",
    },
    "saas-dashboard": {
      title: "SaaS Dashboard",
      category: "Product · Design",
      short: "Raw data turned into the few metrics a team can actually act on.",
      summary:
        "Designing a focused analytics surface so decisions come from clarity, not buried spreadsheets.",
      problem:
        "Teams had data — too much of it, in raw exports. There was no clear, trusted place to see how the product was doing and what to do next.",
      solution:
        "A dashboard that surfaces the few numbers that matter, with context and next actions instead of a wall of charts.",
      approach:
        "Reduce, don't collect. Interview the team to find the handful of decisions made weekly, then build the dashboard around those decisions rather than every available metric.",
      design:
        "A calm visual hierarchy — a small set of primary KPIs, trend context, and drill-downs — so the first glance answers 'are we okay?' without a manual.",
      product:
        "Curated KPI overview, trend and segment views, and lightweight annotations so every number has context.",
      capabilities: [
        "Curated KPI overview",
        "Trend and segment views",
        "Lightweight annotations for context",
      ],
      outcome:
        "Concept: reframes reporting from more data to usable clarity — the usefulness to be confirmed with the team in early sessions.",
    },
  },
  servicesData: {
    pillars: [
      {
        label: "Build",
        tagline: "Software Architecture",
        lede: "We engineer the backbone — websites, web & mobile apps, custom software and APIs built to scale, stay fast, and hold together under real use.",
        services: [
          "Websites",
          "Web Apps",
          "Mobile Apps",
          "Desktop Apps",
          "Custom Software",
          "SaaS",
          "Automation",
          "APIs",
        ],
      },
      {
        label: "Design",
        tagline: "Digital Composition",
        lede: "We shape how your product reads and feels — interfaces, identities and design systems rendered as a precise, living composition.",
        services: [
          "UI/UX",
          "Product Design",
          "Web Design",
          "Mobile Design",
          "Branding",
          "Design Systems",
        ],
      },
      {
        label: "Grow",
        tagline: "Direction & Data",
        lede: "We turn attention into outcomes — campaigns, content and analytics that move people from first touch to lasting growth.",
        services: [
          "Digital Marketing",
          "Social Media",
          "Meta Ads",
          "SEO",
          "Content",
          "Lead Generation",
          "Analytics",
        ],
      },
    ],
  },
  engineeringData: {
    center: "Qodily Engineering",
    nodes: [
      {
        label: "Frontend",
        desc: "Interfaces people actually use — fast, accessible and consistent across every device.",
        details: [
          "Component architecture & design systems",
          "Performance budgets & accessibility",
          "Responsive, cross-device consistency",
        ],
      },
      {
        label: "Backend",
        desc: "The logic that runs behind the scenes — rules, processes and reliability.",
        details: [
          "Business logic & workflow orchestration",
          "Authentication, roles & permissions",
          "Background jobs & event-driven processing",
        ],
      },
      {
        label: "API",
        desc: "The connections between systems — data moving where it should, securely.",
        details: [
          "REST & GraphQL endpoint design",
          "Versioning, pagination & rate limiting",
          "Webhooks & third-party integrations",
        ],
      },
      {
        label: "Database",
        desc: "Where data is stored, structured and retrieved — without loss.",
        details: [
          "Schema design & data modelling",
          "Migrations, indexing & query performance",
          "Backups, replication & integrity",
        ],
      },
      {
        label: "Cloud",
        desc: "Infrastructure that scales — deploy, run and stop worrying about uptime.",
        details: [
          "Containerization & orchestration",
          "CI/CD pipelines & deployment automation",
          "Cost-efficient scaling & monitoring",
        ],
      },
      {
        label: "Mobile",
        desc: "Native-quality experiences in your customers' pockets.",
        details: [
          "Cross-platform & native development",
          "Offline-first & sync strategies",
          "Push notifications & deep linking",
        ],
      },
      {
        label: "Analytics",
        desc: "Turning data into decisions — measure what actually matters.",
        details: [
          "Event tracking & funnel analysis",
          "Real-time dashboards & reporting",
          "A/B testing & experimentation",
        ],
      },
      {
        label: "AI",
        desc: "Automating the complex — from classification to assistants.",
        details: [
          "Natural language processing & LLMs",
          "Recommendation & classification systems",
          "AI-assisted workflows & copilots",
        ],
      },
      {
        label: "Automation",
        desc: "Removing repetitive work so teams focus on judgement, not copy-paste.",
        details: [
          "Workflow automation & triggers",
          "Data import/export & sync",
          "Scheduled jobs & monitoring",
        ],
      },
    ],
  },
  faq: {
    label: "Q&A",
    heading1: "Clear answers",
    heading2: "before we start.",
    intro: "Direct answers to the practical questions founders and teams ask about scope, timelines, ownership, and how we work.",
    viewAll: "View all Q&A",
    ctaPrompt: "Have a specific question about your project?",
    items: [
      {
        category: "Scope",
        question: "What types of projects does Qodily build?",
        answer: "We design and engineer custom web applications, mobile products, internal business systems, SaaS platforms, and high-craft company websites. Every engagement connects product design, software architecture, and long-term maintainability.",
      },
      {
        category: "Timeline",
        question: "How long does a typical project take?",
        answer: "Focused websites and MVP product launches typically take 3 to 6 weeks. Larger custom platforms, multi-role business systems, or full-stack SaaS products run 6 to 14 weeks in structured milestones with weekly working demos.",
      },
      {
        category: "Process",
        question: "How do we get started if our requirements aren't finalized?",
        answer: "You don't need a finished technical spec. We start with a short discovery call to clarify business goals, user workflows, and constraints, then deliver a clear scope, architecture plan, and milestone schedule before writing production code.",
      },
      {
        category: "Ownership",
        question: "Do we own the source code and design files?",
        answer: "Yes. Upon completion and final payment, you receive full ownership of the codebase, repository history, design system, and deployment documentation — with zero vendor lock-in.",
      },
      {
        category: "Pricing",
        question: "How is pricing structured?",
        answer: "We work either on fixed-scope milestone packs (ideal for well-defined launches) or dedicated monthly product sprints for evolving systems. Every proposal lists deliverables, timeline, and cost upfront.",
      },
      {
        category: "Support",
        question: "What happens after launch?",
        answer: "Every launch includes a handover, documentation, and a post-launch stabilization window. Teams can also stay on a lightweight maintenance and evolution retainer for new features, performance monitoring, and updates.",
      },
    ],
  },
};
