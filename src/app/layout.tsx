import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_TC } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  display: "swap",
  variable: "--font-noto",
});

export const viewport: Viewport = {
  themeColor: "#1D1D1F",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Pathly 職涯地圖 — 找到你的下一步",
  description:
    "以地圖為入口的社區職涯探索平台，讓國中生、老師、家長找到附近願意開放參訪的在地職人，完成報名預約。",
  keywords: ["職涯探索", "國中", "職人", "參訪", "高雄", "職業體驗"],
  openGraph: {
    title: "Pathly 職涯地圖",
    description: "找到你的下一步 — 探索在地職人的真實世界",
    type: "website",
    locale: "zh_TW",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" data-scroll-behavior="smooth" className={`${inter.variable} ${notoSansTC.variable}`}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
