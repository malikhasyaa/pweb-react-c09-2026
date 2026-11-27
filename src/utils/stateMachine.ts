import type { ApplicationStatus } from '../types';

/**
 * Diagram State Machine lamaran.
 *
 * Aturan yang mengikat (sesuai soal):
 * - OFFER dan REJECTED bersifat final (tidak punya transisi keluar).
 * - GHOSTED hanya boleh kembali ke SCREENING.
 * - WISHLIST tidak boleh langsung ke OFFER.
 */
export const ALLOWED_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ['APPLIED'],
  APPLIED: ['SCREENING', 'REJECTED', 'GHOSTED'],
  SCREENING: ['INTERVIEW', 'REJECTED', 'GHOSTED'],
  INTERVIEW: ['OFFER', 'REJECTED'],
  OFFER: [],
  REJECTED: [],
  GHOSTED: ['SCREENING'],
};

/**
 * Status yang wajib mengisi data tambahan saat perpindahan terjadi.
 */
export type RequiredFieldStatus = 'APPLIED' | 'INTERVIEW' | 'OFFER';

/**
 * Daftar status tujuan yang sah dari status saat ini.
 */
export function getAllowedTransitions(
  current: ApplicationStatus,
): ApplicationStatus[] {
  return ALLOWED_TRANSITIONS[current];
}

/**
 * Mengecek apakah perpindahan `from` -> `to` diizinkan oleh State Machine.
 */
export function canTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
): boolean {
  return ALLOWED_TRANSITIONS[from].includes(to);
}

/**
 * Status final tidak dapat diubah lagi.
 */
export function isFinalStatus(status: ApplicationStatus): boolean {
  return ALLOWED_TRANSITIONS[status].length === 0;
}
