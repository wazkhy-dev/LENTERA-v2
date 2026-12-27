import { useState } from "react";
import { Button, Card, PageHeader } from "../components/UI.jsx";

export default function Profil({ navigate, profileUser, updateProfileUser }) {
  const [name, setName] = useState(profileUser.name);
  const [saved, setSaved] = useState(false);
  const [notifications, setNotifications] = useState({
    "Pengingat deadline": true,
    "Jadwal harian": true,
    "Rekomendasi AI": true,
    "Laporan mingguan": false,
  });

  return (
    <>
      <PageHeader
        title="Profil & Pengaturan"
        subtitle={`${profileUser.level} · Kelas ${profileUser.kelas}`}
      />
      <div className="grid">
        <Card title="Edit profil">
          <input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setSaved(false);
            }}
          />
          <Button
            onClick={() => {
              updateProfileUser({ ...profileUser, name });
              setSaved(true);
            }}
          >
            Simpan perubahan
          </Button>
          {saved && <p role="status">Perubahan tersimpan.</p>}
        </Card>
        <Card title="Notifikasi">
          {Object.keys(notifications).map((label) => (
            <button
              key={label}
              className="item"
              aria-pressed={notifications[label]}
              onClick={() =>
                setNotifications({
                  ...notifications,
                  [label]: !notifications[label],
                })
              }
            >
              {label}: <b>{notifications[label] ? "Aktif" : "Mati"}</b>
            </button>
          ))}
          <Button isSecondary onClick={() => navigate("onboard")}>
            Ulangi onboarding
          </Button>
          <Button isSecondary onClick={() => navigate("login")}>
            Keluar
          </Button>
        </Card>
      </div>
    </>
  );
}
