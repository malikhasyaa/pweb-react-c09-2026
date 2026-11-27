import { useState, type FormEvent } from "react";
import type {
  ActivityLog,
  Application,
  ApplicationStatus,
  ChecklistItem,
  WorkMode,
} from "../types";
import { InterviewTimer } from "./InterviewTimer";

interface ApplicationDetailProps {
  application: Application;
  onUpdateApplication: (updated: Application) => void;
  onDeleteApplication: (id: string) => void;
  onSimulateGhosting: (id: string) => void;
  onClose: () => void;
}

const VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  WISHLIST: ["APPLIED", "REJECTED"],
  APPLIED: ["SCREENING", "GHOSTED", "REJECTED"],
  SCREENING: ["INTERVIEW", "GHOSTED", "REJECTED"],
  INTERVIEW: ["OFFER", "GHOSTED", "REJECTED"],
  GHOSTED: ["SCREENING", "REJECTED"],
  OFFER: [],
  REJECTED: [],
};

const PIPELINE_STEPS: ApplicationStatus[] = [
  "WISHLIST",
  "APPLIED",
  "SCREENING",
  "INTERVIEW",
  "OFFER",
];

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  SCREENING: "Screening",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Rejected",
  GHOSTED: "Ghosted",
};

function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ApplicationDetail({
  application,
  onUpdateApplication,
  onDeleteApplication,
  onSimulateGhosting,
  onClose,
}: ApplicationDetailProps) {
  const allowedTargets = VALID_TRANSITIONS[application.status];

  const [targetStatus, setTargetStatus] = useState<ApplicationStatus | null>(
    allowedTargets[0] ?? null
  );
  const [cvVersion, setCvVersion] = useState<string>(
    application.cvVersion ?? ""
  );
  const [appliedDate, setAppliedDate] = useState<string>(
    application.appliedDate ?? new Date().toISOString().slice(0, 10)
  );
  const [interviewDateTime, setInterviewDateTime] = useState<string>(
    application.interviewDateTime ?? ""
  );
  const [salaryOffer, setSalaryOffer] = useState<string>(
    application.salaryOffer ? String(application.salaryOffer) : ""
  );
  const [workMode, setWorkMode] = useState<WorkMode>(application.workMode);
  const [transitionError, setTransitionError] = useState<string>("");

  // State untuk checklist & log manual
  const [newChecklistText, setNewChecklistText] = useState<string>("");
  const [manualNote, setManualNote] = useState<string>("");

  // Sinkronisasi pilihan target default saat status berubah
  const activeTarget =
    targetStatus && allowedTargets.includes(targetStatus)
      ? targetStatus
      : allowedTargets[0] ?? null;

  const handleConfirmTransition = (e: FormEvent) => {
    e.preventDefault();
    if (!activeTarget) return;

    const nowIso = new Date().toISOString();
    let logMessage = `Pindah ke ${STATUS_LABELS[activeTarget]}`;
    const updates: Partial<Application> = {
      status: activeTarget,
      lastUpdatedAt: nowIso,
    };

    if (activeTarget === "APPLIED") {
      if (!cvVersion.trim() || !appliedDate.trim()) {
        setTransitionError("Versi CV dan tanggal melamar wajib diisi.");
        return;
      }
      updates.cvVersion = cvVersion.trim();
      updates.appliedDate = appliedDate;
      logMessage = `Lamaran dikirim (CV: ${cvVersion.trim()})`;
    } else if (activeTarget === "INTERVIEW") {
      if (!interviewDateTime.trim()) {
        setTransitionError("Jadwal tanggal & jam interview wajib diisi.");
        return;
      }
      updates.interviewDateTime = interviewDateTime;
      logMessage = `Pindah ke Interview (jadwal ${formatTimestamp(interviewDateTime)})`;
    } else if (activeTarget === "OFFER") {
      const parsedSalary = Number(salaryOffer);
      if (!Number.isFinite(parsedSalary) || parsedSalary <= 0) {
        setTransitionError("Nominal gaji/uang saku wajib lebih dari 0.");
        return;
      }
      updates.salaryOffer = parsedSalary;
      updates.workMode = workMode;
      logMessage = `Menerima Offer (Rp ${parsedSalary.toLocaleString("id-ID")} • ${workMode})`;
    }

    setTransitionError("");
    const newLog: ActivityLog = {
      id: crypto.randomUUID(),
      timestamp: nowIso,
      message: logMessage,
    };

    onUpdateApplication({
      ...application,
      ...updates,
      activityLogs: [newLog, ...application.activityLogs],
    });
    setTargetStatus(null);
  };

  // --- Nested Checklist (100% Immutable) ---
  const handleAddChecklist = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newChecklistText.trim();
    if (!trimmed) return;

    const newItem: ChecklistItem = {
      id: crypto.randomUUID(),
      text: trimmed,
      done: false,
    };

    onUpdateApplication({
      ...application,
      checklist: [...application.checklist, newItem],
    });
    setNewChecklistText("");
  };

  const handleToggleChecklist = (itemId: string) => {
    onUpdateApplication({
      ...application,
      checklist: application.checklist.map((item) =>
        item.id === itemId ? { ...item, done: !item.done } : item
      ),
    });
  };

  const handleDeleteChecklist = (itemId: string) => {
    onUpdateApplication({
      ...application,
      checklist: application.checklist.filter((item) => item.id !== itemId),
    });
  };

  // --- Manual Activity Log (100% Immutable) ---
  const handleAddManualLog = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = manualNote.trim();
    if (!trimmed) return;

    const newLog: ActivityLog = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      message: trimmed,
    };

    onUpdateApplication({
      ...application,
      activityLogs: [newLog, ...application.activityLogs],
    });
    setManualNote("");
  };

  const completedChecklistCount = application.checklist.filter(
    (item) => item.done
  ).length;
  const totalChecklistCount = application.checklist.length;
  const checklistPercentage =
    totalChecklistCount === 0
      ? 0
      : Math.round((completedChecklistCount / totalChecklistCount) * 100);

  const currentStepIdx = PIPELINE_STEPS.indexOf(application.status);
  const canSimulateGhosting =
    application.status === "APPLIED" || application.status === "SCREENING";

  return (
    <div className="detail-container">
      {/* Header Detail */}
      <div className="card detail-header">
        <div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onClose}
          >
            ← Kembali ke Pipeline
          </button>
          <h2 className="detail-title">
            {application.role} — {application.company}
          </h2>
          <p className="muted-text">
            Mode: {application.workMode}
            {application.cvVersion ? ` • CV: ${application.cvVersion}` : ""}
            {application.interviewDateTime
              ? ` • Jadwal Interview: ${formatTimestamp(application.interviewDateTime)}`
              : ""}
            {application.salaryOffer
              ? ` • Offer: Rp ${application.salaryOffer.toLocaleString("id-ID")}`
              : ""}
          </p>
        </div>

        <div className="detail-header-actions">
          <span className={`status-badge status-${application.status.toLowerCase()}`}>
            {STATUS_LABELS[application.status]}
          </span>
          {canSimulateGhosting && (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onSimulateGhosting(application.id)}
            >
              Simulasi +15 Hari
            </button>
          )}
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDeleteApplication(application.id)}
          >
            Hapus
          </button>
        </div>
      </div>

      <div className="detail-grid">
        {/* Kolom Kiri: Tahap Seleksi & Checklist */}
        <div className="detail-main-col">
          {/* Tahap Seleksi & State Machine */}
          <section className="card">
            <h3>TAHAP SELEKSI</h3>
            <div className="pipeline-stepper">
              {PIPELINE_STEPS.map((step, index) => {
                const isDone = currentStepIdx >= index;
                const isCurrent = application.status === step;
                return (
                  <div
                    key={step}
                    className={`step-item ${isDone ? "step-done" : ""} ${
                      isCurrent ? "step-current" : ""
                    }`}
                  >
                    <div className="step-bar" />
                    <span>
                      {index + 1}. {STATUS_LABELS[step]}
                    </span>
                  </div>
                );
              })}
            </div>

            {allowedTargets.length === 0 ? (
              <p className="muted-text">
                Status <strong>{STATUS_LABELS[application.status]}</strong>{" "}
                bersifat final dan tidak dapat dipindahkan lagi.
              </p>
            ) : (
              <form
                className="transition-box"
                onSubmit={handleConfirmTransition}
              >
                <div className="transition-targets">
                  <span>Pindahkan status ke:</span>
                  <div className="target-buttons">
                    {allowedTargets.map((status) => (
                      <button
                        key={status}
                        type="button"
                        className={`btn btn-sm ${
                          activeTarget === status
                            ? "btn-primary"
                            : "btn-secondary"
                        }`}
                        onClick={() => {
                          setTargetStatus(status);
                          setTransitionError("");
                        }}
                      >
                        {STATUS_LABELS[status]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input Kondisional Sesuai Target Status */}
                {activeTarget === "APPLIED" && (
                  <div className="conditional-inputs">
                    <input
                      type="text"
                      placeholder="Versi CV (misal: Kapten-CV-v2.pdf)"
                      value={cvVersion}
                      onChange={(e) => setCvVersion(e.target.value)}
                    />
                    <input
                      type="date"
                      value={appliedDate}
                      onChange={(e) => setAppliedDate(e.target.value)}
                    />
                  </div>
                )}

                {activeTarget === "INTERVIEW" && (
                  <div className="conditional-inputs">
                    <input
                      type="datetime-local"
                      value={interviewDateTime}
                      onChange={(e) => setInterviewDateTime(e.target.value)}
                    />
                  </div>
                )}

                {activeTarget === "OFFER" && (
                  <div className="conditional-inputs">
                    <input
                      type="number"
                      min={1}
                      placeholder="Nominal Uang Saku / Bulan (Rp)"
                      value={salaryOffer}
                      onChange={(e) => setSalaryOffer(e.target.value)}
                    />
                    <select
                      value={workMode}
                      onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    >
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Onsite">Onsite</option>
                    </select>
                  </div>
                )}

                {transitionError && (
                  <p className="error-text">{transitionError}</p>
                )}

                <button type="submit" className="btn btn-primary">
                  Konfirmasi
                </button>
              </form>
            )}
          </section>

          {/* Nested Checklist */}
          <section className="card">
            <div className="section-header">
              <h3>DAFTAR PERSIAPAN</h3>
              <span className="progress-label">
                {completedChecklistCount} / {totalChecklistCount} selesai
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${checklistPercentage}%` }}
              />
            </div>

            <ul className="checklist-list">
              {application.checklist.map((item) => (
                <li key={item.id} className="checklist-item">
                  <label className="checklist-label">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => handleToggleChecklist(item.id)}
                    />
                    <span className={item.done ? "line-through" : ""}>
                      {item.text}
                    </span>
                  </label>
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label="Hapus checklist"
                    onClick={() => handleDeleteChecklist(item.id)}
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>

            <form className="inline-form" onSubmit={handleAddChecklist}>
              <input
                type="text"
                placeholder="Tambah tugas persiapan baru..."
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Tambah
              </button>
            </form>
          </section>
        </div>

        {/* Kolom Kanan: Latihan Interview & Riwayat Aktivitas */}
        <div className="detail-side-col">
          <InterviewTimer />

          <section className="card">
            <h3>RIWAYAT AKTIVITAS</h3>
            <form className="inline-form" onSubmit={handleAddManualLog}>
              <input
                type="text"
                placeholder="Tambah catatan progres manual..."
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary">
                Catat
              </button>
            </form>

            <ul className="activity-timeline">
              {application.activityLogs.map((log) => (
                <li key={log.id} className="activity-item">
                  <span className="activity-time">
                    {formatTimestamp(log.timestamp)}
                  </span>
                  <p className="activity-msg">{log.message}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}