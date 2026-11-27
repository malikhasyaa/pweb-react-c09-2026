import type { ActivityLog, Application, JobListing, WorkMode } from '../types';
import { generateId } from './id';
import { deduplicateSkills } from './skillMatch';

export interface NewApplicationInput {
  company: string;
  role: string;
  workMode: WorkMode;
  status: 'WISHLIST' | 'APPLIED';
  requiredSkills: string[];
  cvVersion?: string;
  appliedDate?: string;
}

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Memecah input "React, TypeScript, CSS" menjadi daftar skill unik
 * (trim, buang kosong, case-insensitive).
 */
export function parseSkillInput(raw: string): string[] {
  return deduplicateSkills(raw.split(','));
}

/**
 * Menebak mode kerja dari teks lokasi lowongan.
 * Default `Remote` karena dataset utama adalah lowongan remote.
 */
export function inferWorkMode(location?: string): WorkMode {
  const text = (location ?? '').toLowerCase();

  if (text.includes('hybrid')) {
    return 'Hybrid';
  }
  if (text.includes('onsite') || text.includes('on-site') || text.includes('on site')) {
    return 'Onsite';
  }
  return 'Remote';
}

/**
 * Membuat entri activity log baru.
 */
export function createActivityLog(
  message: string,
  timestamp: string = new Date().toISOString(),
): ActivityLog {
  return {
    id: generateId(),
    timestamp,
    message,
  };
}

/**
 * Mengecek duplikat lamaran berdasarkan pasangan company + role
 * (case-insensitive, spasi tepi diabaikan).
 */
export function isDuplicateApplication(
  company: string,
  role: string,
  applications: readonly Application[],
  excludeId?: string,
): boolean {
  const normalizedCompany = normalizeText(company);
  const normalizedRole = normalizeText(role);

  return applications.some((application) => {
    if (excludeId && application.id === excludeId) {
      return false;
    }

    return (
      normalizeText(application.company) === normalizedCompany &&
      normalizeText(application.role) === normalizedRole
    );
  });
}

/**
 * Mengecek apakah lowongan sudah ada pada daftar `applications`
 * berdasarkan `sourceJobId` atau kesamaan kombinasi perusahaan + posisi.
 */
export function isJobInApplications(
  job: JobListing,
  applications: readonly Application[],
): boolean {
  const normalizedCompany = normalizeText(job.company);
  const normalizedTitle = normalizeText(job.title);

  return applications.some((application) => {
    if (application.sourceJobId && application.sourceJobId === job.id) {
      return true;
    }

    return (
      normalizeText(application.company) === normalizedCompany &&
      normalizeText(application.role) === normalizedTitle
    );
  });
}

/**
 * Membentuk entri `Application` baru lengkap dengan `lastUpdatedAt`,
 * `checklist` kosong, dan activity log pembuatan.
 */
export function buildApplication(input: NewApplicationInput): Application {
  const now = new Date().toISOString();

  const entry: Application = {
    id: generateId(),
    company: input.company.trim(),
    role: input.role.trim(),
    workMode: input.workMode,
    status: input.status,
    requiredSkills: deduplicateSkills(input.requiredSkills),
    lastUpdatedAt: now,
    createdAt: now,
    checklist: [],
    activityLogs: [
      createActivityLog(`Lamaran dibuat dengan status ${input.status}.`, now),
    ],
  };

  if (input.cvVersion?.trim()) {
    entry.cvVersion = input.cvVersion.trim();
  }
  if (input.appliedDate) {
    entry.appliedDate = input.appliedDate;
  }

  return entry;
}

/**
 * Membentuk entri `Application` berstatus `WISHLIST` dari `JobListing`
 * hanya menggunakan field yang tersedia dari data lowongan.
 */
export function createWishlistApplication(job: JobListing): Application {
  const now = new Date().toISOString();

  const entry: Application = {
    id: generateId(),
    company: job.company,
    role: job.title,
    workMode: inferWorkMode(job.location),
    status: 'WISHLIST',
    requiredSkills: deduplicateSkills(job.requiredSkills),
    sourceJobId: job.id,
    lastUpdatedAt: now,
    createdAt: now,
    checklist: [],
    activityLogs: [createActivityLog('Lamaran dibuat dengan status WISHLIST.', now)],
  };

  if (job.url) {
    entry.url = job.url;
  }
  if (job.location) {
    entry.location = job.location;
  }
  if (job.category) {
    entry.category = job.category;
  }
  if (job.jobType) {
    entry.jobType = job.jobType;
  }
  if (job.salary) {
    entry.salary = job.salary;
  }

  return entry;
}
