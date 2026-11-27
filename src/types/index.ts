/**
 * Status tahapan lamaran magang pada aplikasi "Aku Mw Magang".
 * Urutan panah sah antar status dijaga di `src/utils/stateMachine.ts`.
 */
export type ApplicationStatus =
  | 'WISHLIST'
  | 'APPLIED'
  | 'SCREENING'
  | 'INTERVIEW'
  | 'OFFER'
  | 'REJECTED'
  | 'GHOSTED';

/**
 * Mode kerja lamaran. Dipakai juga sebagai komponen skor Offer Comparator.
 */
export type WorkMode = 'Remote' | 'Hybrid' | 'Onsite';

/**
 * Satu item persiapan di dalam sebuah lamaran.
 */
export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

/**
 * Satu baris riwayat pada sebuah lamaran (pembuatan, perpindahan status, catatan manual).
 */
export interface ActivityLog {
  id: string;
  timestamp: string;
  message: string;
}

/**
 * Entitas utama lamaran magang yang disimpan di localStorage dan dipakai lintas fitur.
 */
export interface Application {
  id: string;
  company: string;
  role: string;
  workMode: WorkMode;
  status: ApplicationStatus;
  requiredSkills: string[];
  cvVersion?: string;
  appliedDate?: string;
  interviewDateTime?: string;
  salaryOffer?: number;
  notes?: string;
  /** Waktu terakhir lamaran berubah (ISO). Dasar perhitungan Rawan Ghosting > 14 hari. */
  lastUpdatedAt: string;
  /** Waktu pembuatan lamaran (ISO). Dasar sorting "Terbaru". */
  createdAt: string;
  checklist: ChecklistItem[];
  activityLogs: ActivityLog[];
  sourceJobId?: string;
  url?: string;
  location?: string;
  category?: string;
  jobType?: string;
  salary?: string;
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
 * Label tampilan untuk setiap status lamaran.
 */
export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  WISHLIST: 'Wishlist',
  APPLIED: 'Applied',
  SCREENING: 'Screening',
  INTERVIEW: 'Interview',
  OFFER: 'Offer',
  REJECTED: 'Rejected',
  GHOSTED: 'Ghosted',
};

/**
 * Kunci penyimpanan localStorage bersama agar seluruh fitur tetap sinkron.
 */
export const STORAGE_KEYS = {
  KAPTEN_SKILLS: 'aku-mw-magang:kapten-skills',
  APPLICATIONS: 'aku-mw-magang:applications',
} as const;
