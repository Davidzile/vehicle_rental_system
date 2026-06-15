'use client';
import { useState, useEffect, useRef } from 'react';

/**
 * Persists form values in sessionStorage so they survive page refreshes.
 * Sensitive fields (passwords, PINs) must be excluded by the caller —
 * simply don't include them in the `initial` object.
 *
 * @param key      - Unique sessionStorage key for this form.
 * @param initial  - Default values (only safe / non-sensitive fields).
 * @returns        - { values, set, clear }
 *   values  Current form values (restored from storage on mount).
 *   set     Merge a partial update into values (and storage).
 *   clear   Wipe storage and reset to initial values (call on successful submit).
 */
export function useFormPersist<T extends Record<string, unknown>>(
  key: string,
  initial: T,
) {
  const initialRef = useRef(initial);

  const [values, setValues] = useState<T>(() => {
    if (typeof window === 'undefined') return initial;
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) return { ...initial, ...JSON.parse(raw) };
    } catch {}
    return initial;
  });

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify(values));
    } catch {}
  }, [key, values]);

  const set = (patch: Partial<T>) =>
    setValues((prev) => ({ ...prev, ...patch }));

  const clear = () => {
    try { sessionStorage.removeItem(key); } catch {}
    setValues(initialRef.current);
  };

  return { values, set, clear } as const;
}
