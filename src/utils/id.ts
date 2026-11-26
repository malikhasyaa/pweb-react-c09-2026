/**
 * Menghasilkan ID unik menggunakan `crypto.randomUUID()` bila tersedia,
 * dengan fallback aman berbasis timestamp dan angka acak.
 */
export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `id-${timestamp}-${randomPart}`;
}
