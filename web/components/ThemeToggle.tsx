"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");
const subscribe = (onChange: () => void) => {
  const mo = new MutationObserver(onChange);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

/** Light / dark switch. The choice is kept in this browser; the first visit follows the system. */
export default function ThemeToggle() {
  const theme = useSyncExternalStore<Theme | null>(subscribe, read, () => null);
  const light = theme === "light";

  const flip = () => {
    const next: Theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={light}
      aria-label="Light mode"
      onClick={flip}
      className="fixed right-4 top-4 z-50 flex min-h-11 items-center gap-2 rounded-full border border-[var(--accent)]/50 bg-[var(--card)] px-3 text-sm font-semibold shadow-lg transition hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
    >
      <span aria-hidden="true" className="relative h-5 w-9 rounded-full bg-[var(--emerald)]/40">
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-[var(--accent)] transition-all ${light ? "left-[18px]" : "left-0.5"}`}
        />
      </span>
      {theme && <span>{light ? "Light" : "Dark"}</span>}
    </button>
  );
}
