import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { ToastProvider } from '../hooks/useToast';
import { CartProvider } from '../hooks/useCart';
import { ToastContainer } from '../components/Toast';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'BUNLO (बुन लो) — Himalayan & Andean Hand-Knit Wool & Crochet',
  description:
    'Artisanal direct-to-consumer knitwear: hand-knitted sweaters, cardigans, shawls, mufflers, gloves, and crochet accessories in joyous patterns.',
  keywords: [
    'BUNLO',
    'knitwear',
    'alpaca',
    'virgin wool',
    'hand-knitted sweaters',
    'crochet charms',
    'Himalayan artisans',
    'Andean wool',
  ],
  authors: [{ name: 'BUNLO Craft Studios' }],
  openGraph: {
    title: 'BUNLO — Artisanal Hand-Knit Wool & Crochet',
    description:
      'Direct-to-consumer hand-knitted knitwear in joyous patterns. Woven with patience, worn for lifetimes.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${ibmPlexMono.variable}`}>
      <body className="bg-[#FFFFFF] text-[#111111] font-sans antialiased selection:bg-[#E84A27] selection:text-white">
        <ToastProvider>
          <CartProvider>
            {children}
            <ToastContainer />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
