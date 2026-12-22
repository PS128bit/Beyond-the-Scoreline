"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Warm every full-story match page once the home page is idle, so a click lands on a page
 * that is already loaded and the card can morph into its header.
 */
export default function PrefetchMatches({ slugs }: { slugs: readonly string[] }) {
  const router = useRouter();
  useEffect(() => {
    const go = () => slugs.forEach((s) => router.prefetch(`/match/${s}`, { kind: "full" }));
    const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(go);
    else setTimeout(go, 800);
  }, [router, slugs]);
  return null;
}
