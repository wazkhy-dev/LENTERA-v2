import { useState } from "react";
import { Button, Card, Chips, PageHeader } from "../components/UI.jsx";

const REMINDER_CATEGORIES = ["Tugas", "Latihan", "Materi", "Ujian"];
const REMINDER_FREQUENCIES = ["Sekali", "Setiap hari", "Setiap minggu"];
const SUBJECTS = [
  "Matematika",
  "Fisika",
  "Kimia",
  "Biologi",
  "Bahasa Inggris",
  "Informatika",
];

const createEmptyReminder = () => {
  const currentDate = new Date();
  const localDate = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
    String(currentDate.getDate()).padStart(2, "0"),
  ].join("-");

  return {
    title: "",
    type: "Tugas",
    notes: "",
    date: localDate,
    time: "19:00",
    endTime: "20:00",
    subject: "Matematika",
    frequency: "Sekali",
    notifyBeforeStart: true,
  };
};

const createReminderFromEvent = (event) => ({
  ...createEmptyReminder(),
  ...event,
  time: event.time || "19:00",
  endTime: event.endTime || "20:00",
  notes: event.notes || "",
  subject: event.subject || "Matematika",
  frequency: event.frequency || "Sekali",
  notifyBeforeStart: event.notifyBeforeStart ?? true,
});

const formatReminderDate = (date) =>
  new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));

function ReminderManager({ events, addEvent, updateEvent }) {
  const [reminder, setReminder] = useState(createEmptyReminder);
  const [editingReminderIndex, setEditingReminderIndex] = useState(null);

  const updateReminderField = (fieldName) => (event) =>
    setReminder((currentReminder) => ({
      ...currentReminder,
      [fieldName]: event.target.value,
    }));

  const saveReminder = (event) => {
    event.preventDefault();
    const savedReminder = { ...reminder };

    if (editingReminderIndex === null) {
      addEvent(savedReminder);
    } else {
      updateEvent(editingReminderIndex, savedReminder);
    }

    setReminder(createEmptyReminder());
    setEditingReminderIndex(null);
  };

  const editReminder = (eventIndex) => {
    setReminder(createReminderFromEvent(events[eventIndex]));
    setEditingReminderIndex(eventIndex);
  };

  return (
    <>
      <PageHeader
        title="Buat Pengingat"
        subtitle="Atur tugas, latihan, materi, dan jadwal belajarmu."
      />
      <div className="reminder-layout">
        <Card title="Atur pengingat belajar">
          <form className="reminder-form" onSubmit={saveReminder}>
            <fieldset className="reminder-chip-group">
              <legend>Kategori pengingat</legend>
              <Chips
                options={REMINDER_CATEGORIES}
                selectedValue={reminder.type}
                setSelectedValue={(type) =>
                  setReminder((currentReminder) => ({
                    ...currentReminder,
                    type,
                  }))
                }
              />
            </fieldset>

            <label htmlFor="reminder-title">Judul pengingat</label>
            <input
              id="reminder-title"
              placeholder="Contoh: Tugas Matematika Persamaan Linear"
              value={reminder.title}
              onChange={updateReminderField("title")}
              required
            />

            <label htmlFor="reminder-notes">Catatan tambahan</label>
            <input
              id="reminder-notes"
              placeholder="Tambahkan catatan untuk pengingat ini"
              value={reminder.notes}
              onChange={updateReminderField("notes")}
            />

            <div className="reminder-fields reminder-fields--three">
              <div>
                <label htmlFor="reminder-date">Tanggal</label>
                <input
                  id="reminder-date"
                  type="date"
                  value={reminder.date}
                  onChange={updateReminderField("date")}
                  required
                />
              </div>
              <div>
                <label htmlFor="reminder-start-time">Jam mulai</label>
                <input
                  id="reminder-start-time"
                  type="time"
                  value={reminder.time}
                  onChange={updateReminderField("time")}
                  required
                />
              </div>
              <div>
                <label htmlFor="reminder-end-time">Jam selesai</label>
                <input
                  id="reminder-end-time"
                  type="time"
                  value={reminder.endTime}
                  onChange={updateReminderField("endTime")}
                  required
                />
              </div>
            </div>

            <div className="reminder-fields reminder-fields--two">
              <div>
                <label htmlFor="reminder-subject">Mata pelajaran</label>
                <select
                  id="reminder-subject"
                  value={reminder.subject}
                  onChange={updateReminderField("subject")}
                >
                  {SUBJECTS.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <fieldset className="reminder-chip-group">
                  <legend>Pengulangan</legend>
                  <Chips
                    options={REMINDER_FREQUENCIES}
                    selectedValue={reminder.frequency}
                    setSelectedValue={(frequency) =>
                      setReminder((currentReminder) => ({
                        ...currentReminder,
                        frequency,
                      }))
                    }
                  />
                </fieldset>
              </div>
            </div>

            <button
              className="reminder-notification-toggle"
              type="button"
              aria-pressed={reminder.notifyBeforeStart}
              onClick={() =>
                setReminder((currentReminder) => ({
                  ...currentReminder,
                  notifyBeforeStart: !currentReminder.notifyBeforeStart,
                }))
              }
            >
              <span>
                <strong>Ingatkan saya sebelum mulai</strong>
                <small>
                  {reminder.notifyBeforeStart
                    ? "Notifikasi akan dikirim sebelum jadwal dimulai."
                    : "Notifikasi untuk pengingat ini dinonaktifkan."}
                </small>
              </span>
              <span
                className={`reminder-toggle ${reminder.notifyBeforeStart ? "is-enabled" : ""}`}
                aria-hidden="true"
              >
                <span />
              </span>
            </button>

            <div className="reminder-form-actions">
              {editingReminderIndex !== null && (
                <Button
                  isSecondary
                  type="button"
                  onClick={() => {
                    setReminder(createEmptyReminder());
                    setEditingReminderIndex(null);
                  }}
                >
                  Batal mengubah
                </Button>
              )}
              <Button isFullWidth type="submit">
                {editingReminderIndex === null
                  ? "Simpan pengingat"
                  : "Simpan perubahan"}
              </Button>
            </div>
          </form>
        </Card>

        <Card title={`Daftar pengingat aktif (${events.length})`}>
          <p className="reminder-list-description">
            Semua jadwal belajar yang sudah kamu buat.
          </p>
          <div className="reminder-list">
            {events.map((event, eventIndex) => (
              <article
                className="reminder-list-item"
                key={`${event.title}-${eventIndex}`}
              >
                <div className="reminder-list-item-content">
                  <div className="reminder-tags">
                    <span>{event.type || "Tugas"}</span>
                    <span>{event.frequency || "Sekali"}</span>
                  </div>
                  <h4>{event.title}</h4>
                  <p>
                    {formatReminderDate(event.date)} · {event.time || "19:00"}–
                    {event.endTime || "20:00"}
                  </p>
                  {event.subject && (
                    <small className="reminder-subject">{event.subject}</small>
                  )}
                </div>
                <button
                  className="reminder-edit-button"
                  type="button"
                  onClick={() => editReminder(eventIndex)}
                  aria-label={`Ubah pengingat ${event.title}`}
                >
                  Ubah
                </button>
              </article>
            ))}
            {!events.length && (
              <p className="reminder-empty-state">
                Belum ada pengingat. Buat pengingat pertamamu melalui formulir.
              </p>
            )}
          </div>
        </Card>
      </div>
    </>
  );
}

function NotificationCenter({ navigate }) {
  const [readNotificationIndexes, setReadNotificationIndexes] = useState([]);
  const [selectedNotificationIndex, setSelectedNotificationIndex] = useState(0);
  const notifications = [
    ["Batas pengumpulan hari ini", "Tugas Matematika dikumpulkan pukul 19.00."],
    ["Waktunya belajar", "Baca materi Fisika pukul 19.30."],
    ["Tugas selesai", "Operasi Aljabar sudah dikuasai."],
  ];

  return (
    <>
      <PageHeader
        title="Notifikasi"
        subtitle={`${notifications.length - readNotificationIndexes.length} notifikasi belum dibaca`}
      />
      <Button
        onClick={() =>
          setReadNotificationIndexes(
            notifications.map((notification, index) => index),
          )
        }
      >
        Tandai semua sudah dibaca
      </Button>
      <div className="grid">
        <Card>
          {notifications.map(([title], index) => (
            <button
              key={title}
              className={`item ${selectedNotificationIndex === index ? "pick" : ""}`}
              onClick={() => {
                setSelectedNotificationIndex(index);
                setReadNotificationIndexes((currentIndexes) =>
                  currentIndexes.includes(index)
                    ? currentIndexes
                    : [...currentIndexes, index],
                );
              }}
            >
              {!readNotificationIndexes.includes(index) && "● "}
              {title}
            </button>
          ))}
        </Card>
        <Card title={notifications[selectedNotificationIndex][0]}>
          <p>{notifications[selectedNotificationIndex][1]}</p>
          <Button onClick={() => navigate("guided")}>Lanjutkan tugas</Button>
        </Card>
      </div>
    </>
  );
}

export default function Notif({
  currentPage,
  navigate,
  events,
  addEvent,
  updateEvent,
}) {
  if (currentPage === "remind") {
    return (
      <ReminderManager
        events={events}
        addEvent={addEvent}
        updateEvent={updateEvent}
      />
    );
  }

  return <NotificationCenter navigate={navigate} />;
}
