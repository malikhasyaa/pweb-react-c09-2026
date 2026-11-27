import type { Application, ApplicationStatus } from '../types';
import { STATUS_LABELS } from '../types';
import { useWarRoom } from '../hooks/useWarRoom';
import type { WarRoomSort } from '../hooks/useWarRoom';
import { getMatchLevel } from '../utils/skillMatch';

const STATUS_OPTIONS: readonly ApplicationStatus[] = [
  'WISHLIST',
  'APPLIED',
  'SCREENING',
  'INTERVIEW',
  'OFFER',
  'REJECTED',
  'GHOSTED',
];

const SORT_LABELS: Record<WarRoomSort, string> = {
  newest: 'Terbaru',
  'interview-nearest': 'Jadwal Interview Terdekat',
  'offer-highest': 'Offer Tertinggi',
};

interface WarRoomProps {
  applications: readonly Application[];
  kaptenSkills: readonly string[];
  onSimulateGhosting: (id: string) => void;
  onSelectApplication: (id: string) => void;
}

function formatDateTime(value?: string): string {
  if (!value) {
    return 'Belum dijadwalkan';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

/**
 * Fitur 3 — War Room Pipeline, Ghosting & Bentrok Jadwal.
 */
export function WarRoom({
  applications,
  kaptenSkills,
  onSimulateGhosting,
  onSelectApplication,
}: WarRoomProps) {
  const {
    visibleRows,
    ghostingCount,
    totalCount,
    keyword,
    setKeyword,
    statusFilter,
    setStatusFilter,
    ghostingOnly,
    setGhostingOnly,
    sortOrder,
    setSortOrder,
    hasActiveFilters,
    resetFilters,
  } = useWarRoom({ applications, kaptenSkills });

  return (
    <section className="panel" aria-labelledby="war-room-heading">
      <div className="panel-header explorer-header">
        <div>
          <p className="eyebrow">War Room Lamaran</p>
          <h2 id="war-room-heading">Pipeline Lamaran Kapten</h2>
        </div>
        <span className="count-pill">{totalCount} lamaran</span>
      </div>

      <div className="explorer-controls war-room-controls">
        <div className="control-field search-field">
          <label htmlFor="war-room-search">Cari Lamaran</label>
          <input
            id="war-room-search"
            type="search"
            className="text-input"
            placeholder="Cari perusahaan, posisi, atau skill..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>

        <div className="control-field">
          <label htmlFor="war-room-status">Filter Status</label>
          <select
            id="war-room-status"
            className="select-input"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as ApplicationStatus | 'ALL')
            }
          >
            <option value="ALL">Semua Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <div className="control-field">
          <label htmlFor="war-room-sort">Urutkan</label>
          <select
            id="war-room-sort"
            className="select-input"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as WarRoomSort)}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="results-bar">
        <label className="toggle-field">
          <input
            type="checkbox"
            checked={ghostingOnly}
            onChange={(event) => setGhostingOnly(event.target.checked)}
          />
          Hanya Rawan Ghosting ({ghostingCount})
        </label>

        <p>
          Menampilkan <strong>{visibleRows.length}</strong> dari{' '}
          <strong>{totalCount}</strong> lamaran
          {hasActiveFilters ? (
            <button type="button" className="btn-link reset-inline" onClick={resetFilters}>
              Reset filter
            </button>
          ) : null}
        </p>
      </div>

      {visibleRows.length === 0 ? (
        <div className="state-box">
          <h3>{totalCount === 0 ? 'Belum Ada Lamaran' : 'Tidak Ada Lamaran yang Cocok'}</h3>
          <p>
            {totalCount === 0
              ? 'Simpan lowongan dari Eksplorasi Lowongan atau tambahkan lamaran lewat form manual.'
              : 'Coba ubah kata kunci, status, atau matikan filter Rawan Ghosting.'}
          </p>
        </div>
      ) : (
        <ul className="application-list">
          {visibleRows.map((row) => {
            const {
              application,
              matchScore,
              checklistDone,
              checklistTotal,
              isGhosting,
              daysSinceUpdate,
            } = row;
            const matchLevel = getMatchLevel(matchScore);
            const canSimulate =
              application.status === 'APPLIED' || application.status === 'SCREENING';

            return (
              <li key={application.id} className="application-row">
                <div className="application-main">
                  <p className="job-company">{application.company}</p>
                  <h3 className="application-role">{application.role}</h3>

                  <div className="job-meta">
                    <span className={`status-badge status-${application.status.toLowerCase()}`}>
                      {STATUS_LABELS[application.status]}
                    </span>
                    <span className="meta-pill">{application.workMode}</span>
                    <span className="meta-pill">
                      CV: {application.cvVersion ?? '—'}
                    </span>
                    <span className="meta-pill">
                      Checklist {checklistDone}/{checklistTotal}
                    </span>
                    <span className="meta-pill">
                      Interview: {formatDateTime(application.interviewDateTime)}
                    </span>
                    {isGhosting ? (
                      <span className="ghosting-badge">
                        Rawan Ghosting · {daysSinceUpdate} hari
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="application-side">
                  <span
                    className={`match-badge match-${matchLevel}`}
                    aria-label={`Skill match ${matchScore}%`}
                  >
                    <span className="match-score">{matchScore}%</span>
                    <span className="match-label">Match</span>
                  </span>

                  {canSimulate ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onSimulateGhosting(application.id)}
                    >
                      Simulasi +15 Hari
                    </button>
                  ) : null}

                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onSelectApplication(application.id)}
                  >
                    Detail &amp; Latihan
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}