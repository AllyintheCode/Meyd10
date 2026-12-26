import './globals.css';
import './site.css';
import './pages.css';
import './panel.css';
import localFont from 'next/font/local';
import { AppProvider } from '@/views/providers';
import { currentUserRecord } from '@/lib/auth';
import { selfUser } from '@/models';
import { BLOB_UPLOADS, SITE_URL } from '@/lib/env';

// Şriftlər layihənin içindədir (app/fonts, latin + latin-ext, variable woff2): build zamanı
// Google Fonts-a sorğu getmir — Vercel-də next/font/google cavabı pozulanda build dayanırdı.
const grotesk = localFont({ src: './fonts/SpaceGrotesk.woff2', weight: '300 700', variable: '--f-body', display: 'swap' });
const unbounded = localFont({ src: './fonts/Unbounded.woff2', weight: '500 900', variable: '--f-head', display: 'swap' });

const OG_IMAGE = '/media/img/w-hero.webp';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'MEYD10 — Rəqibini tap. Meydana çıx!', template: '%s · MEYD10' },
  description: 'MEYD10 — idman, oyun və rəqabət platforması. Rəqib və komanda yoldaşı tap, arenaları rezerv et, turnirlərə qoşul.',
  applicationName: 'MEYD10',
  icons: { icon: '/favicon.svg' },
  // Başlıq və təsvir hər səhifənin öz <title> / description-ından götürülür.
  openGraph: { type: 'website', locale: 'az_AZ', siteName: 'MEYD10', images: [OG_IMAGE] },
  twitter: { card: 'summary_large_image', images: [OG_IMAGE] },
};

export const viewport = { themeColor: '#050607', width: 'device-width', initialScale: 1 };
export const dynamic = 'force-dynamic';

export default async function RootLayout({ children }) {
  const user = selfUser(await currentUserRecord());
  return (
    // data-upload="blob": klient faylları birbaşa Vercel Blob-a yükləyir (views/lib/api.js).
    <html lang="az" className={`${grotesk.variable} ${unbounded.variable}`} data-upload={BLOB_UPLOADS ? 'blob' : undefined} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('m10pl'))document.documentElement.classList.add('pl-skip')}catch(e){}" }} />
      </head>
      <body>
        <AppProvider user={user}>{children}</AppProvider>
      </body>
    </html>
  );
}
