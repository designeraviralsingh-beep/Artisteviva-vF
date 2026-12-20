import '../index.css';
import Script from 'next/script';
import StoreProvider from './StoreProvider';
import { ThemeProvider } from '@/context/ThemeContext';
import { CurrencyProvider } from '@/context/CurrencyContext';
import ScrollRevealManager from '@/components/ScrollRevealManager';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://artisteviva.com';
const GA_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ||
  process.env.NEXT_PUBLIC_GA_ID ||
  '';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Artiste Viva | Custom Portraits by Indian Artists',
    template: '%s | Artiste Viva',
  },
  description:
    'Commission bespoke hand-painted portraits and collect original fine art directly from verified independent artists across India.',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.png',
    apple: '/logo.png',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: '/',
    siteName: 'Artiste Viva',
    title: 'Artiste Viva | Custom Portraits by Indian Artists',
    description:
      'Commission hand-painted portraits and collect original fine art from verified Indian artisans. 100% handcrafted, escrow-protected, shipped pan-India.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Artiste Viva | Custom Portraits by Indian Artists',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Artiste Viva | Custom Portraits by Indian Artists',
    description:
      'Commission hand-painted portraits and collect original fine art from verified Indian artisans.',
    images: ['/og-image.jpg'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Source+Sans+3:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
          rel="stylesheet"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function() {
              try {
                var saved = localStorage.getItem('artisteviva_theme') || 'default';
                var isDark = false;
                if (saved === 'dark') {
                  isDark = true;
                } else if (saved === 'light') {
                  isDark = false;
                } else {
                  isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
                }
                var root = document.documentElement;
                if (isDark) {
                  root.classList.add('dark');
                  root.classList.remove('light');
                  root.setAttribute('data-theme', 'dark');
                  root.style.colorScheme = 'dark';
                } else {
                  root.classList.remove('dark');
                  root.classList.add('light');
                  root.setAttribute('data-theme', 'light');
                  root.style.colorScheme = 'light';
                }
                root.classList.add('js-scroll-reveal');
              } catch (e) {}

              // Remove Next.js Dev Tool overlay & indicators safely without CPU thrashing
              try {
                var killDevTools = function() {
                  var targets = document.querySelectorAll('nextjs-portal, [data-nextjs-dev-overlay], [data-nextjs-dev-tools], #nextjs-dev-tools, [data-nextjs-toast], #__next-build-watcher');
                  for (var i = 0; i < targets.length; i++) {
                    targets[i].remove();
                  }
                };
                if (typeof window !== 'undefined') {
                  window.addEventListener('DOMContentLoaded', killDevTools);
                  window.addEventListener('load', killDevTools);
                  if (window.MutationObserver) {
                    var devToolsTimer = null;
                    var obs = new MutationObserver(function() {
                      if (devToolsTimer) return;
                      devToolsTimer = setTimeout(function() {
                        devToolsTimer = null;
                        killDevTools();
                      }, 1000);
                    });
                    obs.observe(document.documentElement, { childList: true, subtree: true });
                  }
                }
              } catch (e) {}
            })();`,
          }}
        />
      </head>
      <body className="bg-background text-on-background antialiased selection:bg-primary-container selection:text-on-primary-container font-body transition-colors duration-200">
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
              strategy="afterInteractive"
            />
            <Script id="google-analytics" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID.replace(/[^A-Za-z0-9_-]/g, '')}');`}
            </Script>
          </>
        ) : null}
        <ThemeProvider>
          <CurrencyProvider>
            <StoreProvider>
              <ScrollRevealManager />
              {children}
            </StoreProvider>
          </CurrencyProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
