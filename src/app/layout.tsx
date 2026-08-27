import type { Metadata, Viewport } from "next";
import { Inter, Prata } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"], display: "swap" });
const prata = Prata({ variable: "--font-prata", weight: "400", subsets: ["latin", "cyrillic"], display: "swap" });

export const metadata: Metadata = {
  title: "LOOKSI AI — виртуальная примерка",
  description: "Загрузите фото в полный рост и фото вещи — нейросеть покажет, как она сядет на вас.",
  applicationName: "LOOKSI AI",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "LOOKSI AI" },
  formatDetection: { telephone: false },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#f7f3ee",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={`${inter.variable} ${prata.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
