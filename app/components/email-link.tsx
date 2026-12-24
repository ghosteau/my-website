"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import type { Lang } from "./lang";

/* The address, as a link that always does something. A mail link is silent on
   a computer with no mail app set up, so with a mouse it copies the address
   instead. On a phone it opens the mail app as usual. */

const copy = {
  en: { hint: "Click to copy", done: "Copied" },
  fr: { hint: "Cliquez pour copier", done: "Copié" },
};

export function EmailLink({ address, lang }: { address: string; lang: Lang }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = (event: MouseEvent) => {
    if (!navigator.clipboard || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    event.preventDefault();
    navigator.clipboard.writeText(address).then(
      () => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 2400);
      },
      () => { location.href = `mailto:${address}`; },
    );
  };

  return (
    <>
      <a className="contact-email" href={`mailto:${address}`} onClick={onClick}>{address}</a>
      <p className="contact-hint" role="status" data-copied={copied}>{copied ? copy[lang].done : copy[lang].hint}</p>
    </>
  );
}
