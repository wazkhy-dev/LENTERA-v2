import { useEffect, useState } from "react";
import { PageHeader } from "../components/UI.jsx";

const QUESTIONS = [
  {
    label: "Soal 01",
    title: "Tentukan nilai x pada persamaan berikut",
    description: "Tuliskan langkah penyelesaianmu agar setiap tahap mudah dipahami.",
    equation: "3x + 7 = 22",
    answer: "5",
    hints: [
      "Kurangi kedua ruas dengan 7: 3x = 15.",
      "Bagi kedua ruas dengan 3 untuk mendapatkan nilai x.",
    ],
    steps: [
      "Langkah 1: 3x + 7 = 22  |  −7 pada kedua ruas",
      "Langkah 2: 3x = 15",
      "Langkah 3: x = 15 ÷ 3 = 5",
    ],
  },
  {
    label: "Soal 02",
    title: "Tentukan nilai x pada persamaan berikut",
    description: "Gunakan operasi yang sama pada kedua ruas persamaan.",
    equation: "5x − 8 = 27",
    answer: "7",
    hints: [
      "Tambahkan 8 pada kedua ruas: 5x = 35.",
      "Bagi kedua ruas dengan 5 untuk mendapatkan nilai x.",
    ],
    steps: [
      "Langkah 1: 5x − 8 = 27  |  +8 pada kedua ruas",
      "Langkah 2: 5x = 35",
      "Langkah 3: x = 35 ÷ 5 = 7",
    ],
  },
];

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

export default function Bimbingan({ navigate, profileUser, setPendingSession }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [hintCount, setHintCount] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [completedHistory, setCompletedHistory] = useState([]);
  const [focusSeconds, setFocusSeconds] = useState(0);
  const [currentSolved, setCurrentSolved] = useState(false);
  const question = QUESTIONS[questionIndex];
  const userName = profileUser?.name?.trim() || "teman";

  useEffect(() => {
    const timerId = window.setInterval(
      () => setFocusSeconds((seconds) => seconds + 1),
      1000,
    );
    return () => window.clearInterval(timerId);
  }, []);

  const checkAnswer = (event) => {
    event.preventDefault();
    if (answer.trim().replace(/x\s*=/i, "").replace(/\s/g, "") !== question.answer) {
      setFeedback("Belum tepat. Coba gunakan petunjuk dan periksa langkahmu lagi.");
      return;
    }

    const completedQuestion = {
      label: question.label,
      equation: question.equation,
      steps: question.steps,
      answer: `x = ${question.answer}`,
    };
    setCompletedHistory((history) => [
      ...history.filter((entry) => entry.label !== question.label),
      completedQuestion,
    ]);
    setCurrentSolved(true);
    setFeedback("");
  };

  const finishSession = () => {
    if (!currentSolved) return;
    setPendingSession({
      title: "Persamaan Linear Satu Variabel",
      subject: "Matematika",
      durationMinutes: Math.max(1, Math.ceil(focusSeconds / 60)),
    });
    navigate("eval");
  };

  const continueToNextQuestion = () => {
    if (!currentSolved) return;
    if (questionIndex === QUESTIONS.length - 1) {
      finishSession();
      return;
    }
    setQuestionIndex((index) => index + 1);
    setHintCount(0);
    setAnswer("");
    setFeedback("");
    setCurrentSolved(false);
  };

  return (
    <div className="guided-page">
      <PageHeader
        eyebrow="GUIDED LEARNING · MATEMATIKA SMA KELAS 11"
        title="Persamaan Linear Satu Variabel"
        subtitle="Selesaikan soal dengan langkah bertahap dan bimbingan Lentera AI."
      />

      <div className="guided-layout">
        <section className="guided-panel guided-question-panel" aria-label="Soal dan petunjuk">
          <span className="guided-question-tag">{question.label}</span>
          <h2>{question.title}</h2>
          <p className="guided-question-description">{question.description}</p>
          <div className="guided-equation">{question.equation}</div>

          <section className="guided-concept">
            <strong>Penjelasan Konsep Dasar</strong>
            <p>
              Persamaan akan tetap seimbang jika operasi yang sama dilakukan
              pada kedua ruas.
            </p>
          </section>

          <div className="guided-hints-heading">
            <strong>Petunjuk Bertahap</strong>
            <span>
              ({hintCount}/{question.hints.length} Terbuka)
            </span>
          </div>
          <div className="guided-hints">
            {question.hints.slice(0, hintCount).map((hint, index) => (
              <div className="guided-hint" key={hint}>
                <strong>Langkah {index + 1}</strong>
                <p>{hint}</p>
              </div>
            ))}
          </div>
          <button
            className="guided-hint-button"
            type="button"
            disabled={hintCount === question.hints.length}
            onClick={() =>
              setHintCount((count) => Math.min(count + 1, question.hints.length))
            }
          >
            {hintCount === question.hints.length
              ? "Semua petunjuk sudah terbuka"
              : "Buka petunjuk berikutnya"}
          </button>

          <form className="guided-answer-form" onSubmit={checkAnswer}>
            <label htmlFor="guided-answer">Jawabanmu</label>
            <div>
              <input
                id="guided-answer"
                aria-describedby={feedback ? "guided-feedback" : undefined}
                placeholder="Masukkan nilai x"
                value={answer}
                onChange={(event) => setAnswer(event.target.value)}
                disabled={currentSolved}
              />
              <button type="submit" disabled={currentSolved || !answer.trim()}>
                Periksa
              </button>
            </div>
            {feedback && (
              <p className="guided-feedback" id="guided-feedback" role="alert">
                {feedback}
              </p>
            )}
          </form>
        </section>

        <section className="guided-panel guided-history-panel" aria-label="Riwayat jawaban">
          <h2>Lembar Jawaban &amp; Langkahmu</h2>
          <div className="guided-answer-sheet" aria-live="polite">
            {completedHistory.length ? (
              completedHistory.map((entry) => (
                <article className="guided-history-entry" key={entry.label}>
                  <strong>{entry.label} · {entry.equation}</strong>
                  {entry.steps.map((step) => (
                    <p key={step}>{step}</p>
                  ))}
                  <p className="guided-final-answer">{entry.answer}</p>
                </article>
              ))
            ) : (
              <p className="guided-history-empty">
                Riwayat langkah penyelesaian akan muncul di sini setelah
                jawabanmu benar.
              </p>
            )}
          </div>

          <div className={`guided-result${currentSolved ? " is-success" : ""}`} role="status">
            <strong>
              {currentSolved
                ? "Langkah Penyelesaian Tepat & Terstruktur!"
                : "Selesaikan soal dengan langkahmu"}
            </strong>
            <p>
              {currentSolved
                ? `Hebat, ${userName}! Riwayat penyelesaianmu sudah tersimpan di lembar jawaban.`
                : "Masukkan jawaban yang benar untuk menyimpan riwayat langkah penyelesaian."}
            </p>
          </div>

          <div className="guided-focus-card">
            <div>
              <strong>Sesi Mode Fokus Aktif</strong>
              <p>Waktu belajarmu tercatat</p>
            </div>
            <time>{formatTime(focusSeconds)}</time>
          </div>

          {questionIndex < QUESTIONS.length - 1 && (
            <button
              className="guided-primary-action"
              type="button"
              onClick={continueToNextQuestion}
              disabled={!currentSolved}
            >
              Kirim &amp; Lanjut ke Soal {String(questionIndex + 2).padStart(2, "0")}
            </button>
          )}
          <button
            className="guided-secondary-action"
            type="button"
            onClick={finishSession}
            disabled={!currentSolved}
          >
            Selesai &amp; Mulai Evaluasi Pemahaman
          </button>
        </section>
      </div>
    </div>
  );
}
