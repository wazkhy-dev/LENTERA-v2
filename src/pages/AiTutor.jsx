import { useState } from "react";
import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";
import GuidanceIcon from "../assets/SVG/IconBimbinganIconLentera.svg";
import AnalysisIcon from "../assets/SVG/AnalisisIconLentera.svg";

const CHAT_HISTORY = [
  {
    title: "Persamaan Linear 3x + 6 = 24",
    subtitle: "Matematika · 1 jam lalu",
    messages: [
      ["user", "Selesaikan 3x + 6 = 24"],
      [
        "assistant",
        "Yuk kita pecahkan bertahap! Supaya 3x menjadi sendirian di ruas kiri, operasi apa yang perlu dilakukan agar +6 dihilangkan?",
      ],
      ["user", "Kurangi 6 di kedua ruas"],
      [
        "assistant",
        "Betul sekali! 3x = 18, sekarang bagaimana cara mendapatkan nilai x?",
      ],
    ],
  },
  {
    title: "Konsep Hukum II Newton",
    subtitle: "Fisika · 2 jam lalu",
    messages: [
      ["user", "Jelaskan konsep Hukum II Newton"],
      [
        "assistant",
        "Hukum II Newton menjelaskan hubungan antara gaya, massa, dan percepatan. Menurutmu, apa yang terjadi pada percepatan jika gaya diperbesar?",
      ],
    ],
  },
  {
    title: "Mitosis & Meiosis Biologi",
    subtitle: "Biologi · Kemarin",
    messages: [
      ["user", "Apa perbedaan mitosis dan meiosis?"],
      [
        "assistant",
        "Keduanya adalah proses pembelahan sel. Mitosis menghasilkan dua sel anak, sedangkan meiosis menghasilkan empat. Mau mulai dari tujuan masing-masing proses?",
      ],
    ],
  },
];

const STARTER_PROMPTS = [
  "Persamaan Linear 3x + 6 = 24",
  "Konsep Hukum II Newton",
  "Latihan Soal Biologi",
];

function getReply(message) {
  if (/bagi|x\s*=\s*6/i.test(message)) {
    return "Tepat! x = 6. Kamu berhasil menyelesaikan persamaan ini langkah demi langkah.";
  }

  if (/3x|persamaan|matematika/i.test(message)) {
    if (/kurang|6 di kedua ruas/i.test(message)) {
      return "Betul sekali! Persamaannya menjadi 3x = 18. Sekarang, bagaimana cara mendapatkan nilai x?";
    }
    return "Yuk kita pecahkan bertahap! Supaya 3x menjadi sendirian di ruas kiri, operasi apa yang perlu dilakukan agar +6 dihilangkan?";
  }

  if (/newton|gaya|fisika/i.test(message)) {
    return "Hukum II Newton dirumuskan sebagai F = m × a. Menurutmu, apa yang terjadi pada percepatan jika gaya diperbesar sementara massanya tetap?";
  }

  if (/biologi|mitosis|meiosis/i.test(message)) {
    return "Mitosis menghasilkan dua sel anak yang identik, sedangkan meiosis menghasilkan empat sel dengan setengah jumlah kromosom. Bagian mana yang ingin kamu pelajari lebih lanjut?";
  }

  return "Yuk kita bahas bertahap. Menurutmu, informasi apa yang sudah diketahui dari pertanyaan ini?";
}

export default function AiTutor({ navigate, profileUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [activeTopic, setActiveTopic] = useState("");
  const [activeMode, setActiveMode] = useState("Bimbing");

  const send = (message) => {
    const question = message.trim();
    if (!question) return;

    setMessages((currentMessages) => [
      ...currentMessages,
      ["user", question],
      ["assistant", getReply(question)],
    ]);
    setActiveTopic((currentTopic) => currentTopic || question);
    setText("");
  };

  const startNewChat = () => {
    setMessages([]);
    setText("");
    setActiveTopic("");
  };

  const openHistory = (chat) => {
    setMessages(chat.messages);
    setActiveTopic(chat.title);
    setText("");
  };

  const userName = profileUser?.name?.trim() || "teman";

  return (
    <div className="ai-tutor">
      <section className="ai-tutor-main" aria-label="Percakapan dengan Lentera AI">
        <div className="ai-tutor-topbar">
          <strong>{activeTopic ? `Tanya AI — ${activeTopic}` : "Lentera AI Tutor"}</strong>
          <span className="ai-tutor-status">
            {activeTopic ? "Simulasi AI" : "Teman Belajar AI · Simulasi"}
          </span>
          {activeTopic && (
            <button
              className="ai-tutor-back"
              type="button"
              onClick={startNewChat}
              aria-label="Mulai percakapan baru"
            >
              ‹
            </button>
          )}
        </div>

        {activeTopic && (
          <div className="ai-tutor-subjects" aria-label="Kategori belajar">
            {["Bimbing", "Konsep", "Latihan", "Review"].map((category) => (
              <button
                className={activeMode === category ? "is-active" : ""}
                type="button"
                aria-pressed={activeMode === category}
                key={category}
                onClick={() => setActiveMode(category)}
              >
                {category}
              </button>
            ))}
          </div>
        )}

        <div className={`ai-tutor-content${messages.length ? " has-messages" : ""}`}>
          {messages.length ? (
            <div className="ai-tutor-messages" aria-live="polite">
              {messages.map(([role, message], index) => (
                <article
                  className={`ai-tutor-message ai-tutor-message--${role}`}
                  key={`${role}-${index}`}
                >
                  {role === "assistant" ? (
                    <img src={ChatBotIcon} alt="" aria-hidden="true" />
                  ) : (
                    <span className="ai-tutor-user-avatar" aria-hidden="true">
                      {userName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="ai-tutor-message-body">
                    <small>{role === "assistant" ? "Lentera AI" : userName}</small>
                    <p>{message}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="ai-tutor-welcome">
              <img className="ai-tutor-mascot" src={ChatBotIcon} alt="" />
              <p className="ai-tutor-greeting">Halo, {userName}</p>
              <h1>Mau dibimbing apa hari ini?</h1>
              <p className="ai-tutor-description">
                Pilih topik atau ketik soalmu dan biarkan aku membimbingmu
                langkah demi langkah.
              </p>
              <div className="ai-tutor-feature-cards">
                <button
                  type="button"
                  onClick={() => send("Bimbing saya menyelesaikan persamaan linear")}
                >
                  <span className="ai-tutor-feature-icon">
                    <img src={GuidanceIcon} alt="" aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Bimbing soal</strong>
                    <small>Pecahkan soal dengan langkah yang mudah dipahami</small>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => send("Jelaskan konsep Hukum II Newton")}
                >
                  <span className="ai-tutor-feature-icon">
                    <img src={AnalysisIcon} alt="" aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Pahami konsep</strong>
                    <small>Pelajari materi dan konsep dengan penjelasan sederhana</small>
                  </span>
                </button>
              </div>
              <div className="ai-tutor-starters">
                {STARTER_PROMPTS.map((prompt) => (
                  <button type="button" key={prompt} onClick={() => send(prompt)}>
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {messages.length > 0 && (
          <div className="ai-tutor-replies" aria-label="Saran balasan">
            {["Kurangi 6 di kedua ruas", "Bagi kedua ruas dengan 3", "Jelaskan lagi"].map(
              (prompt) => (
                <button type="button" key={prompt} onClick={() => send(prompt)}>
                  {prompt}
                </button>
              ),
            )}
          </div>
        )}

        <div className="ai-tutor-composer-area">
          <div className="ai-tutor-credit">
            <span>200 Poin belajar tersisa</span>
            <button type="button">Upgrade</button>
          </div>
          <form
            className="ai-tutor-composer"
            onSubmit={(event) => {
              event.preventDefault();
              send(text);
            }}
          >
            <button
              className="ai-tutor-attach"
              type="button"
              aria-label="Unggah foto soal"
              onClick={() => navigate("upload")}
            >
              +
            </button>
            <input
              aria-label="Tulis pertanyaan untuk Lentera AI"
              placeholder="Tulis pertanyaanmu atau unggah foto soal..."
              value={text}
              onChange={(event) => setText(event.target.value)}
            />
            <button
              className="ai-tutor-send"
              type="submit"
              aria-label="Kirim pertanyaan"
              disabled={!text.trim()}
            >
              ➤
            </button>
          </form>
        </div>
      </section>

      <aside className="ai-tutor-history" aria-label="Riwayat Tanya AI">
        <div>
          <h2>Riwayat Tanya AI</h2>
          <p className="ai-tutor-history-description">Semua perjalanan belajarmu</p>
          <button
            className={`ai-tutor-new-chat${!activeTopic ? " is-current" : ""}`}
            type="button"
            onClick={startNewChat}
          >
            + Percakapan Baru
          </button>
          <div className="ai-tutor-history-list">
            {CHAT_HISTORY.map((chat) => (
              <button
                className={`ai-tutor-history-item${activeTopic === chat.title ? " is-active" : ""}`}
                type="button"
                key={chat.title}
                onClick={() => openHistory(chat)}
              >
                <strong>{chat.title}</strong>
                <small>{chat.subtitle}</small>
              </button>
            ))}
          </div>
        </div>
        {activeTopic && (
          <button
            className="ai-tutor-guided"
            type="button"
            onClick={() => navigate("guided")}
          >
            Buka Guided Learning
          </button>
        )}
      </aside>
    </div>
  );
}
