import { useState } from 'react'

function MainPage({ activePage, onNavigate }) {
  const [feedback, setFeedback] = useState('')

  return (
    <main className="main">
      <section className="content">
        <div className="topbar">
          <div className="greeting">
            <h1>Halo, <strong>Rezqa</strong></h1>
            <p>Ayo belajar dengan <span>LENTERA</span>, sinari masa depanmu!</p>
          </div>
          
          <div className="profile">
            <span>Rezqa</span>
            <div className="avatar">
              <svg viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21a8 8 0 0 1 16 0" />
              </svg>
            </div>
            <span>⌄</span>
          </div>
        </div>

        <section className={`page-view${activePage === 'home' ? ' active' : ''}`} id="page-home">
          <div className="start-row">
            <button className="start-btn" onClick={() => onNavigate('materi')} type="button">
              Mulai Belajar
            </button>

            <div className="start-icon">
              <svg viewBox="0 0 48 48">
                <rect x="10" y="8" width="24" height="30" rx="3" />
                <path d="M16 15h12M16 21h12M16 27h8M16 33h10M6 13V5h8M38 13V5h-3M6 34v8h8M38 34v8h-3" />
                <circle cx="40" cy="19" r="2" />
                <circle cx="5" cy="23" r="1.5" />
              </svg>
            </div>
          </div>

          <div className="feature-grid">
            <button className="feature" onClick={() => onNavigate('latihan')} type="button">
              <div className="feature-icon">
                <svg viewBox="0 0 48 48">
                  <circle cx="20" cy="20" r="12" />
                  <path d="m29 29 12 12M15 20h10M20 15v10" />
                  <path d="M5 5h7M5 5v7M35 5h7v7M5 35v7h7" strokeWidth="1.4" />
                </svg>
              </div>
              <div>
                <h3>Pemecah Masalah</h3>
                <p>Temukan solusi dengan bantuan AI secara instan</p>
              </div>
            </button>

            <button className="feature" onClick={() => onNavigate('latihan')} type="button">
              <div className="feature-icon">
                <svg viewBox="0 0 48 48">
                  <rect x="7" y="9" width="34" height="34" rx="5" />
                  <path d="M17 5h14v9H17zM15 26l6 6 13-14" />
                </svg>
              </div>
              <div>
                <h3>Latihan</h3>
                <p>Latih kemampuan dengan soal interaktif</p>
              </div>
            </button>

            <button className="feature" onClick={() => onNavigate('progress')} type="button">
              <div className="feature-icon">
                <svg viewBox="0 0 48 48">
                  <rect x="5" y="8" width="10" height="34" rx="3" />
                  <rect x="19" y="17" width="10" height="25" rx="3" />
                  <rect x="33" y="4" width="10" height="38" rx="3" />
                </svg>
              </div>
              <div>
                <h3>History</h3>
                <p>Lihat riwayat dan perkembangan belajar kamu</p>
              </div>
            </button>

            <button className="feature" onClick={() => onNavigate('materi')} type="button">
              <div className="feature-icon">
                <svg viewBox="0 0 48 48">
                  <rect x="8" y="6" width="32" height="38" rx="4" />
                  <path d="M16 16h16M16 24h16M16 32h11M4 12V4h8M36 4h8v8" />
                </svg>
              </div>
              <div>
                <h3>Penjelasan Materi</h3>
                <p>Pelajari materi dengan penjelasan yang mudah</p>
              </div>
            </button>
          </div>

          <div className="stats">
            <div className="stats-head">
              <div className="stats-title">
                <svg viewBox="0 0 24 24">
                  <path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7" />
                </svg>
                Statistik
              </div>

              <select className="range" aria-label="Rentang statistik">
                <option>30 Hari Terakhir</option>
                <option>7 Hari Terakhir</option>
                <option>Hari Ini</option>
              </select>
            </div>

            <div className="stats-body">
              <div className="progress-wrap">
                <svg className="progress-ring" viewBox="0 0 100 100">
                  <circle className="track" cx="50" cy="50" r="36" />
                  <circle className="value" cx="50" cy="50" r="36" />
                </svg>
                <div className="progress-number">50%</div>
              </div>

              <div className="y-axis">
                <span>100%</span>
                <span>75%</span>
                <span>50%</span>
                <span>25%</span>
                <span>0%</span>
              </div>

              <svg className="chart" viewBox="0 0 360 112" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#c66b43" stopOpacity=".35" />
                    <stop offset="1" stopColor="#c66b43" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path className="gridline" d="M0 15H360M0 42H360M0 69H360M0 96H360" />
                <path className="area" d="M10 83 L55 79 L100 67 L145 72 L190 50 L235 57 L280 28 L325 45 L325 99 L10 99Z" />
                <path className="line" d="M10 83 L55 79 L100 67 L145 72 L190 50 L235 57 L280 28 L325 45" />
                <g className="dot">
                  <circle cx="10" cy="83" r="2.5" />
                  <circle cx="55" cy="79" r="2.5" />
                  <circle cx="100" cy="67" r="2.5" />
                  <circle cx="145" cy="72" r="2.5" />
                  <circle cx="190" cy="50" r="2.5" />
                  <circle cx="235" cy="57" r="2.5" />
                  <circle cx="280" cy="28" r="2.5" />
                  <circle cx="325" cy="45" r="2.5" />
                </g>
                <g>
                  <text x="4" y="110">Sen</text>
                  <text x="48" y="110">Sel</text>
                  <text x="94" y="110">Rab</text>
                  <text x="139" y="110">Kam</text>
                  <text x="185" y="110">Jum</text>
                  <text x="230" y="110">Sab</text>
                  <text x="275" y="110">Min</text>
                </g>
              </svg>
            </div>
          </div>
        </section>

        <section className={`page-view${activePage === 'materi' ? ' active' : ''}`} id="page-materi">
          <h2 className="page-title">Materi Pembelajaran</h2>
          <p className="page-desc">Pilih materi dan pelajari setiap topik sesuai kecepatanmu.</p>
          <div className="lesson-list">
            <div className="lesson">
              <div className="num">01</div>
              <div><h3>Pengenalan Dasar</h3><p>Memahami konsep dan dasar pembelajaran.</p></div>
              <button onClick={() => window.alert('Materi Pengenalan Dasar siap dipelajari!')} type="button">Pelajari</button>
            </div>
            <div className="lesson">
              <div className="num">02</div>
              <div><h3>Konsep dan Penerapan</h3><p>Mengenal konsep melalui contoh sehari-hari.</p></div>
              <button onClick={() => window.alert('Materi Konsep dan Penerapan siap dipelajari!')} type="button">Pelajari</button>
            </div>
            <div className="lesson">
              <div className="num">03</div>
              <div><h3>Studi Kasus</h3><p>Melatih pemahaman lewat kasus sederhana.</p></div>
              <button onClick={() => window.alert('Materi Studi Kasus siap dipelajari!')} type="button">Pelajari</button>
            </div>
          </div>
        </section>

        <section className={`page-view${activePage === 'latihan' ? ' active' : ''}`} id="page-latihan">
          <h2 className="page-title">Latihan Interaktif</h2>
          <p className="page-desc">Uji pemahamanmu. Pilih jawaban yang menurutmu paling tepat.</p>
          <div className="practice-box">
            <span style={{ color: '#bd6843', fontSize: 10, fontWeight: 800 }}>PERTANYAAN 01 · DASAR</span>
            <h3>Apa tujuan utama belajar secara konsisten?</h3>
            <button className="answer" onClick={() => setFeedback('Belum tepat. Belajar bertahap membantu membangun kebiasaan.')} type="button">
              A. Menyelesaikan semua materi dalam satu hari
            </button>
            <button className="answer" onClick={() => setFeedback('Benar! Belajar konsisten membangun pemahaman secara bertahap.')} type="button">
              B. Membangun pemahaman dan kebiasaan secara bertahap
            </button>
            <button className="answer" onClick={() => setFeedback('Belum tepat. Tujuannya adalah memahami konsep, bukan sekadar menghafal.')} type="button">
              C. Menghafal tanpa memahami konsep
            </button>
            <p id="feedback" aria-live="polite" style={{ fontSize: 11, color: '#777' }}>{feedback}</p>
          </div>
        </section>

        <section className={`page-view${activePage === 'progress' ? ' active' : ''}`} id="page-progress">
          <h2 className="page-title">Progress &amp; History</h2>
          <p className="page-desc">Pantau perjalanan dan pencapaian belajarmu.</p>
          <div className="history-card">
            <strong>Penguasaan Materi</strong>
            <p>Progres keseluruhan pembelajaran</p>
            <div className="bar"><span style={{ width: '50%' }} /></div>
            <p>50% selesai</p>
          </div>
          <div className="history-card">
            <strong>Pengenalan Dasar</strong>
            <p>Terakhir dipelajari · Hari ini</p>
            <div className="bar"><span style={{ width: '80%' }} /></div>
            <p>80% selesai</p>
          </div>
          <div className="history-card">
            <strong>Latihan Interaktif</strong>
            <p>Terakhir dikerjakan · Kemarin</p>
            <div className="bar"><span style={{ width: '65%' }} /></div>
            <p>65% selesai</p>
          </div>
        </section>

        <section className={`page-view${activePage === 'settings' ? ' active' : ''}`} id="page-settings">
          <h2 className="page-title">Pengaturan</h2>
          <p className="page-desc">Atur preferensi akun dan pengalaman belajarmu.</p>
          <div className="lesson">
            <div className="num">R</div>
            <div><h3>Profil Rezqa</h3><p>Pengaturan akun dan preferensi pengguna.</p></div>
          </div>
        </section>
      </section>

      <aside className="right-col">
        <div className="promo">
          <small>PERSONAL AI LEARNING</small>
          <h2>LET&apos;S LEARN</h2>
          <div className="sub">Become &nbsp; A Better &nbsp; Person</div>
          <div className="poster">
            <div className="lights"><i /><i /><i /></div>
            <strong>DREAM</strong>
            <strong>ASPIRE</strong>
            <strong>ACHIEVE</strong>
          </div>
        </div>

        <div className="calendar">
          <div className="calendar-head">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M7 3v4M17 3v4M3 10h18" />
            </svg>
            Kalender
          </div>
          <div className="month-row">
            <button aria-label="Bulan sebelumnya" type="button">‹</button>
            <span>Desember 2026</span>
            <button aria-label="Bulan berikutnya" type="button">›</button>
          </div>
          <div className="calendar-grid" />
        </div>
      </aside>
    </main>
  );
}

export default MainPage;
