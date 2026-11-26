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

## Verifikasi Sebelum Menyerahkan Perubahan

- Sebelum menyerahkan perubahan, jalankan `npx tsc --noEmit` (serta `npx tsc -b` / `npm run build`) jika lingkungan memungkinkan.
- Laporkan hasil pengecekan dan kendala secara jujur sesuai output perintah yang benar-benar dijalankan.
