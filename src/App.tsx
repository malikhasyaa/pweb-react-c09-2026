import { useState } from 'react';
import './App.css';
import { ApplicationDetail } from './components/ApplicationDetail';
import { ApplicationForm } from './components/ApplicationForm';
import { ConflictBanner } from './components/ConflictBanner';
import { DashboardStats } from './components/DashboardStats';
import { JobExplorer } from './components/JobExplorer';
import { OfferComparator } from './components/OfferComparator';
import { SkillProfile } from './components/SkillProfile';
import { UndoToast } from './components/UndoToast';
import { WarRoom } from './components/WarRoom';
import { useApplications } from './hooks/useApplications';
import { useKaptenSkills } from './hooks/useKaptenSkills';
import { useUndoDelete } from './hooks/useUndoDelete';
import type { NewApplicationInput } from './utils/applicationHelpers';
import { simulateGhosting } from './utils/ghosting';

export function App() {
  const { skills: kaptenSkills, addSkill, removeSkill } = useKaptenSkills();
  const {
    applications,
    addJobToWishlist,
    addApplication,
    updateApplication,
    deleteApplication,
    restoreApplication,
  } = useApplications();

  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const {
    deletedApplication,
    remainingSeconds,
    triggerDeleteWithUndo,
    handleUndo,
    dismissToast,
  } = useUndoDelete((restoredApp, index) => {
    restoreApplication(restoredApp, index);
  });

  const wishlistCount = applications.filter(
    (application) => application.status === 'WISHLIST',
  ).length;

  const selectedApplication =
    applications.find((application) => application.id === selectedAppId) ?? null;

  const handleManualSubmit = (input: NewApplicationInput) => {
    addApplication(input);
  };

  const handleSimulateGhosting = (id: string) => {
    updateApplication(id, (application) => simulateGhosting(application));
  };

  const handleDeleteWithUndo = (id: string) => {
    const index = applications.findIndex((application) => application.id === id);
    const target = applications[index];
    if (!target) return;

    deleteApplication(id);
    if (selectedAppId === id) {
      setSelectedAppId(null);
    }
    triggerDeleteWithUndo(target, index);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <div>
            <p className="brand-tag">Praktikum React + TypeScript</p>
            <h1>Aku Mw Magang</h1>
            <p className="header-subtitle">
              Kelola profil skill Kapten dan eksplorasi lowongan magang dengan skor kecocokan otomatis.
            </p>
          </div>

          <div className="header-summary" aria-label="Ringkasan data tersimpan">
            <div className="summary-stat">
              <span className="summary-value">{kaptenSkills.length}</span>
              <span className="summary-label">Skill Kapten</span>
            </div>
            <div className="summary-stat">
              <span className="summary-value">{wishlistCount}</span>
              <span className="summary-label">Wishlist</span>
            </div>
            <div className="summary-stat">
              <span className="summary-value">{applications.length}</span>
              <span className="summary-label">Total Lamaran</span>
            </div>
          </div>
        </div>
      </header>

      <main className="app-main">
        <ConflictBanner applications={applications} />

        {/* Fitur 7A: 5 Kartu Statistik */}
        <DashboardStats applications={applications} />

        {/* Fitur 4 & 5: Detail Lamaran & Timer Interview */}
        {selectedApplication ? (
          <section className="detail-section-full">
            <ApplicationDetail
              application={selectedApplication}
              onUpdateApplication={(updated) =>
                updateApplication(updated.id, () => updated)
              }
              onDeleteApplication={handleDeleteWithUndo}
              onSimulateGhosting={handleSimulateGhosting}
              onClose={() => setSelectedAppId(null)}
            />
          </section>
        ) : (
          <>
            <aside className="sidebar-column">
              <SkillProfile
                skills={kaptenSkills}
                onAddSkill={addSkill}
                onRemoveSkill={removeSkill}
              />
              <ApplicationForm
                applications={applications}
                onSubmit={handleManualSubmit}
              />
            </aside>

            <div className="content-column">
              <JobExplorer
                kaptenSkills={kaptenSkills}
                applications={applications}
                onSaveToWishlist={addJobToWishlist}
              />
              <WarRoom
                applications={applications}
                kaptenSkills={kaptenSkills}
                onSimulateGhosting={handleSimulateGhosting}
                onSelectApplication={(id) => setSelectedAppId(id)}
              />

              {/* Fitur 7B: Offer Comparator */}
              <OfferComparator
                applications={applications}
                kaptenSkills={kaptenSkills}
              />
            </div>
          </>
        )}
      </main>

      {/* Fitur 6: Toast Undo 5 Detik */}
      <UndoToast
        deletedApplication={deletedApplication}
        remainingSeconds={remainingSeconds}
        onUndo={handleUndo}
        onDismiss={dismissToast}
      />
    </div>
  );
}

export default App;