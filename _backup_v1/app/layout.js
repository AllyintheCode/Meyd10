import './globals.css';
import { Space_Grotesk, Unbounded } from 'next/font/google';

const grotesk = Space_Grotesk({ subsets: ['latin', 'latin-ext'], variable: '--f-body' });
const unbounded = Unbounded({ subsets: ['latin', 'latin-ext'], variable: '--f-head', weight: ['600', '800'] });

export const metadata = {
  title: 'MEYD10 — Rəqabət. Aktivlik. Həyat.',
  description: 'MEYD10 — rəqibini tap, rəqabətə qoşul, öz meydanını yarat.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="az" className={`${grotesk.variable} ${unbounded.variable}`}>
      <body>{children}</body>
    </html>
  );
}
