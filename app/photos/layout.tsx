import type { Metadata } from "next";
import type { ReactNode } from "react";

const title = "Photos — Manny McGrail";
const description = "Photos from places I’ve lived and trips I’ve taken.";

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, url: "/photos", images: ["/og.png"] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
};

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
