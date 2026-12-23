function LoginPage({ onLogin }) {
  function handleSubmit(event) {
    event.preventDefault()
    onLogin()
  }

  return (
    <main className="login-screen">
      <section className="login-card" aria-label="Login LENTERA">
        <div className="login-intro">
          <div className="login-logo" aria-hidden="true">L</div>
          <p className="login-subjudul">RUANG BELAJAR DIGITAL</p>
          <h1>Terus bertumbuh, <span>satu langkah</span> setiap hari.</h1>
          <p className="login-intro-text">
            Temukan cara belajar yang lebih terarah dan raih tujuanmu bersama LENTERA.
          </p>
          <div className="login-quote">
            <span aria-hidden="true">“</span>
            <p>Belajar hari ini, bersinar di masa depan.</p>
          </div>
          <div className="login-decoration login-decoration-one" />
          <div className="login-decoration login-decoration-two" />
        </div>

        <div className="login-form-panel">
          <p className="login-welcome">SELAMAT DATANG KEMBALI</p>
          <h2>Masuk ke akunmu</h2>
          <p className="login-hint">Masukkan detail akun untuk melanjutkan belajar.</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="login-username">Nama pengguna</label>
            <input
              autoComplete="username"
              id="login-username"
              name="username"
              placeholder="Contoh: rezqa"
              required
            />

            <label htmlFor="login-password">Kata sandi</label>
            <input
              autoComplete="current-password"
              id="login-password"
              name="password"
              placeholder="Masukkan kata sandi"
              required
              type="password"
            />

            <button type="submit">Masuk <span aria-hidden="true">→</span></button>
          </form>
          <p className="login-demo-note">
            Mode demo: formulir ini belum terhubung ke layanan autentikasi.
          </p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage