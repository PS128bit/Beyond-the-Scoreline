"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { BallIcon, CupIcon, MedalIcon, TrophyIcon } from "./TabIcons";
import ThemeToggle from "@/components/ThemeToggle";

export type TabId = "popular" | "ucl" | "euro" | "finals";
const TABS: { id: TabId; label: string; sub: string; Icon: typeof BallIcon }[] = [
  { id: "popular", label: "Popular", sub: "His most famous nights", Icon: BallIcon },
  { id: "ucl", label: "UCL three-peat", sub: "Real Madrid, 2016 to 2018", Icon: CupIcon },
  { id: "euro", label: "Euros", sub: "Portugal, 2016 and 2020", Icon: TrophyIcon },
  { id: "finals", label: "Finals", sub: "Every final, plus the semis", Icon: MedalIcon },
];

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};
const current = (): TabId => {
  const h = window.location.hash.slice(1);
  return TABS.some((t) => t.id === h) ? (h as TabId) : "popular";
};

/**
 * The home page's collections in a full-height bar on the left edge. Closed, it shows three
 * big icons; it slides open over the page when a mouse moves onto it, a keyboard focuses it,
 * or a finger taps it, showing each name and a line of detail. Switching collections morphs:
 * the gold tile glides to the new icon while the content slides across. The light/dark switch
 * sits at the foot of the bar, apart from the collections.
 * On phones the same icons sit in a dock at the bottom of the screen.
 * The open collection lives in the URL hash (/#ucl), so it can be linked to.
 */
export default function HomeTabs({ panels }: { panels: Record<TabId, ReactNode> }) {
  const tab = useSyncExternalStore(subscribe, current, () => "popular" as TabId);
  const index = TABS.findIndex((t) => t.id === tab);
  const [expanded, setExpanded] = useState(false);
  const bar = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const swallowClick = useRef(false);

  const collapseIn = (ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setExpanded(false), ms);
  };

  const open = (id: TabId) => {
    if (id === tab) return;
    const dir = TABS.findIndex((t) => t.id === id) > index ? "down" : "up";
    const swap = () => {
      history.replaceState(null, "", id === "popular" ? window.location.pathname : `#${id}`);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    };
    // Morph between collections where the browser can; otherwise just switch.
    const doc = document as Document & { startViewTransition?: (o: unknown) => unknown };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return swap();
    document.documentElement.setAttribute("data-tab-dir", dir);
    doc.startViewTransition(() => flushSync(swap));
  };

  useEffect(() => {
    if (!expanded) return;
    const away = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setExpanded(false);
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

  const buttons = (dock: boolean) =>
    TABS.map((t) => {
      const on = tab === t.id;
      return (
        <button
          key={t.id}
          id={dock ? `dock-${t.id}` : `tab-${t.id}`}
          type="button"
          role="tab"
          aria-label={t.label}
          aria-selected={on}
          aria-controls={`panel-${t.id}`}
          tabIndex={on ? 0 : -1}
          onPointerDown={(e) => {
            if (!dock && e.pointerType !== "mouse" && !expanded) {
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
            if (!dock && e.nativeEvent instanceof PointerEvent && e.nativeEvent.pointerType !== "mouse") collapseIn(700);
          }}
          className={
            dock
              ? "group relative grid h-14 flex-1 place-items-center rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              : "group relative flex h-20 w-full items-center rounded-2xl text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
          }
        >
          {on && (
            <span
              aria-hidden
              className={
                dock
                  ? "absolute inset-1 rounded-xl bg-[var(--accent)]"
                  : "absolute inset-y-1 left-1 w-[4.5rem] rounded-2xl bg-[var(--accent)] shadow-[0_0_36px_-6px_var(--accent)]"
              }
              style={{ viewTransitionName: dock ? "dock-active" : "rail-active" }}
            />
          )}
          {!on && !dock && (
            <span aria-hidden className="absolute inset-y-1 left-1 w-[4.5rem] rounded-2xl bg-foreground/0 transition-colors group-hover:bg-foreground/[0.07]" />
          )}
          <span
            className={`relative grid h-full shrink-0 place-items-center transition-colors ${dock ? "" : "w-[5rem]"} ${
              on ? "text-[var(--bg)]" : "text-foreground/55 group-hover:text-foreground"
            }`}
          >
            <t.Icon className={`${dock ? "h-7 w-7" : "h-9 w-9"} transition-transform duration-300 group-hover:scale-110 group-active:scale-90`} />
          </span>
          {!dock && (
            <span
              aria-hidden
              className={`min-w-0 whitespace-nowrap pl-3 pr-4 transition-[opacity,translate] duration-300 motion-reduce:transition-none ${
                expanded ? "translate-x-0 opacity-100 delay-100" : "-translate-x-3 opacity-0"
              }`}
            >
              <span className={`block text-lg font-black tracking-tight ${on ? "text-[var(--accent)]" : "text-foreground"}`}>{t.label}</span>
              <span className="block text-xs text-foreground/50">{t.sub}</span>
            </span>
          )}
        </button>
      );
    });

  return (
    <>
      {/* Desktop and tablet: full-height bar on the left edge */}
      <nav
        ref={bar}
        data-home-nav
        aria-label="Match collections"
        onPointerEnter={(e) => e.pointerType === "mouse" && (clearTimeout(timer.current), setExpanded(true))}
        onPointerLeave={(e) => e.pointerType === "mouse" && collapseIn(120)}
        onFocus={() => (clearTimeout(timer.current), setExpanded(true))}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setExpanded(false)}
        className={`fixed inset-y-0 left-0 z-40 hidden flex-col overflow-hidden border-r border-foreground/10 bg-[var(--card)]/90 px-1.5 backdrop-blur-xl transition-[width,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none md:flex ${
          expanded ? "w-80 shadow-[24px_0_80px_-20px_rgba(0,0,0,0.5)]" : "w-[5.75rem]"
        }`}
      >
        <a href="#top" className="mt-6 flex h-16 shrink-0 items-center" aria-label="Back to top">
          <span className="grid h-14 w-[5rem] shrink-0 place-items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full border-2 border-[var(--accent)] text-xl font-black text-[var(--accent)]">
              7
            </span>
          </span>
          <span
            className={`whitespace-nowrap pl-3 text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/60 transition-opacity duration-300 ${
              expanded ? "opacity-100" : "opacity-0"
            }`}
          >
            Ronaldo, by the numbers
          </span>
        </a>
        <div role="tablist" aria-orientation="vertical" onKeyDown={onKeyDown} className="my-auto flex flex-col gap-3">
          {buttons(false)}
        </div>
        <div className="mb-5 flex shrink-0 flex-col gap-2 border-t border-foreground/10 pt-4">
          <ThemeToggle variant="rail" expanded={expanded} />
        </div>
      </nav>

      {/* Phones: a dock at the bottom, with the theme switch at its end */}
      <nav
        data-home-nav
        aria-label="Match collections"
        className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-1 rounded-3xl border border-foreground/10 bg-[var(--card)]/90 p-1 shadow-2xl backdrop-blur-xl md:hidden"
      >
        <div role="tablist" className="flex flex-1 gap-1" onKeyDown={onKeyDown}>
          {buttons(true)}
        </div>
        <span className="mx-1 h-8 w-px bg-foreground/10" aria-hidden />
        <ThemeToggle variant="dock" />
      </nav>

      {TABS.map((t) => (
        <section
          key={t.id}
          id={`panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${t.id}`}
          hidden={tab !== t.id}
          style={tab === t.id ? { viewTransitionName: "home-panel" } : undefined}
        >
          {panels[t.id]}
        </section>
      ))}
    </>
  );
}
