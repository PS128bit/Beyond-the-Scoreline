import type { Metadata, Viewport } from "next";
import { Bangers, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import ThemeToggle from "@/components/ThemeToggle";
import PhoneBar, { type Collection } from "@/components/PhoneBar";
import { SLUGS, getMatch } from "@/lib/data";
import { factGames } from "@/lib/ronaldo";

/** Which collection each page belongs to, so the phone bar can light it up. */
const GROUPS: Record<string, Collection> = Object.fromEntries([
  ...SLUGS.map((s) => [`/match/${s}`, getMatch(s)!.match.group]),
  ...factGames().map((g) => [`/ronaldo/${g.fixture.date}`, g.tab]),
]);

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Comic / manga lettering for the anime goal replays */
const bangers = Bangers({ variable: "--font-anime", weight: "400", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Ronaldo, by the numbers · his biggest nights told through data",
  description:
    "Scroll-driven data stories of Cristiano Ronaldo's biggest nights, with shot maps, xG timelines, anime goal replays and a home-made xG model and match rating.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#08110d" },
    { media: "(prefers-color-scheme: light)", color: "#f8f4ea" },
  ],
};

/** Set the theme before the first paint so the page never flashes the wrong colours. */
const themeScript = `try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"||t==="dark"?t:matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${bangers.variable} antialiased`}
    >
      <body className="min-h-svh">
        <Script id="theme" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <ThemeToggle />
        {children}
        <PhoneBar groups={GROUPS} />
        {/* Vercel Web Analytics: anonymous page-view counts, no cookies */}
        <Analytics />
        <footer className="border-t border-foreground/10 px-5 py-8 text-center text-xs leading-relaxed text-foreground/50">
          Event data:{" "}
          <a className="underline hover:text-foreground" href="https://github.com/statsbomb/open-data">
            StatsBomb open data
          </a>
          . Ronaldo&apos;s ratings and actions on the games without full stories:{" "}
          <a className="underline hover:text-foreground" href="https://www.whoscored.com/Players/5583/Show/Cristiano-Ronaldo">
            WhoScored
          </a>{" "}
          (Opta data). Expected goals: our own model, trained on StatsBomb&apos;s data. Design and build by Muhammad Anas.
        </footer>
      </body>
    </html>
  );
}
