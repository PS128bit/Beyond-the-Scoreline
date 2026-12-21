"use client";

import { useState } from "react";

type Props = { videoId: string; start?: number; channel: string; title: string };

/**
 * The official highlights, embedded from YouTube. Nothing loads from YouTube until the
 * viewer presses play (privacy-friendly and keeps the page fast).
 */
export default function GoalVideo({ videoId, start = 0, channel, title }: Props) {
  const [on, setOn] = useState(false);
  const url = `https://www.youtube.com/watch?v=${videoId}${start ? `&t=${start}s` : ""}`;
  return (
    <figure className="w-full">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black">
        {on ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&start=${start}`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button
            type="button"
            onClick={() => setOn(true)}
            className="group absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            aria-label={`Play the real goal: ${title}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
              alt=""
              onError={(e) => (e.currentTarget.style.display = "none")}
              className="absolute inset-0 h-full w-full object-cover opacity-60 transition group-hover:opacity-80"
            />
            <span className="relative flex min-h-11 items-center gap-2 rounded-full bg-black/70 px-5 font-semibold backdrop-blur">
              ▶ Watch the real goal
            </span>
          </button>
        )}
      </div>
      <figcaption className="mt-2 text-xs text-white/50">
        Official highlights from {channel} on YouTube{start ? "" : ", from the start of the highlights"}.{" "}
        <a className="underline hover:text-white" href={url} target="_blank" rel="noopener noreferrer">
          Open on YouTube
        </a>
      </figcaption>
    </figure>
  );
}
