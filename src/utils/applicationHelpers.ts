import type { Application, JobListing } from '../types';
import { generateId } from './id';

function normalizeText(value: string): string {
  return value.trim().toLowerCase();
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
      normalizeText(application.position) === normalizedTitle
    );
  });
}

/**
 * Membentuk entri `Application` baru berstatus `WISHLIST` dari `JobListing`
 * hanya menggunakan field yang tersedia dari data lowongan.
 */
export function createWishlistApplication(job: JobListing): Application {
  const now = new Date().toISOString();

  const entry: Application = {
    id: generateId(),
    company: job.company,
    position: job.title,
    status: 'WISHLIST',
    requiredSkills: [...job.requiredSkills],
    sourceJobId: job.id,
    createdAt: now,
    updatedAt: now,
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
