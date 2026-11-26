import './App.css';
import { JobExplorer } from './components/JobExplorer';
import { SkillProfile } from './components/SkillProfile';
import { useApplications } from './hooks/useApplications';
import { useKaptenSkills } from './hooks/useKaptenSkills';

export function App() {
  const { skills: kaptenSkills, addSkill, removeSkill } = useKaptenSkills();
  const { applications, addJobToWishlist } = useApplications();

  const wishlistCount = applications.filter(
    (application) => application.status === 'WISHLIST',
  ).length;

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
        <aside className="sidebar-column">
          <SkillProfile
            skills={kaptenSkills}
            onAddSkill={addSkill}
            onRemoveSkill={removeSkill}
          />
        </aside>

        <div className="content-column">
          <JobExplorer
            kaptenSkills={kaptenSkills}
            applications={applications}
            onSaveToWishlist={addJobToWishlist}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
