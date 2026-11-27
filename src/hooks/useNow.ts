import { useEffect, useState } from 'react';

/**
 * Mengembalikan timestamp `Date.now()` yang diperbarui berkala.
 *
 * Dipakai untuk derived state berbasis waktu (mis. Rawan Ghosting) agar nilai
 * tidak dibaca langsung saat render dan badge ikut berubah tanpa refresh.
 * Interval selalu dibersihkan saat unmount.
 */
export function useNow(intervalMs = 60_000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timerId = window.setInterval(() => {
      setNow(Date.now());
    }, intervalMs);

    return () => {
      window.clearInterval(timerId);
    };
  }, [intervalMs]);

  return now;
}
