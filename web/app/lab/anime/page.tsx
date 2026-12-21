import { Suspense } from "react";
import type { Metadata } from "next";
import AnimeLab from "./AnimeLab";

export const metadata: Metadata = { title: "Anime replay lab", robots: { index: false } };

/** Internal page for checking the anime replays frame by frame (?m=slug&g=index&t=seconds). */
export default function Page() {
  return (
    <Suspense>
      <AnimeLab />
    </Suspense>
  );
}
