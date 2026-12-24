import type { Metadata } from "next";
import type { ReactNode } from "react";

const title = "Résumé — Manny McGrail";
const description = "Emmanuel (Manny) McGrail: experience, projects, and education. Computer science and data science at the University of Pittsburgh.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/resume", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
