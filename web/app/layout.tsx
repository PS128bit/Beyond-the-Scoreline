import type { Metadata, Viewport } from "next";
import { Bangers, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
/** Comic / manga lettering for the anime goal replays */
const bangers = Bangers({ variable: "--font-anime", weight: "400", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Ronaldo, by the numbers · his biggest nights told through data",
  description:
    "Scroll-driven data stories of four Cristiano Ronaldo matches, with shot maps, xG timelines and pass networks from a home-made xG model.",
};

export const viewport: Viewport = { themeColor: "#0b0f0c" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${bangers.variable} antialiased`}>
      <body className="min-h-svh">
        {children}
        <footer className="border-t border-white/10 px-5 py-8 text-center text-xs leading-relaxed text-white/50">
          Event data:{" "}
          <a className="underline hover:text-white" href="https://github.com/statsbomb/open-data">
            StatsBomb open data
          </a>
          . Expected goals: our own model, trained on that data. Design and build by Muhammad Anas.
        </footer>
      </body>
    </html>
  );
}
