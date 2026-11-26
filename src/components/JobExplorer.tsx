import { useMemo, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { useJobListings } from '../hooks/useJobListings';
import type { Application, JobListing, SkillMatchResult } from '../types';
import { isJobInApplications } from '../utils/applicationHelpers';
import { calculateSkillMatch } from '../utils/skillMatch';
import { JobCard } from './JobCard';

type SortOrder = 'match-desc' | 'newest';

interface JobExplorerProps {
  kaptenSkills: readonly string[];
  applications: readonly Application[];
  onSaveToWishlist: (job: JobListing) => void;
}

interface JobWithMatch {
  job: JobListing;
  matchResult: SkillMatchResult;
}

export function JobExplorer({
  kaptenSkills,
  applications,
  onSaveToWishlist,
}: JobExplorerProps) {
  const {
    jobs,
    source,
    isLoading,
    error,
    retryPrimary,
    useLocalFallback,
  } = useJobListings();

  const [keyword, setKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [sortOrder, setSortOrder] = useState<SortOrder>('match-desc');

  const debouncedKeyword = useDebounce(keyword, 400);

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const job of jobs) {
      if (job.category) {
        unique.add(job.category);
      }
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [jobs]);

  const activeCategory =
    selectedCategory === 'ALL' || categories.includes(selectedCategory)
      ? selectedCategory
      : 'ALL';

  const jobsWithMatch = useMemo<JobWithMatch[]>(() => {
    const normalizedQuery = debouncedKeyword.trim().toLowerCase();

    const filtered = jobs.filter((job) => {
      if (activeCategory !== 'ALL' && job.category !== activeCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchableFields = [
        job.title,
        job.company,
        job.category,
        job.location,
        ...job.requiredSkills,
      ];

      return searchableFields.some((field) =>
        field.toLowerCase().includes(normalizedQuery),
      );
    });

    const enriched = filtered.map((job) => ({
      job,
      matchResult: calculateSkillMatch(kaptenSkills, job.requiredSkills),
    }));

    return enriched.sort((a, b) => {
      if (sortOrder === 'match-desc') {
        if (b.matchResult.score !== a.matchResult.score) {
          return b.matchResult.score - a.matchResult.score;
        }
        return (
          b.matchResult.matchedSkills.length - a.matchResult.matchedSkills.length
        );
      }

      const dateA = new Date(a.job.publicationDate).getTime() || 0;
      const dateB = new Date(b.job.publicationDate).getTime() || 0;
      return dateB - dateA;
    });
  }, [jobs, activeCategory, debouncedKeyword, kaptenSkills, sortOrder]);

  const hasActiveFilters =
    keyword.trim().length > 0 || activeCategory !== 'ALL';

  const handleResetFilters = () => {
    setKeyword('');
    setSelectedCategory('ALL');
  };

  return (
    <section className="panel explorer-panel" aria-labelledby="explorer-heading">
      <div className="panel-header explorer-header">
        <div>
          <p className="eyebrow">Eksplorasi Lowongan</p>
          <h2 id="explorer-heading">Peluang Magang & Remote Tech</h2>
        </div>

        <div className="source-actions">
          <span
            className={
              source === 'remotive' ? 'source-badge live' : 'source-badge local'
            }
          >
            {source === 'remotive' ? 'Remotive API' : 'Fallback Lokal Indonesia'}
          </span>

          {source === 'fallback' && !isLoading ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={retryPrimary}
            >
              Muat dari Remotive
            </button>
          ) : null}
        </div>
      </div>

      <div className="explorer-controls">
        <div className="control-field search-field">
          <label htmlFor="job-search-input">Cari Lowongan</label>
          <input
            id="job-search-input"
            type="search"
            className="text-input"
            placeholder="Cari posisi, perusahaan, atau skill (mis. React, Go)..."
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
        </div>

        <div className="control-field">
          <label htmlFor="job-category-select">Kategori</label>
          <select
            id="job-category-select"
            className="select-input"
            value={activeCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="ALL">Semua Kategori</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="control-field">
          <label htmlFor="job-sort-select">Urutkan</label>
          <select
            id="job-sort-select"
            className="select-input"
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
          >
            <option value="match-desc">Skill Match Tertinggi</option>
            <option value="newest">Terbaru</option>
          </select>
        </div>
      </div>

      {!isLoading && !error ? (
        <div className="results-bar">
          <p>
            Menampilkan <strong>{jobsWithMatch.length}</strong> dari{' '}
            <strong>{jobs.length}</strong> lowongan
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              className="btn-link"
              onClick={handleResetFilters}
            >
              Reset filter
            </button>
          ) : null}
        </div>
      ) : null}

      {isLoading ? (
        <div className="state-box" role="status" aria-live="polite">
          <div className="spinner" aria-hidden="true" />
          <h3>Memuat daftar lowongan...</h3>
          <p>
            Mengambil data dari{' '}
            {source === 'remotive' ? 'Remotive API' : 'fallback lokal'}.
          </p>
        </div>
      ) : error ? (
        <div className="state-box state-error" role="alert">
          <h3>Gagal Memuat Lowongan</h3>
          <p>{error}</p>
          <div className="state-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={retryPrimary}
            >
              Coba Lagi
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={useLocalFallback}
            >
              Gunakan Fallback Lokal
            </button>
          </div>
        </div>
      ) : jobsWithMatch.length === 0 ? (
        <div className="state-box">
          <h3>Belum Ada Lowongan yang Cocok</h3>
          <p>
            {jobs.length === 0
              ? 'Daftar lowongan kosong dari sumber data saat ini.'
              : 'Coba ubah kata kunci pencarian atau pilih kategori lain.'}
          </p>
          <div className="state-actions">
            {hasActiveFilters ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleResetFilters}
              >
                Reset Pencarian & Filter
              </button>
            ) : null}
            {source === 'remotive' ? (
              <button
                type="button"
                className="btn btn-outline"
                onClick={useLocalFallback}
              >
                Gunakan Fallback Lokal
              </button>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="jobs-grid">
          {jobsWithMatch.map(({ job, matchResult }) => (
            <JobCard
              key={job.id}
              job={job}
              matchResult={matchResult}
              isSaved={isJobInApplications(job, applications)}
              onSaveToWishlist={onSaveToWishlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}
