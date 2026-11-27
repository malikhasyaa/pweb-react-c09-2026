import { useCallback, useRef, useState } from 'react';
import type { SubmitEvent } from 'react';
import type { Application, WorkMode } from '../types';
import { isDuplicateApplication, parseSkillInput } from '../utils/applicationHelpers';
import type { NewApplicationInput } from '../utils/applicationHelpers';

export type ManualStatus = 'WISHLIST' | 'APPLIED';

/**
 * Field yang bisa memunculkan error dan bisa difokuskan otomatis.
 */
export type ApplicationFormField =
  | 'company'
  | 'role'
  | 'cvVersion'
  | 'appliedDate'
  | 'requiredSkills';

export type ApplicationFormErrors = Partial<Record<ApplicationFormField, string>>;

export interface ApplicationFormValues {
  company: string;
  role: string;
  workMode: WorkMode;
  status: ManualStatus;
  requiredSkills: string;
  cvVersion: string;
  appliedDate: string;
}

export const INITIAL_APPLICATION_FORM: ApplicationFormValues = {
  company: '',
  role: '',
  workMode: 'Remote',
  status: 'WISHLIST',
  requiredSkills: '',
  cvVersion: '',
  appliedDate: '',
};

/**
 * Urutan fokus: field paling atas yang error akan menerima fokus lebih dulu.
 */
const FIELD_FOCUS_ORDER: readonly ApplicationFormField[] = [
  'company',
  'role',
  'requiredSkills',
  'cvVersion',
  'appliedDate',
];

interface UseApplicationFormOptions {
  applications: readonly Application[];
  onSubmit: (input: NewApplicationInput) => void;
}

/**
 * Custom hook form terkontrol untuk Fitur 2 (Tambah Lamaran Manual).
 *
 * - Validasi input wajib, duplikat company + role, dan field kondisional APPLIED.
 * - Menyimpan `ref` per input agar input pertama yang error bisa difokuskan
 *   otomatis via `requestAnimationFrame` setelah state error ter-render.
 */
export function useApplicationForm({
  applications,
  onSubmit,
}: UseApplicationFormOptions) {
  const [values, setValues] = useState<ApplicationFormValues>(
    INITIAL_APPLICATION_FORM,
  );
  const [errors, setErrors] = useState<ApplicationFormErrors>({});

  const fieldRefs = {
    company: useRef<HTMLInputElement | null>(null),
    role: useRef<HTMLInputElement | null>(null),
    requiredSkills: useRef<HTMLInputElement | null>(null),
    cvVersion: useRef<HTMLInputElement | null>(null),
    appliedDate: useRef<HTMLInputElement | null>(null),
  };

  const focusFirstError = (nextErrors: ApplicationFormErrors) => {
    const firstInvalid = FIELD_FOCUS_ORDER.find((field) => nextErrors[field]);

    if (!firstInvalid) {
      return;
    }

    // Tunggu satu frame agar input kondisional sudah ter-mount sebelum difokuskan.
    window.requestAnimationFrame(() => {
      fieldRefs[firstInvalid].current?.focus();
    });
  };

  const setField = <K extends keyof ApplicationFormValues>(
    field: K,
    value: ApplicationFormValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field as ApplicationFormField]) {
        return prev;
      }
      const next = { ...prev };
      delete next[field as ApplicationFormField];
      return next;
    });
  };

  const validate = (current: ApplicationFormValues): ApplicationFormErrors => {
    const nextErrors: ApplicationFormErrors = {};

    if (!current.company.trim()) {
      nextErrors.company = 'Nama perusahaan wajib diisi.';
    }
    if (!current.role.trim()) {
      nextErrors.role = 'Posisi / role wajib diisi.';
    }

    if (
      current.company.trim() &&
      current.role.trim() &&
      isDuplicateApplication(current.company, current.role, applications)
    ) {
      nextErrors.role = 'Lamaran untuk perusahaan + posisi ini sudah ada.';
    }

    if (current.status === 'APPLIED') {
      if (!current.cvVersion.trim()) {
        nextErrors.cvVersion = 'Versi CV wajib diisi saat status APPLIED.';
      }
      if (!current.appliedDate) {
        nextErrors.appliedDate = 'Tanggal melamar wajib diisi saat status APPLIED.';
      }
    }

    return nextErrors;
  };

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    const hasErrors = Object.keys(nextErrors).length > 0;

    setErrors(nextErrors);

    if (hasErrors) {
      focusFirstError(nextErrors);
      return;
    }

    const input: NewApplicationInput = {
      company: values.company,
      role: values.role,
      workMode: values.workMode,
      status: values.status,
      requiredSkills: parseSkillInput(values.requiredSkills),
    };

    if (values.status === 'APPLIED') {
      input.cvVersion = values.cvVersion;
      input.appliedDate = values.appliedDate;
    }

    onSubmit(input);
    setValues(INITIAL_APPLICATION_FORM);
    setErrors({});
  };

  const reset = useCallback(() => {
    setValues(INITIAL_APPLICATION_FORM);
    setErrors({});
  }, []);

  return {
    values,
    errors,
    fieldRefs,
    setField,
    handleSubmit,
    reset,
  };
}
