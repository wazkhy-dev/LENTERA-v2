import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";

export default function Ringkasan({
  navigate,
  profileUser,
  score,
  learningSessions = [],
}) {
  const latestSession = learningSessions[0];
  const userName = profileUser?.name?.trim() || "teman";
  const durationMinutes = latestSession?.durationMinutes ?? 25;
  const completedTitle =
    latestSession?.title || "Persamaan Linear Satu Variabel";
  const xp = latestSession?.xp ?? 35;
  const isMastered = score >= 75;

  return (
    <div className="summary-page">
      <section className="summary-card">
        <header className="summary-hero">
          <img src={ChatBotIcon} alt="" aria-hidden="true" />
          <p>SESI PEMBELAJARAN · PEMAHAMAN TUGAS</p>
          <h1>Kerja bagus, {userName}! Sesi Belajarmu Tuntas</h1>
          <div className="summary-badges">
            <span className="is-complete">✓ Tugas Selesai</span>
            <span>{isMastered ? "Sudah Dikuasai" : "Terus Berlatih"} ({score}%)</span>
            <span>+{xp} Poin XP</span>
          </div>
        </header>

        <div className="summary-content">
          <div className="summary-stats">
            <article>
              <span>Durasi Belajar</span>
              <strong>{durationMinutes} Menit</strong>
            </article>
            <article>
              <span>Hasil Evaluasi</span>
              <strong className="summary-score">{score}%</strong>
            </article>
            <article>
              <span>Pencapaian Sesi</span>
              <strong>+{xp} Poin XP</strong>
            </article>
          </div>

          <section className="summary-task">
            <p>TUGAS YANG DISELESAIKAN</p>
            <strong>
              Matematika — {completedTitle} (Status berubah menjadi COMPLETED)
            </strong>
          </section>

          <section className="summary-recommendation">
            <strong>Rekomendasi Berikutnya dari Lentera AI</strong>
            <p>
              {isMastered
                ? "Pemahamanmu sudah kuat. Pertahankan konsistensi belajar dan coba tantangan berikutnya."
                : "Kamu sudah menyelesaikan sesi ini. Ulangi latihan bertahap agar konsepnya semakin kuat."}
            </p>
          </section>

          <div className="summary-actions">
            <button type="button" onClick={() => navigate("progress")}>
              Lihat Grafik Learning Progress
            </button>
            <button
              className="is-secondary"
              type="button"
              onClick={() => navigate("dash")}
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
