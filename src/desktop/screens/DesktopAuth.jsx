import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, CheckSquare, Check, Database } from 'lucide-react';
import { CubeWatermark, GoogleLogo, SparkleIcon, LenteraLogo, staggerContainer, fadeUpItem } from '../../components/ui';
import { useLentera } from '../../context/LenteraContext';
import { EDUCATION_LEVELS, GRADES_BY_LEVEL } from '../../data/mockData';

export function DesktopLogin({ onNavigate, onToast }) {
  const { isSupabaseConfigured, login, register, loginWithGoogle, resetPassword } = useLentera();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState(!isSupabaseConfigured && import.meta.env.DEV ? 'rezqa.student@gmail.com' : '');
  const [password, setPassword] = useState(!isSupabaseConfigured && import.meta.env.DEV ? 'lentera123' : '');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await register({ name, username, email, password });
        if (res?.needsEmailConfirm) {
          onToast(`Cek inbox ${res.email} untuk verifikasi akun Supabase!`);
          setMode('login');
        } else {
          onToast(`Akun ${name} berhasil dibuat! Yuk lengkapi profil.`);
          onNavigate('onboarding');
        }
      } else {
        const res = await login({ identifier: email, password });
        onToast(`Selamat datang kembali, ${res?.profile?.name || 'Pelajar'}!`);
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan autentikasi.');
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    try {
      const res = await loginWithGoogle();
      if (!res?.redirecting) {
        onToast('Berhasil masuk dengan akun Google!');
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(err.message || 'Gagal menghubungkan Google Sign-In');
    }
  };

  const handleReset = async () => {
    try {
      const msg = await resetPassword(email);
      onToast(msg);
    } catch (err) {
      setError(err.message);
      setShakeKey((k) => k + 1);
    }
  };

  return (
    <div className="d-login-page">
      {/* Left Warm Orange Hero Panel */}
      <div className="d-login-left">
        <CubeWatermark size={96} className="d-cube-float" style={{ top: 24, right: 36, opacity: 0.28 }} />
        <CubeWatermark size={110} className="d-cube-float" style={{ bottom: -16, left: -16, opacity: 0.26 }} />
        <CubeWatermark size={74} className="d-cube-float" style={{ bottom: 28, right: 44, opacity: 0.22 }} />

        <motion.div variants={staggerContainer} initial="hidden" animate="show" style={{ maxWidth: 480, position: 'relative', zIndex: 2 }}>
          <motion.div
            variants={fadeUpItem}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 11,
              padding: '6px 16px 6px 6px',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.2)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255, 255, 255, 0.28)',
              marginBottom: 20,
            }}
          >
            <LenteraLogo size={34} variant="elevated" style={{ borderRadius: '50%' }} />
            <span style={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.1em' }}>LENTERA AI</span>
          </motion.div>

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
          key={shakeKey}
          onSubmit={handleSubmit}
          initial={shakeKey ? { x: 0 } : { opacity: 0, y: 18 }}
          animate={shakeKey ? { x: [0, -10, 10, -7, 7, -3, 0] } : { opacity: 1, y: 0 }}
          transition={shakeKey ? { duration: 0.42 } : { duration: 0.35 }}
          className="d-card"
          style={{ width: '100%', maxWidth: 440, padding: '34px 32px', borderRadius: 26 }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <LenteraLogo size={44} variant="soft" />
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.1em', color: 'var(--d-primary)' }}>
                LENTERA
              </div>
              <div style={{ fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 600 }}>
                AI Learning Companion
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--d-ink)' }}>
              {mode === 'register' ? 'Daftar Akun Pelajar' : 'Masuk ke Akun Lentera'}
            </h2>
            <span
              className={`d-pill ${isSupabaseConfigured ? 'mint' : 'peach'}`}
              style={{ fontSize: 10, padding: '4px 9px' }}
              title={isSupabaseConfigured ? 'Terhubung ke Supabase Cloud' : 'Isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY di .env untuk konek ke Supabase Cloud'}
            >
              <Database size={11} />
              {isSupabaseConfigured ? 'Supabase Aktif' : 'DB Lokal'}
            </span>
          </div>
          <p style={{ margin: '4px 0 20px', fontSize: 12.5, color: 'var(--d-muted)' }}>
            {mode === 'register'
              ? 'Buat akun baru untuk menyimpan tugas & progres belajarmu'
              : 'Gunakan akun pelajar atau masuk cepat dengan Google'}
          </p>

          {mode === 'register' && (
            <div className="d-grid-even" style={{ gap: 10, marginBottom: 14 }}>
              <div>
                <label className="d-label" htmlFor="d-reg-name">Nama Panggilan</label>
                <input
                  id="d-reg-name"
                  className="d-input"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setError(''); }}
                  placeholder="Contoh: Rezqa"
                />
              </div>
              <div>
                <label className="d-label" htmlFor="d-reg-user">Username</label>
                <input
                  id="d-reg-user"
                  className="d-input"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); setError(''); }}
                  placeholder="rezqa11"
                />
              </div>
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label className="d-label" htmlFor="d-login-email">
              {mode === 'register' ? 'Email Pelajar' : 'Username atau Email'}
            </label>
            <input
              id="d-login-email"
              className="d-input"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              placeholder="nama@email.com"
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

          {mode === 'login' && (
            <div style={{ textAlign: 'right', marginBottom: 16 }}>
              <button
                type="button"
                onClick={handleReset}
                style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--d-primary)' }}
              >
                Lupa password?
              </button>
            </div>
          )}
          {mode === 'register' && <div style={{ marginBottom: 16 }} />}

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

          <motion.button
            type="submit"
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.98 }}
            className="d-btn-primary"
            style={{ width: '100%' }}
            disabled={loading}
          >
            {loading ? (
              <>
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
                  style={{
                    width: 15,
                    height: 15,
                    borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.4)',
                    borderTopColor: '#fff',
                  }}
                />
                Memproses...
              </>
            ) : mode === 'register' ? (
              'Daftar & Lanjut Onboarding'
            ) : (
              'Masuk Sekarang'
            )}
          </motion.button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '18px 0', fontSize: 11.5, color: 'var(--d-muted)', fontWeight: 600 }}>
            <span style={{ flex: 1, height: 1, background: 'var(--d-line)' }} />
            <span>atau</span>
            <span style={{ flex: 1, height: 1, background: 'var(--d-line)' }} />
          </div>

          <button
            type="button"
            onClick={handleGoogle}
            className="d-btn-secondary"
            style={{ width: '100%', background: '#fff', color: 'var(--d-ink)', borderColor: 'var(--d-line)' }}
          >
            <GoogleLogo size={18} />
            Lanjutkan dengan Google
          </button>

          <p style={{ textAlign: 'center', margin: '20px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
            {mode === 'register' ? (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  style={{ color: 'var(--d-primary)', fontWeight: 800 }}
                >
                  Masuk sekarang
                </button>
              </>
            ) : (
              <>
                Belum punya akun?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(''); }}
                  style={{ color: 'var(--d-primary)', fontWeight: 800 }}
                >
                  Daftar &amp; Mulai Onboarding
                </button>
              </>
            )}
          </p>
        </motion.form>
      </div>
    </div>
  );
}

export function DesktopOnboarding({ profile, setProfile, onNavigate, onToast }) {
  const levels = EDUCATION_LEVELS;
  const currentLevel = GRADES_BY_LEVEL[profile.level] ? profile.level : 'SMA / SMK';
  const grades = GRADES_BY_LEVEL[currentLevel];
  const allSubjects = ['Matematika', 'Fisika', 'Biologi', 'Kimia', 'Bahasa Inggris', 'Informatika'];
  const times = ['Pagi (06.00-08.00)', 'Sore (16.00-18.00)', 'Malam (19.00-21.00)'];
  const styles = ['Bertahap (Sokratik)', 'Visual & Contoh', 'Latihan Intensif'];

  const handleSelectLevel = (lv) => {
    const nextGrades = GRADES_BY_LEVEL[lv] || GRADES_BY_LEVEL['SMA / SMK'];
    const nextKelas = nextGrades.includes(profile.kelas) ? profile.kelas : nextGrades[0];
    setProfile({
      ...profile,
      level: lv,
      kelas: nextKelas,
      grade: `${lv} • ${nextKelas}`,
    });
  };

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

        <motion.div variants={staggerContainer} initial="hidden" animate="show" className="d-grid-2">
          {/* Left Form Card */}
          <motion.div variants={fadeUpItem} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <label className="d-label" htmlFor="ob-name">1. Nama Panggilan</label>
              <input
                id="ob-name"
                className="d-input"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>

            <div>
              <div className="d-label">2. Jenjang Pendidikan</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
                {levels.map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => handleSelectLevel(lv)}
                    className={`d-pill ${currentLevel === lv ? 'active' : ''}`}
                    style={{ height: 38 }}
                  >
                    {lv}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="d-label">
                3. {currentLevel === 'Mahasiswa' ? 'Semester Kuliah' : `Pilih Kelas (${currentLevel})`}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {grades.map((gr) => (
                  <button
                    key={gr}
                    type="button"
                    onClick={() => setProfile({ ...profile, level: currentLevel, kelas: gr, grade: `${currentLevel} • ${gr}` })}
                    className={`d-pill ${profile.kelas === gr ? 'active' : ''}`}
                    style={{ height: 38 }}
                  >
                    {gr}
                  </button>
                ))}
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
          </motion.div>

          {/* Right Live Profile Summary Card */}
          <motion.div variants={fadeUpItem} className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'center', padding: '26px 22px' }}>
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

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="d-btn-primary"
              style={{ width: '100%', marginTop: 8 }}
              onClick={() => {
                onToast('Profil belajar tersimpan! Selamat belajar.');
                onNavigate('dashboard');
              }}
            >
              Simpan dan mulai
            </motion.button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
