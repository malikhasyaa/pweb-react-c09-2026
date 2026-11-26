import type { MatchLevel, SkillMatchResult } from '../types';

/**
 * Menormalisasi nama skill agar perbandingan tidak peka huruf besar/kecil dan spasi tepi.
 */
export function normalizeSkill(skill: string): string {
  return skill.trim().toLowerCase();
}

/**
 * Mengecek apakah daftar skill sudah memiliki kandidat skill tertentu (case-insensitive).
 */
export function hasSkill(skills: readonly string[], candidate: string): boolean {
  const normalizedCandidate = normalizeSkill(candidate);
  if (!normalizedCandidate) {
    return false;
  }

  return skills.some((skill) => normalizeSkill(skill) === normalizedCandidate);
}

/**
 * Menghapus duplikat skill sambil mempertahankan urutan dan kapitalisasi kemunculan pertama.
 */
export function deduplicateSkills(skills: readonly string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  for (const rawSkill of skills) {
    const trimmed = rawSkill.trim();
    const normalized = trimmed.toLowerCase();

    if (!trimmed || seen.has(normalized)) {
      continue;
    }

    seen.add(normalized);
    result.push(trimmed);
  }

  return result;
}

/**
 * Menghitung persentase kecocokan skill Kapten terhadap `requiredSkills`:
 * `Math.round((jumlah skill yang cocok / jumlah required skills) * 100)`.
 *
 * Pencocokan tidak peka huruf besar/kecil.
 * Jika `requiredSkills` kosong (atau hanya berisi string kosong), fungsi mengembalikan
 * `score: 0` bersama `matchedSkills: []` dan `missingSkills: []` untuk mencegah pembagian nol (`NaN`).
 */
export function calculateSkillMatch(
  kaptenSkills: readonly string[],
  requiredSkills: readonly string[],
): SkillMatchResult {
  const uniqueRequired = deduplicateSkills(requiredSkills);

  if (uniqueRequired.length === 0) {
    return {
      score: 0,
      matchedSkills: [],
      missingSkills: [],
    };
  }

  const normalizedKaptenSet = new Set(
    kaptenSkills.map(normalizeSkill).filter((skill) => skill.length > 0),
  );

  const matchedSkills: string[] = [];
  const missingSkills: string[] = [];

  for (const requiredSkill of uniqueRequired) {
    if (normalizedKaptenSet.has(normalizeSkill(requiredSkill))) {
      matchedSkills.push(requiredSkill);
    } else {
      missingSkills.push(requiredSkill);
    }
  }

  const score = Math.round((matchedSkills.length / uniqueRequired.length) * 100);

  return {
    score,
    matchedSkills,
    missingSkills,
  };
}

/**
 * Menentukan kategori level Match Score untuk pewarnaan UI:
 * - `high` (>= 70): Hijau
 * - `medium` (40–69): Kuning
 * - `low` (< 40): Merah
 */
export function getMatchLevel(score: number): MatchLevel {
  if (score >= 70) {
    return 'high';
  }
  if (score >= 40) {
    return 'medium';
  }
  return 'low';
}
