/* The essay index. Each entry pairs with content/essays/<slug>.mdx, which
   holds the essay body. To publish a new essay:
     1. write content/essays/<slug>.mdx
     2. add an entry here (newest first)
   The page at /blog/<slug>, the /blog listing, the homepage, and the RSS
   feed at /feed.xml all read from this list. */

type Lang = "en" | "fr";
type PostCopy = { title: string; sub: string; blurb: string };

export type Post = {
  slug: string;
  href: string;
  /** ISO date, used for RSS pubDate and article metadata. */
  published: string;
  date: Record<Lang, string>;
  /** The language the essay itself is written in. */
  postLang: Lang;
  tags: string[];
  en: PostCopy;
  fr: PostCopy;
};

const entries: Omit<Post, "href">[] = [
  {
    slug: "embouteillages-une-lecture-dinformaticien",
    published: "2026-12-10",
    date: { en: "December 10, 2026", fr: "Le 10 décembre 2026" },
    postLang: "fr",
    tags: ["essai", "graphes", "théorie des jeux"],
    en: {
      title: "Embouteillages : une lecture d’informaticien",
      sub: "Why adding a road can slow everyone down, and what Québec City is trying instead",
      blurb:
        "My daily drive on Route 65 led me to Braess’s paradox: why a new road can make traffic worse for everyone, a worked example with 4,000 cars, and Google’s Project Green Light in Québec City.",
    },
    fr: {
      title: "Embouteillages : une lecture d’informaticien",
      sub: "Pourquoi ajouter une route peut ralentir tout le monde, et ce que Québec essaie à la place",
      blurb:
        "Mon trajet quotidien sur la route 65 m’a mené au paradoxe de Braess : pourquoi une nouvelle route peut ralentir tout le monde, un exemple chiffré avec 4 000 voitures et le Project Green Light de Google à Québec.",
    },
  },
  {
    slug: "ia-un-an-plus-tard",
    published: "2026-08-01",
    date: { en: "August 1, 2026", fr: "Le 1er août 2026" },
    postLang: "fr",
    tags: ["essai", "IA", "industrie"],
    en: {
      title: "L’intelligence artificielle, un an plus tard",
      sub: "Efficiency, tokens, and the global race",
      blurb:
        "A year on from my first essay on AI: why efficiency and token cost now drive the industry, where Claude and OpenAI stand, and how China reshaped the race.",
    },
    fr: {
      title: "L’intelligence artificielle, un an plus tard",
      sub: "Efficacité, jetons et la course mondiale",
      blurb:
        "Un an après mon premier essai sur l’IA : pourquoi l’efficacité et le coût des jetons dominent désormais l’industrie, où en sont Claude et OpenAI et comment la Chine a redessiné la course.",
    },
  },
  {
    slug: "generative-ai",
    published: "2025-04-09",
    date: { en: "April 9, 2025", fr: "Le 9 avril 2025" },
    postLang: "en",
    tags: ["essay", "AI", "deep learning"],
    en: {
      title: "The Vast World of Generative Artificial Intelligence",
      sub: "The ascent of deep learning and its effects",
      blurb:
        "How modern generative models work, from the earliest deep networks of 1965 to transformers, and the social and ethical questions that come with them.",
    },
    fr: {
      title: "The Vast World of Generative Artificial Intelligence",
      sub: "L’essor de l’apprentissage profond et ses effets",
      blurb:
        "Comment fonctionnent les modèles génératifs d’aujourd’hui, des premiers réseaux profonds de 1965 aux Transformers, et les questions sociales et éthiques qu’ils soulèvent.",
    },
  },
];

export const posts: Post[] = entries.map((entry) => ({ ...entry, href: `/blog/${entry.slug}` }));

export function getPost(slug: string): Post | undefined {
  return posts.find((post) => post.slug === slug);
}

/** Marks an essay title for the list → essay title glide. The list items
 *  only carry the slug; app/components/page-transitions.tsx names the one
 *  inside the clicked link, so titles elsewhere never fly across the page.
 *  The essay heading is named up front, since it's always the destination. */
export function titleTransition(slug: string, destination = false) {
  return destination
    ? { "data-post-title": slug, style: { viewTransitionName: `post-${slug}` } }
    : { "data-post-title": slug };
}
