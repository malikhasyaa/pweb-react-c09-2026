import type { Application } from '../types';
import { findInterviewConflicts } from '../utils/scheduleConflict';

interface ConflictBannerProps {
  applications: readonly Application[];
}

/**
 * Banner Bentrok Jadwal.
 *
 * Selalu dihitung dari SELURUH `applications` (bukan hasil filter), sehingga
 * peringatan tetap tampil walau daftar War Room sedang difilter.
 */
export function ConflictBanner({ applications }: ConflictBannerProps) {
  const conflicts = findInterviewConflicts(applications);

  if (conflicts.length === 0) {
    return null;
  }

  return (
    <div className="conflict-banner" role="alert">
      <strong>Peringatan Bentrok Jadwal Interview</strong>
      <ul className="conflict-list">
        {conflicts.map(({ first, second, gapMinutes }) => (
          <li key={`${first.id}-${second.id}`}>
            {first.company} — {first.role} ({first.interviewDateTime}) berselisih{' '}
            {gapMinutes} menit dengan {second.company} — {second.role} (
            {second.interviewDateTime}).
          </li>
        ))}
      </ul>
    </div>
  );
}
