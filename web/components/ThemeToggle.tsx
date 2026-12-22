"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

function Sun({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </svg>
  );
}
function Moon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round" aria-hidden>
      <path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6z" />
    </svg>
  );
}

/**
 * Light / dark switch. The choice is kept in this browser; the first visit follows the system.
 * The new theme spreads out from the switch in a circle where the browser supports it.
 * - "floating": bottom-right corner (match pages; hidden on the home page, which has its own)
 * - "rail": the foot of the home page's left bar
 * - "dock": the end of the home page's phone dock
 */
export default function ThemeToggle({ variant = "floating", expanded = false }: { variant?: "floating" | "rail" | "dock"; expanded?: boolean }) {
  const theme = useSyncExternalStore<Theme | null>(subscribe, read, () => null);
  const light = theme === "light";

  const flip = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = light ? "dark" : "light";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.documentElement.dataset.vt = "theme";
    const t = doc.startViewTransition(apply);
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
    (t as unknown as { finished: Promise<void> }).finished?.finally(() => delete document.documentElement.dataset.vt);
  };

  const icon = light ? <Sun className="h-6 w-6" /> : <Moon className="h-6 w-6" />;
  const common = {
    type: "button" as const,
    role: "switch",
    "aria-checked": light,
    "aria-label": "Light mode",
    onClick: flip,
  };

  if (variant === "rail")
    return (
      <button {...common} className="group flex h-14 items-center rounded-2xl text-left text-foreground/60 hover:text-foreground focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
        <span className="grid h-14 w-[5rem] shrink-0 place-items-center">
          <span className="grid h-11 w-11 place-items-center rounded-full border border-foreground/15 transition group-hover:rotate-45 group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]">
            {theme && icon}
          </span>
        </span>
        <span className={`whitespace-nowrap pl-3 text-sm font-semibold transition-opacity duration-300 ${expanded ? "opacity-100" : "opacity-0"}`}>
          {theme ? (light ? "Light mode · the white robe" : "Dark mode · the throne room") : ""}
        </span>
      </button>
    );

  if (variant === "dock")
    return (
      <button {...common} className="grid h-12 w-12 shrink-0 place-items-center rounded-full text-foreground/60 outline-none transition active:scale-90 focus-visible:ring-2 focus-visible:ring-[var(--accent)]">
        {theme && icon}
      </button>
    );

  return (
    <button
      {...common}
      data-theme-float
      className="fixed right-5 bottom-5 z-50 grid h-12 w-12 place-items-center rounded-full border border-[var(--accent)]/50 bg-[var(--card)] text-[var(--accent)] shadow-lg transition hover:rotate-45 hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
    >
      {theme && icon}
    </button>
  );
}
