import { useCallback } from 'react';
import { STORAGE_KEYS } from '../types';
import { hasSkill, normalizeSkill } from '../utils/skillMatch';
import { useLocalStorage } from './useLocalStorage';

export const DEFAULT_KAPTEN_SKILLS: readonly string[] = [
  'React',
  'TypeScript',
  'CSS',
];

export interface AddSkillResult {
  ok: boolean;
  error?: string;
}

/**
 * Custom hook untuk mengelola daftar skill Kapten di `localStorage`.
 * Menolak skill kosong dan duplikat tanpa membedakan huruf besar/kecil.
 */
export function useKaptenSkills() {
  const [skills, setSkills] = useLocalStorage<string[]>(
    STORAGE_KEYS.KAPTEN_SKILLS,
    () => [...DEFAULT_KAPTEN_SKILLS],
  );

  const addSkill = useCallback(
    (rawSkill: string): AddSkillResult => {
      const trimmed = rawSkill.trim();

      if (!trimmed) {
        return {
          ok: false,
          error: 'Nama skill tidak boleh kosong.',
        };
      }

      if (hasSkill(skills, trimmed)) {
        return {
          ok: false,
          error: `Skill "${trimmed}" sudah ada di daftar.`,
        };
      }

      setSkills((prev) => {
        if (hasSkill(prev, trimmed)) {
          return prev;
        }
        return [...prev, trimmed];
      });

      return { ok: true };
    },
    [setSkills, skills],
  );

  const removeSkill = useCallback(
    (skillToRemove: string) => {
      const target = normalizeSkill(skillToRemove);
      setSkills((prev) =>
        prev.filter((skill) => normalizeSkill(skill) !== target),
      );
    },
    [setSkills],
  );

  return {
    skills,
    addSkill,
    removeSkill,
  };
}
