import { useCallback, useEffect, useState } from 'react';
import { fetchFallbackJobs, fetchRemotiveJobs } from '../services/jobService';
import type { JobDataSource, JobListing } from '../types';

export interface UseJobListingsState {
  jobs: JobListing[];
  source: JobDataSource;
  isLoading: boolean;
  error: string | null;
  retryPrimary: () => void;
  useLocalFallback: () => void;
}

/**
 * Mengambil data lowongan dengan `useEffect`, `fetch()`, dan `AbortController`.
 * Mendukung percobaan ulang API utama maupun pengalihan manual ke fallback lokal.
 */
export function useJobListings(): UseJobListingsState {
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [source, setSource] = useState<JobDataSource>('remotive');
  const [requestVersion, setRequestVersion] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      setIsLoading(true);
      setError(null);

      try {
        const fetchedJobs =
          source === 'remotive'
            ? await fetchRemotiveJobs(controller.signal)
            : await fetchFallbackJobs(controller.signal);

        if (!controller.signal.aborted) {
          setJobs(fetchedJobs);
        }
      } catch (err: unknown) {
        if (controller.signal.aborted) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : 'Terjadi kesalahan saat mengambil data lowongan.';
        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadJobs();

    return () => {
      controller.abort();
    };
  }, [source, requestVersion]);

  const retryPrimary = useCallback(() => {
    setSource('remotive');
    setRequestVersion((prev) => prev + 1);
  }, []);

  const useLocalFallback = useCallback(() => {
    setSource('fallback');
    setRequestVersion((prev) => prev + 1);
  }, []);

  return {
    jobs,
    source,
    isLoading,
    error,
    retryPrimary,
    useLocalFallback,
  };
}
