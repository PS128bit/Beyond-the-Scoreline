/** A football boot, for assists (the ball emoji is used for goals). */
export function Boot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={`inline-block h-[1.15em] w-[1.7em] ${className}`} aria-hidden="true">
      <path
        d="M3 2.5h6.2l1.2 3.2c2.6.4 6.3 1.2 9 2.3 2 .8 3 2 3 3.4v.6c0 .8-.6 1.4-1.4 1.4H3.4C2.6 13.4 2 12.8 2 12V3.5c0-.6.4-1 1-1z"
        fill="#e5e7eb"
        stroke="#0b0f0c"
        strokeWidth="1"
      />
      <path d="M2 11.2h20.9" stroke="#0b0f0c" strokeWidth="1" />
      <path d="M8.5 6.3l1.4-1.1M10.6 7l1.4-1.1M12.8 7.6l1.3-1.1" stroke="#0b0f0c" strokeWidth="0.9" strokeLinecap="round" />
      <path d="M4 5.2c1.8 2.4 4.6 3.5 8 3.6" stroke="#facc15" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {[5, 9, 13, 17, 20].map((x) => (
        <rect key={x} x={x} y={13.4} width={1.4} height={1.8} rx={0.4} fill="#0b0f0c" />
      ))}
    </svg>
  );
}

/** Goals as balls and assists as boots, with an accessible label. */
export function GoalsAssists({ goals, assists }: { goals: number; assists: number }) {
  if (!goals && !assists) return <span className="text-foreground/30" aria-label="no goals or assists">–</span>;
  const label = [goals && `${goals} ${goals === 1 ? "goal" : "goals"}`, assists && `${assists} ${assists === 1 ? "assist" : "assists"}`]
    .filter(Boolean)
    .join(", ");
  return (
    <span aria-label={label} title={label} className="inline-flex items-center gap-0.5">
      {"⚽".repeat(goals)}
      {Array.from({ length: assists }, (_, i) => (
        <Boot key={i} />
      ))}
    </span>
  );
}

/** Key for the icons. */
export function IconKey() {
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-foreground/60">
      <span>⚽ goal</span>
      <span className="inline-flex items-center gap-1">
        <Boot /> assist
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="inline-flex h-5 items-center rounded bg-[#22c55e] px-1 text-xs font-black text-black">8.4</span> Ronaldo&apos;s rating: ours on full stories,
        WhoScored&apos;s (WS) on the rest
      </span>
    </p>
  );
}
