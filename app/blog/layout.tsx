import type { Metadata } from "next";
import type { ReactNode } from "react";

const title = "Writing — Manny McGrail";
const description = "Essays on AI, engineering, and ideas I keep coming back to, in English and French.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/blog", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
