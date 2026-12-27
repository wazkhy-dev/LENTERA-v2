import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckSquare, Check } from 'lucide-react';
import { CubeWatermark, GoogleLogo, SparkleIcon, staggerContainer, fadeUpItem } from '../../components/ui';

export function DesktopLogin({ onNavigate, onToast }) {
  const [email, setEmail] = useState('rezqa.student@gmail.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Username atau password belum sesuai. Periksa kembali.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onToast('Selamat datang kembali di LENTERA!');
      onNavigate('dashboard');
    }, 650);
  };

  return (
    <div className="d-login-page">
      {/* Left Warm Orange Hero Panel */}
      <div className="d-login-left">
        <CubeWatermark size={96} className="d-cube-float" style={{ top: 24, right: 36, opacity: 0.28 }} />
        <CubeWatermark size={110} className="d-cube-float" style={{ bottom: -16, left: -16, opacity: 0.26 }} />
        <CubeWatermark size={74} className="d-cube-float" style={{ bottom: 28, right: 44, opacity: 0.22 }} />

        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ maxWidth: 480, position: 'relative', zIndex: 2 }}>
          <motion.span
            variants={fadeUpItem}
            style={{
              display: 'inline-block',
              padding: '6px 14px',
              borderRadius: 999,
              background: 'rgba(255,255,255,0.2)',
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: '0.1em',
              marginBottom: 18,
            }}
          >
            LENTERA AI
          </motion.span>

          <motion.h1 variants={fadeUpItem} style={{ margin: 0, fontSize: 44, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            Halo, selamat
            <br />
            datang kembali!
          </motion.h1>

          <motion.p variants={fadeUpItem} style={{ margin: '16px 0 32px', fontSize: 15, lineHeight: 1.55, opacity: 0.94 }}>
            Teman belajar AI yang membimbingmu memahami konsep tugas sekolah secara bertahap, mengatur sesi fokus, dan memantau perkembanganmu.
          </motion.p>

          <motion.div variants={fadeUpItem} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              style={{
                background: 'rgba(255,255,255,0.94)',
                color: 'var(--d-ink)',
                borderRadius: 18,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                boxShadow: '0 14px 28px rgba(126, 52, 13, 0.14)',
              }}
            >
              <div className="d-brand-orb" style={{ width: 38, height: 38 }}>
                <Sparkles size={18} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>Bimbingan Sokratik Bertahap</div>
                <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 2 }}>
                  Memandu langkah penyelesaian soal tanpa bocoran jawaban instan.
                </div>
              </div>
            </div>

            <div
              style={{
                background: 'rgba(255,255,255,0.94)',
                color: 'var(--d-ink)',
                borderRadius: 18,
                padding: '16px 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                boxShadow: '0 14px 28px rgba(126, 52, 13, 0.14)',
              }}
            >
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  background: 'var(--d-peach-surface)',
                  color: 'var(--d-deep)',
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                }}
              >
                <CheckSquare size={18} />
              </div>
              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>Manajemen Tugas &amp; Mode Fokus Terpadu</div>
                <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 2 }}>
                  Simpan foto tugas, pantau progres belajar, dan evaluasi pemahaman.
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Right Clean White Login Card */}
      <div className="d-login-right">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="d-card"
          style={{ width: '100%', maxWidth: 440, padding: '34px 32px', borderRadius: 26 }}
        >
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--d-ink)' }}>Masuk ke Akun Lentera</h2>
          <p style={{ margin: '5px 0 24px', fontSize: 12.5, color: 'var(--d-muted)' }}>
            Gunakan akun pelajar atau masuk cepat dengan Google
          </p>

          <div style={{ marginBottom: 16 }}>
            <label className="d-label" htmlFor="d-login-email">Username atau Email</label>
            <input
              id="d-login-email"
              className="d-input"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="rezqa.student@gmail.com"
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label className="d-label" htmlFor="d-login-pass">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="d-login-pass"
                type={showPass ? 'text' : 'password'}
                className="d-input"
                style={{ paddingRight: 68 }}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                placeholder="Masukkan password"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 11.5, fontWeight: 700, color: 'var(--d-muted)' }}
              >
                {showPass ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginBottom: 16 }}>
            <button
              type="button"
              onClick={() => onToast('Tautan reset password dikirim ke email')}
              style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-primary)' }}
            >
              Lupa password?
            </button>
          </div>

          {error && (
            <div
              style={{
                background: 'var(--d-danger-bg)',
                color: 'var(--d-danger)',
                borderRadius: 12,
                padding: '10px 14px',
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 14,
              }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="d-btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Memproses...' : 'Masuk Sekarang'}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0', fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 600 }}>
            <span style={{ flex: 1, height: 1, background: 'var(--d-line)' }} />
            <span>atau</span>
            <span style={{ flex: 1, height: 1, background: 'var(--d-line)' }} />
          </div>

          <button
            type="button"
            onClick={() => {
              onToast('Terhubung dengan Google OAuth');
              onNavigate('dashboard');
            }}
            className="d-btn-secondary"
            style={{ width: '100%', background: '#fff', color: 'var(--d-ink)', borderColor: 'var(--d-line)' }}
          >
            <GoogleLogo size={18} />
            Lanjutkan dengan Google
          </button>

          <p style={{ textAlign: 'center', margin: '22px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={() => onNavigate('onboarding')}
              style={{ color: 'var(--d-primary)', fontWeight: 800 }}
            >
              Daftar &amp; Mulai Onboarding
            </button>
          </p>
        </motion.form>
      </div>
    </div>
  );
}

export function DesktopOnboarding({ profile, setProfile, onNavigate, onToast }) {
  const levels = ['SMP', 'SMA / SMK', 'Mahasiswa'];
  const grades = ['Kelas 10', 'Kelas 11', 'Kelas 12'];
  const allSubjects = ['Matematika', 'Fisika', 'Biologi', 'Kimia', 'Bahasa Inggris', 'Informatika'];
  const times = ['Pagi (06.00-08.00)', 'Sore (16.00-18.00)', 'Malam (19.00-21.00)'];
  const styles = ['Bertahap (Sokratik)', 'Visual & Contoh', 'Latihan Intensif'];

  const selectedSubjects = profile.subjectsList || ['Matematika', 'Fisika', 'Biologi'];

  const toggleSubject = (sub) => {
    const exists = selectedSubjects.includes(sub);
    const next = exists
      ? selectedSubjects.filter((s) => s !== sub)
      : [...selectedSubjects, sub];
    if (next.length === 0) return;
    setProfile({ ...profile, subjectsList: next, subjects: next.join(', ') });
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--d-cream)', padding: '24px 32px 48px' }}>
      <div className="d-container">
        <div className="d-hero">
          <CubeWatermark size={82} className="d-cube-float" style={{ right: 26, top: -6, opacity: 0.24 }} />
          <div>
            <div className="d-hero-eyebrow">ONBOARDING PELAJAR • LANGKAH PERSONALISASI</div>
            <h1 className="d-hero-title">Kenalan dulu, yuk!</h1>
            <p className="d-hero-sub">Lengkapi profil dan preferensi belajarmu agar bimbingan Lentera AI tepat sasaran</p>
          </div>
          <button type="button" className="d-btn-white" onClick={() => onNavigate('login')}>
            Kembali ke Login
          </button>
        </div>

        <div className="d-grid-2">
          {/* Left Form Card */}
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="d-label" htmlFor="ob-name">1. Nama Panggilan</label>
              <input
                id="ob-name"
                className="d-input"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div className="d-grid-even" style={{ gap: 14 }}>
              <div>
                <div className="d-label">2. Jenjang Pendidikan</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {levels.map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setProfile({ ...profile, level: lv, grade: `${lv} • ${profile.kelas || 'Kelas 11'}` })}
                      className={`d-pill ${profile.level === lv ? 'active' : ''}`}
                    >
                      {lv}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="d-label">3. Kelas / Semester</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {grades.map((gr) => (
                    <button
                      key={gr}
                      type="button"
                      onClick={() => setProfile({ ...profile, kelas: gr, grade: `${profile.level || 'SMA / SMK'} • ${gr}` })}
                      className={`d-pill ${profile.kelas === gr ? 'active' : ''}`}
                    >
                      {gr}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="d-label">4. Mata Pelajaran Prioritas (Multi-Select)</div>
              <div className="d-grid-3" style={{ gap: 10 }}>
                {allSubjects.map((sub) => {
                  const active = selectedSubjects.includes(sub);
                  return (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => toggleSubject(sub)}
                      className={`d-pill ${active ? 'peach' : ''}`}
                      style={{
                        height: 40,
                        borderColor: active ? 'var(--d-primary)' : 'var(--d-line)',
                      }}
                    >
                      {active && <Check size={13} strokeWidth={3} />}
                      {sub}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="d-label">5. Waktu Favorit &amp; Gaya Pendampingan AI</div>
              <div className="d-grid-3" style={{ gap: 10, marginBottom: 10 }}>
                {times.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setProfile({ ...profile, studyTime: t })}
                    className={`d-pill ${profile.studyTime === t ? 'peach' : ''}`}
                    style={{ height: 38, borderColor: profile.studyTime === t ? 'var(--d-primary)' : 'var(--d-line)' }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="d-grid-3" style={{ gap: 10 }}>
                {styles.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setProfile({ ...profile, aiStyle: st })}
                    className={`d-pill ${profile.aiStyle === st ? 'active' : ''}`}
                    style={{ height: 38 }}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>
              Semua preferensi dapat diubah kapan saja di halaman Profil &amp; Pengaturan.
            </div>
          </div>

          {/* Right Live Profile Summary Card */}
          <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center', padding: '26px 22px' }}>
            <div className="d-orb-wrap" style={{ width: 92, height: 92 }}>
              <div className="d-orb-ring" />
              <div className="d-orb" style={{ width: 68, height: 68 }}>
                <SparkleIcon size={28} />
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--d-primary)' }}>
                6. KONFIRMASI PROFIL BELAJAR
              </div>
              <h2 style={{ margin: '4px 0 0', fontSize: 22, fontWeight: 800 }}>Halo, {profile.name || 'Pelajar'}!</h2>
            </div>

            <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
              <div className="d-card-soft">
                <div style={{ fontSize: 10.5, color: 'var(--d-muted)', fontWeight: 700 }}>Jenjang &amp; Kelas</div>
                <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 2 }}>{profile.grade}</div>
              </div>
              <div className="d-card-soft">
                <div style={{ fontSize: 10.5, color: 'var(--d-muted)', fontWeight: 700 }}>Mata Pelajaran Fokus</div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--d-deep)', marginTop: 2 }}>{profile.subjects}</div>
              </div>
              <div className="d-card-soft">
                <div style={{ fontSize: 10.5, color: 'var(--d-muted)', fontWeight: 700 }}>Jadwal &amp; Gaya AI</div>
                <div style={{ fontSize: 13.5, fontWeight: 800, marginTop: 2 }}>
                  {profile.studyTime} • {profile.aiStyle}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="d-btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => {
                onToast('Profil belajar tersimpan! Selamat belajar.');
                onNavigate('dashboard');
              }}
            >
              Simpan dan mulai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
