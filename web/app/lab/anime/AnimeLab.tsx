"use client";

import { useSearchParams } from "next/navigation";
import { getMatch } from "@/lib/data";
import AnimeReplay from "@/components/anime/AnimeReplay";

export default function AnimeLab() {
  const q = useSearchParams();
  const data = getMatch(q.get("m") ?? "portugal-spain-2018")!;
  const replay = data.replays[Number(q.get("g") ?? 5)];
  const t = q.get("t");
  const shot = data.shots.find((s) => s.id === replay.shot_id);
  return (
    <main className="mx-auto max-w-5xl p-6">
      <AnimeReplay replay={replay} shot={shot} match={data.match} fixedTime={t === null ? undefined : Number(t)} />
    </main>
  );
}
