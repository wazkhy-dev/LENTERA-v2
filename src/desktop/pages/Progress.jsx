import { ProgressBar, PageHeader } from "../components/UI.jsx";
import { TOTAL_FOCUS_MINUTES, WEEKLY_FOCUS } from "../data/progressData.js";

const SUBJECT_PROGRESS = [
  ["Matematika", 84],
  ["Fisika", 45],
  ["Biologi", 64],
];

function formatSessionDate(dateValue) {
  const sessionDate = new Date(dateValue);
  if (Number.isNaN(sessionDate.getTime())) return "Tanggal tidak tersedia";
  if (sessionDate.toDateString() === new Date().toDateString()) return "Hari ini";
  return sessionDate.toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

export default function Progress({ navigate, learningSessions = [] }) {
  const latestSession = learningSessions[0];

  return (
    <>
      <PageHeader
        eyebrow="LEARNING PROGRESS & ANALITIK BELAJAR"
        title="Progresmu — 7 Hari Terakhir"
        subtitle="Data statistik, sesi belajar, dan rekomendasi untuk langkah berikutnya."
      />

      <div className="progress-layout">
        <div className="progress-column">
          <section className="progress-panel progress-chart-panel">
            <div className="progress-panel-heading">
              <h2>Grafik Perkembangan Fokus Mingguan</h2>
              <span>Total: {TOTAL_FOCUS_MINUTES} Menit</span>
            </div>
            <div className="chart">
              {WEEKLY_FOCUS.map(({ day, minutes }) => (
                <div key={day}>
                  <i style={{ height: minutes * 2 }} />
                  {day}
                </div>
              ))}
            </div>
          </section>

          <section className="progress-panel progress-subject-panel">
            <h2>Penguasaan Mata Pelajaran</h2>
            {SUBJECT_PROGRESS.map(([subject, value]) => (
              <div className="progress-subject" key={subject}>
                <div>
                  <strong>{subject}</strong>
                  <span>{value}%</span>
                </div>
                <ProgressBar value={value} />
              </div>
            ))}
          </section>
        </div>

        <div className="progress-column">
          <section className="progress-panel progress-recommendation">
            <h2>Rekomendasi AI Berdasarkan Evaluasi</h2>
            <p>
              {latestSession
                ? latestSession.score >= 75
                  ? `Skor ${latestSession.score}% pada ${latestSession.subject} sudah bagus. Coba lanjutkan latihan untuk menjaga konsistensi belajarmu.`
                  : `Skor ${latestSession.score}% menunjukkan kamu sudah berusaha. Ulangi konsep ${latestSession.subject} secara bertahap agar semakin paham.`
                : "Selesaikan sesi bimbingan dan evaluasi untuk mendapatkan rekomendasi belajar yang sesuai."}
            </p>
            <button type="button" onClick={() => navigate("guided")}>
              Mulai Sesi Penguatan <span aria-hidden="true">→</span>
            </button>
          </section>

          <section className="progress-panel progress-history-panel">
            <div className="progress-panel-heading">
              <h2>Riwayat Pembelajaran</h2>
              <span className="progress-data-label">learning_sessions</span>
            </div>
            {learningSessions.length ? (
              <div className="progress-session-list">
                {learningSessions.map((session, index) => (
                  <article
                    className="progress-session"
                    key={session.id ?? `${session.completedAt}-${index}`}
                  >
                    <div>
                      <strong>
                        {formatSessionDate(session.completedAt)} ·{" "}
                        {session.durationMinutes} mnt · {session.subject}
                      </strong>
                      <p>{session.title}</p>
                    </div>
                    <span>{session.score}%</span>
                  </article>
                ))}
              </div>
            ) : (
              <p className="progress-history-empty">
                Riwayat sesi yang sudah kamu selesaikan akan tampil di sini.
              </p>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
