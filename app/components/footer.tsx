import { NAME, OPENFORGE } from "../content";
import type { Lang } from "./lang";

const links = [
  ["GitHub", "https://github.com/ghosteau"],
  ["OpenForge", OPENFORGE],
  ["LinkedIn", "https://www.linkedin.com/in/manny-mcgrail/"],
  ["Hugging Face", "https://huggingface.co/ghosteau"],
  ["Substack", "https://emmanuelmcgrail.substack.com"],
  ["RSS", "/feed.xml"],
];

export function SiteFooter({ lang }: { lang: Lang }) {
  return (
    <footer className="site-footer">
      <p>{NAME[lang]}, Pittsburgh</p>
      <nav aria-label={lang === "en" ? "Elsewhere" : "Ailleurs"}>
        {links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
      </nav>
    </footer>
  );
}
