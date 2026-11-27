import { useCallback } from 'react';
import type { Application, JobListing } from '../types';
import { STORAGE_KEYS } from '../types';
import {
  buildApplication,
  createWishlistApplication,
  isJobInApplications,
} from '../utils/applicationHelpers';
import type { NewApplicationInput } from '../utils/applicationHelpers';
import { useLocalStorage } from './useLocalStorage';

/**
 * Hook bersama untuk mengelola state `applications` di `localStorage`.
 * Fitur lain (Form Lamaran Manual, War Room, Detail Lamaran, Statistik, Offer Comparator)
 * menerima `applications` dan helper dari level `App` tanpa menduplikasi sumber data.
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

  /**
   * Menambahkan lamaran manual (Form Tambah Lamaran).
   * Mengembalikan entri baru agar pemanggil bisa memberi feedback.
   */
  const addApplication = useCallback(
    (input: NewApplicationInput): Application => {
      const entry = buildApplication(input);
      setApplications((prev) => [entry, ...prev]);
      return entry;
    },
    [setApplications],
  );

  /**
   * Update immutable satu lamaran berdasarkan id.
   * `updater` menerima salinan entri lama dan mengembalikan entri baru.
   */
  const updateApplication = useCallback(
    (id: string, updater: (application: Application) => Application) => {
      setApplications((prev) =>
        prev.map((application) =>
          application.id === id ? updater(application) : application,
        ),
      );
    },
    [setApplications],
  );

  return {
    applications,
    setApplications,
    addJobToWishlist,
    addApplication,
    updateApplication,
  };
}
