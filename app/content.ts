import type { CourseId } from "./components/course-drawings";
import type { Lang } from "./components/lang";

/* ── experience ── */
export const experience: {
  period: string;
  org: string;
  /** Where the organization lives online, if it is worth a link. */
  href?: string;
  /** `highlight` is the one line shown before the entry is opened. */
  en: { role: string; highlight: string; bullets: string[] };
  fr: { role: string; highlight: string; bullets: string[] };
}[] = [
  {
    period: "Nov 2026 – Present",
    org: "OpenForge Foundation",
    href: "https://github.com/OpenForge-Foundation",
    en: {
      role: "Co-founder",
      highlight: "An open-source organization I started with a friend. Our first two projects are probforge and physicsforge.",
      bullets: [
        "Started it to give the open-source tools we build a home of their own.",
        "Moved in probforge, our GPU probability library, which used to be called fastdist.",
        "Building physicsforge next: the laws of physics in C++, callable from Python.",
      ],
    },
    fr: {
      role: "Cofondateur",
      highlight: "Une organisation open source, lancée à deux. Nos premiers projets : probforge et physicsforge.",
      bullets: [
        "Nous l’avons lancée pour que nos outils open source aient un toit bien à eux.",
        "Premier arrivé : probforge, notre bibliothèque de probabilités sur GPU, anciennement fastdist.",
        "Prochain chantier : physicsforge, les lois de la physique en C++, accessibles depuis Python.",
      ],
    },
  },
  {
    period: "Aug 2026 – Present",
    org: "Pitt School of Computing",
    en: {
      role: "Undergraduate Researcher, Computer Vision",
      highlight: "Can a model like CLIP recognize a record label from its album covers? I’m finding out, with 8,783 albums from 24 labels.",
      bullets: [
        "Asking whether vision-language models such as OpenAI’s CLIP really pick up on a label’s visual identity, or just on the genre, the decade, or the one designer a label kept hiring.",
        "Built the dataset from open sources: 8,783 albums from 24 labels on MusicBrainz, with covers from the Cover Art Archive and descriptions from Wikipedia.",
        "Comparing CLIP and generative models like Qwen2.5-VL against shuffled-label baselines, with label names masked in every text so a model can’t just read the answer.",
      ],
    },
    fr: {
      role: "Étudiant-chercheur, vision par ordinateur",
      highlight: "Un modèle comme CLIP peut-il reconnaître un label à ses pochettes d’album ? Je le teste sur 8 783 albums de 24 labels.",
      bullets: [
        "Des modèles vision-langage comme CLIP, d’OpenAI, saisissent-ils vraiment l’identité visuelle d’un label, ou seulement le genre, la décennie ou le graphiste attitré de la maison ?",
        "J’ai monté le jeu de données à partir de sources ouvertes : 8 783 albums de 24 labels répertoriés sur MusicBrainz, avec les pochettes du Cover Art Archive et des descriptions tirées de Wikipédia.",
        "Je compare CLIP et des modèles génératifs comme Qwen2.5-VL à des références où les labels sont mélangés au hasard. Les noms de labels sont masqués dans tous les textes, pour qu’un modèle ne puisse pas simplement lire la réponse.",
      ],
    },
  },
  {
    period: "May 2025 – Aug 2025 · May 2026 – Aug 2026",
    org: "Bank of New York (BNY)",
    en: {
      role: "Engineering Intern",
      highlight: "Two summers: $1.7M saved, reconciliation running 8x faster, and a team of interns to lead on an SLA monitoring dashboard.",
      bullets: [
        "Led a team of interns who designed and built an SLA monitoring dashboard for thousands of daily file deliveries, with a configurable rules engine and an API behind it. I was picked to lead because I knew the system and had already worked on the team.",
        "Wrote a reprocessing algorithm with Spring and Kafka that automatically recovers failed messages in the enrichment pipeline, which made the system more reliable.",
        "Optimized reconciliation workflows, saving $1.7M and making them 8x faster.",
        "Moved legacy data zones onto a new strategic architecture, so risk analysis teams can get to the data more easily.",
      ],
    },
    fr: {
      role: "Stagiaire en ingénierie",
      highlight: "Deux étés : 1,7 M$ d’économies, un rapprochement de données 8 fois plus rapide et une équipe de stagiaires à diriger pour créer un tableau de bord de suivi des SLA.",
      bullets: [
        "J’ai dirigé une équipe de stagiaires qui a conçu et créé un tableau de bord de suivi des niveaux de service (SLA) pour des milliers de livraisons de fichiers par jour, avec un moteur de règles configurable et une API derrière. On m’a confié l’équipe parce que je connaissais bien le système et que j’y avais déjà travaillé.",
        "J’ai écrit, avec Spring et Kafka, un algorithme qui retraite automatiquement les messages en échec du pipeline d’enrichissement. Le système y a gagné en fiabilité.",
        "J’ai optimisé les processus de rapprochement de données : 1,7 M$ d’économies et un temps de traitement divisé par 8.",
        "J’ai migré d’anciennes zones de données vers une nouvelle architecture, pour que les équipes d’analyse de risque accèdent plus facilement aux données.",
      ],
    },
  },
  {
    period: "Sept 2024 – Dec 2025",
    org: "University of Pittsburgh Athletics",
    en: {
      role: "Data Engineering Intern",
      highlight: "A pipeline that grades performance data for thousands of divers, and a tool that lets people query a database without writing SQL.",
      bullets: [
        "Built the diving team’s data pipeline on AWS Lambda. It processes and grades performance data for thousands of divers, to track how Pitt’s athletes improve over time.",
        "Added position-specific metrics to the football recruiting pipelines, and built Power BI dashboards for donors with the business teams.",
        "Built and deployed an LLM-powered text-to-SQL tool, so people who don’t write SQL can still get to the data.",
      ],
    },
    fr: {
      role: "Stagiaire en ingénierie de données",
      highlight: "Un pipeline qui note les performances de milliers de plongeurs, et un outil pour interroger une base de données sans écrire de SQL.",
      bullets: [
        "J’ai créé le pipeline de données de l’équipe de plongeon sur AWS Lambda. Il traite et note les performances de milliers de plongeurs, pour suivre la progression des athlètes de Pitt.",
        "J’ai ajouté des indicateurs par poste aux pipelines de recrutement du football américain et créé, avec les équipes métier, des tableaux de bord Power BI pour les donateurs.",
        "J’ai développé et déployé un outil texte-vers-SQL propulsé par un LLM : même sans connaître le SQL, on peut accéder aux données.",
      ],
    },
  },
  {
    period: "Sept 2024 – June 2025",
    org: "Pitt School of Computing",
    en: {
      role: "Undergraduate Researcher, NLP & AI",
      highlight: "Conversational AI for smart home devices, built with PhD students and faculty.",
      bullets: [
        "Worked with PhD students and faculty on LLM-powered conversation for smart home devices.",
        "Connected ChatGPT to the Alexa API with Python and Node.js, so the assistant could do more and was easier to use.",
        "Studied how different communities use AI in their homes, and presented the findings to faculty.",
      ],
    },
    fr: {
      role: "Étudiant-chercheur, TAL et IA",
      highlight: "Une IA conversationnelle pour la maison connectée, développée avec des doctorants et des professeurs.",
      bullets: [
        "J’ai travaillé avec des doctorants et des professeurs sur une IA conversationnelle à base de LLM pour les appareils de la maison connectée.",
        "J’ai relié ChatGPT à l’API d’Alexa avec Python et Node.js, pour rendre l’assistant plus complet et plus facile à utiliser.",
        "J’ai étudié la façon dont différentes communautés utilisent l’IA à la maison, puis présenté les résultats aux professeurs.",
      ],
    },
  },
];

const FRENCH: Record<string, string> = {
  Jan: "janv.", Feb: "févr.", Mar: "mars", Apr: "avr.", May: "mai", June: "juin", July: "juill.",
  Aug: "août", Sept: "sept.", Oct: "oct.", Nov: "nov.", Dec: "déc.", Present: "aujourd’hui",
};

/** An entry's date ranges, one per stay, in the reader's language. */
export function ranges(period: string, lang: Lang): string[] {
  const text = lang === "fr" ? period.replace(/[A-Z][a-z]+/g, (word) => FRENCH[word] ?? word) : period;
  return text.split(" · ");
}

/* ── projects ── */
/** English speakers say Manny, French speakers say Emmanuel. */
export const NAME: Record<Lang, string> = { en: "Manny McGrail", fr: "Emmanuel McGrail" };

export const OPENFORGE = "https://github.com/OpenForge-Foundation";

type Text = { en: string; fr: string };
export type Project = {
  name: string;
  tech: string;
  href: string;
  /** Timeline as stated on the résumé PDF; omitted where the résumé doesn't list one. */
  dates?: Text;
  /** One line for the homepage index. */
  summary: Text;
  en: string;
  fr: string;
  links?: { label: Text; href: string }[];
};

const openforge = { label: { en: "OpenForge", fr: "OpenForge" }, href: OPENFORGE };

export const projects: Project[] = [
  {
    name: "STEVE",
    summary: {
      en: "Generates a whole Minecraft chunk in one pass. Its dataset has 6,000+ downloads on Hugging Face.",
      fr: "Génère un chunk Minecraft entier en un seul passage. Ses données comptent plus de 6 000 téléchargements sur Hugging Face.",
    },
    tech: "Java · Python · PyTorch · ONNX · SpigotAPI",
    href: "https://github.com/ghosteau/generative-terrain",
    dates: { en: "June 2025 – Present", fr: "Juin 2025 – aujourd’hui" },
    en: "Short for Spatial Terrain Engineering & Voxel Embedding. It’s a conditional VAE that generates complete 16 × 384 × 16 Minecraft chunks in a single pass, right inside the game as a plugin. Its 4.6M-parameter U-Net learned from roughly 200M voxels across 22 biomes, and a small FiLM layer lets you teach it new terrain styles without retraining the whole model. The dataset is open too: 2,040 chunks, exported block by block.",
    fr: "Le nom vient de Spatial Terrain Engineering & Voxel Embedding. C’est un VAE conditionnel qui génère des chunks Minecraft complets, de 16 × 384 × 16, en un seul passage, directement dans le jeu sous forme de plugin. Son U-Net de 4,6 millions de paramètres a appris sur environ 200 millions de voxels répartis dans 22 biomes, et une petite couche FiLM permet de lui apprendre de nouveaux styles de terrain sans réentraîner tout le modèle. Les données sont ouvertes, elles aussi : 2 040 chunks, exportés bloc par bloc.",
    links: [
      { label: { en: "Model", fr: "Modèle" }, href: "https://huggingface.co/ghosteau/STEVE-1" },
      { label: { en: "Dataset", fr: "Données" }, href: "https://huggingface.co/datasets/ghosteau/minecraft-chunks" },
    ],
  },
  {
    name: "Embeddings Visualizer",
    summary: {
      en: "See how a language model arranges its vocabulary, up to 6,000 tokens at a time in 3D.",
      fr: "Voir en 3D comment un modèle de langage organise son vocabulaire, jusqu’à 6 000 tokens à la fois.",
    },
    tech: "Python · FastAPI · React · TypeScript · Three.js · UMAP",
    href: "https://github.com/ghosteau/embeddings-visualizer",
    en: "A web app for looking inside transformer models. Pick GPT-2, BERT, RoBERTa, or a Hugging Face model of your own, and it lays out up to 6,000 tokens in 3D with UMAP. You can search for a token, find its nearest neighbors, compare pairs, and export it all as JSON. FastAPI and a cache do the work in back; React and Three.js draw it in front.",
    fr: "Une application web pour regarder à l’intérieur des Transformers. Choisissez GPT-2, BERT, RoBERTa ou un autre modèle de Hugging Face, et jusqu’à 6 000 tokens se placent en 3D grâce à UMAP. Vous pouvez chercher un token, trouver ses plus proches voisins, comparer des paires et tout exporter en JSON. FastAPI et un cache travaillent côté serveur ; React et Three.js dessinent côté client.",
  },
  {
    name: "probforge",
    summary: {
      en: "Probability distributions on the GPU, called from Python. About 2.5x faster than standard libraries.",
      fr: "Des lois de probabilité calculées sur GPU et appelées depuis Python. Environ 2,5 fois plus rapide que les bibliothèques standard.",
    },
    tech: "C++ · CUDA · PyBind11 · Python",
    href: "https://github.com/OpenForge-Foundation/probforge",
    dates: { en: "Dec 2025 – Present", fr: "Déc. 2025 – aujourd’hui" },
    en: "A probability and statistics library written in C++ and CUDA, with a Python API on top. It covers twelve distributions so far, and running them on the GPU makes it about 2.5x faster than standard libraries. You may have seen it as fastdist; it’s now part of OpenForge.",
    fr: "Une bibliothèque de probabilités et de statistiques écrite en C++ et en CUDA, avec une API Python par-dessus. Elle couvre douze lois pour l’instant, et le calcul sur GPU la rend environ 2,5 fois plus rapide que les bibliothèques standard. Vous l’avez peut-être connue sous le nom de fastdist ; elle fait maintenant partie d’OpenForge.",
    links: [openforge],
  },
  {
    name: "physicsforge",
    summary: {
      en: "The laws of physics in C++, callable from Python. Brand new, and still taking shape.",
      fr: "Les lois de la physique en C++, accessibles depuis Python. Tout nouveau, et encore en chantier.",
    },
    tech: "C++20 · Python · NumPy",
    href: "https://github.com/OpenForge-Foundation/physicsforge",
    dates: { en: "Nov 2026 – Present", fr: "Nov. 2026 – aujourd’hui" },
    en: "The younger sibling of probforge. It’s going to cover mechanics, electromagnetism, thermodynamics, quantum, and relativity, along with the numerical methods you need to use them. Everything is in SI units, and an impossible input raises an error instead of returning a wrong answer. The first version is still in progress.",
    fr: "La petite sœur de probforge. Au programme : la mécanique, l’électromagnétisme, la thermodynamique, la physique quantique et la relativité, avec les méthodes numériques qui vont avec. Tout est en unités SI, et une valeur impossible déclenche une erreur plutôt qu’un mauvais résultat. La première version est encore en chantier.",
    links: [openforge],
  },
  {
    name: "PittAPI",
    summary: {
      en: "An open-source way to get at Pitt’s data, with 100+ GitHub stars. I built its study room reservations.",
      fr: "Un accès open source aux données de Pitt, avec plus de 100 étoiles sur GitHub. J’y ai créé la réservation de salles d’étude.",
    },
    tech: "Python · BeautifulSoup · Requests",
    href: "https://github.com/pittcsc/PittAPI",
    dates: { en: "May 2024 – Present", fr: "Mai 2024 – aujourd’hui" },
    en: "A Python library for Pitt’s course, dining, library, and shuttle data, used by apps for Pitt students. I added study room reservations from start to finish: checking what’s free, booking a room, and canceling.",
    fr: "Une bibliothèque Python qui donne accès aux cours, aux restaurants, aux bibliothèques et aux navettes de Pitt, et qui sert à des applications destinées aux étudiants. J’y ai ajouté la réservation de salles d’étude, de A à Z : voir les disponibilités, réserver, annuler.",
  },
];

/* ── coursework ── each class has a drawing in course-drawings.ts. `ensea`
   marks the ones taken in Cergy; the rest are at Pitt. No dates on any. */
export const courses: Record<CourseId, { en: string; fr: string; ensea?: boolean }> = {
  "deep-learning": { en: "Deep Learning", fr: "Apprentissage profond" },
  "computer-vision": { en: "Computer Vision", fr: "Vision par ordinateur" },
  "big-data": { en: "AI & Big Data", fr: "IA et mégadonnées", ensea: true },
  "linear-algebra": { en: "Linear Algebra", fr: "Algèbre linéaire" },
  "differential-equations": { en: "Differential Equations", fr: "Équations différentielles" },
  optimization: { en: "Optimization", fr: "Optimisation" },
  probability: { en: "Probability", fr: "Probabilités" },
  statistics: { en: "Statistics", fr: "Statistiques" },
  signals: { en: "Signals & Systems", fr: "Signaux et systèmes", ensea: true },
  physics: { en: "Physics", fr: "Physique" },
  algorithms: { en: "Algorithms & Data Structures", fr: "Algorithmes et structures de données" },
  "formal-methods": { en: "Formal Methods", fr: "Méthodes formelles" },
  "systems-software": { en: "Systems Software", fr: "Programmation système" },
  "computer-organization": { en: "Computer Organization & Assembly", fr: "Architecture des ordinateurs et assembleur" },
  "operating-systems": { en: "Operating Systems", fr: "Systèmes d’exploitation", ensea: true },
  microprocessors: { en: "Microprocessors", fr: "Microprocesseurs", ensea: true },
  cryptography: { en: "Cryptography & Network Security", fr: "Cryptographie et sécurité des réseaux" },
  "mathematical-statistics": { en: "Mathematical Statistics", fr: "Statistique mathématique" },
  "data-science": { en: "Data Science", fr: "Science des données" },
  "team-project": { en: "Team Project Design", fr: "Projet en équipe" },
};

export const courseGroups: { accent: string; en: string; fr: string; courses: CourseId[] }[] = [
  { accent: "violet", en: "Models & data", fr: "Modèles et données", courses: ["deep-learning", "computer-vision", "big-data", "data-science"] },
  { accent: "gold", en: "Math & physics", fr: "Maths et physique", courses: ["linear-algebra", "differential-equations", "optimization", "probability", "statistics", "mathematical-statistics", "signals", "physics"] },
  { accent: "blue", en: "Computer science", fr: "Informatique", courses: ["algorithms", "cryptography", "formal-methods", "systems-software", "computer-organization", "operating-systems", "microprocessors", "team-project"] },
];

/* ── tools ── a one in the matrix means the project's own code, the résumé or
   Manny says the tool was used there. The rest go in `otherTools`. BNY work is
   under NDA: tool names only, never what they were for. */
export const toolPlaces = [
  { id: "clip", accent: "rose", en: "Album cover research", fr: "Pochettes d’albums" },
  { id: "embeddings", accent: "violet", en: "Embeddings Visualizer", fr: "Embeddings Visualizer" },
  { id: "steve", accent: "green", en: "STEVE", fr: "STEVE" },
  { id: "physicsforge", accent: "blue", en: "physicsforge", fr: "physicsforge" },
  { id: "probforge", accent: "ember", en: "probforge", fr: "probforge" },
  { id: "pittapi", accent: "gold", en: "PittAPI", fr: "PittAPI" },
  { id: "athletics", accent: "teal", en: "Pitt Athletics", fr: "Pitt Athletics" },
  { id: "bny", accent: "teal", en: "BNY", fr: "BNY" },
  { id: "vr", accent: "teal", en: "VR research", fr: "Recherche en RV" },
  { id: "classes", accent: "teal", en: "Classes", fr: "Cours" },
] as const;
type ToolPlace = (typeof toolPlaces)[number]["id"];

export const toolMatrix: { name: string; fr?: string; places: ToolPlace[] }[] = [
  { name: "Python", places: ["clip", "embeddings", "steve", "physicsforge", "probforge", "pittapi", "athletics"] },
  { name: "NumPy", places: ["clip", "embeddings", "steve", "physicsforge", "probforge", "athletics"] },
  { name: "PyTorch", places: ["clip", "embeddings", "steve"] },
  { name: "Transformers", places: ["clip", "embeddings"] },
  { name: "scikit-learn", places: ["clip", "embeddings"] },
  { name: "Pandas", places: ["clip", "steve", "athletics"] },
  { name: "SciPy", places: ["athletics"] },
  { name: "ONNX Runtime", places: ["steve"] },
  { name: "C++", places: ["physicsforge", "probforge"] },
  { name: "CUDA", places: ["probforge"] },
  { name: "Java", places: ["steve", "bny"] },
  { name: "SQL", places: ["athletics", "bny"] },
  { name: "AWS", places: ["athletics"] },
  { name: "Snowflake", places: ["athletics"] },
  { name: "Spring", places: ["bny"] },
  { name: "Kafka", places: ["bny"] },
  { name: "C#", places: ["vr"] },
  { name: "R", places: ["classes"] },
  { name: "C", places: ["classes"] },
  { name: "Assembly", fr: "Assembleur", places: ["classes"] },
];
export const otherTools = ["LaTeX", "Spark"];

/* ── awards ── `petals` picks the rosette (components/awards.tsx). */
export const awards: { en: string; fr: string; note?: Partial<Record<Lang, string>>; petals: number; accent: string }[] = [
  { en: "Dean’s List", fr: "Dean’s List", note: { fr: "Liste d’honneur du doyen" }, petals: 8, accent: "gold" },
  { en: "French Dedication Award", fr: "French Dedication Award", petals: 3, accent: "rose" },
  { en: "EU Economic Project Award", fr: "EU Economic Project Award", petals: 12, accent: "blue" }, // the EU flag has twelve stars
  { en: "All-Academic Athlete", fr: "All-Academic Athlete", note: { en: "High school, 2022 and 2023", fr: "École secondaire, 2022 et 2023" }, petals: 5, accent: "green" },
];

/* ── VR research, shown after the jobs on the homepage ── */
export const vr = {
  en: {
    role: "VR Research",
    period: "Summer 2024",
    highlight: "How different ways of moving through virtual reality change the experience.",
    body: "The question was how the way you move around in virtual reality changes the experience. I built and optimized the Unity environments and wrote the C# scripts behind the study.",
  },
  fr: {
    role: "Recherche en réalité virtuelle",
    period: "Été 2024",
    highlight: "Comment la façon de se déplacer en réalité virtuelle change l’expérience.",
    body: "La question : en quoi la façon de se déplacer en réalité virtuelle change-t-elle l’expérience ? J’ai créé et optimisé les environnements Unity et écrit les scripts C# de l’étude.",
  },
};

/* ── favorite games (original pixel homages, mapped by key) ── */
export const games: { key: string; label: string }[] = [
  { key: "minecraft", label: "Minecraft" },
  { key: "elderscrolls", label: "Skyrim · Oblivion" },
  { key: "pokemon", label: "Pokémon" },
  { key: "zelda", label: "Zelda" },
  { key: "mario", label: "Mario" },
  { key: "sonic", label: "Sonic" },
];

export const SPOTIFY_ALBUM_ID = "05v0il6BwD1Pge2k69NQVa";

/* ── newsletter ──
   Leave `provider` null until a list exists: the signup block then says the
   newsletter is coming and points to RSS instead of showing a form that
   goes nowhere. To launch, set one of:
     { provider: "substack",   handle: "yourname" }  → yourname.substack.com
     { provider: "buttondown", handle: "yourname" }  → buttondown.com/yourname
   Buttondown posts a form, so also allow it under `form-action` in
   next.config.ts, or the browser will block the signup. */
export const newsletter: { provider: "substack" | "buttondown" | null; handle: string } = {
  provider: "substack",
  handle: "emmanuelmcgrail",
};

/* ── video ──
   Null until the channel exists; the /watch page shows "coming soon". */
export const youtubeChannel: string | null = null;
