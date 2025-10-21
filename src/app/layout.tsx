import { ConditionalLayout } from '@/components/layout/conditional-layout';
import { Toaster } from '@/components/ui/sonner';
import { GA_MEASUREMENT_ID } from '@/lib/google-analytics';
import { Analytics } from '@vercel/analytics/react';
import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Opsbit - Plataforma de Gestão de Investimentos',
    template: '%s | Opsbit',
  },
  description: 'Gerencie suas operações de investimentos em criptomoedas com facilidade.',
  keywords: ['criptomoedas', 'investimentos', 'trading', 'cripto', 'cripto trading', 'cripto investimentos'],
  authors: [{ name: 'Opsbit Team' }],
  creator: 'Opsbit',
  publisher: 'Opsbit',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://opsbit.app'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Opsbit - Plataforma de Gestão de Investimentos',
    description: 'Gerencie suas operações de investimentos em criptomoedas com facilidade.',
    url: '/',
    siteName: 'Opsbit',
    locale: 'pt_BR',
    type: 'website',
    images: [
      {
        url: '/logo.png',
        width: 1200,
        height: 630,
        alt: 'Opsbit - Plataforma de Gestão de Investimentos',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Opsbit - Plataforma de Gestão de Investimentos',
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
        <meta name="apple-mobile-web-app-title" content="Opsbit" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="Opsbit" />
      </head>
      <body className="antialiased">
        {/* Google Analytics */}
        <Script strategy="afterInteractive" src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`} />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_MEASUREMENT_ID}', {
                page_path: window.location.pathname,
              });
            `,
          }}
        />

        <ConditionalLayout>{children}</ConditionalLayout>
        <Toaster closeButton theme="light" richColors />
        <Analytics />
      </body>
    </html>
  );
}
