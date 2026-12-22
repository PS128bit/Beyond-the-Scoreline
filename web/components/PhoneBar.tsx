"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BallIcon, CupIcon, MedalIcon, TrophyIcon } from "@/components/home/TabIcons";
import ThemeToggle from "@/components/ThemeToggle";

export type Collection = "popular" | "ucl" | "euro" | "finals";

export const COLLECTIONS: { id: Collection; label: string; Icon: typeof BallIcon }[] = [
  { id: "popular", label: "Popular", Icon: BallIcon },
  { id: "ucl", label: "UCL three-peat", Icon: CupIcon },
  { id: "euro", label: "Euros", Icon: TrophyIcon },
  { id: "finals", label: "Finals", Icon: MedalIcon },
];

/**
 * The phone navigation bar: a compact pill that floats above the bottom edge, centred and
 * clear of the sides, see-through with a blur behind it. Icons only; the open collection sits
 * on a gold oval. The light/dark switch is its last button. Shared by the home page's dock
 * (as tabs) and every other page (as links).
 */
export const DOCK = {
  nav: "fixed left-1/2 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-foreground/10 bg-[var(--card)]/70 p-1.5 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.6)] backdrop-blur-2xl backdrop-saturate-150 md:hidden",
  item: "group relative grid h-12 w-14 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
  pill: "absolute inset-0 rounded-full bg-[var(--accent)] shadow-[0_6px_20px_-6px_var(--accent)]",
  icon: (on: boolean) =>
    `relative h-[1.6rem] w-[1.6rem] transition-transform duration-200 group-active:scale-90 ${on ? "text-[var(--bg)]" : "text-foreground/60"}`,
  divider: "mx-1 h-7 w-px bg-foreground/15",
};

/** On pages other than home: the same bar, linking back to each collection. */
export default function PhoneBar({ groups }: { groups: Record<string, Collection> }) {
  const path = usePathname();
  if (path === "/") return null; // the home page draws its own, as tabs
  const active = groups[path];

  return (
    <nav data-phone-nav aria-label="Match collections" className={DOCK.nav}>
      {COLLECTIONS.map((c) => {
        const on = c.id === active;
        return (
          <Link
            key={c.id}
            href={c.id === "popular" ? "/" : `/#${c.id}`}
            aria-label={c.label}
            aria-current={on ? "page" : undefined}
            transitionTypes={["nav-back"]}
            className={DOCK.item}
          >
            {on && <span aria-hidden className={DOCK.pill} />}
            <c.Icon className={DOCK.icon(on)} />
          </Link>
        );
      })}
      <span aria-hidden className={DOCK.divider} />
      <ThemeToggle variant="dock" />
    </nav>
  );
}
