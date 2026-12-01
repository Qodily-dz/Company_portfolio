import type { Dictionary } from "@/lib/i18n/types";

export const fr: Dictionary = {
  meta: {
    title: "Qodily-dz | Agence de Solutions Numériques",
    description:
      "Qodily-dz développe des logiciels, des expériences numériques et des solutions de croissance pour les entreprises, les startups et les entrepreneurs.",
    ogLocale: "fr_FR",
  },
  nav: {
    work: "Travaux",
    services: "Services",
    process: "Processus",
    about: "À propos",
    insights: "Perspectives",
    faq: "FAQ",
    contact: "Contact",
    startAProject: "DÉMARRER UN PROJET",
    getStarted: "COMMENCER",
    talkToUs: "PARLONS-EN",
  },
  pillars: {
    build: "Concevoir",
    design: "Designer",
    grow: "Croître",
  },
  hero: {
    label: "QODILY-DZ",
    subLabel: "SOLUTIONS NUMÉRIQUES",
    headline1: "CONSTRUISEZ",
    headline2: "LE PROCHAIN",
    headlineAccent: "MOUVEMENT.",
    supporting:
      "Votre entreprise a une prochaine étape. Nous la transformons en logiciel, système et expérience numérique concrète.",
    eyebrow: "Stratégie → design → ingénierie",
    cta1: "DÉMARRER UN PROJET",
    cta2: "DÉCOUVRIR NOS TRAVAUX",
    capabilities: ["Ingénierie logicielle", "Design produit", "Automatisation métier"],
    premiumEyebrow: "Produits numériques et systèmes métier",
    premiumHeadline1: "Conçus avec intention.",
    premiumHeadline2: "Pensés pour",
    premiumHeadlineAccent: "durer.",
    premiumSupporting:
      "Nous transformons les frictions métier en logiciels utiles, expériences claires et systèmes fiables.",
    premiumCta1: "Démarrer un projet",
    premiumCta2: "Voir nos travaux",
    brand: "Qodily-dz",
  },
  story: {
    label: "Ce que nous faisons",
    statements: [
      { prefix: "Nous ne faisons pas que", accent: "écrire du code." },
      { prefix: "Nous", accent: "résolvons des problèmes." },
      { prefix: "Nous", accent: "concevons des expériences." },
      { prefix: "Nous", accent: "construisons des systèmes." },
      { prefix: "Nous", accent: "aidons les entreprises à croître." },
    ],
    scroll: "Défiler",
  },
  transformation: {
    label: "Systèmes opérationnels",
    heading1: "Le travail complexe.",
    heading2Accent: "Des systèmes",
    heading2Rest: "clairs.",
    body: "Qodily relie les équipes, les données et les workflows d'une entreprise — pour rendre le travail critique plus simple à piloter, mesurer et améliorer.",
    manual: "Réalité métier",
    digital: "Résultat système",
    rows: [
      { from: "Cinq domaines métier", to: "Un portail opérationnel" },
      { from: "Stock, ventes et caisse", to: "Un système quotidien maîtrisé" },
      { from: "Suivi entre les équipes", to: "Travail et décisions visibles" },
    ],
    dragHint: "Glissez pour transformer.",
  },
  work: {
    label: "Travaux",
    heading1: "Projets",
    heading2: "sélectionnés.",
    view: "Voir",
    viewCase: "Voir le projet",
    concept: "Concept",
    imageNote:
      "Captures d'écrans réelles de nos plateformes déployées en production et maquettes d'exploration conceptuelles.",
    backToWork: "Retour aux travaux",
    project: "Le projet",
    challenge: "Le défi",
    design: "La conception",
    technology: "La technologie",
    solution: "La solution",
    architecture: "L'architecture",
    result: "Le résultat",
    gallery: "Dans le produit",
    nextProject: "Projet suivant",
    prevProject: "Projet précédent",
    openCase: "Ouvrir l'étude de cas",
    production: "Production",
    productionBadges: {
      Produit: "Produit",
      "SaaS Produit": "SaaS Produit",
      "Client Production": "Production Client",
      Production: "Production",
    },
    sections: {
      productionBadge: "01 / SYSTÈMES EN PRODUCTION",
      productionTitle: "Projets Réalisés & SaaS",
      productionBody:
        "Plateformes déployées en production, systèmes transactionnels et infrastructures pour des clients et des produits internes.",
      conceptBadge: "02 / QODILY LAB",
      conceptTitle: "Explorations & Concepts",
      conceptBody:
        "Systèmes conceptuels et explorations architecturales qui répondent à des défis sectoriels ciblés.",
    },
  },
  engineering: {
    label: "Ingénierie",
    heading1: "Conçu pour des",
    heading2Accent: "problèmes",
    heading2Rest: "concrets.",
    body: "Qu'il s'agisse d'un produit dès le départ ou d'un système qui doit continuer à fonctionner, les mêmes disciplines s'appliquent : architecture, ingénierie et pensée systémique. Voici la forme de notre manière de construire.",
    centerBlurb:
      "Comment nous construisons — un système connecté, conçu de bout en bout. Chaque discipline a un rôle ; ensemble, elles forment le tout.",
    hoverHint: "Explorez le système — survolez un nœud, glissez le nœud API",
    liveLabel: "Architecture en direct",
    close: "Fermer",
    expand: "Cliquer pour développer",
    architecture: "Architecture",
  },
  process: {
    label: "Processus",
    heading1: "Comment nous",
    heading2: "transformons les idées en impact.",
    whatWeDo: "Ce que nous faisons",
    deliverables: "Livrables",
    technologies: "Technologies",
    subtitle:
      "Un processus en six étapes claires conçu pour passer de l'incertitude à un produit numérique fonctionnel et une croissance durable.",
    stages: [
      {
        id: "discover",
        num: "01",
        title: "Comprendre",
        desc: "On commence par des questions, pas des hypothèses — comprendre le problème, les utilisateurs et ce que « terminé » signifie avant d'écrire la moindre ligne de code.",
        whatWeDo: ["Recherche", "Collecte des besoins", "Compréhension utilisateur", "Découverte technique"],
        deliverables: ["Document des besoins", "Périmètre du projet", "Direction technique"],
        technologies: [],
      },
      {
        id: "strategize",
        num: "02",
        title: "Stratégiser",
        desc: "On trace le chemin le plus clair : objectifs, priorités et un plan qui relie l'effort aux vrais résultats, pour que rien ne soit construit sur des suppositions.",
        whatWeDo: ["Cartographie des objectifs", "Définition des priorités", "Planification du parcours", "Définition des résultats"],
        deliverables: ["Brief stratégique", "Feuille de route", "Mesures de succès"],
        technologies: [],
      },
      {
        id: "design",
        num: "03",
        title: "Concevoir",
        desc: "On façonne l'expérience — flux, structure et interface — pour que tout soit clair et validé avant qu'une seule ligne ne soit construite.",
        whatWeDo: ["Flux utilisateur", "Maquettes", "Design visuel", "Systèmes de design"],
        deliverables: ["Système de design", "Prototypes UI", "Guide de marque"],
        technologies: ["Figma", "Adobe XD", "Storybook", "Principle"],
      },
      {
        id: "build",
        num: "04",
        title: "Construire",
        desc: "On construit par étapes ciblées et testables. Vous voyez la progression en direct et pouvez orienter le projet, sans attendre une surprise à la fin.",
        whatWeDo: ["Développement frontend", "Architecture backend", "Conception d'API", "Tests & QA"],
        deliverables: ["Code source", "Points d'entrée API", "Suite de tests", "Documentation"],
        technologies: ["React", "Next.js", "Laravel", "Spring", "Node.js", "TypeScript", "PostgreSQL"],
      },
      {
        id: "launch",
        num: "05",
        title: "Lancer",
        desc: "On déploie avec soin — mise en ligne, vérifications et transfert — pour que le lancement soit maîtrisé, serein et réversible.",
        whatWeDo: ["Déploiement", "Tests de performance", "Audit de sécurité", "Transfert & formation"],
        deliverables: ["Système de production", "Pipeline de déploiement", "Runbook", "Matériel de formation"],
        technologies: ["AWS", "Vercel", "Docker", "CI/CD", "Monitoring"],
      },
      {
        id: "grow",
        num: "06",
        title: "Croître",
        desc: "On mesure, affine et améliore. Le produit continue de s'améliorer après sa mise en ligne, en se basant sur des signaux réels.",
        whatWeDo: ["Revue analytique", "Tests A/B", "Stratégie de contenu", "Gestion de campagnes"],
        deliverables: ["Rapports de croissance", "Feuille d'optimisation", "Résultats de campagnes"],
        technologies: ["GA4", "Meta Ads", "Outils SEO", "Tableaux de bord analytiques"],
      },
    ],
  },
  growth: {
    label: "Croissance",
    heading1: "Créez-le.",
    heading2Accent: "puis faites-le",
    heading2Rest: "trouver.",
    body: "Un excellent produit numérique nécessite de la visibilité, du positionnement et une croissance continue.",
    subLabel: "Comment nous y parvenons",
    funnelStages: {
      reach: "Portée",
      engagement: "Engagement",
      leads: "Prospects",
      customers: "Clients",
      growth: "Croissance",
    },
    bottomMessage1: "Un logiciel sans adoption a",
    bottomMessage2Part1: "une valeur limitée.",
    bottomMessage2Part2: "Qodily aide les entreprises à",
    bottomMessage2Part3: "construire",
    bottomMessage2Rest:
      "et à croître — pour que votre produit gagne sa place sur le marché.",
  },
  services: {
    heading1: "Un système",
    heading2Accent: "Concevoir · Designer · Croître",
    heading2Rest: "",
    chooseCapability: "Choisissez une compétence",
    footnote:
      "Ingénierie, conception et croissance — une équipe, un système, adapté à la façon dont votre entreprise fonctionne réellement.",
    packsLabel: "Packs de services",
    packsIntro:
      "Des formules transparentes à prix fixe. Choisissez un pack adapté à votre situation — ou décrivez-nous votre besoin et nous l'évaluerons ensemble.",
    packsNote:
      "Les tarifs sont indicatifs. Chaque projet débute par un appel de cadrage avant de s'engager sur des chiffres.",
    fromLabel: "À partir de",
    customLabel: "Sur devis",
    choosePack: "Choisir ce pack",
  },
  insights: {
    label: "Perspectives",
    heading1: "Qodily",
    heading2: "Perspectives.",
    note: "Les perspectives de l'équipe Qodily sur la technologie, le logiciel, les affaires, le design, le marketing et la transformation numérique.",
    allArticles: "Tous les articles écrits par l'équipe Qodily.",
    viewAll: "Voir toutes les perspectives",
    writtenBy: "Tous les articles écrits par l'équipe Qodily. Aucune statistique fabriquée ni source externe.",
    backToAll: "Retour à toutes les perspectives",
    readTime: "min de lecture",
    categories: {
      Technology: "Technologie",
      Software: "Logiciel",
      Business: "Business",
      Design: "Design",
      Marketing: "Marketing",
      "Digital Transformation": "Transformation numérique",
    },
  },
  lab: {
    label: "Expérimental",
    heading1: "Qodily",
    heading2: "Lab.",
    note: "Travaux expérimentaux réalisés par Qodily pour apprendre — expériences IA, concepts SaaS, automatisation, expériences UI, technologie créative, outils internes et recherche. Pas des projets clients. Rien ici n'est un produit commandité.",
    experimental: "Expérimental",
    notClientWork: "Pas un travail client",
    labBadge: "Qodily Lab",
    conceptBadge: "Qodily Concept",
    purposeTags: [
      "Expériences IA",
      "Concepts SaaS",
      "Automatisation",
      "Expériences UI",
      "Technologie créative",
      "Outils internes",
      "Recherche",
    ],
    footnote: "Chaque expérience est menée et détenue par Qodily.",
  },
  about: {
    label: "À propos",
    headingLines: [
      "Les entreprises n'ont pas besoin",
      "de plus de logiciels.",
      "Elles ont besoin de meilleures solutions.",
    ],
    body: "Qodily-dz fait le pont entre les problèmes d'affaires et la technologie. Nous commençons par le problème et les personnes qu'il affecte — puis apportons le travail technique et créatif adéquat pour le résoudre, et non l'inverse.",
    disciplinesIntro: "Une équipe, trois disciplines fonctionnant comme un seul système :",
    vision: "Vision",
    visionText:
      "Devenir un partenaire numérique de confiance pour les entreprises, les startups et les entrepreneurs — en combinant technologie, design et croissance numérique pour les aider à construire, lancer et se développer.",
    mission: "Mission",
    missionText:
      "Qodily-dz transforme les idées et les défis d'affaires en solutions numériques pratiques — des logiciels et expériences numériques au marketing et à la croissance.",
    values: "Valeurs",
    hoverToReveal: "Survolez pour révéler",
    valuesList: [
      {
        name: "Précision",
        meaning:
          "Nous faisons les bonnes choses dans le bon ordre. La clarté dans les détails ce qui distingue un produit fonctionnel d'un produit frustrant.",
      },
      {
        name: "Simplicité",
        meaning:
          "Nous éliminons ce qui n'est pas nécessaire. Les meilleures solutions rendent le complexe évident.",
      },
      {
        name: "Qualité",
        meaning:
          "Nous construisons un travail dont nous sommes fiers — du code, du design et des soins qui tiennent bien après le lancement.",
      },
      {
        name: "Transparence",
        meaning:
          "Vous voyez les progrès, les décisions et les coûts en temps réel. Pas de surprises à la fin.",
      },
      {
        name: "Innovation",
        meaning:
          "Nous cherchons une meilleure façon, pas simplement une copie plus rapide de l'ancienne.",
      },
      {
        name: "Partenariat",
        meaning:
          "Nous travaillons avec vous comme une seule équipe, investis dans le résultat, pas seulement dans la livraison.",
      },
    ],
  },
  contact: {
    label: "Démarrer un projet",
    heading1: "Construisons",
    heading2Accent: "Quelque chose d'important.",
    heading2Rest: "",
    body: "Six courtes étapes pour que nous comprenions le projet avant d'en discuter. Pas de jargon, pas d'engagement — juste un brief plus clair.",
    stepTitles: [
      "Que construisez-vous ?",
      "Quel est votre objectif ?",
      "De quoi avez-vous besoin ?",
      "Contact",
    ],
    buildOptions: [
      "Site web",
      "Application web",
      "Application mobile",
      "Application bureau",
      "SaaS",
      "UI/UX",
      "Marketing digital",
      "Réseaux sociaux",
      "Logiciel sur mesure",
      "Autre",
    ],
    needOptions: [
      "Découverte et planification",
      "Conception UI / UX",
      "Développement",
      "Stratégie produit",
      "Marketing numérique",
      "Marque et identité",
      "Automatisation",
      "Support continu",
    ],
    objectivePlaceholder:
      "Dites-nous ce que vous essayez d'atteindre — le résultat compte plus que la technologie.",
    objectiveMinHint: "Veuillez décrire votre objectif (10 caractères min).",
    objectiveGoodHint: "Parfait, cela nous donne une image claire.",
    back: "← Retour",
    continue: "Continuer →",
    sendCta: "LANCER LA CONVERSATION",
    successMessage: "Parfait. Nous avons compris l'idée.",
    successBody:
      "Nous avons reçu votre demande de projet. Un membre de l'équipe Qodily vous répondra sous peu.",
    startNew: "Démarrer une nouvelle demande",
    name: "Nom",
    company: "Entreprise",
    email: "Email",
    phone: "Téléphone",
    country: "Pays",
    messageLabel: "Message",
    messagePlaceholder: "Autre chose que nous devrions savoir ?",
    preferChat: "Vous préférez discuter directement ?",
    whatsappCta: "Envoyez-nous un message sur WhatsApp",
    whatsappPrefill: "Bonjour Qodily-dz, j'aimerais discuter d'un projet.",
    submitError:
      "Nous n'avons pas pu envoyer votre demande. Veuillez réessayer ou nous contacter via WhatsApp.",
    errors: {
      build: "Veuillez choisir ce que vous souhaitez construire pour continuer.",
      objective:
        "Veuillez décrire votre objectif en quelques mots (10 caractères minimum).",
      needs: "Choisissez au moins un besoin pour continuer.",
      name: "Veuillez nous indiquer votre nom.",
      email: "Veuillez saisir une adresse e-mail valide.",
    },
    website: "Site web",
  },
  pages: {
    home: {
      servicesLabel: "Ce que nous faisons",
      workLabel: "Travaux sélectionnés",
      processLabel: "Notre méthode",
      aboutLabel: "À propos",
      exploreServices: "Voir tous les services",
      exploreWork: "Voir tous les travaux",
      exploreProcess: "La méthode complète",
      exploreAbout: "En savoir plus",
      serviceEntries: [
        { title: "Produits numériques", description: "Applications web et mobiles, plateformes SaaS et solutions e-commerce.", href: "#services" },
        { title: "Expérience & design", description: "Design UI/UX, stratégie produit, systèmes d'interface et expériences numériques.", href: "#services" },
        { title: "Logiciels & systèmes", description: "Plateformes métier, applications sur mesure, intégrations et modernisation.", href: "#services" },
        { title: "Intelligence & automatisation", description: "Outils propulsés par l'IA, automatisation des flux et systèmes métier intelligents.", href: "#services" },
      ],
      processHeading: "De l'idée à l'impact.",
      processEntries: [
        { num: "01", title: "Découvrir", description: "Comprendre le défi, les objectifs, les utilisateurs et les exigences techniques." },
        { num: "02", title: "Concevoir", description: "Définir l'expérience produit, l'architecture et la direction de la solution." },
        { num: "03", title: "Ingénierie", description: "Construire, intégrer, tester et affiner le logiciel." },
        { num: "04", title: "Lancer & évoluer", description: "Déployer, suivre, accompagner et améliorer continuellement le produit." },
      ],
      aboutHeading: "Conçu avec intention.",
      aboutBody: "Qodily réunit la pensée design, l'expertise technique et une compréhension concrète des défis métier pour créer des solutions numériques pensées pour durer.",
      aboutStrengths: [
        { title: "Excellence technique", description: "Des systèmes fiables, conçus pour l'usage réel, la clarté et l'évolution à long terme." },
        { title: "Pensée guidée par le design", description: "Des décisions produit centrées sur les personnes, le contexte et le travail à accomplir." },
        { title: "Collaboration fiable", description: "Une équipe senior transparente qui rend les décisions visibles du brief au lancement." },
      ],
      finalCtaLabel: "Démarrer",
      finalCtaHeading: "Construisons la suite.",
      finalCtaBody: "Une idée, un défi ou un projet ambitieux ? Créons ensemble une solution numérique qui compte.",
      startProject: "Démarrer un projet",
    },
    work: {
      title: "Travaux",
      description: "Projets et réalisations sélectionnés par Qodily-dz.",
      intro:
        "Une sélection de produits, plateformes et systèmes numériques — conçus et développés de bout en bout.",
      note: "Travaux conceptuels & produits",
    },
    services: {
      title: "Services",
      description: "Construire, concevoir et faire croître — trois capacités pensées comme un tout.",
      intro:
        "Une équipe, trois capacités. Tout ce dont votre produit a besoin pour passer de l'idée à l'impact.",
    },
    process: {
      title: "Processus",
      description: "Un processus en six étapes qui transforme une idée en système opérationnel.",
      intro:
        "Un parcours transparent en six étapes — de la découverte à la croissance — qui fait avancer chaque projet et rend chaque décision visible.",
    },
    about: {
      title: "À propos",
      description: "La vision, la mission, les valeurs et l'histoire de Qodily-dz.",
      intro:
        "Nous sommes un petit studio numérique algérien. Nous construisons des logiciels, des systèmes et de la croissance qui se déploient — et s'améliorent après le lancement.",
      storyHeading: "Notre histoire",
      story: [
        "Qodily-dz a commencé comme une pratique à deux personnes avec une conviction simple et obstinée : petites équipes, périmètre clair et livraison honnête valent mieux qu'un processus sans fin.",
        "Cette première pratique a survécu assez longtemps pour devenir un studio. Aujourd'hui, nous restons délibérément petits — quelques personnes senior capables de porter un projet du premier croquis jusqu'au système en production.",
        "Nous sommes fièrement algériens et fièrement internationaux. Distants depuis le premier jour, nous travaillons avec des clients qui veulent un partenaire, pas un fournisseur.",
      ],
      approachHeading: "Notre façon de travailler",
      approach: [
        "Nous travaillons en petites équipes senior — sans transfert entre des services qui ne se parlent pas.",
        "Nous partons du problème et de la personne qui utilisera le produit, pas d'une technologie favorite.",
        "Nous livrons tôt, apprenons de l'usage réel et améliorons le système après le lancement.",
      ],
    },
    contact: {
      title: "Contact",
      description: "Démarrez un projet avec Qodily-dz.",
      intro:
        "Dites-nous ce que vous souhaitez construire. Nous vous répondrons sous 48 heures avec une direction honnête.",
      detailsHeading: "Direct",
      reply: "Nous répondons sous 48 heures.",
    },
  },
  footer: {
    capabilities: "Capacités",
    company: "Entreprise",
    getInTouch: "Contactez-nous",
    allRights: "Tous droits réservés.",
  },
  common: {
    scroll: "Défiler",
    close: "Fermer",
    back: "Retour",
    skipToContent: "Aller au contenu principal",
    home: "Accueil",
    next: "Suivant",
    mainNav: "Navigation principale",
    mainMenu: "Menu principal",
    footerNav: "Navigation du pied de page",
    openMenu: "Ouvrir le menu",
    language: "Langue",
    breadcrumb: "Fil d'Ariane",
    articleNav: "Navigation de l'article",
    lightMode: "Activer le mode clair",
    darkMode: "Activer le mode sombre",
  },
  seo: {
    keywords: [
      "Qodily",
      "Qodily-dz",
      "agence de solutions numériques",
      "développement web",
      "applications mobiles",
      "design UI/UX",
      "conception de produit",
      "marketing numérique",
      "SEO",
      "ingénierie logicielle",
      "Algérie",
      "Alger",
      "développement logiciel Algérie",
      "développement web Algérie",
      "développement application mobile Algérie",
      "agence numérique Algérie",
      "marketing numérique Algérie",
      "logiciel sur mesure Algérie",
    ],
  },
  structuredData: {
    organizationDescription:
      "Qodily-dz est un partenaire de solutions numériques basé à Alger, Algérie, qui transforme les idées et les problèmes d'affaires en produits numériques pratiques grâce à l'ingénierie logicielle, le design et la croissance numérique.",
    serviceDescriptions: [
      "Développement de logiciels sur mesure",
      "Développement d'applications web et mobiles",
      "Design UI/UX et conception de produit",
      "Marketing numérique et stratégie de croissance",
    ],
  },
  articles: {
    "does-your-business-need-a-website-or-a-web-app": {
      title: "Votre entreprise a-t-elle besoin d'un site web ou d'une application web ?",
      summary:
        "Un site statique et une application web résolvent des problèmes différents. Choisir le bon dépend de ce que vos utilisateurs doivent faire, pas de ce qui impressionne.",
      body: [
        "Beaucoup d'entreprises partent du principe qu'elles ont besoin d'une application web alors qu'un site web bien structuré les servirait mieux. La distinction est importante : un site web présente des informations, tandis qu'un application web traite les entrées utilisateur, gère des données et propose des flux de travail interactifs.",
        "Un restaurant qui a besoin d'un menu en ligne, d'horaires et d'un formulaire de contact est bien servi par un site vitrine. Un restaurant qui a besoin de commandes en ligne, de réservations de table et d'un tableau de bord de gestion de cuisine a besoin d'une application web. La première coûte moins, se lance plus rapidement et est plus simple à maintenir. La seconde nécessite plus d'ingénierie, d'infrastructure d'hébergement et de développement continu.",
        "Le mauvais choix crée des frictions. Une entreprise qui construit une application web complète alors qu'un site de cinq pages suffirait passe des mois de plus en développement et paie plus pour l'hébergement et la maintenance. Une entreprise qui tente de greffer des fonctionnalités complexes sur un site statique se retrouve avec des temps de chargement lents, des problèmes de sécurité et une mauvaise expérience utilisateur.",
        "Nous recommandons de commencer par la version la plus simple qui résout le problème principal. Si les clients doivent trouver des informations — horaires, services, tarifs — un site web suffit. S'ils doivent se connecter, remplir des formulaires qui s'adressent à des systèmes internes, gérer des comptes ou interagir avec des données en temps réel, une application web est la bonne direction.",
        "La bonne nouvelle est que les deux chemins mènent à la même pile technologique dans la plupart des cas. Un site web construit avec un framework moderne peut évoluer vers une application web lorsque l'entreprise est prête, sans repartir de zéro. L'essentiel est de faire le choix en fonction de ce dont vos utilisateurs ont réellement besoin, pas de ce que la dernière tendance suggère.",
      ],
      keywords: [
        "site web vs application web",
        "site web d'entreprise",
        "développement d'application web",
      ],
    },
    "how-custom-software-can-save-your-business-time": {
      title: "Comment un logiciel sur mesure peut faire gagner du temps à votre entreprise",
      summary:
        "Les outils prêts à l'emploi forcent les équipes à adapter leur flux de travail au logiciel. Le logiciel sur mesure s'adapte au flux de travail — et cette différence s'accumule avec le temps.",
      body: [
        "Chaque entreprise développe sa propre façon de travailler. Le flux d'informations d'une demande client à un produit livré implique des étapes qui sont spécifiques à votre équipe, votre marché et vos opérations. Le logiciel prêt à l'emploi gère la version générique de ce flux. Le logiciel sur mesure gère le vôtre.",
        "Les gains de temps viennent de l'élimination des frictions dans la routine quotidienne. Lorsqu'une équipe commerciale utilise un tableur pour suivre les prospects, quelqu'un passe du temps chaque semaine à nettoyer les données, fusionner les doublons et réconcilier ce qui est dans la feuille avec ce qui est dans la boîte de réception. Un CRM sur mesure qui capture les prospects depuis les mêmes canaux et les dirige vers la bonne personne élimine ce travail manuel.",
        "Le logiciel sur mesure élimine également le coût du changement de contexte. Lorsqu'une équipe passe entre quatre outils différents pour accomplir une tâche — un gestionnaire de projet, un tableur, un fil d'e-mails et une application de messagerie — chaque changement comporte un coût cognitif. Un système spécialement conçu garde les actions liées au même endroit.",
        "L'investissement dans un logiciel sur mesure est rentabilisé en temps gagné, pas seulement en argent économisé. Une équipe qui passe trente minutes par jour à saisir des données manuellement perd deux heures et demie par semaine par personne. Pour une équipe de dix personnes, c'est vingt-cinq heures par semaine — plus de trois jours complets de travail — consacrées à un travail qu'un système bien conçu gère automatiquement.",
        "L'argument le plus fort en faveur du logiciel sur mesure est qu'il évolue avec l'entreprise. À mesure que les processus changent, l'outil change avec eux. Le logiciel prêt à l'emploi reçoit une nouvelle fonctionnalité chaque trimestre. Le logiciel sur mesure reçoit la fonctionnalité dont votre équipe a besoin, quand elle en a besoin.",
      ],
      keywords: [
        "développement de logiciel sur mesure",
        "automatisation d'entreprise",
        "gagner du temps avec le logiciel",
      ],
    },
    "5-digital-mistakes-small-businesses-make": {
      title: "5 erreurs numériques que commettent les petites entreprises",
      summary:
        "La plupart des petites entreprises ne échouent pas dans le numérique à cause de mauvaises idées. Elles échouent à cause de cinq erreurs prévisibles qu'il est facile de corriger une fois qu'on les voit.",
      body: [
        "La première erreur est de construire une présence numérique sans objectif clair. Une entreprise lance un site web, ouvre des comptes sur trois plateformes sociales et commence à publier du contenu sans définir à quoi ressemble le succès. Sans objectif, il n'y a aucun moyen de mesurer si le travail porte ses fruits.",
        "La deuxième erreur est d'essayer d'être partout en même temps. Une petite entreprise avec une équipe de trois personnes n'a pas besoin d'être active sur Instagram, LinkedIn, Facebook, TikTok, YouTube et X simultanément. Éparpiller les efforts sur trop de canaux produit du contenu médiocre partout plutôt que du contenu solide sur les plateformes où les vrais clients passent du temps.",
        "La troisième erreur est de négliger les bases. Des sites web lents, des formulaires de contact en panne, des profils Google Business manquants et des informations incohérentes dans les annuaires érodent silencieusement la confiance. Un client potentiel qui trouve un numéro de téléphone obsolète ou une page qui met six secondes à charger ne signale pas le problème — il passe son chemin.",
        "La quatrième erreur est de traiter le numérique comme un projet ponctuel. Un site web lancé il y a deux ans et jamais mis à jour est un site web qui prend du retard. Les moteurs de recherche récompensent le contenu frais. Les clients s'attendent à des informations à jour. Les correctifs de sécurité maintiennent le site en sécurité. La présence numérique nécessite la même attention continue que toute autre partie de l'entreprise.",
        "La cinquième erreur est de prendre des décisions basées sur des métriques de vanité. Le nombre de followers, les vues de pages et les impressions semblent impressionnants dans un rapport mais ne vous disent pas si l'entreprise croît. Les métriques qui comptent sont celles liées à l'action : soumissions de formulaires, appels téléphoniques, rendez-vous réservés et achats complétés.",
      ],
      keywords: [
        "erreurs numériques petites entreprises",
        "erreurs de marketing numérique",
        "présence en ligne petite entreprise",
      ],
    },
    "how-to-turn-an-idea-into-an-mvp": {
      title: "Comment transformer une idée en MVP",
      summary:
        "Un MVP n'est pas une version réduite du produit final. C'est la version la plus petite qui répond à la question la plus importante : quelqu'un l'utilisera-t-il réellement ?",
      body: [
        "Chaque produit commence par une idée. L'écart entre l'idée et le premier utilisateur est là où la plupart des projets s'arrêtent. Le Produit Minimum Viable existe pour combler cet écart le plus rapidement et le moins cher possible, en testant l'hypothèse centrale avant d'investir dans la vision complète.",
        "La première étape est d'identifier la seule chose que le produit doit faire. Pas cinq choses. Pas trois. Une seule. Si vous construisez un système de réservation, la seule chose pourrait être : un client peut-il sélectionner un créneau horaire et confirmer une réservation ? Tout le reste — rappels, analyses, tableaux de bord d'équipe — est secondaire tant que l'action centrale ne fonctionne pas et que les gens ne veulent pas l'utiliser.",
        "La deuxième étape est de définir ce que signifie « terminé ». Un MVP est terminé lorsqu'il peut répondre à la question que vous avez voulu tester. Si la question est de savoir si les gens réserveront en ligne, le MVP est un flux de réservation fonctionnel — pas une plateforme complète de gestion d'entreprise. Tracer cette ligne clairement est ce qui sépare un MVP ciblé d'un projet qui s'étend indéfiniment.",
        "La troisième étape est de construire la version la plus simple qui fonctionne. Cela ne signifie pas laid ou cassé. Cela signifie que chaque écran et chaque fonctionnalité servent directement l'action centrale. Pas de page de paramètres pour des préférences qui n'existent pas encore. Pas de flux d'intégration pour un produit avec une seule fonction. Chaque élément doit mériter sa place en contribuant au test.",
        "La dernière étape est de le mettre devant de vrais utilisateurs et d'écouter. Un MVP qui vit sur un serveur de pré-production n'apprend rien. Un MVP que dix personnes utilisent et sur lequel elles donnent des commentaires enseigne ce que la prochaine version devrait devenir. L'objectif n'est pas de lancer un produit fini. L'objectif est d'apprendre ce que le produit fini devrait être.",
      ],
      keywords: [
        "produit minimum viable",
        "développement MVP",
        "développement de produit startup",
      ],
    },
    "why-ux-matters-for-business": {
      title: "Pourquoi l'UX compte pour les entreprises",
      summary:
        "L'expérience utilisateur ne consiste pas à faire les choses joliment. Il s'agit de faire fonctionner les choses assez bien pour que les clients complètent l'action pour laquelle le produit a été conçu.",
      body: [
        "Lorsqu'un client abandonne une page de paiement, la cause est rarement le prix. C'est généralement de la confusion : trop de champs, des instructions floues, un bouton qui ne semble pas cliquable, ou une étape qui ne semble pas nécessaire. Chacun de ces éléments est un problème d'expérience utilisateur, et chacun coûte des revenus à l'entreprise.",
        "L'expérience utilisateur est la somme de toutes les interactions qu'une personne a avec un produit — du moment où elle arrive au moment où elle part. Elle comprend la rapidité de chargement de la page, si la navigation a du sens, si les messages d'erreur aident ou frustrent, et si le flux global respecte le temps de l'utilisateur.",
        "L'impact commercial est direct. Un flux de paiement qui supprime une étape inutile peut augmenter de manière mesurable le nombre d'achats complétés. Un formulaire qui valide les entrées en temps réel réduit les demandes de support. Une architecture de l'information claire réduit le temps qu'il faut à un client pour trouver ce dont il a besoin, ce qui augmente la probabilité qu'il complète l'action.",
        "Un bon UX réduit également les coûts. Les produits conçus avec des flux utilisateur clairs nécessitent moins de tickets de support. Les outils internes avec des interfaces intuitives nécessitent moins de formation. Les systèmes construits autour de la façon dont les gens travaillent réellement — et non de la façon dont les ingénieurs supposent qu'ils travaillent — produisent moins d'erreurs et moins de reprises.",
        "Le malentendu est que l'UX est un luxe réservé aux grandes entreprises avec des équipes de design dédiées. En réalité, la pensée UX est une discipline qui s'applique à toutes les échelles. Un site web de cinq pages bénéficie du même principe : rendez-le évident, rendez-le rapide, faites-le fonctionner comme l'utilisateur s'y attend.",
      ],
      keywords: [
        "design d'expérience utilisateur",
        "UX pour les entreprises",
        "importance de l'UX",
      ],
    },
    "how-social-media-can-generate-real-leads": {
      title: "Comment les réseaux sociaux peuvent générer de vrais prospects",
      summary:
        "Les réseaux sociaux génèrent des prospects lorsqu'ils sont utilisés comme canal pour du contenu utile et un engagement direct — pas comme un outil de diffusion pour des annonces.",
      body: [
        "La plupart des entreprises publient sur les réseaux sociaux et attendent. La publication sort, les likes arrivent et rien ne change. Le problème n'est pas la plateforme. Le problème est que publier sans stratégie de génération de prospects est l'équivalent digital de distribuer des prospectus dans une rue bondée en espérant que quelqu'un appelle.",
        "Les réseaux sociaux génèrent des prospects lorsque le contenu répond à une question que le public cible pose déjà. Une entreprise qui publie une explication claire d'un problème courant — avec un chemin direct vers une solution — donne au lecteur une raison de s'engager. Une entreprise qui publie une mise à jour générique de l'entreprise ne lui donne rien.",
        "Le deuxième mécanisme est l'engagement direct. Répondre aux commentaires, participer aux conversations pertinentes, répondre aux questions dans les groupes et partager des perspectives véritablement utiles crée une visibilité que la publicité payante ne peut pas reproduire. Cela prend du temps, mais la confiance qui en résulte se traduit directement par des demandes.",
        "Le troisième mécanisme est une prochaine étape claire. Chaque publication doit mener quelque part : une page du site web, un formulaire de contact, un numéro de téléphone, un lien de réservation. Lorsque le chemin des réseaux sociaux à l'entreprise est évident et court, le taux de conversion augmente. Lorsque le chemin est flou — visitez notre site web et débrouillez-vous — la plupart des gens ne le prennent pas.",
        "La réalité est que les réseaux sociaux sont un jeu de longue durée. Les entreprises qui génèrent des prospects constants depuis les plateformes sociales sont celles qui se présentent régulièrement, publient du contenu qui enseigne quelque chose, interagissent directement avec leur audience et facilitent la prise de la prochaine étape. Il n'y a pas de raccourci, mais il y a une formule claire.",
      ],
      keywords: [
        "génération de prospects via les réseaux sociaux",
        "marketing des réseaux sociaux",
        "stratégie réseaux sociaux entreprise",
      ],
    },
  },
  projects: {
    "geststock-simple": {
      title:
        "GestStock Simple",
      category:
        "Opérations · Logiciel",
      short:
        "Le même noyau stock et caisse, taillé pour un seul comptoir.",
      summary:
        "Une édition allégée de GestStock pour un petit magasin : la même chaîne de l'achat à la caisse, sans le poste de retours ni la configuration par magasin.",
      problem:
        "Un petit comptoir a besoin de la même rigueur sur le stock et la caisse, mais chaque écran inutile coûte du temps de formation et crée des occasions d'erreur.",
      solution:
        "Le même noyau — produits, stock, fournisseurs, ventes, paiements, comptes clients, dépenses et clôture — les modules lourds retirés plutôt que masqués.",
      approach:
        "Partager le domaine avec l'édition détaillée et couper à la jointure : retirer les retours et les paramètres de magasin, garder identique tout ce qui touche au stock ou à l'argent.",
      design:
        "Le même back-office dense avec un menu plus court, pour qu'un opérateur qui passe à l'édition détaillée retrouve ses écrans.",
      product:
        "Produits et stock, fournisseurs et factures d'achat, ventes détaillées, comptes clients et paiements, dépenses, et clôture de caisse.",
      capabilities: [
        "Stock, fournisseurs et factures d'achat",
        "Ventes, paiements et comptes clients",
        "Dépenses et clôture de caisse",
      ],
      outcome:
        "Le premier niveau d'une gamme à deux éditions : un petit magasin utilise la version simple et passe à la détaillée sans réapprendre le système.",
    },
    "geststock": {
      title:
        "GestStock",
      category:
        "Opérations · Logiciel",
      short:
        "Stock, ventes et caisse d'un magasin médical dans un seul back-office.",
      summary:
        "Gérer un magasin médical de la facture d'achat à la clôture de caisse sans que le stock, la caisse et le compte fournisseur ne se contredisent.",
      problem:
        "Le stock, les ventes et l'argent étaient suivis séparément. Personne ne pouvait dire ce qu'il y avait réellement en magasin, ce qu'un client devait encore, ni si la caisse correspondait aux ventes du jour.",
      solution:
        "Un back-office où chaque mouvement est enregistré une seule fois : les achats augmentent le stock, les ventes le diminuent, paiements et retours ajustent le solde, et la journée se clôture sur un chiffre unique.",
      approach:
        "Modéliser d'abord le parcours de l'argent — vente, paiement, retour, clôture — puis y rattacher produits, stock et fournisseurs.",
      design:
        "Un back-office dense et pilotable au clavier, avec recherche produit rapide et un écran de clôture affichant l'attendu à côté du compté.",
      product:
        "Produits et niveaux de stock, fournisseurs et factures d'achat, ventes détaillées, comptes clients, paiements et retours, dépenses, et clôture de caisse.",
      capabilities: [
        "Stock, fournisseurs et factures d'achat",
        "Ventes, paiements, retours et comptes clients",
        "Dépenses et clôture de caisse",
      ],
      outcome:
        "Un système complet de stock et de caisse pour le commerce médical, décliné en deux niveaux pour un petit comptoir comme pour un magasin plus large.",
    },
    "ecommerce-suite": {
      title:
        "Suite E-Commerce",
      category:
        "Commerce · Produit",
      short:
        "Un back-office Laravel derrière plusieurs boutiques de marque.",
      summary:
        "Un seul catalogue et back-office de commandes au service de plusieurs boutiques de marque : une nouvelle boutique devient un front, pas un nouveau système.",
      problem:
        "Chaque nouvelle boutique imposait de reconstruire le même catalogue, les mêmes fiches produit et la même gestion des commandes, avec un code différent à maintenir par marque.",
      solution:
        "Un backend unique portant catégories, produits, images et commandes, avec des boutiques construites comme des fronts séparés sur la même API.",
      approach:
        "Garder le domaine partagé au même endroit et ne laisser à chaque boutique que son apparence et son discours.",
      design:
        "Des boutiques orientées catalogue : navigation claire par catégorie et formulaire de commande court plutôt qu'un paiement en plusieurs étapes.",
      product:
        "Catalogue de catégories et produits avec images, fiches produit, formulaire de commande rapide, boîte de réception des commandes et gestion des contacts.",
      capabilities: [
        "Catalogue partagé : catégories, produits et images",
        "Formulaire de commande rapide et boîte de réception",
        "Plusieurs boutiques de marque sur un seul backend",
      ],
      outcome:
        "Trois modèles de boutique sur un seul backend, ce qui réduit chaque boutique supplémentaire à du travail de front-end.",
    },
    "fedelo": {
      title: "Fedelo",
      category: "SaaS · Fidélité & Prise de Rendez-vous",
      short: "Plateforme de fidélité digitale, pass Apple Wallet et file d'attente en direct pour commerces.",
      summary:
        "Digitalisation de la fidélité client et gestion de file d'attente en direct pour salons de coiffure, barbiers et commerces de proximité.",
      problem:
        "Les commerces de proximité perdaient des clients à cause de cartes de fidélité papier égarées, de temps d'attente imprévisibles et d'un manque d'outils modernes pour fidéliser leur clientèle.",
      solution:
        "Une plateforme SaaS complète réunissant des cartes de fidélité dématérialisées (compatibles Apple Wallet), une file d'attente en direct sur smartphone et la prise de rendez-vous en ligne.",
      approach:
        "Concevoir une PWA ultra-légère accessible par QR code sans mot de passe ni téléchargement d'application pour le client, adossée à un tableau de bord commerçant gérant les passages et les récompenses.",
      design:
        "Une interface sombre et élégante aux accents dorés, pensée pour une lisibilité instantanée en salon, avec des animations fluides et une carte à tamponner interactive.",
      product:
        "Cartes de fidélité Apple Wallet, file d'attente en temps réel avec notifications Web Push, portail commerçant avec statistiques d'affluence et paramètres personnalisés.",
      capabilities: [
        "Cartes de fidélité digitales et Apple Wallet",
        "File d'attente en direct & rendez-vous sans app",
        "Tableau de bord commerçant & notifications Web Push",
      ],
      outcome:
        "Plateforme SaaS en production permettant aux commerces d'éliminer le papier, d'augmenter le taux de retour client et de lisser les heures de pointe.",
    },
    "my-voucher-booking": {
      title: "MY Voucher Booking",
      category: "Plateforme Voyage · E-commerce B2B/B2C",
      short: "Système de réservation hôtelière, séjours organisés et Omra avec émission de vouchers QR et cycle de paiement BaridiMob / CCP.",
      summary:
        "Plateforme complète pour l'agence de voyage MY Voucher Booking (Constantine) reliant le site public, l'espace client, le portail agences B2B et l'administration financière.",
      problem:
        "L'agence dépendait d'échanges manuels sur WhatsApp et de reçus papier. Les paiements par CCP/BaridiMob n'étaient pas synchronisés avec les confirmations et les agences partenaires n'avaient pas d'accès direct aux tarifs négociés.",
      solution:
        "Une plateforme web intégrée gérant le catalogue d'hôtels, voyages organisés et Omra, un cycle de validation téléphonique avant tout paiement, l'émission automatique de vouchers PDF avec QR code vérifiable, et un portail B2B avec remises contractuelles.",
      approach:
        "Respecter le modèle opérationnel réel de l'agence : confirmation humaine avant tout débit, gestion financière en centimes entiers pour une intégrité comptable parfaite, et support de 5 langues (FR, AR, EN, TR, ES).",
      design:
        "Identité chaleureuse aux teintes sarcelle et orange, recherche intuitive multi-critères avec filtres dynamiques, et vouchers imprimables A4 au standard professionnel.",
      product:
        "Moteur de tarification jour par jour, générateur de vouchers avec QR code sécurisé Reed-Solomon, intégration de preuve de paiement BaridiMob/CCP, gestion des rôles et permissions administrateur.",
      capabilities: [
        "Réservation d'hôtels, circuits organisés & Omra",
        "Cycle de paiement CCP / BaridiMob & vouchers QR",
        "Espace B2B agences partenaires & back-office 5 rôles",
      ],
      outcome:
        "Plateforme en production remplaçant les processus manuels par un cycle de vente structuré et automatisant la collaboration avec les agences partenaires.",
    },
    "tcs-informatique": {
      title: "TCS Informatique",
      category: "Entreprise B2B · Sécurité & Courants Faibles",
      short: "Refonte de plateforme institutionnelle, catalogue technique 26 tables et moteur de qualification de devis B2B.",
      summary:
        "Système d'information et vitrine technique pour Tiger Computer Services (TCS), intégrateur officiel en sécurité électronique (Agrément Vidéosurveillance Type I) et réseaux à Alger depuis 1995.",
      problem:
        "Un ancien site WordPress vulnérable, aucun catalogue matériel structuré, et des demandes de contact génériques qui saturaient l'équipe commerciale sans qualification technique préalable.",
      solution:
        "Une architecture moderne ultra-sécurisée sur Laravel 12 avec un catalogue technique relationnel de 26 tables, un panier de références sans prix pour demandes de devis dimensionnées, et une traçabilité d'audit complète.",
      approach:
        "Réduire la surface d'attaque par conception : aucun paiement en ligne, authentification 2FA obligatoire pour le back-office, limitation de débit stricte, et politiques de sécurité WCAG 2.2 AA.",
      design:
        "Direction éditoriale institutionnelle sobre (fond papier chaud, typographie serif Newsreader, rouge accent du logo TCS), animée par un moteur de ressorts mathématiques 1:1 sans dépendance externe.",
      product:
        "Catalogue filtrable par caractéristiques techniques, devis structurés avec cases à cocher par corps d'état (CFA/CFO/CCTV), gestion des candidatures avec stockage sécurisé des CV, back-office avec journal d'audit immuable.",
      capabilities: [
        "Catalogue technique B2B 26 tables & fiches matériel",
        "Panier de devis qualifié sans prix & conformité agréments",
        "Socle Laravel 12 sécurisé avec 2FA, RBAC & journal d'audit",
      ],
      outcome:
        "Infrastructure web de haute crédibilité positionnant l'entreprise auprès des banques et ministères, éliminant les spams et sécurisant les données sensibles.",
    },
    "restaurant-management": {
      title: "Plateforme de gestion de restaurant",
      category: "Opérations · Logiciel",
      short: "Un seul système pour gérer les tables, la cuisine et les commandes depuis un seul écran.",
      summary:
        "Connecter le salle, la cuisine et l'arrière-bureau pour qu'un service chargé se déroule sans papier, sans jeu de téléphone ni commandes égarées.",
      problem:
        "Un restaurant s'appuyait sur des notes papier, des appels téléphoniques et des tablettes séparées. Les commandes se perdaient entre la salle et la cuisine, le stock était dans un tableur, et il n'y avait aucune vue d'ensemble de la journée.",
      solution:
        "Une plateforme unifiée où la salle, la cuisine et l'arrière-bureau travaillent à partir d'une seule source de vérité en direct — commandes, tables, stock et rapports dans un flux unique.",
      approach:
        "Commencer par la pire douleur : le parcours de la commande du client à la cuisine. Concevoir ce parcours en premier, puis superposer le stock et les rapports autour de sorte que chaque partie lise les mêmes données.",
      design:
        "Une interface calme et à contraste élevé, conçue pour la rapidité — de grandes cibles tactiles pour l'écran cuisine, des couleurs de statut claires pour les commandes ouvertes/terminées, et une vue de salle qui affiche les tables comme l'équipe les voit réellement.",
      product:
        "Gestion des tables et de la salle, saisie de commandes avec modificateurs, file d'attente cuisine, suivi du stock et rapports de fin de journée — un seul identifiant, un seul système.",
      capabilities: [
        "Gestion des tables et de la salle",
        "File d'attente cuisine et suivi du stock",
        "Rapports de fin de journée, un seul système",
      ],
      outcome:
        "Concept : la conception élimine les frictions partagées d'un service chargé en remplaçant le papier et le téléphone par un flux de travail organisé. À valider avec un établissement en direct avant le développement.",
    },
    "e-commerce": {
      title: "Plateforme e-commerce",
      category: "Commerce · Produit",
      short: "Catalogue, panier, paiement et commandes dans un seul flux d'achat continu.",
      summary:
        "Déplacer les ventes depuis les tableurs et les messages privés vers une boutique avec un processus de paiement clair et digne de confiance.",
      problem:
        "Les produits étaient listés dans un tableur et les commandes arrivaient par WhatsApp et email. Le stock et l'expédition étaient suivis à la main, et le client n'avait pas de vraie vitrine.",
      solution:
        "Une boutique en ligne où les clients parcourent, achètent et suivent, et où l'équipe gère le catalogue, le stock et les commandes depuis un seul endroit.",
      approach:
        "Protéger le paiement — le moment à plus forte valeur. Construire d'abord un chemin d'achat sans distraction, puis superposer la découverte, les fiches produit et la boîte de réception des commandes autour.",
      design:
        "Des fiches produit éditoriales qui laissent les images et le prix respirer, un paiement rapide en un seul écran, et un statut de commande clair pour que les clients sachent toujours où en est leur achat.",
      product:
        "Catalogue de produits avec recherche et filtrage, panier et paiement, intégration de paiement, et une boîte de réception de gestion des commandes pour l'équipe.",
      capabilities: [
        "Catalogue avec recherche et filtrage",
        "Panier, paiement et intégration de paiement",
        "Boîte de réception des commandes",
      ],
      outcome:
        "Concept : le flux transforme un processus de vente manuel basé sur les conversations en une boutique en libre-service, libérant l'équipe pour se concentrer sur les produits plutôt que de ressaisir les commandes.",
    },
    "business-crm": {
      title: "CRM d'entreprise",
      category: "Ventes · Logiciel",
      short: "Prospects, deals et relances suivis pour que rien ne tombe entre les boîtes de réception.",
      summary:
        "Remplacer les carnets et les boîtes de réception dispersées par une vue de chaque relation et de la prochaine action.",
      problem:
        "Les contacts et les relances vivaient dans des boîtes de réception, des carnets et la mémoire. Les deals stagnaient car il n'y avait pas de fiable endroit pour voir ce qui venait ensuite.",
      solution:
        "Un CRM léger où une équipe enregistre les prospects, suit les deals à travers les étapes et ne perd jamais la prochaine étape.",
      approach:
        "Garder la barre de saisie basse sinon les commerciaux ne l'utiliseront pas. Concevoir pour la capture rapide et les prochaines actions automatiques plutôt que pour une administration lourde du pipeline.",
      design:
        "Des vues liste et kanban épurées avec un minimum de clutter, un indice permanent de « prochaine action » sur chaque contact, et une édition en ligne rapide pour que l'outil reste hors du chemin.",
      product:
        "Contacts, pipelines avec étapes, suivi des tâches et relances, notes, et filtres simples par propriétaire et étape.",
      capabilities: [
        "Contacts et pipelines avec étapes",
        "Suivi des tâches, relances et notes",
        "Filtres par propriétaire et étape",
      ],
      outcome:
        "Concept : concentre l'équipe commerciale sur la cohérence des relances — une prochaine étape fiablement enregistrée pour chaque relation — plutôt que sur le travail de reporting fastidieux.",
    },
    "medical-appointments": {
      title: "Plateforme de rendez-vous médicaux",
      category: "Santé · Planification",
      short: "Réservation en ligne avec rappels pour passer moins de temps au téléphone.",
      summary:
        "Déplacer l'agenda d'une clinique des appels téléphoniques et du papier vers des réservations en libre-service avec des rappels fiables.",
      problem:
        "Les rendez-vous étaient gérés par téléphone et des agendas papier. Les absences étaient fréquentes, le personnel passait des heures à confirmer les visites, et les patients n'avaient aucun moyen de réserver en dehors des heures d'ouverture.",
      solution:
        "Un système de réservation en ligne où les patients choisissent un créneau, reçoivent des rappels, et le personnel voit et gère le calendrier en temps réel.",
      approach:
        "Concevoir pour la personne la moins à l'aise avec la technologie côté patient, et pour la rapidité côté personnel. La fluidité de la réservation et la clarté des rappels passent en premier.",
      design:
        "Un flux de réservation convivial étape par étape, un calendrier mensuel/hebdomadaire clair pour le personnel, et des rappels intégrés au calendrier plutôt que greffés.",
      product:
        "Réservation publique, gestion des créneaux, rappels automatisés, et un calendrier partagé du personnel avec des créneaux protégés.",
      capabilities: [
        "Réservation publique et gestion des créneaux",
        "Rappels automatisés",
        "Calendrier partagé avec créneaux protégés",
      ],
      outcome:
        "Concept : vise à réduire les absences et le temps passé au téléphone en déplaçant la réservation et les rappels vers le libre-service — à mesurer avec une clinique pilote.",
    },
    "school-management": {
      title: "Système de gestion scolaire",
      category: "Éducation · Logiciel",
      short: "Notes, présences et communications parents dans un seul système pour toute l'école.",
      summary:
        "Rassembler les cahiers de notes dispersés, les listes de présence et les messages aux parents dans une seule plateforme compréhensible.",
      problem:
        "Les notes étaient gardées dans des cahiers séparés, les présences sur papier, et les parents étaient informés par des notes occasionnelles. Le personnel n'avait aucun dossier partagé et fiable.",
      solution:
        "Une plateforme scolaire où les enseignants enregistrent, les élèves et le personnel voient les résultats, et les parents reçoivent des mises à jour claires — le tout depuis une seule source.",
      approach:
        "Résoudre d'abord pour les enseignants — l'outil doit leur faire gagner du temps ou ils ne l'utiliseront pas. La saisie des notes et la prise de présence doivent être rapides, avec la visibilité parent comme une couche propre par-dessus.",
      design:
        "Un cahier de notes calme avec une saisie rapide, des tableaux de bord pour le personnel et les parents, et des vues basées sur les rôles pour que chaque personne ne voie que ce qui compte pour elle.",
      product:
        "Comptes basés sur les rôles, cahier de notes, présences, emplois du temps et mises à jour pour les parents dans un seul système.",
      capabilities: [
        "Comptes basés sur les rôles",
        "Cahier de notes, présences et emplois du temps",
        "Mises à jour pour les parents",
      ],
      outcome:
        "Concept : remplace les registres papier dupliqués par une seule source de vérité structurée pour une école — à tester avec les retours du personnel.",
    },
    "saas-dashboard": {
      title: "Tableau de bord SaaS",
      category: "Produit · Design",
      short: "Données brutes transformées en quelques métriques sur lesquelles une équipe peut réellement agir.",
      summary:
        "Concevoir une surface d'analyse ciblée pour que les décisions viennent de la clarté, pas de tableurs enfouis.",
      problem:
        "Les équipes avaient des données — trop, dans des exportations brutes. Il n'y avait aucun endroit clair et fiable pour voir comment le produit fonctionnait et quoi faire ensuite.",
      solution:
        "Un tableau de bord qui met en avant les quelques chiffres qui comptent, avec du contexte et des prochaines actions au lieu d'un mur de graphiques.",
      approach:
        "Réduire, pas collecter. Interroger l'équipe pour trouver les quelques décisions prises chaque semaine, puis construire le tableau de bord autour de ces décisions plutôt que de toutes les métriques disponibles.",
      design:
        "Une hiérarchie visuelle calme — un petit ensemble de KPI principaux, un contexte de tendance et des approfondissements — pour que le premier coup d'œil réponde « ça va ? » sans manuel.",
      product:
        "Vue d'ensemble des KPI sélectionnés, vues de tendance et de segment, et annotations légères pour que chaque chiffre ait un contexte.",
      capabilities: [
        "Vue d'ensemble des KPI sélectionnés",
        "Vues de tendance et de segment",
        "Annotations légères pour le contexte",
      ],
      outcome:
        "Concept : recadre le reporting depuis plus de données vers une clarté utilisable — l'utilité à confirmer avec l'équipe lors des premières sessions.",
    },
  },
  servicesData: {
    pillars: [
      {
        label: "Concevoir",
        tagline: "Architecture logicielle",
        lede: "Nous concevons l'ossature — sites web, applications web et mobiles, logiciels sur mesure et API conçus pour évoluer, rester rapides et tenir ensemble sous un usage réel.",
        services: [
          "Sites web",
          "Applications web",
          "Applications mobiles",
          "Applications bureau",
          "Logiciels sur mesure",
          "SaaS",
          "Automatisation",
          "API",
        ],
      },
      {
        label: "Designer",
        tagline: "Composition numérique",
        lede: "Nous façonnons la lecture et le ressenti de votre produit — interfaces, identités et systèmes de design rendus comme une composition précise et vivante.",
        services: [
          "UI/UX",
          "Conception de produit",
          "Design web",
          "Design mobile",
          "Branding",
          "Systèmes de design",
        ],
      },
      {
        label: "Croître",
        tagline: "Stratégie et données",
        lede: "Nous transformons l'attention en résultats — campagnes, contenu et analyses qui amènent les gens du premier contact à une croissance durable.",
        services: [
          "Marketing numérique",
          "Réseaux sociaux",
          "Publicités Meta",
          "SEO",
          "Contenu",
          "Génération de prospects",
          "Analyses",
        ],
      },
    ],
  },
  engineeringData: {
    center: "Ingénierie Qodily",
    nodes: [
      {
        label: "Frontend",
        desc: "Des interfaces que les gens utilisent réellement — rapides, accessibles et cohérentes sur tous les appareils.",
        details: [
          "Architecture de composants et systèmes de design",
          "Budgets de performance et accessibilité",
          "Cohérence responsive multi-appareils",
        ],
      },
      {
        label: "Backend",
        desc: "La logique qui tourne en arrière-plan — règles, processus et fiabilité.",
        details: [
          "Logique métier et orchestration de flux de travail",
          "Authentification, rôles et permissions",
          "Tâches en arrière-plan et traitement événementiel",
        ],
      },
      {
        label: "API",
        desc: "Les connexions entre systèmes — les données se déplacent là où elles doivent aller, en toute sécurité.",
        details: [
          "Conception d'endpoints REST et GraphQL",
          "Versioning, pagination et limitation de débit",
          "Webhooks et intégrations tierces",
        ],
      },
      {
        label: "Base de données",
        desc: "Là où les données sont stockées, structurées et récupérées — sans perte.",
        details: [
          "Conception de schéma et modélisation de données",
          "Migrations, indexation et performance des requêtes",
          "Sauvegardes, réplication et intégrité",
        ],
      },
      {
        label: "Cloud",
        desc: "Une infrastructure qui évolue — déployez, exécutez et arrêtez de vous soucier de la disponibilité.",
        details: [
          "Conteneurisation et orchestration",
          "Pipelines CI/CD et automatisation de déploiement",
          "Mise à l'échelle et surveillance à coût optimisé",
        ],
      },
      {
        label: "Mobile",
        desc: "Des expériences de qualité native dans la poche de vos clients.",
        details: [
          "Développement multiplateforme et natif",
          "Stratégies hors-ligne et synchronisation",
          "Notifications push et deep linking",
        ],
      },
      {
        label: "Analyse",
        desc: "Transformer les données en décisions — mesurez ce qui compte vraiment.",
        details: [
          "Suivi d'événements et analyse d'entonnoir",
          "Tableaux de bord et reporting en temps réel",
          "Tests A/B et expérimentation",
        ],
      },
      {
        label: "IA",
        desc: "Automatiser le complexe — de la classification aux assistants.",
        details: [
          "Traitement du langage naturel et LLMs",
          "Systèmes de recommandation et de classification",
          "Flux de travail assistés par IA et copilotes",
        ],
      },
      {
        label: "Automatisation",
        desc: "Éliminer le travail répétitif pour que les équipes se concentrent sur le jugement, pas sur le copier-coller.",
        details: [
          "Automatisation de flux de travail et déclencheurs",
          "Import/export et synchronisation de données",
          "Tâches programmées et surveillance",
        ],
      },
    ],
  },
  faq: {
    label: "FAQ",
    heading1: "Des réponses claires",
    heading2: "avant de commencer.",
    intro: "Des réponses directes aux questions pratiques sur le périmètre, les délais, la propriété du code et notre façon de travailler.",
    viewAll: "Voir toutes les questions",
    ctaPrompt: "Vous avez une question précise sur votre projet ?",
    items: [
      {
        category: "Périmètre",
        question: "Quels types de projets Qodily réalise-t-il ?",
        answer: "Nous concevons et développons des applications web sur mesure, des produits mobiles, des systèmes métier internes, des plateformes SaaS et des sites vitrines exigeants. Chaque projet réunit design produit, architecture logicielle et maintenabilité.",
      },
      {
        category: "Délais",
        question: "Combien de temps dure un projet type ?",
        answer: "Un site ciblé ou un lancement MVP prend généralement 3 à 6 semaines. Les plateformes sur mesure, systèmes métier multi-rôles ou produits SaaS complets s'étendent sur 6 à 14 semaines avec des livrables hebdomadaires.",
      },
      {
        category: "Processus",
        question: "Comment démarrer si notre cahier des charges n'est pas finalisé ?",
        answer: "Vous n'avez pas besoin d'une spécification technique complète. Nous commençons par un échange de cadrage pour clarifier vos objectifs et flux métier, puis nous établissons un périmètre, une architecture et un calendrier précis.",
      },
      {
        category: "Propriété",
        question: "Sommes-nous propriétaires du code source et des maquettes ?",
        answer: "Oui. À la livraison finale, vous détenez l'intégralité du code source, de l'historique Git, du système de design et de la documentation de déploiement — sans dépendance fournisseur.",
      },
      {
        category: "Tarifs",
        question: "Comment sont structurés vos tarifs ?",
        answer: "Nous travaillons soit au forfait par jalons (idéal pour un lancement défini), soit en sprints mensuels dédiés pour les produits évolutifs. Chaque proposition détaille livrables, délais et budget dès le départ.",
      },
      {
        category: "Support",
        question: "Que se passe-t-il après la mise en ligne ?",
        answer: "Chaque lancement inclut une passation, la documentation et une période de suivi post-lancement. Vous pouvez ensuite opter pour un accompagnement léger de maintenance et d'évolution continue.",
      },
    ],
  },
};
