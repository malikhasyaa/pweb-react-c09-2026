import type { Application, WorkMode } from '../types';
import { useApplicationForm } from '../hooks/useApplicationForm';
import type { NewApplicationInput } from '../utils/applicationHelpers';

const WORK_MODES: readonly WorkMode[] = ['Remote', 'Hybrid', 'Onsite'];

interface ApplicationFormProps {
  applications: readonly Application[];
  onSubmit: (input: NewApplicationInput) => void;
}

/**
 * Fitur 2 — Form Tambah Lamaran Manual.
 * Terkontrol penuh, input kondisional saat status APPLIED, anti-duplikat,
 * dan auto-focus ke input pertama yang error lewat `useRef`.
 */
export function ApplicationForm({ applications, onSubmit }: ApplicationFormProps) {
  const { values, errors, fieldRefs, setField, handleSubmit } =
    useApplicationForm({ applications, onSubmit });

  return (
    <section className="panel" aria-labelledby="application-form-heading">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Form Lamaran Manual</p>
          <h2 id="application-form-heading">Tambah Lamaran</h2>
        </div>
      </div>

      <p className="panel-subtitle">
        Catat lamaran yang dikirim di luar daftar lowongan. Pasangan perusahaan +
        posisi yang sama otomatis ditolak.
      </p>

      <form className="form-grid" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label htmlFor="manual-company">Perusahaan</label>
          <input
            id="manual-company"
            ref={fieldRefs.company}
            type="text"
            className={errors.company ? 'text-input input-error' : 'text-input'}
            value={values.company}
            aria-invalid={Boolean(errors.company)}
            onChange={(event) => setField('company', event.target.value)}
          />
          {errors.company ? (
            <p className="field-error" role="alert">
              {errors.company}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="manual-role">Posisi / Role</label>
          <input
            id="manual-role"
            ref={fieldRefs.role}
            type="text"
            className={errors.role ? 'text-input input-error' : 'text-input'}
            value={values.role}
            aria-invalid={Boolean(errors.role)}
            onChange={(event) => setField('role', event.target.value)}
          />
          {errors.role ? (
            <p className="field-error" role="alert">
              {errors.role}
            </p>
          ) : null}
        </div>

        <div className="form-field">
          <label htmlFor="manual-work-mode">Mode Kerja</label>
          <select
            id="manual-work-mode"
            className="select-input"
            value={values.workMode}
            onChange={(event) =>
              setField('workMode', event.target.value as WorkMode)
            }
          >
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {mode}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="manual-status">Status Awal</label>
          <select
            id="manual-status"
            className="select-input"
            value={values.status}
            onChange={(event) =>
              setField('status', event.target.value === 'APPLIED' ? 'APPLIED' : 'WISHLIST')
            }
          >
            <option value="WISHLIST">Wishlist</option>
            <option value="APPLIED">Applied</option>
          </select>
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="manual-skills">Required Skills (pisahkan dengan koma)</label>
          <input
            id="manual-skills"
            ref={fieldRefs.requiredSkills}
            type="text"
            className="text-input"
            placeholder="React, TypeScript, Docker"
            value={values.requiredSkills}
            onChange={(event) => setField('requiredSkills', event.target.value)}
          />
        </div>

        {values.status === 'APPLIED' ? (
          <>
            <div className="form-field">
              <label htmlFor="manual-cv">Versi CV</label>
              <input
                id="manual-cv"
                ref={fieldRefs.cvVersion}
                type="text"
                className={
                  errors.cvVersion ? 'text-input input-error' : 'text-input'
                }
                placeholder="CV-Frontend-v3"
                value={values.cvVersion}
                aria-invalid={Boolean(errors.cvVersion)}
                onChange={(event) => setField('cvVersion', event.target.value)}
              />
              {errors.cvVersion ? (
                <p className="field-error" role="alert">
                  {errors.cvVersion}
                </p>
              ) : null}
            </div>

            <div className="form-field">
              <label htmlFor="manual-applied-date">Tanggal Melamar</label>
              <input
                id="manual-applied-date"
                ref={fieldRefs.appliedDate}
                type="date"
                className={
                  errors.appliedDate ? 'text-input input-error' : 'text-input'
                }
                value={values.appliedDate}
                aria-invalid={Boolean(errors.appliedDate)}
                onChange={(event) => setField('appliedDate', event.target.value)}
              />
              {errors.appliedDate ? (
                <p className="field-error" role="alert">
                  {errors.appliedDate}
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            Simpan Lamaran
          </button>
        </div>
      </form>
    </section>
  );
}
