import { useCallback } from 'react';
import type { Application, JobListing } from '../types';
import { STORAGE_KEYS } from '../types';
import {
  createWishlistApplication,
  isJobInApplications,
} from '../utils/applicationHelpers';
import { useLocalStorage } from './useLocalStorage';

/**
 * Hook bersama untuk mengelola state `applications` di `localStorage`.
 * Fitur lain (Form Lamaran Manual, War Room, Detail Lamaran, Statistik, Offer Comparator)
 * dapat menerima `applications` dan `setApplications` dari level `App` tanpa menduplikasi sumber data.
 */
export function useApplications() {
  const [applications, setApplications] = useLocalStorage<Application[]>(
    STORAGE_KEYS.APPLICATIONS,
    [],
  );

  const addJobToWishlist = useCallback(
    (job: JobListing) => {
      setApplications((prev) => {
        if (isJobInApplications(job, prev)) {
          return prev;
        }
        return [createWishlistApplication(job), ...prev];
      });
    },
    [setApplications],
  );

  return {
    applications,
    setApplications,
    addJobToWishlist,
  };
}
