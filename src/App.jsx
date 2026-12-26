import { useState } from "react";
import AiTutor from "./pages/AiTutor.jsx";
import Analis, { HasilAnalisis } from "./pages/Analis.jsx";
import Beranda from "./pages/Beranda.jsx";
import Bimbingan from "./pages/Bimbingan.jsx";
import Evaluasi from "./pages/Evaluasi.jsx";
import Kalender from "./pages/Kalender.jsx";
import Login from "./pages/Login.jsx";
import Notif from "./pages/Notif.jsx";
import Onboarding from "./pages/Onboarding.jsx";
import Profil from "./pages/Profil.jsx";
import Progress from "./pages/Progress.jsx";
import Ringkasan from "./pages/Ringkasan.jsx";
import Tugas from "./pages/Tugas.jsx";
import AnalysisIcon from "./assets/SVG/AnalisisIconLentera.svg";
import HomeIcon from "./assets/SVG/BerandaIconLentera.svg";
import TutoringIcon from "./assets/SVG/ChatBotIconLentera.svg";
import GuidanceIcon from "./assets/SVG/IconBimbinganIconLentera.svg";
import CalendarIcon from "./assets/SVG/KalenderIconLentera.svg";
import NotificationIcon from "./assets/SVG/NotifIconLentera.svg";
import TaskIcon from "./assets/SVG/TugasIconLentera.svg";
import LogoImage from "./assets/SVG/PNG/LogoGambar.png";

const MENU = [
  ["dash", "Beranda", HomeIcon],
  ["tasks", "Tugas Saya", TaskIcon],
  ["cal", "Kalender Belajar", CalendarIcon],
  ["remind", "Buat Pengingat", CalendarIcon],
  ["tutor", "Lentera AI Tutor", TutoringIcon],
  ["upload", "Foto & Analisis Tugas", AnalysisIcon],
  ["guided", "Bimbingan Soal", GuidanceIcon],
  ["progress", "Progres Belajar", TaskIcon],
  ["notif", "Notifikasi", NotificationIcon],
  ["profile", "Profil & Pengaturan", HomeIcon],
];

const PAGES = {
  login: Login,
  onboard: Onboarding,
  dash: Beranda,
  tasks: Tugas,
  cal: Kalender,
  remind: Notif,
  tutor: AiTutor,
  upload: Analis,
  analysis: HasilAnalisis,
  guided: Bimbingan,
  eval: Evaluasi,
  summary: Ringkasan,
  progress: Progress,
  notif: Notif,
  profile: Profil,
};

export default function App() {
  const [page, setPage] = useState("login");
  const [profileUser, updateProfileUser] = useState({
    name: "Rezqa",
    level: "SMA/SMK",
    kelas: "11",
    style: "Bertahap (Sokratik)",
  });
  const [score, setScore] = useState(0);
  const [learningSessions, setLearningSessions] = useState([]);
  const [pendingSession, setPendingSession] = useState(null);
  const [events, setEvents] = useState([
    {
      title: "Tugas Matematika",
      type: "Tugas",
      date: "2026-12-14",
      time: "19:00",
    },
    {
      title: "Baca Materi Fisika",
      type: "Materi",
      date: "2026-12-14",
      time: "19:30",
    },
    {
      title: "Latihan Bareng AI",
      type: "Latihan",
      date: "2026-12-14",
      time: "20:00",
    },
    {
      title: "Siapkan Ulangan Biologi",
      type: "Ujian",
      date: "2026-12-14",
      time: "20:30",
    },
  ]);

  const navigate = (nextPage) => {
    setPage(nextPage);
    window.scrollTo(0, 0);
  };
  const Page = PAGES[page];
  const props = {
    navigate,
    profileUser,
    updateProfileUser,
    currentPage: page,
    score,
    setScore,
    learningSessions,
    setLearningSessions,
    pendingSession,
    setPendingSession,
    events,
    addEvent: (event) => setEvents((currentEvents) => [...currentEvents, event]),
    updateEvent: (eventIndex, updatedEvent) =>
      setEvents((currentEvents) =>
        currentEvents.map((event, index) =>
          index === eventIndex ? updatedEvent : event,
        ),
      ),
  };

  return page === "login" || page === "onboard" ? (
    <Page {...props} />
  ) : (
    <div className="app">
      <nav>
        <img className="nav-logo" src={LogoImage} alt="Lentera" />
        {MENU.map(([routeKey, label, icon]) => (
          <button
            key={routeKey}
            className={page === routeKey ? "on" : ""}
            onClick={() => navigate(routeKey)}
          >
            <img className="nav-icon" src={icon} alt="" aria-hidden="true" />
            {label}
          </button>
        ))}
      </nav>
      <main>
        <Page {...props} />
      </main>
    </div>
  );
}
