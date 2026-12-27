import {
  ProgressBar,
  PageHeader,
} from "../components/UI.jsx";
import AnalysisIcon from "../assets/SVG/AnalisisIconLentera.svg";
import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";
import GuidanceIcon from "../assets/SVG/IconBimbinganIconLentera.svg";
import CalendarIcon from "../assets/SVG/KalenderIconLentera.svg";
import TaskIcon from "../assets/SVG/TugasIconLentera.svg";
import { TOTAL_FOCUS_MINUTES, WEEKLY_FOCUS } from "../data/progressData.js";

const QUICK_ACTIONS = [
  {
    page: "guided",
    title: "Latihan Soal",
    description: "Bimbingan bertahap",
    icon: GuidanceIcon,
  },
  {
    page: "upload",
    title: "Foto Tugas",
    description: "Scan soal",
    icon: AnalysisIcon,
  },
  {
    page: "tutor",
    title: "Lentera AI Tutor",
    description: "Teman belajar AI",
    icon: ChatBotIcon,
  },
  {
    page: "guided",
    title: "Mode Fokus",
    description: "Timer Pomodoro",
    icon: CalendarIcon,
  },
];

const EVENT_ICONS = {
  Tugas: TaskIcon,
  Materi: GuidanceIcon,
  Latihan: ChatBotIcon,
  Ujian: CalendarIcon,
};

const EVENT_DETAILS = {
  Tugas: "3 Soal • Persamaan Linear",
  Materi: "Baca materi • Hukum Newton",
  Latihan: "20 soal • 30 menit",
  Ujian: "Persiapan • Biologi",
};

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Beranda({ navigate, profileUser, events = [] }) {
  const firstEventDate = events.find((event) => event.date)?.date;
  const selectedDate = new Date(
    `${firstEventDate || "2026-12-14"}T00:00:00`,
  );
  const selectedDateString = localDateString(selectedDate);
  const dateLabel = selectedDate
    .toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    })
    .toLocaleUpperCase("id-ID");
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(selectedDate);
    day.setDate(selectedDate.getDate() + index);
    return day;
  });
  const todayEvents = events.filter((event) => event.date === selectedDateString);

  return (
    <div className="dashboard-page">
      <PageHeader
        className="dashboard-header"
        eyebrow={`BERANDA PELAJAR • ${dateLabel}`}
        title={`Halo, ${profileUser?.name || "Rezqa"}! Siap lanjut belajar hari ini?`}
        subtitle="Satu langkah kecil hari ini akan membawamu lebih dekat ke tujuan."
      />

      <div className="dashboard-layout">
        <div className="dashboard-main-column">
          <section className="dashboard-panel dashboard-task-panel">
            <div className="dashboard-panel-heading">
              <h2>Penyelesaian Tugas Hari Ini</h2>
              <strong>65%</strong>
            </div>
            <ProgressBar value={65} />
            <div className="dashboard-recommendation">
              <strong>Rekomendasi AI:</strong> Kerjakan 3 soal Persamaan Linear
              sebelum deadline pukul 19.00.
            </div>
            <button
              className="dashboard-primary-button"
              type="button"
              onClick={() => navigate("guided")}
            >
              Mulai Mengerjakan Tugas
            </button>
          </section>

          <section className="dashboard-quick-actions" aria-label="Akses cepat">
            {QUICK_ACTIONS.map((action) => (
              <button
                className="dashboard-quick-action"
                key={action.title}
                type="button"
                onClick={() => navigate(action.page)}
              >
                <span className="dashboard-quick-icon">
                  <img src={action.icon} alt="" aria-hidden="true" />
                </span>
                <strong>{action.title}</strong>
                <small>{action.description}</small>
              </button>
            ))}
          </section>

          <section className="dashboard-panel dashboard-weekly-panel">
            <div className="dashboard-panel-heading">
              <h2>Statistik &amp; Perkembangan Mingguan</h2>
              <button type="button" onClick={() => navigate("progress")}>
                Lihat detail progres <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="dashboard-weekly-content">
              <div className="dashboard-focus-total">
                <strong>{TOTAL_FOCUS_MINUTES}</strong>
                <span>Total Menit Fokus</span>
              </div>
              <div
                className="chart dashboard-focus-chart"
                role="img"
                aria-label={`Fokus mingguan: ${WEEKLY_FOCUS.map(({ day, minutes }) => `${day} ${minutes} menit`).join(", ")}`}
              >
                {WEEKLY_FOCUS.map(({ day, minutes }) => (
                  <div key={day}>
                    <i style={{ height: minutes * 1.05 }} />
                    {day}
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <aside className="dashboard-panel dashboard-schedule-panel">
          <div className="dashboard-panel-heading">
            <h2>
              {selectedDate.toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric",
              })}
            </h2>
            <button type="button" onClick={() => navigate("cal")}>
              Buka Kalender
            </button>
          </div>
          <div className="dashboard-calendar-week" aria-label="Pekan kalender">
            {weekDays.map((day) => {
              const dayLabel = day.toLocaleDateString("id-ID", {
                weekday: "short",
              });
              const isSelected = localDateString(day) === selectedDateString;
              return (
                <button
                  className={isSelected ? "is-selected" : ""}
                  key={localDateString(day)}
                  type="button"
                  onClick={() => navigate("cal")}
                >
                  <span>{dayLabel}</span>
                  <strong>{day.getDate()}</strong>
                </button>
              );
            })}
          </div>
          <h3 className="dashboard-schedule-heading">Jadwal Belajar Hari Ini</h3>
          <div className="dashboard-event-list">
            {todayEvents.length ? (
              todayEvents.map((event) => (
                <article className="dashboard-event" key={`${event.date}-${event.time}-${event.title}`}>
                  <span className={`dashboard-event-icon event-${event.type.toLowerCase()}`}>
                    <img
                      src={EVENT_ICONS[event.type] || CalendarIcon}
                      alt=""
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <strong>{event.title}</strong>
                    <p>
                      {event.time} •{" "}
                      {event.subtitle || EVENT_DETAILS[event.type] || event.type}
                    </p>
                  </div>
                </article>
              ))
            ) : (
              <p className="dashboard-empty-schedule">
                Belum ada jadwal. Tambahkan pengingat agar rencana belajarmu
                tetap teratur.
              </p>
            )}
          </div>
          <button
            className="dashboard-add-reminder"
            type="button"
            onClick={() => navigate("remind")}
          >
            + Tambah Pengingat Jadwal Baru
          </button>
        </aside>
      </div>
    </div>
  );
}
