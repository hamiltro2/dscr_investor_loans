import type { Metadata } from 'next'
import Script from 'next/script'
import './globals.css'
import Navigation from '@/components/Navigation'
import { Footer } from '@/components/Footer'
import { TrustBar } from '@/components/TrustBar'
import { IntentTracking } from '@/components/IntentTracking'
import { CapChatWidget } from '@/components/CapChatWidget'
import { ApplovinPageView } from '@/components/ApplovinPageView'
import { PublicThirdPartyScripts } from '@/components/PublicThirdPartyScripts'
import FinancialProductSchema from '@/components/FinancialProductSchema'

export const metadata: Metadata = {
  title: 'Capital Bridge Solutions | DSCR Loans, Private Money & Investor Financing',
  description: 'California & nationwide real estate investor mortgage brokerage (NMLS #252085). DSCR rental loans from 5.99%, standalone 2nd-lien equity rescue, and fast 7–10 day closings with no tax returns required. Call (949) 339-3555.',
  keywords: 'DSCR loans, hard money loans, investment property financing, real estate investor loans, no tax return loans, self-employed loans, rental property loans, fix and flip loans, bridge loans, commercial real estate loans',
  authors: [{ name: 'Capital Bridge Solutions' }],
  creator: 'Capital Bridge Solutions',
  publisher: 'Capital Bridge Solutions',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://www.capitalbridgesolutions.com'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Capital Bridge Solutions - Real Estate Investment Financing',
    description: 'Specialized DSCR loans and investment property financing. Get approved in 24-48 hours with no tax returns required. Rates from 5.99%.',
    url: 'https://www.capitalbridgesolutions.com',
    siteName: 'Capital Bridge Solutions',
    images: [
      {
        url: '/logo.png',
        width: 500,
        height: 200,
        alt: 'Capital Bridge Solutions - Investment Property Financing',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Capital Bridge Solutions - DSCR Loans & Investment Financing',
    description: 'Get approved for investment property loans in 24-48 hours. No tax returns required. Competitive rates starting at 5.99%.',
    images: ['/logo.png'],
    creator: '@capbridgesol',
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
  verification: {
    google: 'your-google-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Capital Bridge Solutions",
    "url": "https://www.capitalbridgesolutions.com",
    "logo": "https://www.capitalbridgesolutions.com/Small_logo_CBS.png",
    "image": "https://www.capitalbridgesolutions.com/Small_logo_CBS.png",
    "description": "Specialized DSCR loans, hard money loans, and investment property financing for real estate investors.",
    "telephone": "+19493393555",
    "email": "info@capitalbridgesolutions.com",
    "address": {
      "@type": "PostalAddress",
      "addressRegion": "CA",
      "addressCountry": "US"
    },
    "sameAs": [
      "https://www.instagram.com/capitalbridgesol/",
      "https://www.facebook.com/profile.php?id=61595310603391",
      "https://x.com/capbridgesol",
      "https://www.tiktok.com/@capitalbridgesolutions",
      "https://www.capitalbridgesolutions.com"
    ],
    "areaServed": {
      "@type": "Country",
      "name": "United States"
    }
  };

  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <link rel="icon" href="/Small_logo_CBS.png" type="image/png" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="manifest" href="/manifest.json" />
        <link rel="canonical" href="https://www.capitalbridgesolutions.com" />
        <meta name="theme-color" content="#3b82f6" />
        <link rel="apple-touch-icon" href="/Small_logo_CBS.png" />

        {/* Google Tag Manager - suppressed on /rescue/* for strict PII hygiene */}
        <Script id="gtm-head" strategy="afterInteractive">
          {`(function(w,d,s,l,i){if(w.location&&w.location.pathname&&w.location.pathname.indexOf('/rescue')===0)return;w[l]=w[l]||[];w[l].push({'gtm.start':
          new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
          'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
          })(window,document,'script','dataLayer','GTM-M79RZRQ9');`}
        </Script>

        {/* AppLovin Axon Pixel - suppressed on /rescue/* for strict PII hygiene */}
        <Script id="applovin-pixel" strategy="afterInteractive">
          {`
            if (!(window.location && window.location.pathname && window.location.pathname.indexOf('/rescue') === 0)) {
              var AXON_EVENT_KEY="a74d8b0d-de35-4d89-808f-03c9e051ec68";
              !function(e,r){var t=["https://s.axon.ai/pixel.js","https://res4.applovin.com/p/l/loader.iife.js"];if(!e.axon){var a=e.axon=function(){a.performOperation?a.performOperation.apply(a,arguments):a.operationQueue.push(arguments)};a.operationQueue=[],a.ts=Date.now(),a.eventKey=AXON_EVENT_KEY;for(var n=r.getElementsByTagName("script")[0],o=0;o<t.length;o++){var i=r.createElement("script");i.async=!0,i.src=t[o],n.parentNode.insertBefore(i,n)}}}(window,document);
              axon("init");
            }
          `}
        </Script>

        {/* Structured Schema for Generative AI Search */}
        <FinancialProductSchema />

        <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />
        <meta name="msvalidate.01" content="YOUR_BING_VERIFICATION_CODE" />

        {/* Structured Data - Organization */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FinancialService",
              "@id": "https://www.capitalbridgesolutions.com/#organization",
              "name": "Capital Bridge Solutions",
              "alternateName": "CBS Loans",
              "url": "https://www.capitalbridgesolutions.com",
              "logo": "https://www.capitalbridgesolutions.com/logo.png",
              "image": "https://www.capitalbridgesolutions.com/logo.png",
              "description": "Specialized lending solutions for real estate investors. DSCR loans, hard money loans, and refinancing options with no tax returns required.",
              "telephone": "+1-949-339-3555",
              "email": "info@capitalbridgesolutions.com",
              "address": {
                "@type": "PostalAddress",
                "addressLocality": "Southern California",
                "addressRegion": "CA",
                "addressCountry": "US",
                "areaServed": "United States"
              },
              "geo": {
                "@type": "GeoCoordinates",
                "latitude": "33.6846",
                "longitude": "-117.8265"
              },
              "sameAs": [
                "https://www.facebook.com/profile.php?id=61595310603391",
                "https://www.instagram.com/capitalbridgesol/",
                "https://www.youtube.com/@capitalbridgesolutions",
                "https://www.linkedin.com/company/capital-bridge-solutions",
                "https://x.com/capbridgesol"
              ],
              "priceRange": "$$",
              "openingHoursSpecification": [
                {
                  "@type": "OpeningHoursSpecification",
                  "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
                  "opens": "09:00",
                  "closes": "17:00"
                }
              ],
              "paymentAccepted": "Cash, Check, Wire Transfer, ACH",
              "currenciesAccepted": "USD",
              "areaServed": [
                {
                  "@type": "Country",
                  "name": "United States"
                },
                {
                  "@type": "State",
                  "name": "California",
                  "containedInPlace": {
                    "@type": "Country",
                    "name": "United States"
                  }
                },
                {
                  "@type": "State",
                  "name": "Texas"
                },
                {
                  "@type": "State",
                  "name": "Florida"
                },
                {
                  "@type": "State",
                  "name": "Arizona"
                },
                {
                  "@type": "State",
                  "name": "Nevada"
                }
              ],
              "serviceArea": {
                "@type": "GeoCircle",
                "geoMidpoint": {
                  "@type": "GeoCoordinates",
                  "latitude": "33.6846",
                  "longitude": "-117.8265"
                },
                "geoRadius": "3000 mi"
              },
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "Real Estate Investment Loans",
                "itemListElement": [
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "DSCR Loans",
                      "description": "Debt Service Coverage Ratio loans for investment properties"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "Hard Money Loans",
                      "description": "Fast funding for fix and flip projects"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "Bridge Loans",
                      "description": "Short-term financing solutions"
                    }
                  }
                ]
              }
            })
          }}
        />

        {/* Structured Data - WebSite */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              "url": "https://www.capitalbridgesolutions.com",
              "name": "Capital Bridge Solutions",
              "description": "Real estate investment financing solutions",
              "publisher": {
                "@id": "https://www.capitalbridgesolutions.com/#organization"
              },
              "potentialAction": {
                "@type": "SearchAction",
                "target": "https://www.capitalbridgesolutions.com/search?q={search_term_string}",
                "query-input": "required name=search_term_string"
              }
            })
          }}
        />

        {/* Structured Data - BreadcrumbList */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              "itemListElement": [
                {
                  "@type": "ListItem",
                  "position": 1,
                  "name": "Home",
                  "item": "https://www.capitalbridgesolutions.com"
                },
                {
                  "@type": "ListItem",
                  "position": 2,
                  "name": "Services",
                  "item": "https://www.capitalbridgesolutions.com/services"
                }
              ]
            })
          }}
        />

        {/* Structured Data - Service */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              "serviceType": "DSCR Loans",
              "provider": {
                "@id": "https://www.capitalbridgesolutions.com/#organization"
              },
              "areaServed": "United States",
              "description": "Debt Service Coverage Ratio loans for real estate investors. No tax returns required. Qualify based on rental income.",
              "offers": {
                "@type": "Offer",
                "priceSpecification": {
                  "@type": "UnitPriceSpecification",
                  "price": "5.5",
                  "priceCurrency": "USD",
                  "unitText": "percent APR starting rate"
                }
              }
            })
          }}
        />
      </head>
      <body className="font-sans antialiased min-h-screen flex flex-col bg-[#060B16] text-slate-50 selection:bg-blue-500/30 selection:text-white">

        {/* Google Tag Manager (noscript) - immediately after opening body tag */}
        <noscript>
          <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M79RZRQ9"
            height="0" width="0" style={{ display: 'none', visibility: 'hidden' }}></iframe>
        </noscript>

        {/* Google Analytics 4 */}
        {/* External analytics scripts gated off /rescue/* for zero PII Referer leakage */}
        <PublicThirdPartyScripts />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            if (!(window.location && window.location.pathname && window.location.pathname.indexOf('/rescue') === 0)) {
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              
              // Google Analytics 4
              gtag('config', 'G-7NK1LHZNVS', {
                page_path: window.location.pathname,
                send_page_view: true
              });
              
              // Google Ads Conversion Tracking
              gtag('config', 'AW-1002915679');
            }
          `}
        </Script>
        {/* Conversion event snippet for phone calls */}
        <Script id="phone-conversion" strategy="afterInteractive">
          {`
            if (!(window.location && window.location.pathname && window.location.pathname.indexOf('/rescue') === 0) && typeof gtag === 'function') {
              gtag('config', 'AW-1002915679/nvg3CMaA2J4bEN-Ond4D', {
                'phone_conversion_number': '(949)339-3555'
              });
            }
          `}
        </Script>

        {/* Meta Pixel (Facebook Retargeting) - suppressed on /rescue/* for strict PII hygiene */}
        {process.env.NEXT_PUBLIC_META_PIXEL_ID && (
          <>
            <Script id="meta-pixel" strategy="afterInteractive">
              {`
                if (!(window.location && window.location.pathname && window.location.pathname.indexOf('/rescue') === 0)) {
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '${process.env.NEXT_PUBLIC_META_PIXEL_ID}');
                  fbq('track', 'PageView');
                }
              `}
            </Script>
          </>
        )}

        <ApplovinPageView />
        <Navigation />
        {children}
        <Footer />
        <TrustBar />
        <IntentTracking />
        <CapChatWidget />
      </body>
    </html>
  )
}
