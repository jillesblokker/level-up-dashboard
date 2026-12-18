import { logger } from "@/lib/logger";
import "./globals.css"
import "@/styles/medieval-theme.css"
import "@/styles/oldskool-theme.css"
import "@/app/styles/globals.css"
import "./scrollbar-styles.css"
import localFont from "next/font/local"
import { Providers } from "../components/providers"
import { Toaster } from "@/components/ui/toaster"
import { cn } from "@/lib/utils"
import type { Metadata, Viewport } from "next"
import { GradientProvider } from './providers/gradient-provider'
import { AuthContent } from '@/components/auth-content'
import AuthGate from "@/app/components/AuthGate"
import { ClerkProvider } from '@clerk/nextjs'
import { MedievalErrorBoundary as GlobalErrorBoundary } from '@/components/medieval-error-boundary'
import { TitleEvolutionProvider } from '@/components/title-evolution-provider'
import { NavBar } from '@/components/nav-bar'
import { BottomNav } from '@/components/bottom-nav'
import { CompanionOverlay } from '@/components/companion-overlay'
import { SeasonalHuntWrapper } from '@/components/seasonal-hunt-wrapper'
import { GameSystemsProvider } from '@/components/game-systems-provider'
import { AudioProvider } from '@/components/audio-provider'
import { ClientOnboardingProvider } from '@/components/client-onboarding-provider'
import { GameStoreProvider } from '@/components/providers/game-store-provider'

// Background systems moved to GameSystemsProvider
// - QuickAddProvider, KeyboardShortcutsProvider, ParticleProvider
// - LocalStorageMigrator, KingdomNotificationManager, DayNightCycle
// - InstallPrompt, PerformanceMonitor, UserStorageInitializer


const fontSans = localFont({
  src: "./fonts/inter-latin.woff2",
  variable: "--font-sans",
  display: "swap",
  preload: true,
  weight: "100 900",
})

const fontGloock = localFont({
  src: "./fonts/gloock-latin.woff2",
  variable: "--font-gloock",
  display: "swap",
  preload: false,
  weight: "400",
})

const fontLibreBaskerville = localFont({
  src: "./fonts/libre-baskerville-latin.woff2",
  variable: "--font-libre-baskerville",
  display: "swap",
  preload: false,
  weight: "400 700",
})

const fontCinzel = localFont({
  src: "./fonts/cinzel-latin.woff2",
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
  weight: "600 700",
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 0.5,
  userScalable: true,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env['NEXT_PUBLIC_APP_URL'] || "https://lvlup.jillesblokker.com"),
  title: "Thrivehaven — Grow With Persistency | Habit Tracking RPG",
  description: "Transform daily habits into real-life growth. Build routines, train citizens, clear dungeon battles, and unlock realm tiles in the world of Thrivehaven.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Thrivehaven — Grow With Persistency",
    description: "Build real-world habits that power your medieval RPG kingdom, citizens, airship voyages, and dungeon keep squad battles.",
    url: "https://lvlup.jillesblokker.com",
    siteName: "Thrivehaven",
    images: [
      {
        url: "/images/og-preview.png",
        width: 1200,
        height: 630,
        alt: "Thrivehaven Medieval Habit RPG",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Thrivehaven — Grow With Persistency",
    description: "Transform daily habits into real-life growth in a medieval RPG kingdom.",
    images: ["/images/og-preview.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", type: "image/x-icon" },
      { url: "/favicon.png", type: "image/png" },
      { url: "/icons/icon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/icons/icon-512x512.png", type: "image/png", sizes: "512x512" }
    ],
    shortcut: "/favicon.ico",
    apple: [
      { url: "/apple-touch-icon.png" },
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { url: "/icons/icon-152x152.png", sizes: "152x152", type: "image/png" }
    ],
    other: {
      rel: "apple-touch-icon-precomposed",
      url: "/apple-touch-icon-precomposed.png",
    },
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Thrivehaven",
  },
  other: {
    "mobile-web-app-capable": "yes",
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
    "theme-color": "#f59e0b",
    "msapplication-TileColor": "#000000",
    "msapplication-config": "/browserconfig.xml"
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider
      signInFallbackRedirectUrl="/kingdom"
      signUpFallbackRedirectUrl="/kingdom"
      appearance={{
        elements: {
          rootBox: "mx-auto",
          card: "bg-zinc-950  border-amber-900/50 shadow-2xl",
          headerTitle: "text-amber-500",
          headerSubtitle: "text-amber-200/80",
          socialButtonsBlockButton: "bg-amber-900/20 hover:bg-amber-900/30 text-amber-200 border-amber-900/50",
          formButtonPrimary: "bg-amber-900/20 hover:bg-amber-900/30 text-amber-200 border-amber-900/50",
          footerActionLink: "text-amber-500 hover:text-amber-400",
          formFieldInput: "bg-zinc-950 border-amber-900/50 text-amber-200",
          formFieldLabel: "text-amber-200/80",
        },
      }}
    >
      <html lang="en" suppressHydrationWarning className="min-h-screen" data-theme="oldskool">
        <head>
          <meta name="mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="theme-color" content="#f59e0b" />
          <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, minimum-scale=1, user-scalable=no, viewport-fit=cover" />
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  try {
                    var saved = localStorage.getItem('app-theme') || localStorage.getItem('pref:app-theme');
                    var theme = saved ? saved.replace(/"/g, '') : 'oldskool';
                    if (theme === 'oldskool') {
                      document.documentElement.setAttribute('data-theme', 'oldskool');
                    } else if (theme === 'medieval') {
                      document.documentElement.setAttribute('data-theme', 'medieval');
                    } else {
                      document.documentElement.removeAttribute('data-theme');
                    }
                  } catch (e) {}
                })();
              `
            }}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', function() {
                    navigator.serviceWorker.register('/sw.js')
                      .then(function(registration) {
                        console.log('SW registered: ', registration);
                        
                        // Force update check
                        registration.update();
                        
                        registration.addEventListener('updatefound', () => {
                          const newWorker = registration.installing;
                          if (newWorker) {
                            newWorker.addEventListener('statechange', () => {
                              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                                // New update available, clear caches and reload
                                console.log('New update available, reloading...');
                                window.location.reload();
                              }
                            });
                          }
                        });
                      })
                      .catch(function(registrationError) {
                        console.log('SW registration failed: ', registrationError);
                      });
                  });
                }
              `,
            }}
          />
          <script
            dangerouslySetInnerHTML={{
              __html: `
                (function() {
                  function isChunkError(msg) {
                    return msg && (
                      msg.indexOf('ChunkLoadError') !== -1 ||
                      msg.indexOf('Loading chunk') !== -1 ||
                      msg.indexOf('Failed to fetch dynamically imported module') !== -1 ||
                      msg.indexOf('Importing a module script failed') !== -1
                    );
                  }
                  function safeReload() {
                    var key = 'chunk_error_ts';
                    var last = sessionStorage.getItem(key);
                    var now = Date.now();
                    if (!last || now - Number(last) > 10000) {
                      sessionStorage.setItem(key, String(now));
                      window.location.reload();
                    }
                  }
                  window.addEventListener('unhandledrejection', function(e) {
                    var reason = e.reason;
                    if (!reason) return;
                    var msg = (reason.name || '') + ' ' + (reason.message || '');
                    if (isChunkError(msg)) {
                      e.preventDefault();
                      safeReload();
                    }
                  });
                  window.addEventListener('error', function(e) {
                    var msg = e && e.message ? e.message : '';
                    if (isChunkError(msg)) {
                      safeReload();
                    }
                  });
                })();
              `,
            }}
          />
        </head>
        <body 
          data-theme="oldskool"
          className={cn(
            "min-h-screen font-sans antialiased bg-black text-white theme-oldskool",
            fontSans.variable,
            fontGloock.variable,
            fontLibreBaskerville.variable,
            fontCinzel.variable
          )}
        >
          <GlobalErrorBoundary>
            <Providers>
              <GradientProvider>
                <TitleEvolutionProvider>
                  <AudioProvider>
                    <ClientOnboardingProvider>
                      <AuthGate>
                        <GameSystemsProvider>
                          <GameStoreProvider />
                          <NavBar session={null} />
                          <main className="flex-1 relative pt-[calc(env(safe-area-inset-top,0px)+4.75rem)] lg:landscape:pt-0 pb-24 lg:landscape:pb-0">
                            {children}
                          </main>
                          <CompanionOverlay />
                          <BottomNav />
                        </GameSystemsProvider>
                      </AuthGate>
                    </ClientOnboardingProvider>
                  </AudioProvider>
                </TitleEvolutionProvider>
              </GradientProvider>
            </Providers>
          </GlobalErrorBoundary>
        </body>
      </html>
    </ClerkProvider>
  )
}