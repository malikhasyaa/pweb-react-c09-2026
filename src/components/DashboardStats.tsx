import type { Application } from "../types";

interface DashboardStatsProps {
  applications: Application[];
  nowMs?: number;
}

const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export function isGhostingRisk(app: Application, nowMs: number): boolean {
  if (app.status !== "APPLIED" && app.status !== "SCREENING") {
    return false;
  }
  const updatedMs = new Date(app.lastUpdatedAt).getTime();
  if (Number.isNaN(updatedMs)) return false;
  return nowMs - updatedMs > FOURTEEN_DAYS_MS;
}

export function DashboardStats({
  applications,
  nowMs = Date.now(),
}: DashboardStatsProps) {
  const total = applications.length;

  const activeCount = applications.filter(
    (app) => app.status !== "OFFER" && app.status !== "REJECTED"
  ).length;

  const respondedCount = applications.filter(
    (app) =>
      app.status === "SCREENING" ||
      app.status === "INTERVIEW" ||
      app.status === "OFFER" ||
      app.status === "REJECTED"
  ).length;

  const interviewCount = applications.filter(
    (app) => app.status === "INTERVIEW" || app.status === "OFFER"
  ).length;

  const ghostingCount = applications.filter((app) =>
    isGhostingRisk(app, nowMs)
  ).length;

  const offerCount = applications.filter(
    (app) => app.status === "OFFER"
  ).length;

  const responseRate =
    total === 0 ? 0 : Math.round((respondedCount / total) * 100);
  const interviewRate =
    total === 0 ? 0 : Math.round((interviewCount / total) * 100);

  return (
    <section className="stats-grid" aria-label="Ringkasan Statistik Lamaran">
      <div className="stat-card">
        <span className="stat-label">TOTAL LAMARAN</span>
        <strong className="stat-value">{total}</strong>
        <span className="stat-sub">{activeCount} aktif di pipeline</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">RESPONSE RATE</span>
        <strong className="stat-value">{responseRate}%</strong>
        <span className="stat-sub">
          {respondedCount} dari {total} diproses
        </span>
      </div>

      <div className="stat-card">
        <span className="stat-label">INTERVIEW RATE</span>
        <strong className="stat-value">{interviewRate}%</strong>
        <span className="stat-sub">{interviewCount} masuk wawancara</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">RAWAN GHOSTING</span>
        <strong className="stat-value stat-danger">{ghostingCount}</strong>
        <span className="stat-sub">&gt;14 hari tanpa kabar</span>
      </div>

      <div className="stat-card">
        <span className="stat-label">OFFER DITERIMA</span>
        <strong className="stat-value stat-success">{offerCount}</strong>
        <span className="stat-sub">
          {offerCount >= 2 ? "Siap dibandingkan" : "Butuh min. 2 offer"}
        </span>
      </div>
    </section>
  );
}