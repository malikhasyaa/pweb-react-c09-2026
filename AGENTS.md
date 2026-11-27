# Aturan Proyek — Aku Mw Magang

Dokumen ini menjadi panduan bersama seluruh anggota kelompok agar kode tetap konsisten, aman terhadap tipe, dan mudah diintegrasikan antar fitur.

## Prinsip Teknis

- **Stack Utama**: Gunakan React 19 + TypeScript dengan `"strict": true`.
- **Tanpa `any`**: Jangan gunakan tipe `any` di mana pun. Gunakan tipe spesifik, union type, atau `unknown` dengan type guard bila perlu.
- **Hooks Bawaan & Custom Hooks**: Gunakan React Hooks bawaan (`useState`, `useEffect`, `useMemo`, `useCallback`, `useRef`, dll.) dan custom hooks buatan sendiri untuk state, fetch, form, timer, dan penyimpanan lokal.
- **Tanpa Library State/Form Eksternal**: Jangan gunakan library state management atau form eksternal, termasuk Redux, Zustand, TanStack Query, React Hook Form, dan Formik.
- **Update State Immutable**: Selalu lakukan update state secara immutable, termasuk untuk objek dan array bertingkat (gunakan spread operator, `map`, `filter`, atau `structuredClone` bila perlu; jangan mutasi langsung).
- **Hitung Nilai Turunan dari Sumber Data**: Hitung nilai turunan seperti Skill Match, Rawan Ghosting, bentrok jadwal, dan statistik langsung dari data sumber (misalnya melalui helper murni atau `useMemo`). Jangan menyimpan nilai turunan di state terpisah.

## Struktur & Integrasi Tim

- **Struktur Modular**: Ikuti struktur folder modular di dalam `src/`:
  - `src/components/` — komponen UI
  - `src/hooks/` — custom hooks bersama dan per fitur
  - `src/services/` — komunikasi API / fallback data
  - `src/types/` — definisi tipe TypeScript bersama
  - `src/utils/` — fungsi helper murni (kalkulasi skor, format tanggal, ID generator, dll.)
- **Gunakan Tipe Bersama**: Gunakan tipe bersama yang sudah ada di `src/types/`; hindari mendefinisikan ulang tipe yang sama di beberapa fitur.
- **Koordinasi Perubahan**: Jangan menghapus atau menimpa pekerjaan anggota lain tanpa alasan yang jelas dan koordinasi tim.

## Kontrak Data Bersama (WAJIB dipakai semua fitur)

Skema mengikuti tabel "Skema Data" soal Modul 5. Jangan menambah field duplikat atau mengganti nama field ini.

### `Application` (`src/types/index.ts`)

| Field | Tipe | Catatan |
|---|---|---|
| `id` | `string` | `generateId()` dari `src/utils/id.ts` |
| `company`, `role` | `string` | Kunci anti-duplikat (case-insensitive, trim) |
| `workMode` | `'Remote' \| 'Hybrid' \| 'Onsite'` | Juga komponen skor Offer Comparator |
| `status` | `ApplicationStatus` | `WISHLIST \| APPLIED \| SCREENING \| INTERVIEW \| OFFER \| REJECTED \| GHOSTED` |
| `requiredSkills` | `string[]` | Dasar Skill Match |
| `cvVersion`, `appliedDate` | `string?` | Wajib saat pindah ke `APPLIED` |
| `interviewDateTime` | `string?` | Format `YYYY-MM-DDTHH:mm`, wajib saat `INTERVIEW` |
| `salaryOffer` | `number?` | Wajib `> 0` saat `OFFER` |
| `lastUpdatedAt` | `string` | ISO. Dasar Rawan Ghosting |
| `createdAt` | `string` | ISO. Dasar sorting "Terbaru" |
| `checklist` | `ChecklistItem[]` | `{ id, text, done }` |
| `activityLogs` | `ActivityLog[]` | `{ id, timestamp, message }` |
| `notes`, `sourceJobId`, `url`, `location`, `category`, `jobType`, `salary` | opsional | Metadata tambahan |

`position` **sudah diganti** menjadi `role`; field lama tidak dipakai lagi.

### Helper & aturan yang sudah tersedia (pakai, jangan ditulis ulang)

| Kebutuhan | Lokasi |
|---|---|
| Skill Match % + `getMatchLevel` | `src/utils/skillMatch.ts` |
| Transisi status sah (`getAllowedTransitions`, `canTransition`, `isFinalStatus`) | `src/utils/stateMachine.ts` |
| Rawan Ghosting (`isRawanGhosting`, `getDaysSinceUpdate`, `countRawanGhosting`, `simulateGhosting`) | `src/utils/ghosting.ts` |
| Bentrok interview (`findInterviewConflicts`) | `src/utils/scheduleConflict.ts` |
| Anti-duplikat, builder `Application`, `parseSkillInput`, `createActivityLog` | `src/utils/applicationHelpers.ts` |
| Label status tampilan | `STATUS_LABELS` di `src/types/index.ts` |
| Jam yang aman untuk render (derived state berbasis waktu) | `useNow()` di `src/hooks/useNow.ts` |

Aturan turunan waktu: **jangan panggil `Date.now()` langsung saat render**. Pakai `useNow()` lalu lewatkan `now` ke helper murni, agar lint `react(purity)` bersih dan nilai stabil antar render.

### State lamaran

Semua mutasi lamaran lewat `useApplications()` di level `App`:

```ts
const {
  applications,
  setApplications,
  addJobToWishlist,
  addApplication,      // Form Manual (Fitur 2)
  updateApplication,   // (id, updater) — update immutable untuk Fitur 4/6
} = useApplications();
```

- `applications` dan `kaptenSkills` **wajib** lewat `useLocalStorage<T>`.
- Update bertingkat wajib immutable: `map` + spread untuk lamaran, `checklist`, dan `activityLogs`.
- Setiap perubahan status wajib menambah entri `activityLogs` **dan** memperbarui `lastUpdatedAt`.

### Pemilik komponen (hindari konflik merge)

| Area | Komponen / Hook |
|---|---|
| Fondasi, Eksplorasi Lowongan (Fitur 1) | `JobExplorer`, `JobCard`, `SkillProfile`, `useJobListings`, `useKaptenSkills` |
| Form Manual (Fitur 2), War Room (Fitur 3) | `ApplicationForm`, `WarRoom`, `ConflictBanner`, `useApplicationForm`, `useWarRoom` |
| Detail, Timer, Undo, Dashboard (Fitur 4–7) | belum ada — silakan buat komponen/hook baru, jangan menimpa milik fitur lain |

`ConflictBanner` **wajib** dirender di level `App` (di luar area filter) karena harus tetap tampil saat daftar difilter.

## Verifikasi Sebelum Menyerahkan Perubahan

- Sebelum menyerahkan perubahan, jalankan `npx tsc --noEmit` (serta `npx tsc -b` / `npm run build`) jika lingkungan memungkinkan.
- Laporkan hasil pengecekan dan kendala secara jujur sesuai output perintah yang benar-benar dijalankan.
