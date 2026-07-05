import { Archivo, Archivo_Black, Space_Grotesk } from "next/font/google";
import { SITE } from "@/lib/tournament";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], weight: ["500", "600", "700", "800"], variable: "--font-archivo", display: "swap" });
const archivoBlack = Archivo_Black({ subsets: ["latin"], weight: "400", variable: "--font-archivo-black", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-grotesk", display: "swap" });

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: "Bracketeer — World Cup 2026 Bracket Predictor | Pick Every Knockout Winner",
  description:
    "Bracketeer is a free, live-updating FIFA World Cup 2026 bracket predictor. Real results lock in automatically — you predict the rest, download your bracket, share it and tag @bracketeer.",
  keywords: [
    "world cup 2026 bracket", "world cup 2026 predictions", "fifa world cup 2026 bracket predictor",
    "world cup knockout stage bracket", "world cup 2026 round of 32", "predict world cup winner",
    "world cup bracket challenge", "world cup 2026 bracket maker", "bracketeer",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Bracketeer",
    title: "Bracketeer — Predict every knockout. Crown your champion.",
    description:
      "Live World Cup 2026 bracket: real results lock in, you predict what's next. Free, no sign-up. Share your bracket & tag @bracketeer.",
    url: SITE.url,
  },
  twitter: {
    card: "summary_large_image",
    title: "Bracketeer — World Cup 2026 Bracket Predictor",
    description: "Predict every knockout. Crown your champion. Tag @bracketeer with your bracket.",
  },
  robots: { index: true, follow: true },
};

export const viewport = { themeColor: "#1638c2" };

const JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Bracketeer — World Cup 2026 Bracket Predictor",
  url: SITE.url,
  applicationCategory: "SportsApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  description:
    "Free live-updating bracket predictor for the FIFA World Cup 2026 knockout stage. Real results lock in automatically; predict the rest, download and share your bracket.",
  about: {
    "@type": "SportsEvent",
    name: "FIFA World Cup 2026 Knockout Stage",
    startDate: "2026-06-28",
    endDate: "2026-07-19",
    location: { "@type": "Place", name: "Canada, Mexico and United States" },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${archivo.variable} ${archivoBlack.variable} ${grotesk.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSONLD) }} />
        {children}
      </body>
    </html>
  );
}
