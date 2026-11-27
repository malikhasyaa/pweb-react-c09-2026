import { useMemo, useState } from 'react';
import type { Application, ApplicationStatus } from '../types';
import { getDaysSinceUpdate, isRawanGhosting } from '../utils/ghosting';
import { calculateSkillMatch } from '../utils/skillMatch';
import { useDebounce } from './useDebounce';
import { useNow } from './useNow';

export type WarRoomSort = 'newest' | 'interview-nearest' | 'offer-highest';
export type WarRoomStatusFilter = ApplicationStatus | 'ALL';

export interface WarRoomRow {
  application: Application;
  matchScore: number;
  checklistDone: number;
  checklistTotal: number;
  isGhosting: boolean;
  daysSinceUpdate: number;
}

interface UseWarRoomOptions {
  applications: readonly Application[];
  kaptenSkills: readonly string[];
}

function parseInterviewTime(application: Application): number {
  if (!application.interviewDateTime) {
    return Number.POSITIVE_INFINITY;
  }

  const parsed = new Date(application.interviewDateTime).getTime();
  return Number.isNaN(parsed) ? Number.POSITIVE_INFINITY : parsed;
}

/**
 * Custom hook untuk Fitur 3 (War Room): filter gabungan, sorting, dan derived state
 * (Skill Match, progress checklist, Rawan Ghosting) dihitung dari data sumber.
 */
export function useWarRoom({ applications, kaptenSkills }: UseWarRoomOptions) {
  const [keyword, setKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<WarRoomStatusFilter>('ALL');
  const [ghostingOnly, setGhostingOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<WarRoomSort>('newest');

  const debouncedKeyword = useDebounce(keyword, 400);
  const now = useNow();

  const rows = useMemo<WarRoomRow[]>(() => {

    return applications.map((application) => ({
      application,
      matchScore: calculateSkillMatch(kaptenSkills, application.requiredSkills)
        .score,
      checklistDone: application.checklist.filter((item) => item.done).length,
      checklistTotal: application.checklist.length,
      isGhosting: isRawanGhosting(application, now),
      daysSinceUpdate: getDaysSinceUpdate(application, now),
    }));
  }, [applications, kaptenSkills, now]);

  const ghostingCount = useMemo(
    () => rows.filter((row) => row.isGhosting).length,
    [rows],
  );

  const visibleRows = useMemo<WarRoomRow[]>(() => {
    const query = debouncedKeyword.trim().toLowerCase();

    const filtered = rows.filter(({ application, isGhosting }) => {
      if (statusFilter !== 'ALL' && application.status !== statusFilter) {
        return false;
      }

      if (ghostingOnly && !isGhosting) {
        return false;
      }

      if (!query) {
        return true;
      }

      const searchable = [
        application.company,
        application.role,
        ...application.requiredSkills,
      ];

      return searchable.some((field) => field.toLowerCase().includes(query));
    });

    return [...filtered].sort((a, b) => {
      if (sortOrder === 'interview-nearest') {
        return (
          parseInterviewTime(a.application) - parseInterviewTime(b.application)
        );
      }

      if (sortOrder === 'offer-highest') {
        return (b.application.salaryOffer ?? 0) - (a.application.salaryOffer ?? 0);
      }

      return (
        new Date(b.application.createdAt).getTime() -
        new Date(a.application.createdAt).getTime()
      );
    });
  }, [rows, statusFilter, ghostingOnly, debouncedKeyword, sortOrder]);

  const hasActiveFilters =
    keyword.trim().length > 0 || statusFilter !== 'ALL' || ghostingOnly;

  const resetFilters = () => {
    setKeyword('');
    setStatusFilter('ALL');
    setGhostingOnly(false);
  };

  return {
    rows,
    visibleRows,
    ghostingCount,
    totalCount: rows.length,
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
  };
}
