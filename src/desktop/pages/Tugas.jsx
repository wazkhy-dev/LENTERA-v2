import { useState } from "react";
import { ProgressBar, Button, Card, Chips, PageHeader } from "../components/UI.jsx";

export default function Tugas({ navigate }) {
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [tasks, setTasks] = useState([
    ["Persamaan Linear Satu Variabel", "Dipelajari", 65],
    ["Operasi Aljabar & Substitusi", "Selesai", 100],
    ["Gaya Gesek Bidang Miring", "Selesai", 100],
    ["Hukum II Newton", "Belum", 0],
  ]);
  const shownTasks = tasks.filter(
    (task) =>
      (activeFilter === "Semua" || task[1] === activeFilter) &&
      task[0].toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Tugas Saya"
        subtitle="Kelola foto tugas dan status bimbingan."
      />
      <Chips
        options={["Semua", "Belum", "Dipelajari", "Selesai"]}
        selectedValue={activeFilter}
        setSelectedValue={setActiveFilter}
      />
      <input
        placeholder="Cari tugas"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
      />
      <Button onClick={() => navigate("upload")}>Unggah Tugas</Button>
      <div className="grid" style={{ marginTop: 12 }}>
        {shownTasks.map(([taskName, status, progress]) => (
          <Card key={taskName} title={taskName}>
            <p>{status}</p>
            <ProgressBar value={progress} />
            <Button onClick={() => navigate("guided")}>
              {progress === 100 ? "Latihan ulang" : "Lanjutkan"}
            </Button>
            <Button
              isSecondary
              onClick={() =>
                setTasks((currentTasks) =>
                  currentTasks.filter((task) => task[0] !== taskName),
                )
              }
            >
              Hapus
            </Button>
          </Card>
        ))}
        {!shownTasks.length && <p>Belum ada tugas di sini. Unggah tugas baru.</p>}
      </div>
    </>
  );
}
