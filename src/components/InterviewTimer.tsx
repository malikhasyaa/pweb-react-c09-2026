import { useInterviewTimer } from "../hooks/useInterviewTimer";

const INTERVIEW_QUESTIONS: readonly string[] = [
  "Ceritakan bug tersulit saat mengelola state di proyek React yang pernah kamu buat, dan bagaimana kamu memperbaikinya?",
  "Kapan kamu memilih menggunakan useMemo atau useCallback, dan apa risiko jika menggunakannya secara berlebihan?",
  "Jelaskan perbedaan controlled dan uncontrolled component pada form React serta kapan masing-masing lebih tepat dipakai.",
  "Bagaimana cara mencegah race condition atau memory leak saat melakukan fetch data di dalam useEffect?",
  "Ceritakan pengalamanmu bekerja dalam tim menggunakan Git ketika terjadi merge conflict dan bagaimana kamu menyelesaikannya.",
];

export function InterviewTimer() {
  const {
    currentIndex,
    secondsLeft,
    formattedTime,
    isRunning,
    start,
    pause,
    reset,
    nextQuestion,
  } = useInterviewTimer(INTERVIEW_QUESTIONS.length);

  return (
    <section className="card interview-timer-card">
      <div className="section-header">
        <h3>LATIHAN INTERVIEW</h3>
        <span className="muted-text">
          Soal {currentIndex + 1} / {INTERVIEW_QUESTIONS.length}
        </span>
      </div>

      <p className="interview-question">
        "{INTERVIEW_QUESTIONS[currentIndex]}"
      </p>

      <div className="timer-controls-row">
        <div
          className={`timer-display ${secondsLeft === 0 ? "timer-expired" : ""}`}
        >
          {formattedTime}
        </div>

        <div className="timer-buttons">
          {isRunning ? (
            <button type="button" className="btn btn-primary" onClick={pause}>
              Jeda
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={start}
              disabled={secondsLeft === 0}
            >
              {secondsLeft < 120 && secondsLeft > 0 ? "Lanjut" : "Mulai"}
            </button>
          )}
          <button type="button" className="btn btn-secondary" onClick={reset}>
            Reset
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={nextQuestion}
          >
            Soal Berikutnya
          </button>
        </div>
      </div>
    </section>
  );
}