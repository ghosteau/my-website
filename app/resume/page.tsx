"use client";

import type { ReactNode } from "react";
import { Arrow } from "../components/arrow";
import { Awards } from "../components/awards";
import { Courses } from "../components/courses";
import { SiteFooter } from "../components/footer";
import { useLang } from "../components/lang";
import { SiteNav } from "../components/nav";
import { ToolsMatrix } from "../components/tools-matrix";
import { experience, projects, ranges } from "../content";

const copy = {
  en: {
    source: "Source",
    title: "Emmanuel McGrail",
    summary:
      "I’m finishing degrees in data science and computer science at the University of Pittsburgh, with a minor in French, and I graduate in spring 2027. So far I’ve spent two summers engineering at BNY, built data tools for Pitt Athletics, and done AI research as an undergraduate. What draws me in most is theory: what models learn, why it works, and the math underneath.",
    download: "Download PDF",
    experience: "Experience",
    projects: "Selected projects",
    education: "Education",
    coursework: "Coursework",
    toolkit: "Tools I use",
    recognition: "Awards",
    schools: [
      {
        name: "University of Pittsburgh",
        degree: "B.S. Data Science · B.S. Computer Science · Minor in French",
        meta: "Pittsburgh, PA · GPA 3.76 · Spring 2027",
        note: "Next, I’m planning on a master’s in computer science or a related field.",
      },
      {
        name: "ENSEA",
        degree: "Engineering semester abroad",
        meta: "Cergy, France · Spring 2026",
      },
    ],
  },
  fr: {
    source: "Code source",
    title: "Emmanuel McGrail",
    summary:
      "Je termine des études en science des données et en informatique à l’Université de Pittsburgh, avec une mineure en français, et j’obtiens mon diplôme au printemps 2027. Jusqu’ici, j’ai passé deux étés en ingénierie chez BNY, créé des outils de données pour Pitt Athletics et fait de la recherche en IA au premier cycle. Ce qui m’attire le plus, c’est la théorie : ce que les modèles apprennent, pourquoi ça marche et les maths qu’il y a dessous.",
    download: "Télécharger le PDF",
    experience: "Expérience",
    projects: "Projets choisis",
    education: "Formation",
    coursework: "Cours",
    toolkit: "Mes outils",
    recognition: "Distinctions",
    schools: [
      {
        name: "Université de Pittsburgh",
        degree: "B.S. en science des données · B.S. en informatique · Mineure en français",
        meta: "Pittsburgh, Pennsylvanie · Moyenne (GPA) de 3,76 · Printemps 2027",
        note: "Je prévois ensuite une maîtrise en informatique ou dans un domaine voisin.",
      },
      {
        name: "ENSEA",
        degree: "Semestre d’échange en ingénierie",
        meta: "Cergy, France · Printemps 2026",
      },
    ],
  },
};

function ResumeSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2 className="section-title">{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  );
}

const profiles = [
  ["GitHub", "https://github.com/ghosteau"],
  ["LinkedIn", "https://www.linkedin.com/in/manny-mcgrail/"],
  ["Hugging Face", "https://huggingface.co/ghosteau"],
  ["Substack", "https://emmanuelmcgrail.substack.com"],
];

export default function Resume() {
  const [lang] = useLang();
  const c = copy[lang];

  return (
    <main className="site-canvas">
      <SiteNav />
      <article className="content-rail page page-enter">
        <header className="page-head">
          <h1>{c.title}</h1>
          <p>{c.summary}</p>
          <div className="hero-actions">
            <a href="/resume.pdf" download className="button button--solid">{c.download} <Arrow dir="down" /></a>
            <span className="links">
              {profiles.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
            </span>
          </div>
        </header>

        <ResumeSection title={c.experience}>
          {experience.map((item) => (
            <div key={item.org + item.period} className="resume-item">
              <header>
                <h3>{item[lang].role}</h3>
                <span className="index-year">{ranges(item.period, lang).join(", ")}</span>
              </header>
              <p className="where">{item.href ? <a className="text-link" href={item.href} target="_blank" rel="noopener noreferrer">{item.org} <Arrow /></a> : item.org}</p>
              <ul className="bullets">{item[lang].bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title={c.projects}>
          {projects.map((project) => (
            <div key={project.name} className="resume-item">
              <header>
                <h3>{project.name}</h3>
                {project.dates && <span className="index-year">{project.dates[lang]}</span>}
              </header>
              <p className="where">{project.tech}</p>
              <p>{project[lang]}</p>
              <div className="links">
                <a href={project.href} target="_blank" rel="noopener noreferrer">{c.source} <Arrow /></a>
                {project.links?.map((link) => <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label[lang]} <Arrow /></a>)}
              </div>
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title={c.education}>
          {c.schools.map((school) => (
            <div key={school.name} className="resume-item">
              <h3>{school.name}</h3>
              <p className="where">{school.meta}</p>
              <p>{school.degree}</p>
              {"note" in school && <p>{school.note}</p>}
            </div>
          ))}
        </ResumeSection>

        <ResumeSection title={c.coursework}><Courses lang={lang} /></ResumeSection>
        <ResumeSection title={c.toolkit}><ToolsMatrix lang={lang} /></ResumeSection>
        <ResumeSection title={c.recognition}><Awards lang={lang} /></ResumeSection>
      </article>
      <SiteFooter lang={lang} />
    </main>
  );
}
