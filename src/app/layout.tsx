import { ConditionalLayout } from '@/components/layout/conditional-layout';
import { Toaster } from '@/components/ui/sonner';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'CryptoBot - Plataforma de Gestão de Investimentos',
    template: '%s | CryptoBot',
  },
  description: 'Gerencie suas operações de investimentos em criptomoedas com facilidade.',
  keywords: ['criptomoedas', 'investimentos', 'trading', 'cripto', 'cripto trading', 'cripto investimentos'],
  authors: [{ name: 'CryptoBot Team' }],
  creator: 'CryptoBot',
  publisher: 'CryptoBot',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://cryptobot.com.br'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CryptoBot - Plataforma de Gestão de Investimentos',
    description: 'Gerencie suas operações de investimentos em criptomoedas com facilidade.',
    url: '/',
    siteName: 'CryptoBot',
    locale: 'pt_BR',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'CryptoBot - Plataforma de Gestão de Investimentos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CryptoBot - Plataforma de Gestão de Investimentos',
    description: 'Gerencie suas operações de investimentos em criptomoedas com facilidade.',
    images: ['/logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <head>
        <meta name="theme-color" content="#222222" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="CryptoBot" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="CryptoBot" />
      </head>
      <body className="antialiased">
        <ConditionalLayout>{children}</ConditionalLayout>
        <Toaster closeButton theme="light" richColors />
      </body>
    </html>
  );
}
