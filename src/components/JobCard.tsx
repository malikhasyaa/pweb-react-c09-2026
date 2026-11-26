import type { JobListing, SkillMatchResult } from '../types';
import { getMatchLevel } from '../utils/skillMatch';

interface JobCardProps {
  job: JobListing;
  matchResult: SkillMatchResult;
  isSaved: boolean;
  onSaveToWishlist: (job: JobListing) => void;
}

function formatPublicationDate(isoDate: string): string {
  if (!isoDate) {
    return 'Tanggal tidak tersedia';
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

function stripHtmlTags(rawHtml: string): string {
  return rawHtml
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function JobCard({
  job,
  matchResult,
  isSaved,
  onSaveToWishlist,
}: JobCardProps) {
  const matchLevel = getMatchLevel(matchResult.score);
  const plainDescription = stripHtmlTags(job.description);

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="job-identity">
          <p className="job-company">{job.company}</p>
          <h3 className="job-title">{job.title}</h3>
        </div>

        <div
          className={`match-badge match-${matchLevel}`}
          aria-label={`Skill match ${matchResult.score}%`}
        >
          <span className="match-score">{matchResult.score}%</span>
          <span className="match-label">Match</span>
        </div>
      </div>

      <div className="job-meta">
        <span className="meta-pill">{job.category}</span>
        <span className="meta-pill">{job.location}</span>
        <span className="meta-pill">{job.jobType}</span>
        {job.salary ? <span className="meta-pill meta-salary">{job.salary}</span> : null}
        <span className="meta-date">{formatPublicationDate(job.publicationDate)}</span>
      </div>

      {plainDescription ? (
        <p className="job-description">{plainDescription}</p>
      ) : null}

      <div className="skills-breakdown">
        {job.requiredSkills.length === 0 ? (
          <p className="skills-note">
            Lowongan ini tidak mencantumkan tag skill spesifik (Match Score 0%).
          </p>
        ) : (
          <>
            <div className="skill-group">
              <span className="skill-group-label">
                Skill Cocok ({matchResult.matchedSkills.length})
              </span>
              <div className="tag-row">
                {matchResult.matchedSkills.length > 0 ? (
                  matchResult.matchedSkills.map((skill) => (
                    <span key={skill} className="tag tag-matched">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="tag-empty">Belum ada yang cocok</span>
                )}
              </div>
            </div>

            <div className="skill-group">
              <span className="skill-group-label">
                Perlu Dipelajari ({matchResult.missingSkills.length})
              </span>
              <div className="tag-row">
                {matchResult.missingSkills.length > 0 ? (
                  matchResult.missingSkills.map((skill) => (
                    <span key={skill} className="tag tag-missing">
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="tag-empty">Semua skill terpenuhi!</span>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="job-card-actions">
        <button
          type="button"
          className={isSaved ? 'btn btn-saved' : 'btn btn-primary'}
          disabled={isSaved}
          onClick={() => onSaveToWishlist(job)}
        >
          {isSaved ? 'Sudah Dilamar' : 'Simpan ke Wishlist'}
        </button>

        {job.url ? (
          <a
            href={job.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-outline"
          >
            Lihat Detail
          </a>
        ) : null}
      </div>
    </article>
  );
}
