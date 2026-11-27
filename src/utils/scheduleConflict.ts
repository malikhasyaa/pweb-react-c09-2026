import type { Application } from '../types';

/**
 * Dua interview dianggap bentrok bila selisih waktunya kurang dari 60 menit.
 */
export const INTERVIEW_CONFLICT_WINDOW_MINUTES = 60;

export interface InterviewConflict {
  first: Application;
  second: Application;
  /** Selisih absolut dalam menit (selalu >= 0). */
  gapMinutes: number;
}

function parseInterviewTime(application: Application): number | null {
  if (application.status !== 'INTERVIEW' || !application.interviewDateTime) {
    return null;
  }

  const parsed = new Date(application.interviewDateTime).getTime();
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Mencari semua pasangan lamaran INTERVIEW yang jadwalnya berselisih < 60 menit.
 *
 * Selalu dihitung dari SELURUH `applications`, bukan hasil filter, agar banner
 * bentrok tetap tampil saat daftar sedang difilter.
 */
export function findInterviewConflicts(
  applications: readonly Application[],
  windowMinutes: number = INTERVIEW_CONFLICT_WINDOW_MINUTES,
): InterviewConflict[] {
  const scheduled = applications
    .map((application) => ({
      application,
      time: parseInterviewTime(application),
    }))
    .filter(
      (entry): entry is { application: Application; time: number } =>
        entry.time !== null,
    )
    .sort((a, b) => a.time - b.time);

  const conflicts: InterviewConflict[] = [];

  for (let i = 0; i < scheduled.length; i += 1) {
    for (let j = i + 1; j < scheduled.length; j += 1) {
      const gapMinutes = Math.abs(scheduled[j].time - scheduled[i].time) / 60000;

      if (gapMinutes < windowMinutes) {
        conflicts.push({
          first: scheduled[i].application,
          second: scheduled[j].application,
          gapMinutes: Math.round(gapMinutes),
        });
      }
    }
  }

  return conflicts;
}
