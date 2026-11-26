import { useEffect, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

function resolveInitialValue<T>(initialValue: T | (() => T)): T {
  return typeof initialValue === 'function'
    ? (initialValue as () => T)()
    : initialValue;
}

function readStoredValue<T>(key: string, initialValue: T | (() => T)): T {
  if (typeof window === 'undefined') {
    return resolveInitialValue(initialValue);
  }

  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) {
      return resolveInitialValue(initialValue);
    }
    return JSON.parse(raw) as T;
  } catch {
    return resolveInitialValue(initialValue);
  }
}

/**
 * Custom hook untuk membaca dan menyimpan state ke `localStorage` secara aman.
 * Menangani kondisi SSR, JSON korup, serta kegagalan akses/kuota `localStorage`.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T),
): [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() =>
    readStoredValue(key, initialValue),
  );

  const prevKeyRef = useRef(key);

  useEffect(() => {
    if (prevKeyRef.current !== key) {
      prevKeyRef.current = key;
      setStoredValue(readStoredValue(key, initialValue));
    }
  }, [key, initialValue]);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Abaikan kegagalan penulisan (mis. mode privat atau kuota penuh) agar UI tetap berjalan.
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
