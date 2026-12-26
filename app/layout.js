import { Roboto, Inter } from "next/font/google";
import "./globals.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import AppProvider from "@/context/AppProvider";

const roboto = Roboto({
  subsets: ["latin"],
  variable: "--font-roboto",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});

export const metadata = {
  metadataBase: new URL("https://www.fortuneae.com"),
  title: "Fortune Building Materials",
  description:
    "Fortune Building Materials supplies building materials, construction supplies, hardware and tools in the UAE.",
  openGraph: {
    siteName: "Fortune Building Materials",
    locale: "en_AE",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="antialiased bg-[#f5f5f5]" suppressHydrationWarning>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
