'use client';
// Səhifədə gözlənilməz server xətası (məs. verilənlər bazası müvəqqəti əlçatmazdır) olanda
// Next-in boz standart mesajı əvəzinə brendli ekran göstərilir. Əsl səbəb Vercel → Logs-dadır.
import { startTransition, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ErrorScreen from '@/views/site/ErrorScreen';

export default function ErrorPage({ error, reset }) {
  const router = useRouter();
  useEffect(() => { console.error(error); }, [error]);
  // Server komponentinin xətası üçün reset() kifayət deyil — məlumatı serverdən yenidən istəyirik.
  const retry = () => startTransition(() => { router.refresh(); reset(); });
  return <ErrorScreen digest={error?.digest} onRetry={retry} />;
}
