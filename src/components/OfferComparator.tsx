import { useState } from "react";
import type { Application, WorkMode } from "../types";

interface OfferComparatorProps {
  applications: Application[];
  kaptenSkills: string[];
}

const WORK_MODE_SCORES: Record<WorkMode, number> = {
  Remote: 100,
  Hybrid: 75,
  Onsite: 50,
};

function calculateSkillMatchStats(
  requiredSkills: string[],
  kaptenSkills: string[]
) {
  if (requiredSkills.length === 0) {
    return { percentage: 100, matched: 0, total: 0 };
  }
  const normalizedKapten = new Set(
    kaptenSkills.map((s) => s.trim().toLowerCase())
  );
  const matched = requiredSkills.filter((skill) =>
    normalizedKapten.has(skill.trim().toLowerCase())
  ).length;

  return {
    percentage: Math.round((matched / requiredSkills.length) * 100),
    matched,
    total: requiredSkills.length,
  };
}

export function OfferComparator({
  applications,
  kaptenSkills,
}: OfferComparatorProps) {
  const offers = applications.filter((app) => app.status === "OFFER");

  const [selectedIdA, setSelectedIdA] = useState<string>("");
  const [selectedIdB, setSelectedIdB] = useState<string>("");

  if (offers.length < 2) {
    return (
      <section className="card empty-state">
        <h3>Bandingkan Offer Magang</h3>
        <p className="muted-text">
          Minimal diperlukan <strong>2 lamaran berstatus OFFER</strong> untuk
          melakukan perbandingan objektif. Saat ini baru tersedia{" "}
          <strong>{offers.length}</strong> offer.
        </p>
      </section>
    );
  }

  const offerA =
    offers.find((o) => o.id === selectedIdA) ?? offers[0];
  const offerB =
    offers.find((o) => o.id === selectedIdB && o.id !== offerA.id) ??
    offers.find((o) => o.id !== offerA.id) ??
    offers[1];

  const salaryA = offerA.salaryOffer ?? 0;
  const salaryB = offerB.salaryOffer ?? 0;
  const maxSalary = Math.max(salaryA, salaryB);

  const computeBreakdown = (offer: Application) => {
    const salary = offer.salaryOffer ?? 0;
    const salaryWeighted = maxSalary > 0 ? (salary / maxSalary) * 50 : 0;

    const rawModeScore = WORK_MODE_SCORES[offer.workMode];
    const modeWeighted = rawModeScore * 0.25;

    const skillStats = calculateSkillMatchStats(
      offer.requiredSkills,
      kaptenSkills
    );
    const skillWeighted = skillStats.percentage * 0.25;

    const totalScore = salaryWeighted + modeWeighted + skillWeighted;

    return {
      salary,
      salaryWeighted,
      rawModeScore,
      modeWeighted,
      skillStats,
      skillWeighted,
      totalScore,
    };
  };

  const scoreA = computeBreakdown(offerA);
  const scoreB = computeBreakdown(offerB);

  const isABest = scoreA.totalScore > scoreB.totalScore;
  const isBBest = scoreB.totalScore > scoreA.totalScore;

  return (
    <section className="comparator-wrapper">
      <div className="comparator-header">
        <div>
          <h2>Bandingkan Offer Magang</h2>
          <p className="muted-text">
            Bobot penilaian: Uang Saku 50% • Mode Kerja 25% • Kecocokan Skill
            25%
          </p>
        </div>

        <div className="comparator-selectors">
          <select
            aria-label="Pilih Offer A"
            value={offerA.id}
            onChange={(e) => setSelectedIdA(e.target.value)}
          >
            {offers.map((offer) => (
              <option key={offer.id} value={offer.id}>
                Offer A: {offer.company}
              </option>
            ))}
          </select>

          <span className="muted-text">vs</span>

          <select
            aria-label="Pilih Offer B"
            value={offerB.id}
            onChange={(e) => setSelectedIdB(e.target.value)}
          >
            {offers.map((offer) => (
              <option key={offer.id} value={offer.id}>
                Offer B: {offer.company}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="comparator-grid">
        {[
          { offer: offerA, breakdown: scoreA, isBest: isABest },
          { offer: offerB, breakdown: scoreB, isBest: isBBest },
        ].map(({ offer, breakdown, isBest }) => (
          <article
            key={offer.id}
            className={`card offer-card ${isBest ? "offer-card-best" : ""}`}
          >
            <div className="offer-card-top">
              <div>
                <h3>{offer.company}</h3>
                <p className="muted-text">{offer.role}</p>
              </div>
              {isBest && (
                <span className="best-badge">Rekomendasi Terbaik</span>
              )}
            </div>

            <div className="offer-metric-row">
              <span>Uang Saku / Bulan</span>
              <strong>Rp {breakdown.salary.toLocaleString("id-ID")}</strong>
              <span className="metric-points">
                {breakdown.salaryWeighted.toFixed(1)} / 50
              </span>
            </div>

            <div className="offer-metric-row">
              <span>Mode Kerja</span>
              <strong>
                {offer.workMode} ({breakdown.rawModeScore})
              </strong>
              <span className="metric-points">
                {breakdown.modeWeighted.toFixed(1)} / 25
              </span>
            </div>

            <div className="offer-metric-row">
              <span>Kecocokan Skill</span>
              <strong>
                {breakdown.skillStats.percentage}% (
                {breakdown.skillStats.matched} dari{" "}
                {breakdown.skillStats.total} skill)
              </strong>
              <span className="metric-points">
                {breakdown.skillWeighted.toFixed(1)} / 25
              </span>
            </div>

            <div className="offer-total-box">
              <span>TOTAL SKOR BERBOBOT</span>
              <strong>{breakdown.totalScore.toFixed(1)}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}