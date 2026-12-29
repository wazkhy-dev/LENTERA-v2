import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  FileText,
  Camera,
  Send,
  ChevronLeft,
  Plus,
  Image as ImageIcon,
  Upload,
  ArrowRight,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { CubeWatermark, SparkleIcon } from '../../components/ui';
import { INITIAL_CHAT_MESSAGES } from '../../data/mockData';

const CHAT_HISTORY = [
  { id: 'c1', title: 'Persamaan Linear 3x + 6 = 24', sub: 'Matematika • Langkah 2/3', active: true },
  { id: 'c2', title: 'Konsep Hukum II Newton', sub: 'Fisika • Selesai dipelajari', active: false },
  { id: 'c3', title: 'Mitosis & Meiosis Biologi', sub: '12 Des 2026 • Selesai', active: false },
];

/* ============ F. DESKTOP AI TUTOR HOME ============ */
export function DesktopAiHome({ profile, onNavigate, onToast }) {
  const [prompt, setPrompt] = useState('');

  const startChat = (initialText, tab = 'Bimbing') => {
    onNavigate('chat', { initial: initialText, tab });
  };

  return (
    <div className="d-container">
      <div className="d-grid-2" style={{ gridTemplateColumns: '1.8fr 0.85fr' }}>
        {/* Center Main AI Home Card */}
        <div className="d-card" style={{ minHeight: 740, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Lentera AI Tutor</h1>
            <span className="d-pill peach" style={{ fontSize: 11 }}>Homepage Tanya AI • Chat Baru</span>
          </div>

          <div style={{ textAlign: 'center', maxWidth: 520, margin: '24px auto' }}>
            <div className="d-orb-wrap">
              <div className="d-orb-ring" />
              <div className="d-orb">
                <SparkleIcon size={34} />
              </div>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-primary)', marginTop: 14 }}>Halo, {profile.name}</div>
            <h2 style={{ margin: '4px 0 6px', fontSize: 24, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Mau dibimbing apa hari ini?
            </h2>
            <p style={{ margin: '0 0 22px', fontSize: 12.5, color: 'var(--d-muted)' }}>
              Pilih topik atau ketik soalmu di bawah untuk mulai berdiskusi di Tanya AI
            </p>

            <div className="d-grid-even" style={{ gap: 12, marginBottom: 16 }}>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => startChat('', 'Bimbing')}
                className="d-card-soft"
                style={{ textAlign: 'left', padding: 16 }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--d-peach-surface)', color: 'var(--d-primary)', display: 'grid', placeItems: 'center', marginBottom: 10 }}>
                  <Sparkles size={16} />
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>Bimbing soal</div>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 2 }}>Pecahkan soal langkah demi langkah</div>
              </motion.button>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => startChat('', 'Konsep')}
                className="d-card-soft"
                style={{ textAlign: 'left', padding: 16 }}
              >
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--d-peach-surface)', color: 'var(--d-primary)', display: 'grid', placeItems: 'center', marginBottom: 10 }}>
                  <FileText size={16} />
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>Pahami konsep</div>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)', marginTop: 2 }}>Ringkasan materi &amp; contoh bahasan</div>
              </motion.button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              {['Persamaan Linear 1 Variabel', 'Konsep Hukum II Newton', 'Latihan Soal Biologi Sel'].map((chip) => (
                <button key={chip} type="button" onClick={() => startChat(`Bantu aku belajar ${chip}`)} className="d-pill">
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>
              <span>200 Poin belajar tersisa</span>
              <button type="button" onClick={() => onToast('Fitur Upgrade segera hadir!')} style={{ color: 'var(--d-primary)' }}>
                Upgrade
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                startChat(prompt.trim());
              }}
              className="d-card-soft"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 999, background: '#fff' }}
            >
              <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }} aria-label="Unggah foto">
                <Plus size={18} />
              </button>
              <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }} aria-label="Kamera">
                <Camera size={17} />
              </button>
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Tanya materi atau unggah foto soalmu untuk memulai chat..."
                style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 13 }}
              />
              <button
                type="submit"
                style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--d-grad-btn)', color: '#fff', display: 'grid', placeItems: 'center' }}
                aria-label="Kirim"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* Right History Rail */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <h2 className="d-section-title">Riwayat Tanya AI</h2>
            <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--d-muted)' }}>Klik riwayat untuk lanjutkan chat</p>
          </div>
          <button type="button" className="d-btn-primary" style={{ width: '100%', height: 40, fontSize: 12.5 }} onClick={() => startChat('')}>
            <Plus size={15} /> Percakapan Baru (Aktif)
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {CHAT_HISTORY.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => startChat('')}
                className="d-card-soft"
                style={{ textAlign: 'left', borderColor: c.active ? 'rgba(238,94,20,0.28)' : undefined }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 800 }}>{c.title}</div>
                <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>{c.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============ G. DESKTOP TANYA AI CHAT ============ */
export function DesktopAiChat({ params, onNavigate }) {
  const [tab, setTab] = useState(params?.tab || 'Bimbing');
  const [messages, setMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const sentInitialRef = useRef(false);

  const tabs = ['Bimbing', 'Konsep', 'Latihan', 'Review'];
  const quickReplies = ['Bagi kedua ruas dengan 3', 'x = 6', 'Beri petunjuk'];

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, typing]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: `du-${Date.now()}`, role: 'user', text: clean }]);
    setDraft('');
    setTyping(true);
    setTimeout(() => {
      let reply = {
        step: 'Langkah 3',
        text: 'Tepat sekali! Jika kedua ruas dibagi 3, maka 3x ÷ 3 = x dan 18 ÷ 3 = 6. Jadi x = 6. Siap lanjut ke Guided Learning?',
      };
      if (clean.toLowerCase().includes('petunjuk')) {
        reply = {
          step: 'Petunjuk',
          text: 'Perhatikan koefisien 3 di depan x. Operasi kebalikan dari perkalian adalah pembagian. Coba bagi kedua ruas dengan 3.',
        };
      } else if (clean.toLowerCase() === 'x = 6') {
        reply = {
          step: 'Benar!',
          text: 'Hebat! Cek balik: 3(6) + 6 = 18 + 6 = 24. Kamu sudah memahami alur kesetaraan ruas dengan sangat baik.',
        };
      }
      setMessages((prev) => [...prev, { id: `da-${Date.now()}`, role: 'ai', ...reply }]);
      setTyping(false);
    }, 800);
  };

  useEffect(() => {
    if (params?.initial && !sentInitialRef.current) {
      sentInitialRef.current = true;
      sendMessage(params.initial);
    }
  }, [params?.initial]);

  return (
    <div className="d-container">
      <div className="d-grid-2" style={{ gridTemplateColumns: '1.8fr 0.85fr' }}>
        {/* Center Active Chat */}
        <div className="d-card" style={{ height: 760, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '18px 22px 14px', borderBottom: '1px solid var(--d-line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <button
                type="button"
                onClick={() => onNavigate('ai-home')}
                style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--d-cream-soft)', display: 'grid', placeItems: 'center' }}
                aria-label="Kembali ke Homepage AI"
              >
                <ChevronLeft size={18} />
              </button>
              <div>
                <h1 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Tanya AI — Persamaan Linear</h1>
                <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>Kembali (←) akan membuka Homepage Lentera AI Tutor</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {tabs.map((t) => {
                const active = tab === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className="d-pill"
                    style={{
                      position: 'relative',
                      zIndex: 1,
                      color: active ? '#fff' : 'var(--d-ink-2)',
                      background: active ? 'transparent' : 'var(--d-cream-soft)',
                      borderColor: active ? 'transparent' : 'var(--d-line)',
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="dChatTabPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: 999,
                          background: 'var(--d-grad-btn)',
                          zIndex: -1,
                          boxShadow: '0 4px 12px rgba(238, 94, 20, 0.24)',
                        }}
                      />
                    )}
                    {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14, background: 'var(--d-cream-soft)' }}>
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start', gap: 10, alignItems: 'flex-start' }}
                >
                  {m.role === 'ai' && (
                    <div className="d-brand-orb" style={{ width: 30, height: 30, marginTop: 4 }}>
                      <SparkleIcon size={14} />
                    </div>
                  )}
                  <div
                    style={{
                      maxWidth: '72%',
                      padding: '12px 16px',
                      borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                      background: m.role === 'user' ? 'var(--d-grad-btn)' : '#fff',
                      color: m.role === 'user' ? '#fff' : 'var(--d-ink)',
                      fontSize: 13,
                      lineHeight: 1.5,
                      fontWeight: m.role === 'user' ? 700 : 500,
                      boxShadow: 'var(--d-shadow)',
                    }}
                  >
                    {m.step && <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--d-primary)', marginBottom: 4 }}>{m.step}</div>}
                    <div>{m.text}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                background: '#fff',
                padding: '8px 14px',
                borderRadius: 999,
                alignSelf: 'flex-start',
                marginLeft: 40,
                boxShadow: 'var(--d-shadow)',
              }}
            >
              <div className="d-typing-dots">
                <span />
                <span />
                <span />
              </div>
              <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--d-muted)' }}>
                {typing ? 'Lentera AI sedang menyusun bimbingan...' : 'AI siap membimbing...'}
              </span>
            </motion.div>
          </div>

          <div style={{ padding: '12px 20px 16px', borderTop: '1px solid var(--d-line)', background: '#fff' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              {quickReplies.map((q) => (
                <button key={q} type="button" onClick={() => sendMessage(q)} className="d-pill">
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(draft);
              }}
              className="d-card-soft"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 999, background: 'var(--d-cream-soft)' }}
            >
              <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }} aria-label="Foto soal">
                <Camera size={17} />
              </button>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis langkah jawabanmu atau unggah foto soal..."
                style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 13 }}
              />
              <button type="submit" style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--d-grad-btn)', color: '#fff', display: 'grid', placeItems: 'center' }} aria-label="Kirim">
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* Right History + Guided Learning CTA */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 760 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <h2 className="d-section-title">Riwayat Tanya AI</h2>
              <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--d-muted)' }}>Satu ruang kerja dengan AI Tutor</p>
            </div>
            <button type="button" className="d-btn-secondary" style={{ width: '100%', height: 40, fontSize: 12 }} onClick={() => onNavigate('ai-home')}>
              <Plus size={14} /> Chat Baru (Homepage AI)
            </button>
            {CHAT_HISTORY.slice(0, 2).map((c) => (
              <div key={c.id} className="d-card-soft" style={{ borderColor: c.active ? 'var(--d-primary)' : undefined }}>
                <div style={{ fontSize: 12.5, fontWeight: 800 }}>{c.title}</div>
                <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>{c.sub}</div>
              </div>
            ))}
          </div>

          <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={() => onNavigate('guided')}>
            Buka Guided Learning
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ H. DESKTOP UPLOAD TUGAS ============ */
export function DesktopUpload({ onAddTask, onNavigate, onToast }) {
  const [captured, setCaptured] = useState(true);
  const [flash, setFlash] = useState(false);

  const triggerCapture = (msg) => {
    setFlash(true);
    setCaptured(true);
    onToast(msg);
    setTimeout(() => setFlash(false), 320);
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">UNGGAH &amp; PINDAI SOAL</div>
          <h1 className="d-hero-title">Foto &amp; Upload Tugas</h1>
          <p className="d-hero-sub">Ambil foto menggunakan kamera atau pilih gambar soal dari perangkatmu untuk dianalisis AI</p>
        </div>
      </div>

      <div className="d-grid-2">
        {/* Left Dark Camera Viewfinder */}
        <div
          style={{
            background: '#17120E',
            borderRadius: 22,
            padding: 24,
            minHeight: 520,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <AnimatePresence>
            {flash && (
              <motion.div
                initial={{ opacity: 0.9 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                style={{ position: 'absolute', inset: 0, background: '#fff', zIndex: 20, pointerEvents: 'none' }}
              />
            )}
          </AnimatePresence>
          <div style={{ textAlign: 'center', fontSize: 12, fontWeight: 700, color: '#FFE8D7', opacity: 0.85 }}>
            Pastikan tulisan dan rumus terlihat terang
          </div>

          <div style={{ position: 'relative', maxWidth: 420, width: '100%', height: 290, margin: '18px auto', display: 'grid', placeItems: 'center' }}>
            {[
              { top: 0, left: 0, borderTop: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderTopLeftRadius: 14 },
              { top: 0, right: 0, borderTop: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderTopRightRadius: 14 },
              { bottom: 0, left: 0, borderBottom: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderBottomLeftRadius: 14 },
              { bottom: 0, right: 0, borderBottom: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderBottomRightRadius: 14 },
            ].map((s, idx) => (
              <span key={idx} style={{ position: 'absolute', width: 32, height: 32, ...s }} />
            ))}

            <div style={{ position: 'relative', width: '84%', background: '#fff', borderRadius: 18, padding: '22px 20px', textAlign: 'center', overflow: 'hidden' }}>
              <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--d-primary)', letterSpacing: '0.06em', marginBottom: 4 }}>
                LEMBAR TUGAS • MATEMATIKA KELAS 11
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--d-ink)', marginBottom: 14 }}>
                Tentukan nilai x pada persamaan linear berikut dan tuliskan langkah penyelesaiannya:
              </div>
              <div style={{ background: 'var(--d-peach-soft)', borderRadius: 14, padding: '16px 12px', fontSize: 24, fontWeight: 800 }}>
                3x + 7 = 22
              </div>
              <div className="d-scan-line" />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
            <button type="button" className="d-btn-white" onClick={() => triggerCapture('Gambar soal dimuat dari galeri')}>
              <ImageIcon size={15} /> Pilih Galeri
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => triggerCapture('Foto soal berhasil diambil!')}
              style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--d-grad-btn)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                boxShadow: '0 0 0 5px rgba(255, 232, 215, 0.25)',
              }}
              aria-label="Potret soal"
            >
              <Camera size={22} />
            </motion.button>
            <button type="button" className="d-btn-white" onClick={() => triggerCapture('File soal berhasil diunggah')}>
              <Upload size={15} /> Unggah File
            </button>
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="d-section-title">Preview Gambar Tugas</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>Periksa kejelasan foto sebelum dianalisis AI</p>
          </div>

          <div className="d-card-soft" style={{ padding: 20, textAlign: 'center', minHeight: 165, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
            {captured ? (
              <>
                <span className="d-pill mint" style={{ fontSize: 11 }}>Gambar Terbaca Jelas</span>
                <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 4 }}>Persamaan Linear:</div>
                <div style={{ fontSize: 22, fontWeight: 800 }}>3x + 7 = 22</div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: 'var(--d-muted)' }}>Belum ada gambar terpilih. Klik tombol kamera di sebelah kiri.</div>
            )}
          </div>

          <div className="d-grid-even" style={{ gap: 10 }}>
            <button type="button" className="d-btn-secondary" onClick={() => { setCaptured(true); onToast('Siap memotret ulang'); }}>
              <RotateCcw size={14} /> Foto Ulang
            </button>
            <button type="button" className="d-btn-secondary" style={{ background: 'var(--d-danger-bg)', color: 'var(--d-danger)', borderColor: 'transparent' }} onClick={() => setCaptured(false)}>
              <Trash2 size={14} /> Hapus Gambar
            </button>
          </div>

          <div className="d-card-peach" style={{ fontSize: 12, lineHeight: 1.5 }}>
            <div style={{ fontWeight: 800, color: 'var(--d-deep)', marginBottom: 2 }}>Otomatis Masuk ke My Tasks:</div>
            Tugas baru disimpan dengan status <strong>PENDING</strong> sebelum kamu memulai sesi Guided Learning.
          </div>

          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%' }}
            disabled={!captured}
            onClick={async () => {
              if (onAddTask) {
                try {
                  await onAddTask({
                    title: 'Persamaan Linear 3x + 7 = 22',
                    subject: 'Matematika',
                    desc: 'Hasil pindai kamera • Tentukan nilai x beserta langkahnya.',
                    progress: 10,
                    target: 'analysis',
                  });
                } catch {
                  // ignore duplicate/offline errors
                }
              }
              onToast('Soal disimpan ke My Tasks & Analisis AI 100% selesai!');
              onNavigate('analysis');
            }}
          >
            Konfirmasi &amp; Analisis Soal <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ I. DESKTOP AI TASK ANALYSIS ============ */
export function DesktopAnalysis({ onNavigate }) {
  const concepts = [
    { num: '1', title: 'Prinsip Kesetaraan Kedua Ruas', desc: 'Persamaan bekerja seperti timbangan seimbang; operasi di kiri wajib dilakukan di kanan.' },
    { num: '2', title: 'Operasi Invers Penjumlahan', desc: 'Gunakan pengurangan konstanta (−7) pada kedua ruas untuk mengisolasi suku 3x.' },
    { num: '3', title: 'Pembagian Koefisien Variabel', desc: 'Bagi kedua ruas dengan koefisien 3 untuk mendapatkan nilai tunggal variabel x.' },
  ];

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">AI TASK ANALYSIS • OCR &amp; PEMETAAN KONSEP</div>
          <h1 className="d-hero-title">Hasil Analisis Soal AI</h1>
          <p className="d-hero-sub">Identifikasi mata pelajaran, topik, pembacaan rumus, dan konsep prasyarat sebelum mulai belajar</p>
        </div>
      </div>

      <div className="d-grid-even">
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 className="d-section-title" style={{ marginBottom: 10 }}>1. Identifikasi Mata Pelajaran &amp; Topik</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="d-pill active">Matematika</span>
              <span className="d-pill peach">Persamaan Linear Satu Variabel</span>
            </div>
          </div>

          <div>
            <h2 className="d-section-title" style={{ marginBottom: 8 }}>2. Hasil Pembacaan Soal (OCR)</h2>
            <div className="d-card-soft" style={{ padding: 18 }}>
              <div style={{ fontSize: 12.5, color: 'var(--d-muted)', marginBottom: 12 }}>
                Tentukan nilai x pada persamaan berikut dan tuliskan langkah penyelesaiannya secara lengkap:
              </div>
              <div style={{ background: 'var(--d-peach-surface)', borderRadius: 14, padding: '20px 14px', textAlign: 'center', fontSize: 26, fontWeight: 800 }}>
                3x + 7 = 22
              </div>
            </div>
          </div>

          <div className="d-card-peach" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="d-brand-orb" style={{ width: 36, height: 36 }}>
              <SparkleIcon size={16} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-deep)' }}>State Pemrosesan AI: 100% Selesai</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-ink-2)' }}>
                Teks &amp; ekspresi aljabar terverifikasi. Tugas telah dicatat ke My Tasks (Status: PENDING → IN PROGRESS).
              </div>
            </div>
          </div>
        </div>

        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="d-section-title">3. Konsep Dasar yang Dibutuhkan</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
              Pahami 3 konsep kunci ini sebelum mengerjakan langkah demi langkah:
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {concepts.map((c) => (
              <div key={c.num} className="d-card-soft" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--d-peach-surface)', color: 'var(--d-deep)', fontSize: 12, fontWeight: 800, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                  {c.num}
                </span>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--d-muted)', marginTop: 2, lineHeight: 1.45 }}>{c.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <button type="button" className="d-btn-primary" style={{ width: '100%', marginTop: 6 }} onClick={() => onNavigate('guided')}>
            Mulai Belajar Bertahap (Guided Learning) <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="d-btn-secondary"
            style={{ width: '100%' }}
            onClick={() => onNavigate('chat', { initial: 'Bantu aku pahami konsep 3x + 7 = 22' })}
          >
            Diskusikan Konsep di Tanya AI Chat
          </button>
        </div>
      </div>
    </div>
  );
}
