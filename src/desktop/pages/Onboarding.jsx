import { Options, Button, Card, PageHeader } from "../components/UI.jsx";
import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";

const CLASS_OPTIONS_BY_LEVEL = {
  SMP: ["7", "8", "9"],
  "SMA/SMK": ["10", "11", "12"],
  Mahasiswa: ["1", "2", "3"],
};

export default function Onboarding({
  navigate,
  profileUser,
  updateProfileUser,
}) {
  const currentUser = {
    time: "Sore (16.00–18.00)",
    mapel: ["Matematika", "Fisika", "Biologi"],
    ...profileUser,
  };
  const updateField = (fieldName, value) =>
    updateProfileUser({ ...currentUser, [fieldName]: value });
  const createOptionProps = (fieldName) => ({
    isSelected: (option) => currentUser[fieldName] === option,
    chooseOption: (option) => updateField(fieldName, option),
  });
  const availableClassOptions =
    CLASS_OPTIONS_BY_LEVEL[currentUser.level] ?? CLASS_OPTIONS_BY_LEVEL["SMA/SMK"];
  const chooseEducationLevel = (level) => {
    const classOptions = CLASS_OPTIONS_BY_LEVEL[level];
    updateProfileUser({
      ...currentUser,
      level,
      kelas: classOptions.includes(currentUser.kelas)
        ? currentUser.kelas
        : classOptions[0],
    });
  };
  const toggleSubject = (subject) =>
    updateField(
      "mapel",
      currentUser.mapel.includes(subject)
        ? currentUser.mapel.filter((item) => item !== subject)
        : [...currentUser.mapel, subject],
    );

  return (
    <div className="onb">
      <PageHeader
        title="Kenalan dulu, yuk!"
        subtitle="Lengkapi profil dan preferensi belajarmu agar bimbingan Lentera AI tepat sasaran."
      />
      <div className="onb-grid">
        <Card>
          <h3>1. Nama Panggilan</h3>
          <input
            aria-label="Nama panggilan"
            maxLength={9}
            value={currentUser.name}
            onChange={(event) =>
              updateField("name", event.target.value)
            }
          />
          <div className="two">
            <div>
              <h3>2. Jenjang Pendidikan</h3>
              <Options
                options={["SMP", "SMA/SMK", "Mahasiswa"]}
                isSelected={(option) => currentUser.level === option}
                chooseOption={chooseEducationLevel}
              />
            </div>
            <div>
              <h3>3. Kelas / Semester</h3>
              <Options
                options={availableClassOptions}
                {...createOptionProps("kelas")}
              />
            </div>
          </div>
          <h3>4. Mata Pelajaran Prioritas (boleh lebih dari satu)</h3>
          <Options
            allowMultiple
            options={[
              "Matematika",
              "Fisika",
              "Biologi",
              "Kimia",
              "Bahasa Inggris",
              "Informatika",
            ]}
            isSelected={(subject) => currentUser.mapel.includes(subject)}
            chooseOption={toggleSubject}
          />
          <h3>5. Waktu Favorit &amp; Gaya Pendampingan AI</h3>
          <Options
            allowMultiple
            options={[
              "Pagi (06.00–08.00)",
              "Sore (16.00–18.00)",
              "Malam (19.00–21.00)",
            ]}
            {...createOptionProps("time")}
          />
          <div style={{ height: 8 }} />
          <Options
            options={[
              "Bertahap (Sokratik)",
              "Visual & Contoh",
              "Latihan Intensif",
            ]}
            {...createOptionProps("style")}
          />
          <p style={{ marginTop: 16, fontSize: 12 }}>
            Semua preferensi dapat diubah kapan saja di halaman Profil &amp;
            Pengaturan.
          </p>
        </Card>
        <Card>
          <img className="orb" src={ChatBotIcon} alt="" aria-hidden="true" />
          <div style={{ textAlign: "center" }}>
            <p>Konfirmasi profil belajar</p>
            <h1>Halo, {currentUser.name || "teman"}!</h1>
          </div>
          {[
            [
              "Jenjang & Kelas",
              `${currentUser.level} · Kelas ${currentUser.kelas}`,
            ],
            [
              "Mata Pelajaran Fokus",
              currentUser.mapel.join(", ") || "Belum dipilih",
            ],
            [
              "Jadwal & Gaya AI",
              `${currentUser.time} · ${currentUser.style}`,
            ],
          ].map(([label, value]) => (
            <div className="item" key={label}>
              <small>{label}</small>
              <br />
              <b>{value}</b>
            </div>
          ))}
          <Button
            isFullWidth
            disabled={!currentUser.name.trim() || !currentUser.mapel.length}
            onClick={() => {
              updateProfileUser(currentUser);
              navigate("dash");
            }}
          >
            Simpan dan mulai
          </Button>
        </Card>
      </div>
    </div>
  );
}
