import { useState } from "react";
import { Button, Card, PageHeader } from "../components/UI.jsx";

const QUIZ = [
  [
    "Mengapa 3x + 7 = 22 dikurangi 7 lebih dulu?",
    [
      "Agar kedua ruas tetap setara dan 7 hilang",
      "Agar koefisien x hilang",
    ],
  ],
  [
    "Langkah pertama untuk 5x − 8 = 27?",
    ["Tambahkan 8 pada kedua ruas", "Kurangi 27 dengan 8"],
  ],
];

export default function Evaluasi({
  navigate,
  setScore,
  setLearningSessions,
  pendingSession,
  setPendingSession,
}) {
  const [answers, setAnswers] = useState({});
  const finishEvaluation = () => {
    const evaluationScore = Math.round(
      (Object.values(answers).filter((value) => value === 0).length /
        QUIZ.length) *
        100,
    );
    const session = {
      id: Date.now(),
      title: pendingSession?.title || "Sesi Evaluasi Konsep Belajar",
      subject: pendingSession?.subject || "Matematika",
      durationMinutes: pendingSession?.durationMinutes ?? 25,
      score: evaluationScore,
      completedAt: new Date().toISOString(),
      xp: 35,
      status: "COMPLETED",
    };

    setScore(evaluationScore);
    setLearningSessions((sessions) => [session, ...sessions]);
    setPendingSession(null);
    navigate("summary");
  };

  return (
    <>
      <PageHeader
        title="Evaluasi Konsep Belajar"
        subtitle="Cek pemahamanmu"
      />
      <div className="grid">
        {QUIZ.map(([question, options], questionIndex) => (
          <Card key={question} title={question}>
            {options.map((option, optionIndex) => (
              <button
                key={option}
                className={`item ${
                  answers[questionIndex] === optionIndex ? "pick" : ""
                }`}
                onClick={() =>
                  setAnswers({
                    ...answers,
                    [questionIndex]: optionIndex,
                  })
                }
              >
                {option}
              </button>
            ))}
          </Card>
        ))}
      </div>
      <Button
        disabled={Object.keys(answers).length < QUIZ.length}
        onClick={finishEvaluation}
      >
        Lihat ringkasan
      </Button>
    </>
  );
}
