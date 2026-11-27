import { useEffect, useRef, useState } from "react";
import type { Application } from "../types";

interface DeletedEntry {
  application: Application;
  index: number;
}

const UNDO_DURATION_MS = 5000;

export function useUndoDelete(
  onRestore: (application: Application, index: number) => void
) {
  const [deletedEntry, setDeletedEntry] = useState<DeletedEntry | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(5);

  const timeoutRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    if (countdownRef.current !== null) {
      window.clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  };

  const triggerDeleteWithUndo = (application: Application, index: number) => {
    // Bersihkan timer lama jika user menghapus 2x berturut-turut < 5 detik
    clearTimers();

    setDeletedEntry({ application, index });
    setRemainingSeconds(5);

    countdownRef.current = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 1 ? prev - 1 : 1));
    }, 1000);

    timeoutRef.current = window.setTimeout(() => {
      clearTimers();
      setDeletedEntry(null);
    }, UNDO_DURATION_MS);
  };

  const handleUndo = () => {
    if (!deletedEntry) return;
    clearTimers();
    onRestore(deletedEntry.application, deletedEntry.index);
    setDeletedEntry(null);
  };

  const dismissToast = () => {
    clearTimers();
    setDeletedEntry(null);
  };

  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  return {
    deletedApplication: deletedEntry?.application ?? null,
    remainingSeconds,
    triggerDeleteWithUndo,
    handleUndo,
    dismissToast,
  };
}