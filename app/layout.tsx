import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { siteUrl } from '@/lib/seo';
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: '/favicon.ico', type: 'image/x-icon', sizes: '16x16 20x20 24x24 32x32 48x48 64x64' },
      { url: '/favicon.svg?v=truck', type: 'image/svg+xml', sizes: 'any' },
    ],
  },
  title: 'AZ Sport Trucks | Old-school soul. Built to perform.',
  description: 'Classic trucks built to be driven hard. AZ Sport Trucks pairs old-school character with modern powertrains, dialed-in suspension, and confident braking for pro-touring and off-road builds.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <script
          id="google-tag-init"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-T7P4C9L8"
        />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
