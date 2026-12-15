function MainPage(){

    return(
        
<div class="frame">

  //SIDEBAR
  <aside class="sidebar">
    <div class="brand-mark" aria-label="Logo"></div>

    <nav class="nav" aria-label="Navigasi utama">

      <button class="nav-btn active" data-page="home">
        <svg viewBox="0 0 24 24">
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>
        </svg>
        Home
      </button>

      <button class="nav-btn" data-page="materi">
        <svg viewBox="0 0 24 24">
          <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/>
          <path d="M4 4.5v17M8 6h8M8 10h8"/>
        </svg>
        Materi
      </button>

      <button class="nav-btn" data-page="latihan">
        <svg viewBox="0 0 24 24">
          <rect x="4" y="3" width="16" height="18" rx="2"/>
          <path d="m8 12 3 3 6-7M8 7h.01"/>
        </svg>
        Latihan
      </button>

      <button class="nav-btn" data-page="progress">
        <svg viewBox="0 0 24 24">
          <path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7"/>
        </svg>
        Progress
      </button>
    </nav>

    <button class="nav-btn settings" data-page="settings">
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3"/>
        <path d="m19.4 15 .1.1 1.1 1.8-1.7 2.9-2.1-.5a7.8 7.8 0 0 1-1.7 1l-.7 2h-3.4l-.7-2a7.8 7.8 0 0 1-1.7-1l-2.1.5-1.7-2.9 1.1-1.8a7.5 7.5 0 0 1 0-2l-1.1-1.8 1.7-2.9 2.1.5a7.8 7.8 0 0 1 1.7-1l.7-2h3.4l.7 2a7.8 7.8 0 0 1 1.7 1l2.1-.5 1.7 2.9-1.1 1.8a7.5 7.5 0 0 1 0 2Z"/>
      </svg>
      Settings
    </button>
  </aside>

  //MAIN CONTENT
  <main class="main">

    <section class="content">

      //HEADER
      <div class="topbar">
        <div class="greeting">
          <h1>Halo, <strong>Rezqa</strong></h1>
          <p>Ayo belajar dengan <span>LENTERA</span>, sinari masa depanmu!</p>
        </div>

        <div class="profile">
          <span>Rezqa</span>
          <div class="avatar">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="4"/>
              <path d="M4 21a8 8 0 0 1 16 0"/>
            </svg>
          </div>
          <span>⌄</span>
        </div>
      </div>

      //HOME PAGE
      <section class="page-view active" id="page-home">

        <div class="start-row">
          <button class="start-btn" onclick="showPage('materi')">
            Mulai Belajar
          </button>

          <div class="start-icon">
            <svg viewBox="0 0 48 48">
              <rect x="10" y="8" width="24" height="30" rx="3"/>
              <path d="M16 15h12M16 21h12M16 27h8M16 33h10M6 13V5h8M38 13V5h-3M6 34v8h8M38 34v8h-3"/>
              <circle cx="40" cy="19" r="2"/>
              <circle cx="5" cy="23" r="1.5"/>
            </svg>
          </div>
        </div>

        //FEATURE CARDS
        <div class="feature-grid">

          <button class="feature" onclick="showPage('latihan')">
            <div class="feature-icon">
              <svg viewBox="0 0 48 48">
                <circle cx="20" cy="20" r="12"/>
                <path d="m29 29 12 12M15 20h10M20 15v10"/>
                <path d="M5 5h7M5 5v7M35 5h7v7M5 35v7h7" stroke-width="1.4"/>
              </svg>
            </div>
            <div>
              <h3>Pemecah Masalah</h3>
              <p>Temukan solusi dengan bantuan AI secara instan</p>
            </div>
          </button>

          <button class="feature" onclick="showPage('latihan')">
            <div class="feature-icon">
              <svg viewBox="0 0 48 48">
                <rect x="7" y="9" width="34" height="34" rx="5"/>
                <path d="M17 5h14v9H17zM15 26l6 6 13-14"/>
              </svg>
            </div>
            <div>
              <h3>Latihan</h3>
              <p>Latih kemampuan dengan soal interaktif</p>
            </div>
          </button>

          <button class="feature" onclick="showPage('progress')">
            <div class="feature-icon">
              <svg viewBox="0 0 48 48">
                <rect x="5" y="8" width="10" height="34" rx="3"/>
                <rect x="19" y="17" width="10" height="25" rx="3"/>
                <rect x="33" y="4" width="10" height="38" rx="3"/>
              </svg>
            </div>
            <div>
              <h3>History</h3>
              <p>Lihat riwayat dan perkembangan belajar kamu</p>
            </div>
          </button>

          <button class="feature" onclick="showPage('materi')">
            <div class="feature-icon">
              <svg viewBox="0 0 48 48">
                <rect x="8" y="6" width="32" height="38" rx="4"/>
                <path d="M16 16h16M16 24h16M16 32h11M4 12V4h8M36 4h8v8"/>
              </svg>
            </div>
            <div>
              <h3>Penjelasan Materi</h3>
              <p>Pelajari materi dengan penjelasan yang mudah</p>
            </div>
          </button>

        </div>

        //STATISTICS
        <div class="stats">

          <div class="stats-head">
            <div class="stats-title">
              <svg viewBox="0 0 24 24">
                <path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7"/>
              </svg>
              Statistik
            </div>

            <select class="range" aria-label="Rentang statistik">
              <option>30 Hari Terakhir</option>
              <option>7 Hari Terakhir</option>
              <option>Hari Ini</option>
            </select>
          </div>

          <div class="stats-body">

            <div class="progress-wrap">
              <svg class="progress-ring" viewBox="0 0 100 100">
                <circle class="track" cx="50" cy="50" r="36"/>
                <circle class="value" cx="50" cy="50" r="36"/>
              </svg>
              <div class="progress-number">50%</div>
            </div>

            <div class="y-axis">
              <span>100%</span>
              <span>75%</span>
              <span>50%</span>
              <span>25%</span>
              <span>0%</span>
            </div>

            <svg class="chart" viewBox="0 0 360 112" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stop-color="#c66b43" stop-opacity=".35"/>
                  <stop offset="1" stop-color="#c66b43" stop-opacity="0"/>
                </linearGradient>
              </defs>

              <path class="gridline" d="M0 15H360M0 42H360M0 69H360M0 96H360"/>

              <path class="area" d="M10 83 L55 79 L100 67 L145 72 L190 50 L235 57 L280 28 L325 45 L325 99 L10 99Z"/>

              <path class="line" d="M10 83 L55 79 L100 67 L145 72 L190 50 L235 57 L280 28 L325 45"/>

              <g class="dot">
                <circle cx="10" cy="83" r="2.5"/>
                <circle cx="55" cy="79" r="2.5"/>
                <circle cx="100" cy="67" r="2.5"/>
                <circle cx="145" cy="72" r="2.5"/>
                <circle cx="190" cy="50" r="2.5"/>
                <circle cx="235" cy="57" r="2.5"/>
                <circle cx="280" cy="28" r="2.5"/>
                <circle cx="325" cy="45" r="2.5"/>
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

      //MATERI PAGE
      <section class="page-view" id="page-materi">
        <h2 class="page-title">Materi Pembelajaran</h2>
        <p class="page-desc">
          Pilih materi dan pelajari setiap topik sesuai kecepatanmu.
        </p>

        <div class="lesson-list">

          <div class="lesson">
            <div class="num">01</div>
            <div>
              <h3>Pengenalan Dasar</h3>
              <p>Memahami konsep dan dasar pembelajaran.</p>
            </div>
            <button onclick="alert('Materi Pengenalan Dasar siap dipelajari!')">
              Pelajari
            </button>
          </div>

          <div class="lesson">
            <div class="num">02</div>
            <div>
              <h3>Konsep dan Penerapan</h3>
              <p>Mengenal konsep melalui contoh sehari-hari.</p>
            </div>
            <button onclick="alert('Materi Konsep dan Penerapan siap dipelajari!')">
              Pelajari
            </button>
          </div>

          <div class="lesson">
            <div class="num">03</div>
            <div>
              <h3>Studi Kasus</h3>
              <p>Melatih pemahaman lewat kasus sederhana.</p>
            </div>
            <button onclick="alert('Materi Studi Kasus siap dipelajari!')">
              Pelajari
            </button>
          </div>

        </div>
      </section>

      //LATIHAN PAGE//
      <section class="page-view" id="page-latihan">
        <h2 class="page-title">Latihan Interaktif</h2>
        <p class="page-desc">
          Uji pemahamanmu. Pilih jawaban yang menurutmu paling tepat.
        </p>

        <div class="practice-box">
          <span style="color:#bd6843;font-size:10px;font-weight:800">
            PERTANYAAN 01 · DASAR
          </span>

          <h3>Apa tujuan utama belajar secara konsisten?</h3>

          <button class="answer" onclick="checkAnswer(this,false)">
            A. Menyelesaikan semua materi dalam satu hari
          </button>

          <button class="answer" onclick="checkAnswer(this,true)">
            B. Membangun pemahaman dan kebiasaan secara bertahap
          </button>

          <button class="answer" onclick="checkAnswer(this,false)">
            C. Menghafal tanpa memahami konsep
          </button>

          <p id="feedback" style="font-size:11px;color:#777"></p>
        </div>
      </section>

      //PROGRESS PAGE
      <section class="page-view" id="page-progress">
        <h2 class="page-title">Progress & History</h2>
        <p class="page-desc">
          Pantau perjalanan dan pencapaian belajarmu.
        </p>

        <div class="history-card">
          <strong>Penguasaan Materi</strong>
          <p>Progres keseluruhan pembelajaran</p>
          <div class="bar">
            <span style="width:50%"></span>
          </div>
          <p>50% selesai</p>
        </div>

        <div class="history-card">
          <strong>Pengenalan Dasar</strong>
          <p>Terakhir dipelajari · Hari ini</p>
          <div class="bar">
            <span style="width:80%"></span>
          </div>
          <p>80% selesai</p>
        </div>

        <div class="history-card">
          <strong>Latihan Interaktif</strong>
          <p>Terakhir dikerjakan · Kemarin</p>
          <div class="bar">
            <span style="width:65%"></span>
          </div>
          <p>65% selesai</p>
        </div>
      </section>

      //SETTINGS PAGE
      <section class="page-view" id="page-settings">
        <h2 class="page-title">Pengaturan</h2>
        <p class="page-desc">
          Atur preferensi akun dan pengalaman belajarmu.
        </p>

        <div class="lesson">
          <div class="num">R</div>
          <div>
            <h3>Profil Rezqa</h3>
            <p>Pengaturan akun dan preferensi pengguna.</p>
          </div>
        </div>
      </section>

    </section>

    //RIGHT COLUMN
    <aside class="right-col">

      //PROMOTION
      <div class="promo">
        <small>PERSONAL AI LEARNING</small>
        <h2>LET'S LEARN</h2>
        <div class="sub">Become &nbsp; A Better &nbsp; Person</div>

        <div class="poster">
          <div class="lights">
            <i></i>
            <i></i>
            <i></i>
          </div>

          <strong>DREAM</strong>
          <strong>ASPIRE</strong>
          <strong>ACHIEVE</strong>
        </div>
      </div>

      //CALENDAR
      <div class="calendar">

        <div class="calendar-head">
          <svg viewBox="0 0 24 24">
            <rect x="3" y="5" width="18" height="16" rx="2"/>
            <path d="M7 3v4M17 3v4M3 10h18"/>
          </svg>
          Kalender
        </div>

        <div class="month-row">
          <button aria-label="Bulan sebelumnya" id="prev">‹</button>
          <span id="monthLabel">Desember 2026</span>
          <button aria-label="Bulan berikutnya" id="next">›</button>
        </div>

        <div class="calendar-grid" id="calendarGrid"></div>

      </div>
    </aside>
</main>
</div>
    );

}

export default MainPage