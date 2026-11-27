import { useState } from 'react';
import type { SubmitEvent } from 'react';
import type { AddSkillResult } from '../hooks/useKaptenSkills';

interface SkillProfileProps {
  skills: readonly string[];
  onAddSkill: (skill: string) => AddSkillResult;
  onRemoveSkill: (skill: string) => void;
}

export function SkillProfile({
  skills,
  onAddSkill,
  onRemoveSkill,
}: SkillProfileProps) {
  const [skillInput, setSkillInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = onAddSkill(skillInput);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Skill tidak dapat ditambahkan.');
      return;
    }

    setSkillInput('');
    setErrorMessage(null);
  };

  return (
    <section className="panel skill-panel" aria-labelledby="skill-profile-heading">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Profil Skill Kapten</p>
          <h2 id="skill-profile-heading">Keahlian Saat Ini</h2>
        </div>
        <span className="count-pill">{skills.length} skill</span>
      </div>

      <p className="panel-subtitle">
        Tambahkan keahlianmu untuk menghitung persentase Match Score setiap lowongan secara otomatis.
      </p>

      <form className="skill-form" onSubmit={handleSubmit} noValidate>
        <label htmlFor="kapten-skill-input" className="sr-only">
          Tambah skill baru
        </label>
        <input
          id="kapten-skill-input"
          type="text"
          className="text-input"
          placeholder="Contoh: Next.js, Node.js, Tailwind CSS"
          value={skillInput}
          onChange={(event) => {
            setSkillInput(event.target.value);
            if (errorMessage) {
              setErrorMessage(null);
            }
          }}
        />
        <button type="submit" className="btn btn-primary">
          Tambah Skill
        </button>
      </form>

      {errorMessage ? (
        <p className="form-error" role="alert">
          {errorMessage}
        </p>
      ) : null}

      {skills.length === 0 ? (
        <p className="empty-inline">
          Belum ada skill tersimpan. Tambahkan minimal satu skill agar skor kecocokan dapat dihitung.
        </p>
      ) : (
        <ul className="skill-list" aria-label="Daftar skill Kapten">
          {skills.map((skill) => (
            <li key={skill} className="skill-chip">
              <span>{skill}</span>
              <button
                type="button"
                className="chip-remove"
                aria-label={`Hapus skill ${skill}`}
                onClick={() => onRemoveSkill(skill)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
