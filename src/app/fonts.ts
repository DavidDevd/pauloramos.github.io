import {
  Anton,
  Caveat_Brush,
  IBM_Plex_Mono,
  Inter_Tight,
} from "next/font/google";

/** Primary UI, editorial display and wordmark (variable 100-900). */
export const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  display: "swap",
  variable: "--font-inter-tight",
});

/** Handwritten accent ("full-stack dev") over the hero wordmark. */
export const caveatBrush = Caveat_Brush({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-caveat-brush",
});

/** Condensed impact display font for punched paper ticket titles. */
export const anton = Anton({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-anton",
});

/** Code identifiers, terminal output, SHAs, paths and telemetry metadata. */
export const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-plex-mono",
});
