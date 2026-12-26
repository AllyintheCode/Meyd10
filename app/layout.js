import './globals.css';
import './site.css';
import './pages.css';
import './panel.css';
import { Space_Grotesk, Unbounded } from 'next/font/google';
import { AppProvider } from '@/views/providers';
import { currentUserRecord } from '@/lib/auth';
import { selfUser } from '@/models';

const grotesk = Space_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--f-body', display: 'swap' });
const unbounded = Unbounded({ subsets: ['latin', 'latin-ext'], variable: '--f-head', weight: ['500', '700', '800', '900'], display: 'swap' });

export const metadata = {
  title: { default: 'MEYD10 — Rəqibini tap. Meydana çıx!', template: '%s · MEYD10' },
  description: 'MEYD10 — idman, oyun və rəqabət platforması. Rəqib və komanda yoldaşı tap, arenaları rezerv et, turnirlərə qoşul.',
  icons: { icon: '/favicon.svg' },
};

export const viewport = { themeColor: '#050607', width: 'device-width', initialScale: 1 };
export const dynamic = 'force-dynamic';

export default function RootLayout({ children }) {
  const user = selfUser(currentUserRecord());
  return (
    <html lang="az" className={`${grotesk.variable} ${unbounded.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('m10pl'))document.documentElement.classList.add('pl-skip')}catch(e){}" }} />
      </head>
      <body>
        <AppProvider user={user}>{children}</AppProvider>
      </body>
    </html>
  );
}
