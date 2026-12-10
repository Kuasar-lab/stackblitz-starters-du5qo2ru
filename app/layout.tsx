import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import PWARegister from './PWARegister';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'SKY Sigorta Aracılık Hizmetleri',
  description:
    'SKY Sigorta Aracılık Hizmetleri müşteri, teklif ve poliçe yönetimi',

  applicationName: 'SKY CRM',

  manifest: '/manifest.json',

  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'SKY CRM',
  },

  icons: {
    apple: [
      {
        url: '/icons/sky-apple-touch-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: '#0a2a53',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body className={inter.className}>
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
