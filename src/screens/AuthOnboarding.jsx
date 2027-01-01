import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CubeWatermark, GoogleLogo, BackButton, LenteraLogo, staggerContainer, fadeUpItem } from '../components/ui';
import { useLentera } from '../context/LenteraContext';
import { EDUCATION_LEVELS, GRADES_BY_LEVEL } from '../data/mockData';

export function LoginScreen({ onNavigate, onToast }) {
  const { isSupabaseConfigured, login, register, loginWithGoogle, resetPassword } = useLentera();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [username, setUsername] = useState(!isSupabaseConfigured && import.meta.env.DEV ? 'rezqa.student@gmail.com' : '');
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
        const res = await register({ name, email: username, password });
        if (res?.needsEmailConfirm) {
          onToast(`Cek email ${res.email} untuk verifikasi Supabase!`);
          setMode('login');
        } else {
          onToast(`Akun ${name} siap! Yuk lengkapi profil.`);
          onNavigate('onboarding');
        }
      } else {
        const res = await login({ identifier: username, password });
        onToast(`Selamat datang kembali, ${res?.profile?.name || 'Pelajar'}!`);
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(err.message || 'Gagal autentikasi');
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="screen"
      style={{
        background: 'var(--grad-login)',
        padding: '32px 20px',
      }}
    >
      {/* Floating corner isometric cubes matching Figma A */}
      <CubeWatermark size={82} style={{ top: -10, right: -8, opacity: 0.24 }} />
      <CubeWatermark size={88} className="alt" style={{ bottom: -10, left: -12, opacity: 0.26 }} />
      <CubeWatermark size={58} style={{ bottom: 8, right: 16, opacity: 0.2 }} />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        style={{ position: 'relative', zIndex: 2, width: '100%', margin: 'auto 0' }}
      >
        <motion.div variants={fadeUpItem} style={{ color: '#fff', marginBottom: 22, padding: '0 4px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 9,
              padding: '5px 13px 5px 5px',
              borderRadius: 999,
              background: 'rgba(255, 255, 255, 0.2)',
              border: '1px solid rgba(255, 255, 255, 0.28)',
              marginBottom: 12,
            }}
          >
            <LenteraLogo size={28} variant="elevated" style={{ borderRadius: '50%' }} />
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.12em' }}>LENTERA</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 31, fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em' }}>
            Halo, selamat
            <br />
            datang kembali
          </h1>
          <p style={{ margin: '10px 0 0', fontSize: 12.5, opacity: 0.92, fontWeight: 500 }}>
            Masuk untuk lanjut belajar terarah bareng AI.
          </p>
        </motion.div>

        <motion.form
          key={shakeKey}
          variants={fadeUpItem}
          animate={shakeKey ? { x: [0, -10, 10, -7, 7, -3, 0], opacity: 1, y: 0 } : undefined}
          transition={shakeKey ? { duration: 0.45 } : undefined}
          onSubmit={handleSubmit}
          noValidate
          className="card"
          style={{
            borderRadius: 28,
            padding: '24px 20px 22px',
            background: 'rgba(255, 255, 255, 0.96)',
            boxShadow: '0 20px 44px rgba(126, 52, 13, 0.16)',
          }}
        >
          {mode === 'register' && (
            <div style={{ marginBottom: 12 }}>
              <label className="field-label" htmlFor="login-name">Nama Panggilan</label>
              <input
                id="login-name"
                type="text"
                className="input-pill"
                placeholder="Masukkan nama panggilan"
                value={name}
                onChange={(e) => { setName(e.target.value); setError(''); }}
              />
            </div>
          )}

          <div style={{ marginBottom: 14 }}>
            <label className="field-label" htmlFor="login-user">
              {mode === 'register' ? 'Email Pelajar' : 'Username atau Email'}
            </label>
            <input
              id="login-user"
              type="text"
              className="input-pill"
              placeholder="Masukkan username"
              autoComplete="username"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(''); }}
              style={error && !username.trim() ? { borderColor: 'var(--danger)' } : undefined}
            />
          </div>

          <div style={{ marginBottom: 8 }}>
            <label className="field-label" htmlFor="login-pass">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-pass"
                type={showPass ? 'text' : 'password'}
                className="input-pill"
                placeholder="Masukkan password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                style={{
                  paddingRight: 64,
                  ...(error && !password.trim() ? { borderColor: 'var(--danger)' } : {}),
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                style={{
                  position: 'absolute',
                  right: 14,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--muted)',
                }}
              >
                {showPass ? 'Sembunyi' : 'Lihat'}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              role="alert"
              style={{ fontSize: 11, fontWeight: 700, color: 'var(--danger)', marginBottom: 4 }}
            >
              {error}
            </motion.div>
          )}

          <div style={{ textAlign: 'right', marginBottom: 16 }}>
            {mode === 'login' && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    const msg = await resetPassword(username);
                    onToast(msg);
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                style={{ fontSize: 11, fontWeight: 700, color: 'var(--orange-500)' }}
              >
                Lupa password?
              </button>
            )}
          </div>

          <motion.button
            type="submit"
            whileTap={{ scale: 0.97 }}
            className="btn-primary"
            disabled={loading}
            style={loading ? { opacity: 0.85, cursor: 'wait' } : undefined}
          >
            {loading ? (
              <>
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.4)',
                    borderTopColor: '#fff',
                  }}
                />
                Memproses...
              </>
            ) : mode === 'register' ? (
              'Daftar Akun'
            ) : (
              'Masuk'
            )}
          </motion.button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              margin: '16px 0',
              fontSize: 11,
              color: 'var(--muted)',
              fontWeight: 600,
            }}
          >
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
            <span>atau</span>
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={async () => {
              try {
                const res = await loginWithGoogle();
                if (!res?.redirecting) {
                  onToast('Terhubung dengan Google Sign-In');
                  onNavigate('dashboard');
                }
              } catch (err) {
                setError(err.message);
              }
            }}
            className="btn-secondary"
            style={{ color: 'var(--ink)', borderColor: 'var(--line)', height: 44 }}
          >
            <GoogleLogo size={18} />
            <span>Lanjutkan dengan Google</span>
          </motion.button>

          <p style={{ textAlign: 'center', margin: '18px 0 0', fontSize: 11.5, color: 'var(--muted)' }}>
            {mode === 'register' ? (
              <>
                Sudah punya akun?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); }}
                  style={{ color: 'var(--orange-500)', fontWeight: 700 }}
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
                  style={{ color: 'var(--orange-500)', fontWeight: 700 }}
                >
                  Daftar sekarang
                </button>
              </>
            )}
          </p>
        </motion.form>
      </motion.div>
    </div>
  );
}

export function OnboardingScreen({ profile, setProfile, onNavigate, onBack, onToast, params }) {
  const isEditMode = params?.from === 'profile';
  const currentLevel = GRADES_BY_LEVEL[profile.level] ? profile.level : 'SMA / SMK';
  const gradeOptions = GRADES_BY_LEVEL[currentLevel];

  const fields = [
    { key: 'name', label: 'Nama Panggilan' },
    { key: 'subjects', label: 'Mata Pelajaran Fokus' },
    { key: 'studyTime', label: 'Waktu Belajar Favorit' },
    { key: 'aiStyle', label: 'Preferensi Gaya Belajar AI' },
  ];

  const [editing, setEditing] = useState(null);

  const handleLevelPick = (lv) => {
    const opts = GRADES_BY_LEVEL[lv] || GRADES_BY_LEVEL['SMA / SMK'];
    const nextKelas = opts.includes(profile.kelas) ? profile.kelas : opts[0];
    setProfile({
      ...profile,
      level: lv,
      kelas: nextKelas,
      grade: `${lv} • ${nextKelas}`,
    });
  };

  return (
    <div className="screen">
      <div className="hero-header">
        <CubeWatermark size={70} style={{ top: -8, right: -6, opacity: 0.2 }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ marginBottom: 12 }}>
            <BackButton onClick={() => onBack(isEditMode ? 'profile' : 'login')} />
          </div>
          <div className="hero-eyebrow">{isEditMode ? 'EDIT PROFIL' : 'LANGKAH 1 DARI 2'}</div>
          <h1 className="hero-title">{isEditMode ? 'Ubah profil belajarmu' : 'Kenalan dulu, yuk'}</h1>
          <p className="hero-subtitle">Lengkapi profil belajarmu agar bimbingan AI tepat</p>
        </div>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body overlap-header"
        style={{ gap: 10 }}
      >
        {fields.slice(0, 1).map((f) => (
          <motion.div
            key={f.key}
            variants={fadeUpItem}
            whileTap={{ scale: 0.99 }}
            onClick={() => setEditing(f.key)}
            className="card"
            style={{
              padding: '13px 15px',
              cursor: 'pointer',
              borderColor: editing === f.key ? 'var(--orange-400)' : 'rgba(238, 94, 20, 0.08)',
              transition: 'border-color 0.2s ease',
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
              {f.label}
            </div>
            {editing === f.key ? (
              <input
                autoFocus
                value={profile[f.key]}
                onChange={(e) => setProfile({ ...profile, [f.key]: e.target.value })}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => e.key === 'Enter' && setEditing(null)}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: 'var(--ink)',
                  outline: 'none',
                }}
              />
            ) : (
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>
                {profile[f.key]}
              </div>
            )}
          </motion.div>
        ))}

        {/* Jenjang Pendidikan & Kelas / Semester */}
        <motion.div variants={fadeUpItem} className="card" style={{ padding: '13px 15px' }}>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 7 }}>
            Jenjang Pendidikan
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10 }}>
            {EDUCATION_LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => handleLevelPick(lv)}
                className={`pill-btn ${currentLevel === lv ? 'solid' : ''}`}
                style={{ padding: '6px 4px', fontSize: 10.5, textAlign: 'center' }}
              >
                {lv}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 7 }}>
            {currentLevel === 'Mahasiswa' ? 'Semester Kuliah' : `Kelas (${currentLevel})`}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
            {gradeOptions.map((gr) => (
              <button
                key={gr}
                type="button"
                onClick={() => setProfile({ ...profile, level: currentLevel, kelas: gr, grade: `${currentLevel} • ${gr}` })}
                className={`pill-btn ${profile.kelas === gr ? 'solid' : ''}`}
                style={{ padding: '6px 4px', fontSize: 10.5, textAlign: 'center' }}
              >
                {gr}
              </button>
            ))}
          </div>
        </motion.div>

        {fields.slice(1).map((f) => (
          <motion.div
            key={f.key}
            variants={fadeUpItem}
            whileTap={{ scale: 0.99 }}
            onClick={() => setEditing(f.key)}
            className="card"
            style={{
              padding: '13px 15px',
              cursor: 'pointer',
              borderColor: editing === f.key ? 'var(--orange-400)' : 'rgba(238, 94, 20, 0.08)',
              transition: 'border-color 0.2s ease',
            }}
          >
            <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--muted)', marginBottom: 4 }}>
              {f.label}
            </div>
            {editing === f.key ? (
              <input
                autoFocus
                value={profile[f.key]}
                onChange={(e) => setProfile({ ...profile, [f.key]: e.target.value })}
                onBlur={() => setEditing(null)}
                onKeyDown={(e) => e.key === 'Enter' && setEditing(null)}
                style={{
                  width: '100%',
                  border: 0,
                  background: 'transparent',
                  padding: 0,
                  fontSize: 13.5,
                  fontWeight: 800,
                  color: 'var(--ink)',
                  outline: 'none',
                }}
              />
            ) : (
              <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--ink)' }}>
                {profile[f.key]}
              </div>
            )}
          </motion.div>
        ))}

        <motion.div variants={fadeUpItem} className="card-peach" style={{ marginTop: 2 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--orange-600)', marginBottom: 4 }}>
            Konfirmasi Profil Siap
          </div>
          <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--ink)' }}>
            Target belajar 45 mnt/hari • Pengingat aktif
          </div>
          <div style={{ fontSize: 11, color: 'var(--ink-secondary)', opacity: 0.8, marginTop: 2 }}>
            Kurikulum disesuaikan untuk {profile.grade}
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem} style={{ marginTop: 6 }}>
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              if (isEditMode) {
                onToast('Perubahan profil berhasil disimpan!');
                onBack('profile');
              } else {
                onToast('Profil belajar siap! Ayo mulai.');
                onNavigate('dashboard');
              }
            }}
          >
            {isEditMode ? 'Simpan perubahan' : 'Simpan dan mulai'}
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}
