"use client";

import type { ReactNode } from "react";

/**
 * Fills this page's own booking form with the event's destination. The form reads the address bar, so
 * updating it in place keeps anything already typed. AttributionTracker credits the click to this page.
 */
export default function EventBookLink({ query, className, children }: { query: string; className?: string; children: ReactNode }) {
  return (
    <a
      href={`${query}#wcb-booking-form`}
      className={className}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.history.replaceState(null, "", query);
        document.getElementById("wcb-booking-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}
    >
      {children}
    </a>
  );
}
