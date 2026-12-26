'use client';
// Kök layout-un özü xəta verəndə (məs. daxil olmuş istifadəçinin sessiyası yoxlanarkən baza əlçatmazdır)
// Next layout-un yerinə bu faylı göstərir — ona görə <html>/<body> və stillər burada ayrıca verilir.
// Brend şriftləri layout-da yükləndiyi üçün burada sistem şriftləri istifadə olunur.
import './globals.css';
import './site.css';
import './pages.css';
import ErrorScreen from '@/views/site/ErrorScreen';

const SYS_FONT = 'system-ui, -apple-system, Segoe UI, sans-serif';

export default function GlobalError({ error }) {
  return (
    <html lang="az" style={{ '--f-body': SYS_FONT, '--f-head': SYS_FONT }}>
      <body>
        <ErrorScreen digest={error?.digest} onRetry={() => window.location.reload()} />
      </body>
    </html>
  );
}
