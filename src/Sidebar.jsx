function Sidebar({ activePage, onNavigate }) {
    return (
    <aside className="sidebar">
    <div className="brand-mark" aria-label="Logo"></div>

    <nav className="nav" aria-label="Navigasi utama">

      <button className={`nav-btn${activePage === 'home' ? ' active' : ''}`} onClick={() => onNavigate('home')} data-page="home" type="button">
        <svg viewBox="0 0 24 24">
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z"/>
        </svg>
        Home
      </button>

      <button className={`nav-btn${activePage === 'materi' ? ' active' : ''}`} onClick={() => onNavigate('materi')} data-page="materi" type="button">
        <svg viewBox="0 0 24 24">
          <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/>
          <path d="M4 4.5v17M8 6h8M8 10h8"/>
        </svg>
        Materi
      </button>

      <button className={`nav-btn${activePage === 'latihan' ? ' active' : ''}`} onClick={() => onNavigate('latihan')} data-page="latihan" type="button">
        <svg viewBox="0 0 24 24">
          <rect x="4" y="3" width="16" height="18" rx="2"/>
          <path d="m8 12 3 3 6-7M8 7h.01"/>
        </svg>
        Latihan
      </button>

      <button className={`nav-btn${activePage === 'progress' ? ' active' : ''}`} onClick={() => onNavigate('progress')} data-page="progress" type="button">
        <svg viewBox="0 0 24 24">
          <path d="M4 20V11h4v9M10 20V4h4v16M16 20v-7h4v7"/>
        </svg>
        Progress
      </button>
    </nav>

    <button className={`nav-btn settings${activePage === 'settings' ? ' active' : ''}`} onClick={() => onNavigate('settings')} data-page="settings" type="button">
      <svg viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="3"/>
        <path d="m19.4 15 .1.1 1.1 1.8-1.7 2.9-2.1-.5a7.8 7.8 0 0 1-1.7 1l-.7 2h-3.4l-.7-2a7.8 7.8 0 0 1-1.7-1l-2.1.5-1.7-2.9 1.1-1.8a7.5 7.5 0 0 1 0-2l-1.1-1.8 1.7-2.9 2.1.5a7.8 7.8 0 0 1 1.7-1l.7-2h3.4l.7 2a7.8 7.8 0 0 1 1.7 1l2.1-.5 1.7 2.9-1.1 1.8a7.5 7.5 0 0 1 0 2Z"/>
      </svg>
      Settings
    </button>
  </aside>
    );
}

export default Sidebar