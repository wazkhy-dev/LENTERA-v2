import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MoreHorizontal,
  Sparkles,
  FileText,
  Camera,
  Send,
  X,
  Image as ImageIcon,
  RotateCcw,
  Plus,
} from 'lucide-react';
import {
  AiOrb,
  BackButton,
  SparkleIcon,
  staggerContainer,
  fadeUpItem,
} from '../components/ui';
import { INITIAL_CHAT_MESSAGES } from '../data/mockData';

export function AiHomeScreen({ profile, onNavigate, onBack, onToast }) {
  const [prompt, setPrompt] = useState('');

  const handleSend = (e) => {
    e.preventDefault();
    onNavigate('chat', { params: prompt.trim() ? { initial: prompt.trim() } : {} });
  };

  return (
    <div className="screen" style={{ background: 'var(--orange-50)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 16px 8px' }}>
        <BackButton onClick={() => onBack('dashboard')} />
        <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--ink)' }}>Lentera AI Tutor</span>
        <button
          type="button"
          className="btn-icon-circle"
          onClick={() => onToast('Mode Bimbingan Sokratik aktif')}
          aria-label="Menu AI"
        >
          <MoreHorizontal size={18} />
        </button>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="screen-body with-nav"
        style={{ gap: 14 }}
      >
        <motion.div variants={fadeUpItem} style={{ textAlign: 'center', paddingTop: 6 }}>
          <AiOrb onClick={() => onNavigate('chat')} />
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--orange-500)', marginTop: 10 }}>
            Halo, {profile.name}
          </div>
          <h1 style={{ margin: '3px 0 0', fontSize: 20, fontWeight: 800, letterSpacing: '-0.02em' }}>
            Mau dibimbing apa hari ini?
          </h1>
        </motion.div>

        <motion.div variants={fadeUpItem} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('chat', { params: { tab: 'Bimbing' } })}
            className="card"
            style={{ textAlign: 'left', padding: '14px 13px' }}
          >
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--orange-150)', color: 'var(--orange-500)', display: 'grid', placeItems: 'center', marginBottom: 10 }}>
              <Sparkles size={16} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>Bimbing soal</div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.35 }}>
              Pecahkan soal langkah demi langkah bareng AI
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onNavigate('chat', { params: { tab: 'Konsep' } })}
            className="card"
            style={{ textAlign: 'left', padding: '14px 13px' }}
          >
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--orange-150)', color: 'var(--orange-500)', display: 'grid', placeItems: 'center', marginBottom: 10 }}>
              <FileText size={16} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 4 }}>Pahami konsep</div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)', lineHeight: 1.35 }}>
              Ringkasan materi inti dan contoh pembahasan
            </div>
          </motion.button>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 8, paddingLeft: 2 }}>
            Riwayat percakapan terakhir
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate('chat')}
              className="card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 13px', textAlign: 'left' }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 800 }}>Persamaan Linear 3x + 6 = 24</div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 2 }}>Matematika • Langkah 2 dari 3</div>
              </div>
              <span className="pill-btn peach">Lanjutkan</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.985 }}
              onClick={() => onNavigate('chat')}
              className="card"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 13px', textAlign: 'left' }}
            >
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 800 }}>Konsep Hukum II Newton</div>
                <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 2 }}>Fisika • Selesai dipelajari</div>
              </div>
            </motion.button>
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700, marginBottom: 8, padding: '0 2px' }}>
            <span style={{ color: 'var(--ink)' }}>200 Poin belajar tersisa</span>
            <button type="button" onClick={() => onToast('Fitur Upgrade akan segera hadir!')} style={{ color: 'var(--orange-500)' }}>
              Upgrade
            </button>
          </div>

          <form onSubmit={handleSend} className="card" style={{ padding: '12px 12px 10px' }}>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Tanya materi atau unggah foto soalmu..."
              style={{
                width: '100%',
                border: 0,
                background: 'transparent',
                fontSize: 12.5,
                color: 'var(--ink)',
                outline: 'none',
                marginBottom: 10,
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                className="pill-btn peach"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
              >
                <Camera size={13} /> Foto Soal
              </button>
              <motion.button
                type="submit"
                whileTap={{ scale: 0.9 }}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: 'var(--grad-btn)',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: 'var(--shadow-orange-sm)',
                }}
                aria-label="Kirim pesan"
              >
                <Send size={15} />
              </motion.button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
}

export function AiChatScreen({ onNavigate, onBack, params }) {
  const [tab, setTab] = useState(params?.tab || 'Bimbing');
  const [messages, setMessages] = useState(INITIAL_CHAT_MESSAGES);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const sentInitialRef = useRef(false);

  const tabs = ['Bimbing', 'Konsep', 'Latihan', 'Review'];
  const quickReplies = ['Bagi kedua ruas dengan 3', 'x = 6', 'Beri petunjuk'];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing]);

  const sendMessage = (text) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: clean }]);
    setDraft('');
    setTyping(true);

    setTimeout(() => {
      let reply = {
        step: 'Langkah 3',
        text: 'Tepat sekali! Jika kedua ruas dibagi 3, maka 3x ÷ 3 = x dan 18 ÷ 3 = 6. Jadi x = 6. Mau lanjut soal evaluasi?',
      };
      if (clean.toLowerCase().includes('petunjuk')) {
        reply = {
          step: 'Petunjuk',
          text: 'Lihat angka di depan x (yaitu 3). Operasi invers dari perkalian adalah pembagian. Coba bagi kedua ruas dengan 3!',
        };
      } else if (clean.toLowerCase() === 'x = 6') {
        reply = {
          step: 'Hebat!',
          text: 'Benar banget, x = 6! Cek balik: 3(6) + 6 = 18 + 6 = 24. Pemahamanmu sudah mantap!',
        };
      } else if (clean.toLowerCase().includes('3x + 7')) {
        reply = {
          step: 'Langkah 1',
          text: 'Siap! Pada 3x + 7 = 22, langkah pertama apa yang perlu kita lakukan supaya +7 hilang dari ruas kiri?',
        };
      }
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: 'ai', ...reply }]);
      setTyping(false);
    }, 950);
  };

  useEffect(() => {
    if (params?.initial && !sentInitialRef.current) {
      sentInitialRef.current = true;
      sendMessage(params.initial);
    }
  }, [params?.initial]);

  return (
    <div className="screen" style={{ background: 'var(--orange-50)' }}>
      {/* White header */}
      <div style={{ background: '#fff', padding: '16px 16px 12px', borderBottom: '1px solid rgba(238,94,20,0.08)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <BackButton onClick={() => onBack('ai-home')} />
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 14.5, fontWeight: 800 }}>Tanya AI</div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Siap membimbing langkah belajarmu</div>
          </div>
          <div style={{ width: 34 }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {tabs.map((t) => {
            const active = tab === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                style={{
                  position: 'relative',
                  padding: '7px 4px',
                  fontSize: 11,
                  fontWeight: 700,
                  color: active ? '#fff' : 'var(--ink-secondary)',
                  borderRadius: 99,
                  zIndex: 1,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="chatTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    style={{
                      position: 'absolute',
                      inset: 0,
                      borderRadius: 99,
                      background: 'var(--grad-btn)',
                      zIndex: -1,
                      boxShadow: 'var(--shadow-orange-sm)',
                    }}
                  />
                )}
                {t}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Thread */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '14px 14px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start',
                gap: 8,
              }}
            >
              {m.role === 'ai' && (
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--grad-orb)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    marginTop: 4,
                  }}
                >
                  <SparkleIcon size={14} />
                </div>
              )}
              <div
                style={{
                  maxWidth: '78%',
                  padding: m.role === 'user' ? '10px 14px' : '11px 14px',
                  borderRadius: m.role === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: m.role === 'user' ? 'var(--grad-btn)' : '#fff',
                  color: m.role === 'user' ? '#fff' : 'var(--ink)',
                  fontSize: 12,
                  lineHeight: 1.45,
                  fontWeight: m.role === 'user' ? 700 : 600,
                  boxShadow: m.role === 'user' ? 'var(--shadow-orange-sm)' : 'var(--shadow-card)',
                }}
              >
                {m.step && (
                  <span className="tag-pill peach" style={{ marginBottom: 6, fontSize: 10 }}>
                    {m.step}
                  </span>
                )}
                <div>{m.text}</div>
              </div>
              {m.role === 'user' && (
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: '50%',
                    background: 'var(--orange-150)',
                    color: 'var(--orange-600)',
                    fontSize: 10,
                    fontWeight: 800,
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                    marginTop: 6,
                  }}
                >
                  R
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            background: '#fff',
            padding: '8px 12px',
            borderRadius: 99,
            alignSelf: 'flex-start',
            marginLeft: 36,
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="typing-dots">
            <span />
            <span />
            <span />
          </div>
          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--muted)' }}>
            {typing ? 'AI sedang menyusun bimbingan...' : 'AI siap membimbing...'}
          </span>
        </motion.div>
      </div>

      {/* Quick Reply Chips + Input above bottom nav */}
      <div style={{ padding: '6px 14px 92px', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, scrollbarWidth: 'none' }}>
          {quickReplies.map((q) => (
            <motion.button
              key={q}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => sendMessage(q)}
              style={{
                whiteSpace: 'nowrap',
                padding: '6px 11px',
                borderRadius: 99,
                background: '#fff',
                color: 'var(--ink)',
                border: '1px solid rgba(238, 94, 20, 0.2)',
                fontSize: 10.5,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {q}
            </motion.button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(draft);
          }}
          className="card"
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px 8px 14px', borderRadius: 22 }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis jawabanmu atau unggah foto soal..."
            style={{ flex: 1, border: 0, background: 'transparent', fontSize: 12, outline: 'none', color: 'var(--ink)' }}
          />
          <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--orange-500)', display: 'grid', placeItems: 'center' }} aria-label="Foto soal">
            <Camera size={18} />
          </button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'var(--grad-btn)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              flexShrink: 0,
            }}
            aria-label="Kirim"
          >
            <Send size={15} />
          </motion.button>
        </form>
      </div>
    </div>
  );
}

export function UploadTaskScreen({ onAddTask, onNavigate, onBack, onToast }) {
  const [flash, setFlash] = useState(false);

  const handleCapture = async () => {
    setFlash(true);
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
        // ignore offline errors
      }
    }
    setTimeout(() => {
      setFlash(false);
      onToast('Soal dipindai & disimpan ke tugas!');
      onNavigate('analysis');
    }, 380);
  };

  return (
    <div className="screen" style={{ background: '#17120E', overflow: 'hidden' }}>
      {/* Camera flash overlay */}
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0.95 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            style={{ position: 'absolute', inset: 0, background: '#fff', zIndex: 50, pointerEvents: 'none' }}
          />
        )}
      </AnimatePresence>

      {/* Top White Header */}
      <div
        style={{
          background: 'var(--orange-50)',
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          padding: '16px 16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 10,
        }}
      >
        <button type="button" onClick={() => onBack('dashboard')} className="btn-icon-circle" aria-label="Tutup">
          <X size={18} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>Foto Tugas</div>
          <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Foto soal untuk dibaca &amp; dibimbing bertahap</div>
        </div>
        <div style={{ width: 34 }} />
      </div>

      {/* Camera Viewfinder */}
      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '18px 22px' }}>
        <div style={{ position: 'absolute', top: 14, left: 18, right: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span
            style={{
              background: 'rgba(255,255,255,0.12)',
              color: '#FFE8D7',
              padding: '6px 12px',
              borderRadius: 99,
              fontSize: 10.5,
              fontWeight: 700,
              backdropFilter: 'blur(6px)',
            }}
          >
            Pastikan tulisan soal terang &amp; jelas
          </span>
          <button
            type="button"
            onClick={handleCapture}
            className="pill-btn solid"
            style={{ padding: '6px 14px' }}
          >
            Selesai
          </button>
        </div>

        {/* Animated Scanner Frame */}
        <div style={{ position: 'relative', width: '100%', maxWidth: 310, height: 290, display: 'grid', placeItems: 'center' }}>
          {/* 4 orange corner brackets */}
          {[
            { top: 0, left: 0, borderTop: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderTopLeftRadius: 14 },
            { top: 0, right: 0, borderTop: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderTopRightRadius: 14 },
            { bottom: 0, left: 0, borderBottom: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderBottomLeftRadius: 14 },
            { bottom: 0, right: 0, borderBottom: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderBottomRightRadius: 14 },
          ].map((s, idx) => (
            <motion.span
              key={idx}
              animate={{ opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 2, repeat: Infinity, delay: idx * 0.2 }}
              style={{ position: 'absolute', width: 32, height: 32, ...s }}
            />
          ))}

          {/* Scanned Math Card */}
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            style={{
              position: 'relative',
              width: '86%',
              background: '#fff',
              borderRadius: 20,
              padding: '18px 16px',
              textAlign: 'center',
              boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
              overflow: 'hidden',
            }}
          >
            <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: '0.06em', color: 'var(--orange-500)', marginBottom: 4 }}>
              SOAL MATEMATIKA • ALJABAR
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--ink)', marginBottom: 12 }}>
              Tentukan nilai x beserta langkahnya:
            </div>
            <div
              style={{
                background: 'var(--orange-100)',
                borderRadius: 14,
                padding: '14px 10px',
                fontSize: 22,
                fontWeight: 800,
                color: 'var(--ink)',
                letterSpacing: '0.02em',
                marginBottom: 10,
              }}
            >
              3x + 7 = 22
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--muted)' }}>
              Preview siap • Foto Ulang / Konfirmasi
            </div>

            {/* Laser Scan Line */}
            <div className="scan-line" />
          </motion.div>
        </div>
      </div>

      {/* Bottom Shutter Sheet */}
      <div
        style={{
          background: 'var(--orange-50)',
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          padding: '18px 24px 24px',
          textAlign: 'center',
          zIndex: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', marginBottom: 12 }}>
          <button
            type="button"
            onClick={handleCapture}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}
          >
            <span className="btn-icon-circle" style={{ width: 42, height: 42, borderRadius: 14 }}>
              <ImageIcon size={18} color="#EE5E14" />
            </span>
            Galeri
          </button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleCapture}
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'var(--grad-header)',
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              boxShadow: '0 10px 26px rgba(238, 94, 20, 0.45), 0 0 0 6px #FFE8D7',
            }}
            aria-label="Ambil foto tugas"
          >
            <Plus size={28} strokeWidth={2.5} />
          </motion.button>

          <button
            type="button"
            onClick={() => onToast('Siap memotret ulang soal')}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}
          >
            <span className="btn-icon-circle" style={{ width: 42, height: 42, borderRadius: 14 }}>
              <RotateCcw size={18} color="#EE5E14" />
            </span>
            Ulangi
          </button>
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--orange-500)', letterSpacing: '0.06em' }}>
          FOTO TUGAS
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
          Ketuk untuk memotret atau konfirmasi unggahan
        </div>
      </div>
    </div>
  );
}
