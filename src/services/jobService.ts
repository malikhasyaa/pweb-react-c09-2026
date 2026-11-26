import type {
  JobListing,
  RemotiveJobRaw,
  RemotiveJobsResponse,
} from '../types';
import { deduplicateSkills } from '../utils/skillMatch';

export const REMOTIVE_JOBS_URL =
  'https://remotive.com/api/remote-jobs?category=software-dev&limit=30';

export const FALLBACK_JOBS_URL = `${import.meta.env.BASE_URL}magang-fallback.json`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRemotiveJobRaw(value: unknown): value is RemotiveJobRaw {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidId =
    typeof value.id === 'number' || typeof value.id === 'string';

  return (
    hasValidId &&
    typeof value.title === 'string' &&
    typeof value.company_name === 'string' &&
    typeof value.url === 'string'
  );
}

function parseRemotiveResponse(payload: unknown): RemotiveJobsResponse {
  if (!isRecord(payload) || !Array.isArray(payload.jobs)) {
    throw new Error('Format data lowongan tidak valid.');
  }

  const validJobs = payload.jobs.filter(isRemotiveJobRaw);

  return {
    'job-count':
      typeof payload['job-count'] === 'number'
        ? payload['job-count']
        : validJobs.length,
    'total-job-count':
      typeof payload['total-job-count'] === 'number'
        ? payload['total-job-count']
        : validJobs.length,
    jobs: validJobs,
  };
}

/**
 * Mengonversi item lowongan Remotive / fallback menjadi struktur `JobListing`
 * dengan `tags` dipetakan langsung ke `requiredSkills`.
 */
export function normalizeRemotiveJob(raw: RemotiveJobRaw): JobListing {
  const rawTags = Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === 'string')
    : [];

  return {
    id: String(raw.id),
    title: raw.title.trim(),
    company: raw.company_name.trim(),
    companyLogo:
      typeof raw.company_logo === 'string' && raw.company_logo.trim()
        ? raw.company_logo.trim()
        : undefined,
    category:
      typeof raw.category === 'string' && raw.category.trim()
        ? raw.category.trim()
        : 'Software Development',
    jobType:
      typeof raw.job_type === 'string' && raw.job_type.trim()
        ? raw.job_type.trim()
        : 'remote',
    location:
      typeof raw.candidate_required_location === 'string' &&
      raw.candidate_required_location.trim()
        ? raw.candidate_required_location.trim()
        : 'Remote',
    salary:
      typeof raw.salary === 'string' && raw.salary.trim()
        ? raw.salary.trim()
        : '',
    publicationDate:
      typeof raw.publication_date === 'string' ? raw.publication_date : '',
    url: raw.url,
    description: typeof raw.description === 'string' ? raw.description : '',
    requiredSkills: deduplicateSkills(rawTags),
  };
}

async function fetchJobsFromUrl(
  url: string,
  signal?: AbortSignal,
): Promise<JobListing[]> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(
      `Gagal memuat lowongan (status ${response.status} ${response.statusText}).`,
    );
  }

  const data: unknown = await response.json();
  const parsed = parseRemotiveResponse(data);
  return parsed.jobs.map(normalizeRemotiveJob);
}

/**
 * Mengambil daftar lowongan dari Remotive API dengan dukungan pembatalan `AbortSignal`.
 */
export async function fetchRemotiveJobs(
  signal?: AbortSignal,
): Promise<JobListing[]> {
  return fetchJobsFromUrl(REMOTIVE_JOBS_URL, signal);
}

/**
 * Mengambil daftar lowongan fallback lokal dari `public/magang-fallback.json`
 * dengan dukungan pembatalan `AbortSignal`.
 */
export async function fetchFallbackJobs(
  signal?: AbortSignal,
): Promise<JobListing[]> {
  return fetchJobsFromUrl(FALLBACK_JOBS_URL, signal);
}
