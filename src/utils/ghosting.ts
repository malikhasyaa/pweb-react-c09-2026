import type { Application, ApplicationStatus } from '../types';
import { createActivityLog } from './applicationHelpers';

/**
 * Ambang Rawan Ghosting: lamaran APPLIED/SCREENING yang tidak berubah lebih dari 14 hari.
 */
export const GHOSTING_THRESHOLD_DAYS = 14;

/**
 * Hanya status ini yang bisa dianggap rawan ghosting.
 */
export const GHOSTING_ELIGIBLE_STATUSES: readonly ApplicationStatus[] = [
  'APPLIED',
  'SCREENING',
];

const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Selisih hari penuh antara `lastUpdatedAt` dan `now` (dibulatkan ke bawah).
 * Mengembalikan `Infinity` bila timestamp tidak valid agar lamaran korup tetap dianggap rawan.
 */
export function getDaysSinceUpdate(
  application: Application,
  now: number = Date.now(),
): number {
  const updatedAt = new Date(application.lastUpdatedAt).getTime();

  if (Number.isNaN(updatedAt)) {
    return Number.POSITIVE_INFINITY;
  }

  return Math.floor((now - updatedAt) / MS_PER_DAY);
}

/**
 * Derived state Rawan Ghosting: status APPLIED/SCREENING dan tidak berubah > 14 hari.
 *
 * Perbandingan memakai selisih milidetik langsung (bukan hari yang dibulatkan)
 * agar ambang 14 hari tepat dan tidak bergantung pada pembulatan ke bawah.
 */
export function isRawanGhosting(
  application: Application,
  now: number = Date.now(),
): boolean {
  if (!GHOSTING_ELIGIBLE_STATUSES.includes(application.status)) {
    return false;
  }

  const updatedAt = new Date(application.lastUpdatedAt).getTime();

  if (Number.isNaN(updatedAt)) {
    return true;
  }

  return now - updatedAt > GHOSTING_THRESHOLD_DAYS * MS_PER_DAY;
}

/**
 * Menghitung jumlah lamaran yang sedang rawan ghosting dari seluruh data.
 */
export function countRawanGhosting(
  applications: readonly Application[],
  now: number = Date.now(),
): number {
  return applications.filter((application) => isRawanGhosting(application, now))
    .length;
}

export const GHOSTING_SIMULATION_DAYS = 15;

/**
 * Simulasi +15 Hari: memundurkan `lastUpdatedAt` agar badge Rawan Ghosting
 * bisa diuji langsung saat demo. Mengembalikan entri baru (immutable).
 */
export function simulateGhosting(
  application: Application,
  now: number = Date.now(),
): Application {
  const shifted = new Date(now - GHOSTING_SIMULATION_DAYS * MS_PER_DAY).toISOString();

  return {
    ...application,
    lastUpdatedAt: shifted,
    activityLogs: [
      ...application.activityLogs,
      createActivityLog(
        `Simulasi waktu: lastUpdatedAt dimundurkan ${GHOSTING_SIMULATION_DAYS} hari.`,
      ),
    ],
  };
}
