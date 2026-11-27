import { useEffect, useState } from "react";

const INITIAL_SECONDS = 120;

export function useInterviewTimer(totalQuestions: number) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(INITIAL_SECONDS);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    if (!isRunning) return;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Wajib cleanup agar tidak memory leak atau timer berjalan 2x saat dibuka kembali
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning]);

  const start = () => {
    if (secondsLeft > 0) {
      setIsRunning(true);
    }
  };

  const pause = () => {
    setIsRunning(false);
  };

  const reset = () => {
    setIsRunning(false);
    setSecondsLeft(INITIAL_SECONDS);
  };

  const nextQuestion = () => {
    setIsRunning(false);
    setSecondsLeft(INITIAL_SECONDS);
    setCurrentIndex((prev) => (totalQuestions > 0 ? (prev + 1) % totalQuestions : 0));
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const formattedTime = `${minutes}:${seconds}`;

  return {
    currentIndex,
    secondsLeft,
    formattedTime,
    isRunning,
    start,
    pause,
    reset,
    nextQuestion,
  };
}