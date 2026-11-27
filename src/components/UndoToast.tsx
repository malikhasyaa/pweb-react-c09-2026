import type { Application } from "../types";

interface UndoToastProps {
  deletedApplication: Application | null;
  remainingSeconds: number;
  onUndo: () => void;
  onDismiss: () => void;
}

export function UndoToast({
  deletedApplication,
  remainingSeconds,
  onUndo,
  onDismiss,
}: UndoToastProps) {
  if (!deletedApplication) return null;

  return (
    <div className="undo-toast" role="status" aria-live="polite">
      <span>
        Lamaran <strong>{deletedApplication.company}</strong> telah dihapus.
      </span>
      <button type="button" className="undo-toast-btn" onClick={onUndo}>
        Undo ({remainingSeconds}d)
      </button>
      <button
        type="button"
        className="undo-toast-close"
        aria-label="Tutup notifikasi"
        onClick={onDismiss}
      >
        ✕
      </button>
    </div>
  );
}