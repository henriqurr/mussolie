"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pill tabs ("Alianças combinando" / "Complete o look") over pre-rendered panels. */
export function RelatedTabs({
  tabs,
}: {
  tabs: { key: string; label: string; content: ReactNode }[];
}) {
  const [active, setActive] = useState(tabs[0]?.key);
  if (!tabs.length) return null;

  return (
    <div>
      <div
        role="tablist"
        className="mx-auto mb-10 flex w-fit gap-1 rounded-full border border-line p-1"
      >
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`tab-${tab.key}`}
            aria-selected={active === tab.key}
            aria-controls={`panel-${tab.key}`}
            onClick={() => setActive(tab.key)}
            className={cn(
              "rounded-full px-5 py-2 text-sm transition-colors",
              active === tab.key ? "bg-areia" : "text-fg-muted hover:text-fg",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.key}
          role="tabpanel"
          id={`panel-${tab.key}`}
          aria-labelledby={`tab-${tab.key}`}
          hidden={active !== tab.key}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
