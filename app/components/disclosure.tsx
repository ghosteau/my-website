"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * Expandable section with an animated height in both directions.
 *
 * Native <details> snaps open and closed (and can't animate closing without
 * ::details-content, which Safari and Firefox don't fully support yet), so
 * this uses the grid-template-rows 0fr → 1fr technique instead. The panel
 * stays in the DOM for layout, but is `inert` while closed so its links
 * can't be tabbed to or read out.
 *
 * `lazy` defers mounting the children until the first open. The Spotify
 * player uses it, so nothing loads from Spotify unless someone asks for it.
 */
export function Disclosure({
  summary,
  children,
  className = "",
  triggerClassName = "",
  lazy = false,
  defaultOpen = false,
  heading = false,
}: {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
  triggerClassName?: string;
  lazy?: boolean;
  defaultOpen?: boolean;
  /** Wrap the trigger in an <h3>, for rows that title their own content. */
  heading?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [mounted, setMounted] = useState(defaultOpen || !lazy);
  const panelId = useId();

  const toggle = () => {
    setMounted(true);
    setOpen((value) => !value);
  };

  const trigger = (
    <button
      type="button"
      className={`disclosure-trigger ${triggerClassName}`}
      aria-expanded={open}
      aria-controls={panelId}
      onClick={toggle}
    >
      {summary}
      <span className="disclosure-icon" aria-hidden />
    </button>
  );

  return (
    <div className={`disclosure ${className}`} data-open={open}>
      {heading ? <h3 className="disclosure-heading">{trigger}</h3> : trigger}
      <div id={panelId} className="disclosure-panel" inert={!open}>
        <div className="disclosure-inner">{mounted && children}</div>
      </div>
    </div>
  );
}
