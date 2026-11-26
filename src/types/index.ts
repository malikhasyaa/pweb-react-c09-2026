/**
 * Status tahapan lamaran magang pada aplikasi "Aku Mw Magang".
 * Digunakan bersama oleh Eksplorasi Lowongan, Form Lamaran Manual, War Room,
 * Detail Lamaran, Dashboard Statistik, dan Offer Comparator.
 */
export type ApplicationStatus =
  | 'WISHLIST'
  | 'APPLIED'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED';

/**
 * Detail penawaran magang opsional untuk fitur Offer Comparator.
 */
export interface OfferDetails {
  stipend?: number;
  currency?: string;
  durationMonths?: number;
  workMode?: 'Remote' | 'Hybrid' | 'Onsite';
  benefits?: string[];
  notes?: string;
}

/**
 * Entitas utama lamaran magang yang disimpan di localStorage dan dipakai lintas fitur.
 */
export interface Application {
  id: string;
  company: string;
  position: string;
  status: ApplicationStatus;
  requiredSkills: string[];
  createdAt: string;
  updatedAt: string;
  sourceJobId?: string;
  url?: string;
  location?: string;
  category?: string;
  jobType?: string;
  salary?: string;
  appliedAt?: string;
  interviewDate?: string;
  notes?: string;
  offerDetails?: OfferDetails;
}

/**
 * Struktur item lowongan mentah dari Remotive API dan file fallback lokal.
 */
export interface RemotiveJobRaw {
  id: number | string;
  url: string;
  title: string;
  company_name: string;
  company_logo?: string;
  category: string;
  tags?: string[];
  job_type?: string;
  publication_date: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
}

/**
 * Struktur response endpoint Remotive API (`/api/remote-jobs`).
 */
export interface RemotiveJobsResponse {
  'job-count'?: number;
  'total-job-count'?: number;
  jobs: RemotiveJobRaw[];
}

/**
 * Struktur lowongan yang sudah dinormalisasi untuk kebutuhan UI eksplorasi.
 */
export interface JobListing {
  id: string;
  title: string;
  company: string;
  companyLogo?: string;
  category: string;
  jobType: string;
  location: string;
  salary: string;
  publicationDate: string;
  url: string;
  description: string;
  requiredSkills: string[];
}

/**
 * Sumber data lowongan yang sedang aktif ditampilkan.
 */
export type JobDataSource = 'remotive' | 'fallback';

/**
 * Hasil perhitungan kecocokan skill Kapten terhadap lowongan atau lamaran.
 */
export interface SkillMatchResult {
  score: number;
  matchedSkills: string[];
  missingSkills: string[];
}

/**
 * Kategori warna indikator Match Score:
 * - high: >= 70% (Hijau)
 * - medium: 40-69% (Kuning)
 * - low: < 40% (Merah)
 */
export type MatchLevel = 'high' | 'medium' | 'low';

/**
 * Kunci penyimpanan localStorage bersama agar seluruh fitur tetap sinkron.
 */
export const STORAGE_KEYS = {
  KAPTEN_SKILLS: 'aku-mw-magang:kapten-skills',
  APPLICATIONS: 'aku-mw-magang:applications',
} as const;
