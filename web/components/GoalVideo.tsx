"use client";

import { useState } from "react";

type Props = {
  videoId: string;
  start?: number;
  channel: string;
  title: string;
  embed?: boolean;
  official?: { videoId: string; channel: string };
};

/**
 * A link card to the official highlights on YouTube. FIFA, UEFA and LaLiga switch off
 * playback on other websites, so we link out (opening at the goal when we know the time)
 * instead of embedding a player that would only show an error. Uploads whose owner does
 * allow it (`embed`) play in-page after a click, with YouTube's own branding and link.
 */
export default function GoalVideo({ videoId, start, channel, title, embed, official }: Props) {
  const [playing, setPlaying] = useState(false);
  const url = `https://www.youtube.com/watch?v=${videoId}${start ? `&t=${start}s` : ""}`;
  if (embed && playing) {
    return (
      <div className="self-start">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-foreground/10 bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&start=${start ?? 0}`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <p className="mt-2 text-xs text-foreground/50">
          {official ? `Uploaded by ${channel}.` : `Official highlights from ${channel}.`}{" "}
          <a className="underline hover:text-foreground" href={url} target="_blank" rel="noopener noreferrer">
            Open on YouTube
          </a>
          {official && (
            <>
              {" · "}
              <a
                className="underline hover:text-foreground"
                href={`https://www.youtube.com/watch?v=${official.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Official highlights from {official.channel}
              </a>
            </>
          )}
        </p>
      </div>
    );
  }
  return (
    <a
      onClick={(e) => {
        if (embed) {
          e.preventDefault();
          setPlaying(true);
        }
      }}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block self-start focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      aria-label={`Watch the real goal on YouTube: ${title} (opens in a new tab)`}
    >
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-foreground/10 bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-60 transition group-hover:opacity-85"
        />
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="flex min-h-11 items-center gap-2 rounded-full bg-black/75 px-5 font-semibold text-white backdrop-blur transition group-hover:bg-[#ff0033]">
            ▶ Watch the real goal{embed ? "" : " on YouTube"}
          </span>
        </span>
      </div>
      <p className="mt-2 text-xs text-foreground/50">
        {official ? `Uploaded by ${channel}` : `Official highlights from ${channel}`}
        {start !== undefined ? "" : " (from the start of the highlights)"}.{embed ? "" : " Opens YouTube in a new tab."}
      </p>
    </a>
  );
}
