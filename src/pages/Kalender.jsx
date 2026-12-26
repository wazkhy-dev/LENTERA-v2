import { useState } from "react";
import { Button, Card, PageHeader } from "../components/UI.jsx";

export default function Kalender({ navigate, events }) {
  const [selectedDay, setSelectedDay] = useState(14);
  const selectedDate = `2026-12-${String(selectedDay).padStart(2, "0")}`;
  const todayEvents = events.filter((event) => event.date === selectedDate);

  return (
    <>
      <PageHeader
        title="Desember 2026"
        subtitle="Agenda tugas, materi, dan ujian."
      />
      <div className="grid">
        <Card>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7,1fr)",
              gap: 4,
            }}
          >
            {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((weekday) => (
              <b key={weekday}>{weekday}</b>
            ))}
            <span />
            {Array.from({ length: 31 }, (_, index) => index + 1).map((dateDay) => (
              <button
                key={dateDay}
                className={`item ${dateDay === selectedDay ? "pick" : ""}`}
                style={{ padding: 8 }}
                onClick={() => setSelectedDay(dateDay)}
              >
                {dateDay}
              </button>
            ))}
          </div>
        </Card>
        <Card title={`Jadwal ${selectedDay} Desember`}>
          {todayEvents.map((event, index) => (
            <div className="item" key={`${event.title}-${index}`}>
              {event.time} · {event.title}
            </div>
          ))}
          {!todayEvents.length && <p>Belum ada agenda.</p>}
          <Button onClick={() => navigate("remind")}>Buat pengingat</Button>
        </Card>
      </div>
    </>
  );
}
