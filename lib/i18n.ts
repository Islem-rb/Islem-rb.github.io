export type Lang = "en" | "fr";

export const LANGS: readonly Lang[] = ["en", "fr"];

/** "/about" -> "/fr/about" for French, unchanged for English. */
export function localePath(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/fr" : `/fr${path}`;
}

export function langFromPath(pathname: string): Lang {
  return pathname === "/fr" || pathname.startsWith("/fr/") ? "fr" : "en";
}

/** "/fr/about" -> "/about". */
export function stripLocale(pathname: string): string {
  if (pathname === "/fr") return "/";
  return pathname.startsWith("/fr/") ? pathname.slice(3) : pathname;
}

const en = {
  skip: "Skip to main content",
  nav: {
    label: "Primary",
    projects: "Projects",
    about: "About",
    contact: "Contact",
    toNight: "Switch to night",
    toDay: "Switch to day",
    otherLang: "Version française",
    otherLangShort: "FR",
  },
  harbour: {
    title: "I build software and get it safely to port",
    who: "I’m Islem, a software, cloud and DevOps engineer from Tunisia. I graduate from ESPRIT in July 2027.",
    how: "Every container on this ship is a project I built. Pick one to open it.",
    scene: "A container ship at the quay. Each container carries the name of a project.",
    list: "Projects on board",
    read: "Read about it",
    back: "Back on board",
  },
  voyage: {
    title: "From my keyboard to production",
    skip: "Skip to my experience",
    scene: "A container follows a quay: a laptop, a workshop, a scanner, a ship with a canary on board, then a lighthouse.",
    steps: [
      { title: "I write the code", text: "The product comes first: its API, its data and the screens people use.", tools: "Java, Python, JavaScript, Spring Boot, FastAPI, Angular" },
      { title: "The pipeline builds and tests it", text: "Every push runs the tests, then packs the code into a container.", tools: "GitHub Actions, Jenkins, Docker" },
      { title: "It is scanned and signed", text: "Leaked secrets and known flaws show up here, and the image gets its signature.", tools: "Gitleaks, Trivy, Cosign" },
      { title: "A canary goes first", text: "A small share of the traffic tries the new version. If it fails, it comes back by itself.", tools: "Kubernetes, Argo CD, Argo Rollouts" },
      { title: "I keep watch", text: "Dashboards and alerts tell me something is wrong before users do.", tools: "Prometheus, Grafana, Loki, Alertmanager" },
    ],
  },
  lab: {
    title: "Break this release yourself",
    intro: "Each container carries a tenth of the traffic. Decide how buggy version 2 is, then release it.",
    failure: (n: number) => `Version 2 fails on ${n}% of requests`,
    release: "Release version 2",
    again: "Release it again",
    traffic: "Traffic on version 2",
    errors: "Errors measured",
    limit: "The limit is 5%",
    none: "none yet",
    scene: "A ship with ten containers. Blue ones run version 1, yellow ones run version 2.",
    stable: "Version 1 is serving everyone.",
    loading: (n: number) => `Loading version 2 onto ${n}% of the traffic.`,
    watching: (n: number) => `Version 2 now serves ${n}% of requests. Checking its errors.`,
    warning: "Too many errors. Checking once more before stopping.",
    aborted: "Stopped. The crane took version 2 back and everyone is on version 1.",
    promoted: "Version 2 is healthy and now serves everyone.",
    note: "A sped-up simulation that follows the release rules of the project. On the real EKS cluster, a release failing half of its requests was stopped automatically in 245 s and in 328 s.",
  },
  contact: {
    heading: "Looking for a six‑month internship from January 2027",
    body: "My final-year internship (PFE) in cloud, DevOps or platform engineering, in Europe, in Tunisia or remote. Email is the fastest way to reach me.",
    subject: "Hello Islem, about an opportunity",
    email: "Send an email",
    copy: "Copy address",
    copied: "Address copied",
    cv: "Download my CV",
  },
  about: {
    experience: "Where I have worked",
    seeProject: (name: string) => `See ${name}`,
    more: "More about my work",
    education: "Education",
    tools: "What I work with",
    languages: "Languages",
    basedIn: "Based in",
    lookingFor: "Looking for",
    lookingForValue: "A six-month PFE internship from January 2027, in Tunisia, in Europe or remote",
  },
  projects: {
    pageTitle: "Things I’ve built",
    filter: "Filter projects",
    kinds: { all: "All", cloud: "Cloud and platform", product: "Products", ai: "AI and data" },
    pageIntro:
      "Cloud platforms, delivery pipelines, and the products that run on them. Each one has a short case study.",
    back: "All projects",
    readSource: "Read the source",
    liveDemo: "Open live demo",
    stack: "Stack",
    next: "Next project",
    architecture: "Architecture",
    architectureLabel: (name: string) => `${name} architecture, left to right`,
    demo: "Demo",
    demoVideo: (name: string) => `${name} demo video`,
    videoIn: (lang: Lang): string => (lang === "fr" ? "In French" : "In English"),
    screenshots: "Screenshots",
    openImage: (alt: string) => `Open full size: ${alt}`,
    feedback: "Feedback loop",
    learned: "What I learned",
    nextSteps: "What I’d do next",
  },
  ships: {
    title: "How this site ships",
    intro:
      "The site is a small platform of its own: every change goes through the same gates I put on real services before anyone sees it.",
    lanes: [
      { title: "Change", nodes: ["Branch + pull request", "One commit per idea"] },
      { title: "Checks", nodes: ["TypeScript, strict", "ESLint", "Static build, 2 languages"] },
      { title: "Gates", nodes: ["No broken links", "Lighthouse budgets", "Accessibility ≥ 95"] },
      { title: "Release", nodes: ["Merge to main", "GitHub Pages deploy", "Static files, no server"] },
      { title: "Observe", nodes: ["Cookieless analytics", "Emails from readers"] },
    ],
    feedback: "a failed gate blocks the merge, so main is always deployable",
    note: "Checks run in GitHub Actions on every pull request; only main is published.",
    factsTitle: "Under the hood",
    facts: [
      ["Framework", "Next.js static export, React, plain CSS"],
      ["Hosting", "GitHub Pages: plain files, nothing to patch or scale"],
      ["The harbour", "three.js, drawn in your browser. Without a graphics card you get a still picture and the same content."],
      ["Languages", "English and French, every page"],
      ["Privacy", "No cookies, no tracking banner"],
    ] as [string, string][],
    source: "Read the source",
    link: "How this site ships",
  },
  notFound: {
    title: "This page was never deployed.",
    body: "The link may be outdated, or the address has a typo. Everything else is up and running.",
    home: "Back to home",
    projects: "See projects",
  },
  meta: {
    homeTitle: "Islem Rebhi, software, cloud and DevOps engineer",
    description:
      "Software, cloud and DevOps engineer, graduating from ESPRIT in 2027. GitOps platforms on Kubernetes: Terraform, Argo CD, GitHub Actions and observability with Prometheus and Grafana.",
    projectsTitle: "Projects",
    projectsDescription:
      "Cloud platforms, GitOps pipelines and full-stack products built by Islem Rebhi.",
    shipsTitle: "How this site ships",
    shipsDescription: "The checks and pipeline behind this portfolio: types, lint, links, Lighthouse budgets, then GitHub Pages.",
    aboutTitle: "About",
    aboutDescription:
      "Islem Rebhi, software, cloud and DevOps engineer graduating from ESPRIT in 2027: background, experience, education and tools.",
    ogTagline: "Software, cloud and DevOps engineer, graduating in 2027",
  },
};

export type Dictionary = typeof en;

const fr: Dictionary = {
  skip: "Aller au contenu principal",
  nav: {
    label: "Navigation principale",
    projects: "Projets",
    about: "À propos",
    contact: "Contact",
    toNight: "Passer à la nuit",
    toDay: "Passer au jour",
    otherLang: "English version",
    otherLangShort: "EN",
  },
  harbour: {
    title: "Je construis des logiciels et je les mène à bon port",
    who: "Je suis Islem, ingénieur logiciel, cloud et DevOps, de Tunisie. Je serai diplômé d’ESPRIT en juillet 2027.",
    how: "Chaque conteneur de ce navire est un projet que j’ai construit. Choisissez-en un pour l’ouvrir.",
    scene: "Un porte-conteneurs à quai. Chaque conteneur porte le nom d’un projet.",
    list: "Projets à bord",
    read: "Lire le projet",
    back: "Remettre à bord",
  },
  voyage: {
    title: "De mon clavier à la production",
    skip: "Aller à mon expérience",
    scene: "Un conteneur longe un quai : un ordinateur, un atelier, un scanner, un navire avec un canari à bord, puis un phare.",
    steps: [
      { title: "J’écris le code", text: "Le produit d’abord : son API, ses données et les écrans que les gens utilisent.", tools: "Java, Python, JavaScript, Spring Boot, FastAPI, Angular" },
      { title: "Le pipeline le construit et le teste", text: "Chaque push lance les tests, puis emballe le code dans un conteneur.", tools: "GitHub Actions, Jenkins, Docker" },
      { title: "Il est scanné et signé", text: "Les secrets exposés et les failles connues apparaissent ici, et l’image reçoit sa signature.", tools: "Gitleaks, Trivy, Cosign" },
      { title: "Un canari part en premier", text: "Une petite part du trafic essaie la nouvelle version. Si elle échoue, elle revient toute seule.", tools: "Kubernetes, Argo CD, Argo Rollouts" },
      { title: "Je continue de veiller", text: "Tableaux de bord et alertes me signalent un problème avant les utilisateurs.", tools: "Prometheus, Grafana, Loki, Alertmanager" },
    ],
  },
  lab: {
    title: "Cassez cette release vous-même",
    intro: "Chaque conteneur porte un dixième du trafic. Choisissez à quel point la version 2 est boguée, puis livrez-la.",
    failure: (n: number) => `La version 2 échoue sur ${n} % des requêtes`,
    release: "Livrer la version 2",
    again: "Livrer à nouveau",
    traffic: "Trafic sur la version 2",
    errors: "Erreurs mesurées",
    limit: "La limite est de 5 %",
    none: "aucune mesure",
    scene: "Un navire avec dix conteneurs. Les bleus portent la version 1, les jaunes la version 2.",
    stable: "La version 1 sert tout le monde.",
    loading: (n: number) => `Chargement de la version 2 sur ${n} % du trafic.`,
    watching: (n: number) => `La version 2 sert ${n} % des requêtes. Vérification des erreurs.`,
    warning: "Trop d’erreurs. Une dernière vérification avant d’arrêter.",
    aborted: "Arrêtée. La grue a repris la version 2 et tout le monde est sur la version 1.",
    promoted: "La version 2 est saine et sert maintenant tout le monde.",
    note: "Une simulation accélérée qui suit les règles de livraison du projet. Sur le vrai cluster EKS, une release en échec sur la moitié des requêtes a été arrêtée automatiquement en 245 s et en 328 s.",
  },
  contact: {
    heading: "Je cherche un stage de six mois à partir de janvier 2027",
    body: "Mon stage de fin d’études (PFE) en cloud, DevOps ou platform engineering, en Europe, en Tunisie ou à distance. L’e-mail est le plus rapide pour me joindre.",
    subject: "Bonjour Islem, à propos d’une opportunité",
    email: "Envoyer un e-mail",
    copy: "Copier l’adresse",
    copied: "Adresse copiée",
    cv: "Télécharger mon CV",
  },
  about: {
    experience: "Où j’ai travaillé",
    seeProject: (name: string) => `Voir ${name}`,
    more: "En savoir plus sur mon parcours",
    education: "Formation",
    tools: "Mes outils",
    languages: "Langues",
    basedIn: "Basé à",
    lookingFor: "Recherche",
    lookingForValue: "Un stage PFE de six mois à partir de janvier 2027, en Tunisie, en Europe ou à distance",
  },
  projects: {
    pageTitle: "Ce que j’ai construit",
    filter: "Filtrer les projets",
    kinds: { all: "Tous", cloud: "Cloud et plateforme", product: "Produits", ai: "IA et données" },
    pageIntro:
      "Des plateformes cloud, des pipelines de livraison et les produits qui tournent dessus. Chacun a sa courte étude de cas.",
    back: "Tous les projets",
    readSource: "Voir le code",
    liveDemo: "Voir la démo",
    stack: "Stack",
    next: "Projet suivant",
    architecture: "Architecture",
    architectureLabel: (name: string) => `Architecture de ${name}, de gauche à droite`,
    demo: "Démo",
    demoVideo: (name: string) => `Vidéo de démonstration de ${name}`,
    videoIn: (lang: Lang) => (lang === "fr" ? "En français" : "En anglais"),
    screenshots: "Captures d’écran",
    openImage: (alt: string) => `Agrandir : ${alt}`,
    feedback: "Boucle de retour",
    learned: "Ce que j’ai appris",
    nextSteps: "Ce que je ferais ensuite",
  },
  ships: {
    title: "Comment ce site est livré",
    intro:
      "Le site est une petite plateforme à part entière : chaque changement passe par les mêmes contrôles que je mets sur de vrais services avant que quiconque le voie.",
    lanes: [
      { title: "Changement", nodes: ["Branche + pull request", "Un commit par idée"] },
      { title: "Contrôles", nodes: ["TypeScript strict", "ESLint", "Build statique, 2 langues"] },
      { title: "Portes", nodes: ["Aucun lien cassé", "Budgets Lighthouse", "Accessibilité ≥ 95"] },
      { title: "Mise en ligne", nodes: ["Fusion dans main", "Déploiement GitHub Pages", "Fichiers statiques, sans serveur"] },
      { title: "Observer", nodes: ["Analytics sans cookies", "E-mails des lecteurs"] },
    ],
    feedback: "une porte en échec bloque la fusion, donc main est toujours déployable",
    note: "Les contrôles tournent dans GitHub Actions à chaque pull request ; seule main est publiée.",
    factsTitle: "Sous le capot",
    facts: [
      ["Framework", "Next.js en export statique, React, CSS simple"],
      ["Hébergement", "GitHub Pages : des fichiers simples, rien à patcher ni à dimensionner"],
      ["Le port", "three.js, dessiné dans votre navigateur. Sans carte graphique, une image fixe le remplace et le contenu reste le même."],
      ["Langues", "Anglais et français, sur chaque page"],
      ["Vie privée", "Pas de cookies, pas de bandeau de suivi"],
    ] as [string, string][],
    source: "Lire le code source",
    link: "Comment ce site est livré",
  },
  notFound: {
    title: "Cette page n’a jamais été déployée.",
    body: "Le lien est peut-être obsolète, ou l’adresse contient une faute. Tout le reste fonctionne.",
    home: "Retour à l’accueil",
    projects: "Voir les projets",
  },
  meta: {
    homeTitle: "Islem Rebhi, ingénieur logiciel, cloud et DevOps",
    description:
      "Ingénieur logiciel, cloud et DevOps, futur diplômé d’ESPRIT (2027). Plateformes GitOps sur Kubernetes avec Terraform, Argo CD, GitHub Actions, et observabilité avec Prometheus et Grafana.",
    projectsTitle: "Projets",
    projectsDescription:
      "Plateformes cloud, pipelines GitOps et produits full-stack réalisés par Islem Rebhi.",
    shipsTitle: "Comment ce site est livré",
    shipsDescription: "Les contrôles et le pipeline derrière ce portfolio : types, lint, liens, budgets Lighthouse, puis GitHub Pages.",
    aboutTitle: "À propos",
    aboutDescription:
      "Islem Rebhi, ingénieur logiciel, cloud et DevOps, futur diplômé d’ESPRIT (2027) : parcours, expérience, formation et outils.",
    ogTagline: "Ingénieur logiciel, cloud et DevOps, futur diplômé (2027)",
  },
};

const DICTIONARIES: Record<Lang, Dictionary> = { en, fr };

export function getDictionary(lang: Lang): Dictionary {
  return DICTIONARIES[lang];
}
