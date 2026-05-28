import type { Metadata, Viewport } from 'next';
import { Inter, Noto_Sans_TC } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const notoSansTC = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '900'],
  display: 'swap',
  variable: '--font-noto',
});

export const viewport: Viewport = {
  themeColor: '#1D1D1F',
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'Pathly | 校外參訪與職人體驗平台',
  description:
    'Pathly 讓老師、家長、學生與在地職人協作完成可信的參訪流程，從地圖探索、預約確認、家長同意到成果回收都在同一套產品內完成。',
  keywords: ['職人體驗', '校外參訪', '生涯探索', '學校合作', '高雄'],
  openGraph: {
    title: 'Pathly | 校外參訪與職人體驗平台',
    description: '從地圖探索到成果回收，為學校 pilot 準備好的參訪協作工具。',
    type: 'website',
    locale: 'zh_TW',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-TW"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${notoSansTC.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
