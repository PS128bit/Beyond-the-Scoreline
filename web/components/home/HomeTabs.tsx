"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { BallIcon, CupIcon, TrophyIcon } from "./TabIcons";

export type TabId = "popular" | "ucl" | "euro";
const TABS: { id: TabId; label: string; sub: string; Icon: typeof BallIcon }[] = [
  { id: "popular", label: "Popular matches", sub: "His most famous nights", Icon: BallIcon },
  { id: "ucl", label: "UCL three-peat", sub: "Real Madrid, 2015/16 to 2017/18", Icon: CupIcon },
  { id: "euro", label: "Euros", sub: "Portugal, 2016 and 2020", Icon: TrophyIcon },
];

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const current = (): TabId => {
  const h = window.location.hash.slice(1);
  return TABS.some((t) => t.id === h) ? (h as TabId) : "popular";
};

// Rail geometry, shared by the buttons and the sliding gold marker.
const ITEM = 3.25; // rem, button height on phones
const ITEM_MD = 3.5; // rem, from tablet width up
const GAP = 0.25; // rem

/**
 * The home page's collections as an icon rail on the left. It shows icons only, and expands to
 * show names and a line of detail when a mouse moves over it, a keyboard focuses it, or a finger
 * taps it (the first tap on a closed rail only opens it, so nothing changes by surprise).
 * The open tab lives in the URL hash (/#ucl), so it can be linked to.
 */
export default function HomeTabs({ panels }: { panels: Record<TabId, ReactNode> }) {
  const tab = useSyncExternalStore(subscribe, current, () => "popular" as TabId);
  const index = TABS.findIndex((t) => t.id === tab);
  const [expanded, setExpanded] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const swallowClick = useRef(false);

  const collapseIn = (ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setExpanded(false), ms);
  };
  const open = (id: TabId) => {
    history.replaceState(null, "", id === "popular" ? window.location.pathname : `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  // A tap anywhere else closes an open rail.
  useEffect(() => {
    if (!expanded) return;
    const away = (e: PointerEvent) => {
      if (!rail.current?.contains(e.target as Node)) setExpanded(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [expanded]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setExpanded(false);
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const jump = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : null;
    if (step === undefined && jump === null) return;
    e.preventDefault();
    const next = TABS[jump ?? (index + step! + TABS.length) % TABS.length].id;
    open(next);
    document.getElementById(`tab-${next}`)?.focus();
  };

  const active = TABS[index];

  return (
    <div className="mt-10 grid grid-cols-[3.25rem_1fr] gap-3 md:mt-14 md:grid-cols-[3.5rem_1fr] md:gap-10">
      <div className="sticky top-4 z-30 self-start md:top-8">
        <div
          ref={rail}
          onPointerEnter={(e) => e.pointerType === "mouse" && (clearTimeout(timer.current), setExpanded(true))}
          onPointerLeave={(e) => e.pointerType === "mouse" && collapseIn(150)}
          onFocus={() => (clearTimeout(timer.current), setExpanded(true))}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setExpanded(false)}
          className={`absolute top-0 left-0 overflow-hidden rounded-2xl border bg-[var(--card)] p-1 transition-[width,box-shadow,border-color] duration-300 ease-out motion-reduce:transition-none ${
            expanded
              ? "w-[16.5rem] border-foreground/15 shadow-2xl shadow-black/30"
              : "w-[3.25rem] border-foreground/10 md:w-14"
          }`}
        >
          <div role="tablist" aria-label="Match collections" aria-orientation="vertical" onKeyDown={onKeyDown} className="relative flex flex-col gap-1">
            {/* Gold marker that slides to the open tab */}
            <span
              aria-hidden
              className="pointer-events-none absolute left-0 top-0 h-[3.25rem] w-[3px] translate-y-[var(--y)] rounded-full bg-[var(--accent)] transition-[translate] duration-300 ease-out motion-reduce:transition-none md:h-14 md:translate-y-[var(--y-md)]"
              style={
                {
                  "--y": `${index * (ITEM + GAP)}rem`,
                  "--y-md": `${index * (ITEM_MD + GAP)}rem`,
                } as React.CSSProperties
              }
            />
            {TABS.map((t) => {
              const on = tab === t.id;
              return (
                <button
                  key={t.id}
                  id={`tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-label={t.label}
                  aria-selected={on}
                  aria-controls={`panel-${t.id}`}
                  tabIndex={on ? 0 : -1}
                  onPointerDown={(e) => {
                    if (e.pointerType !== "mouse" && !expanded) {
                      swallowClick.current = true;
                      setExpanded(true);
                      collapseIn(4000);
                    }
                  }}
                  onClick={(e) => {
                    if (swallowClick.current) {
                      swallowClick.current = false;
                      return;
                    }
                    open(t.id);
                    // Touch: let the finger see the choice land, then fold the rail away.
                    if (e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType !== "mouse") collapseIn(700);
                  }}
                  className={`group flex h-[3.25rem] w-full items-center gap-3 rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)] md:h-14 ${
                    on ? "bg-foreground/[0.07]" : "hover:bg-foreground/[0.05]"
                  }`}
                >
                  <span
                    className={`grid h-full w-[calc(2.75rem-2px)] shrink-0 place-items-center transition-colors md:w-[calc(3rem-2px)] ${
                      on ? "text-[var(--accent)]" : "text-foreground/55 group-hover:text-foreground"
                    }`}
                  >
                    <t.Icon className="h-6 w-6 transition-transform duration-200 group-hover:scale-110 group-active:scale-95" />
                  </span>
                  <span
                    aria-hidden
                    className={`min-w-0 pr-3 whitespace-nowrap transition-[opacity,transform] duration-200 motion-reduce:transition-none ${
                      expanded ? "translate-x-0 opacity-100 delay-75" : "-translate-x-2 opacity-0"
                    }`}
                  >
                    <span className={`block text-sm font-semibold ${on ? "text-foreground" : "text-foreground/75"}`}>{t.label}</span>
                    <span className={`block text-xs ${on ? "text-[var(--accent)]" : "text-foreground/45"}`}>{t.sub}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {/* Signifier: a small chevron that says the rail opens, and opens it on tap */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={() => setExpanded((x) => !x)}
            className="mt-1 grid h-6 w-[calc(2.75rem-2px)] place-items-center text-foreground/35 hover:text-foreground md:w-[calc(3rem-2px)]"
          >
            <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 3.5L10.5 8 6 12.5" />
            </svg>
          </button>
        </div>
      </div>

      <div className="min-w-0">
        {TABS.map((t) => (
          <section key={t.id} id={`panel-${t.id}`} role="tabpanel" aria-labelledby={`tab-${t.id}`} hidden={tab !== t.id}>
            {t.id === active.id && (
              <h2 className="mb-6 flex items-center gap-3 text-2xl font-black tracking-tight md:text-3xl">
                <t.Icon className="h-7 w-7 shrink-0 text-[var(--accent)]" />
                {t.label}
              </h2>
            )}
            {panels[t.id]}
          </section>
        ))}
      </div>
    </div>
  );
}
