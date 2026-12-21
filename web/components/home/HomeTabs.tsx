"use client";

import { useSyncExternalStore, type ReactNode } from "react";

export type TabId = "popular" | "ucl" | "euro";
const TABS: { id: TabId; label: string }[] = [
  { id: "popular", label: "Popular matches" },
  { id: "ucl", label: "UCL three-peat" },
  { id: "euro", label: "Euros" },
];

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const current = (): TabId => {
  const h = window.location.hash.slice(1);
  return TABS.some((t) => t.id === h) ? (h as TabId) : "popular";
};

/** The home page's three tabs. The open tab lives in the URL hash (/#ucl), so it can be linked to. */
export default function HomeTabs({ panels }: { panels: Record<TabId, ReactNode> }) {
  const tab = useSyncExternalStore(subscribe, current, () => "popular" as TabId);
  const open = (id: TabId) => {
    history.replaceState(null, "", id === "popular" ? window.location.pathname : `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };
  return (
    <div className="mt-10">
      <div
        role="tablist"
        aria-label="Match collections"
        className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none]"
        onKeyDown={(e) => {
          const i = TABS.findIndex((t) => t.id === tab);
          const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
          if (!d) return;
          const next = TABS[(i + d + TABS.length) % TABS.length].id;
          open(next);
          document.getElementById(`tab-${next}`)?.focus();
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => open(t.id)}
            className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-[var(--accent)] ${
              tab === t.id ? "bg-foreground text-background" : "border border-foreground/15 text-foreground/70 hover:border-foreground/40 hover:text-foreground"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t) => (
        <div key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={tab !== t.id} className="mt-8">
          {panels[t.id]}
        </div>
      ))}
    </div>
  );
}
