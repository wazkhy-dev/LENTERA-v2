import { useState } from "react";
import ChatBotIcon from "../assets/SVG/ChatBotIconLentera.svg";
import { Button } from "../components/UI.jsx";

const LOGIN_FEATURES = [
  {
    title: "Bimbingan Sokratik Bertahap",
    description: "Memandu langkah penyelesaian soal tanpa memberikan jawaban instan.",
  },
  {
    title: "Manajemen Tugas & Mode Fokus Terpadu",
    description: "Pantau tugas, atur progres belajar, dan temukan pola belajar.",
  },
];

export default function Login({ navigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const login = (event) => {
    event.preventDefault();
    if (email && password.length >= 6) {
      navigate("onboard");
    } else {
      setErrorMessage("Isi email dan password minimal 6 karakter.");
    }
  };

  return (
    <div className="login-page">
      <section className="login-intro" aria-labelledby="login-welcome-title">
        <div className="login-intro-content">
          <span className="login-badge">LENTERA AI</span>
          <h1 id="login-welcome-title">Halo, selamat datang kembali!</h1>
          <p className="login-intro-description">
            Teman belajar AI yang membimbingmu memahami konsep tugas sekolah
            secara bertahap, mengatur sesi fokus, dan memantau perkembanganmu.
          </p>
          <div className="login-features">
            {LOGIN_FEATURES.map(({ title, description }) => (
              <article className="login-feature" key={title}>
                <img src={ChatBotIcon} alt="" aria-hidden="true" />
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="login-form-panel" aria-labelledby="login-form-title">
        <div className="login-form-card">
          <h2 id="login-form-title">Masuk ke Akun Lentera</h2>
          <p className="login-form-description">
            Gunakan akun pelajarmu untuk belajar bersama Lentera.
          </p>
          <form onSubmit={login}>
            <label htmlFor="login-email">Username atau Email</label>
            <input
              id="login-email"
              autoComplete="username"
              placeholder="Masukkan username atau email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {errorMessage && (
              <p className="login-error" role="alert">
                {errorMessage}
              </p>
            )}
            <Button isFullWidth type="submit">
              Masuk Sekarang
            </Button>
          </form>
          <div className="login-divider">
            <span>atau</span>
          </div>
          <Button
            isFullWidth
            isSecondary
            type="button"
            onClick={() => navigate("onboard")}
          >
            <span className="google-mark" aria-hidden="true">
              G
            </span>
            Lanjutkan dengan Google
          </Button>
          <p className="login-signup">
            Belum punya akun?{" "}
            <button type="button" onClick={() => navigate("onboard")}>
              Daftar &amp; Mulai Onboarding
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
