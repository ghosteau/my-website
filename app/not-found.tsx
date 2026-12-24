import type { Metadata } from "next";
import { Lost } from "./components/lost";

export const metadata: Metadata = {
  title: "Page not found — Manny McGrail",
  description: "There’s nothing at this address.",
};

/* Next sends this file along with every page of the site, so `Lost` is only
   the words. The ghost loads when someone actually gets here. */
export default function NotFound() {
  return <Lost />;
}
