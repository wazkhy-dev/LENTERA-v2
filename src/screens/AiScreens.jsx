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
  Trash2,
} from 'lucide-react';
import {
  AiOrb,
  BackButton,
  SparkleIcon,
  staggerContainer,
  fadeUpItem,
} from '../components/ui';
import { useLentera } from '../context/LenteraContext';
import { inferSubjectFromText } from '../services/aiTutorEngine';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca gambar'));
    reader.readAsDataURL(file);
  });
}

export function AiHomeScreen({ profile, onNavigate, onBack, onToast }) {
  const {
    conversations,
    setActiveConversationId,
    startNewConversation,
    deleteConversation,
  } = useLentera();
  const [prompt, setPrompt] = useState('');

  const openChat = async ({ initial = '', tab = 'Bimbing', convId = null } = {}) => {
    if (convId) {
      setActiveConversationId(convId);
      onNavigate('chat', { params: { convId } });
      return;
    }
    if (!initial) {
      const created = await startNewConversation({ title: `Sesi ${tab} Baru`, mode: tab });
      onNavigate('chat', { params: { convId: created.id, tab } });
      return;
    }
    onNavigate('chat', { params: { initial, tab, forceNew: true } });
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!prompt.trim()) {
      openChat({ tab: 'Bimbing' });
      return;
    }
    openChat({ initial: prompt.trim(), tab: 'Bimbing' });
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
          <AiOrb onClick={() => openChat({ tab: 'Bimbing' })} />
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
            onClick={() => openChat({ tab: 'Bimbing' })}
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
            onClick={() => openChat({ tab: 'Konsep' })}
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
            Riwayat percakapan ({conversations.length})
          </div>
          {conversations.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '16px 14px', fontSize: 11.5, color: 'var(--muted)' }}>
              Belum ada riwayat percakapan. Ketik soal pertamamu di bawah!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {conversations.slice(0, 3).map((c) => (
                <div
                  key={c.id}
                  className="card"
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 13px', gap: 8 }}
                >
                  <button
                    type="button"
                    onClick={() => openChat({ convId: c.id })}
                    style={{ textAlign: 'left', flex: 1, minWidth: 0 }}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {c.title}
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--muted)', marginTop: 2 }}>
                      {c.subject} • Mode {c.mode}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteConversation(c.id)}
                    style={{ color: 'var(--danger)', padding: 4 }}
                    aria-label="Hapus chat"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 700, marginBottom: 8, padding: '0 2px' }}>
            <span style={{ color: 'var(--ink)' }}>{profile.aiPoints ?? 200} Poin belajar tersisa</span>
            <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--orange-500)' }}>
              Unggah Tugas →
            </button>
          </div>

          <form onSubmit={handleSend} className="card" style={{ padding: '12px 12px 10px' }}>
            <input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ketik soal (misal: 2x + 5 = 17) atau tanya materi..."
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
  const {
    profile,
    conversations,
    messagesByConv,
    activeConversationId,
    changeConversationMode,
    sendAiMessage,
  } = useLentera();

  const currentConvId = params?.forceNew ? null : params?.convId || activeConversationId;
  const activeConv = conversations.find((c) => c.id === currentConvId) || null;
  const messages = activeConv ? messagesByConv[activeConv.id] || [] : [];

  const [tab, setTab] = useState(params?.tab || activeConv?.mode || 'Bimbing');
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [quickReplies, setQuickReplies] = useState([
    'Beri petunjuk langkah 1',
    'Jelaskan konsepnya',
    'Contoh soal',
  ]);
  const scrollRef = useRef(null);
  const sentInitialRef = useRef(false);

  const tabs = ['Bimbing', 'Konsep', 'Latihan', 'Review'];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, typing]);

  const sendMessage = async (text, forceConvId = activeConv?.id || null) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    setDraft('');
    setTyping(true);
    try {
      const res = await sendAiMessage({
        conversationId: forceConvId,
        text: clean,
        mode: tab,
      });
      if (res?.suggestions?.length) {
        setQuickReplies(res.suggestions);
      }
    } finally {
      setTyping(false);
    }
  };

  useEffect(() => {
    if (params?.initial && !sentInitialRef.current) {
      sentInitialRef.current = true;
      sendMessage(params.initial, params.forceNew ? null : activeConv?.id || null);
    }
  }, [params?.initial]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    if (activeConv) changeConversationMode(activeConv.id, nextTab);
  };

  return (
    <div className="screen" style={{ background: 'var(--orange-50)' }}>
      {/* White header */}
      <div style={{ background: '#fff', padding: '16px 16px 12px', borderBottom: '1px solid rgba(238,94,20,0.08)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <BackButton onClick={() => onBack('ai-home')} />
          <div style={{ textAlign: 'center', maxWidth: 230 }}>
            <div style={{ fontSize: 14, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {activeConv ? activeConv.title : 'Tanya AI'}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>
              Sisa {profile.aiPoints ?? 200} poin belajar
            </div>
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
                onClick={() => handleTabChange(t)}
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
        {messages.length === 0 && !typing && (
          <div className="card" style={{ textAlign: 'center', margin: 'auto 0', padding: '20px 14px', fontSize: 11.5, color: 'var(--muted)' }}>
            Ketik soal atau konsep yang ingin kamu tanyakan di bawah untuk memulai sesi <strong>{tab}</strong>.
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((m) => {
            const isUser = m.role === 'user';
            const hasImg = Boolean(m.imageUrl);
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                style={{
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  gap: 8,
                }}
              >
                {!isUser && (
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      background: 'var(--grad-orb)',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      marginBottom: 2,
                      boxShadow: '0 4px 10px rgba(225, 86, 12, 0.28)',
                    }}
                  >
                    <SparkleIcon size={14} />
                  </div>
                )}
                <div
                  style={{
                    width: hasImg ? 236 : 'auto',
                    maxWidth: '78%',
                    padding: hasImg ? 8 : isUser ? '10px 14px' : '11px 14px',
                    borderRadius: isUser ? '18px 18px 5px 18px' : '18px 18px 18px 5px',
                    background: isUser ? 'var(--grad-btn)' : '#fff',
                    color: isUser ? '#fff' : 'var(--ink)',
                    border: isUser ? '1px solid rgba(255,255,255,0.18)' : '1px solid rgba(238, 94, 20, 0.13)',
                    fontSize: 12,
                    lineHeight: 1.45,
                    fontWeight: isUser ? 700 : 600,
                    boxShadow: isUser
                      ? '0 10px 22px -4px rgba(225, 86, 12, 0.36), 0 3px 8px -2px rgba(72, 36, 17, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.22)'
                      : '0 9px 22px -4px rgba(72, 36, 17, 0.12), 0 3px 7px -2px rgba(72, 36, 17, 0.06)',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {m.step && (
                    <span className="tag-pill peach" style={{ marginBottom: 6, fontSize: 10 }}>
                      {m.step}
                    </span>
                  )}
                  {hasImg && (
                    <div
                      style={{
                        width: '100%',
                        aspectRatio: '16 / 11',
                        borderRadius: 11,
                        overflow: 'hidden',
                        background: 'rgba(0,0,0,0.14)',
                        border: isUser ? '1.5px solid rgba(255,255,255,0.26)' : '1px solid var(--line)',
                        boxShadow: '0 4px 10px rgba(0,0,0,0.14)',
                      }}
                    >
                      <img
                        src={m.imageUrl}
                        alt="Soal"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    </div>
                  )}
                  {m.text && (
                    <div style={hasImg ? { padding: '7px 3px 2px', wordBreak: 'break-word' } : undefined}>
                      {m.text}
                    </div>
                  )}
                </div>
                {isUser && (
                  <div
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: '50%',
                      background: 'var(--orange-150)',
                      color: 'var(--orange-600)',
                      fontSize: 10.5,
                      fontWeight: 800,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                      marginBottom: 2,
                      boxShadow: '0 3px 8px rgba(72, 36, 17, 0.08)',
                    }}
                  >
                    {(profile.name || 'R').charAt(0).toUpperCase()}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {typing && (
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
              AI sedang menyusun bimbingan...
            </span>
          </motion.div>
        )}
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
              disabled={typing}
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
            placeholder="Tulis jawabanmu atau pertanyaan..."
            style={{ flex: 1, border: 0, background: 'transparent', fontSize: 12, outline: 'none', color: 'var(--ink)' }}
          />
          <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--orange-500)', display: 'grid', placeItems: 'center' }} aria-label="Foto soal">
            <Camera size={18} />
          </button>
          <motion.button
            type="submit"
            whileTap={{ scale: 0.9 }}
            disabled={typing}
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
  const [imageUrl, setImageUrl] = useState(null);
  const [title, setTitle] = useState('');
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      setImageUrl(url);
      if (!title.trim()) setTitle(file.name.replace(/\.[^.]+$/, ''));
      onToast('Gambar soal dimuat!');
    } catch (err) {
      onToast(err.message);
    }
  };

  const handleSave = async () => {
    if (!imageUrl && !title.trim()) {
      fileRef.current?.click();
      return;
    }
    setFlash(true);
    const cleanTitle = title.trim() || 'Foto Soal Tugas';
    const detectedSubject = inferSubjectFromText(cleanTitle);
    if (onAddTask) {
      try {
        await onAddTask({
          title: cleanTitle,
          subject: detectedSubject,
          desc: 'Diunggah dari Foto Tugas Mobile.',
          progress: 10,
          imageUrl,
          target: 'chat',
        });
      } catch {
        // ignore offline errors
      }
    }
    setTimeout(() => {
      setFlash(false);
      onToast('Tugas disimpan & dibuka di Tanya AI!');
      onNavigate('chat', {
        params: {
          initial: `Bimbing aku mengerjakan soal ini: ${cleanTitle}`,
          forceNew: true,
        },
      });
    }, 340);
  };

  return (
    <div className="screen" style={{ background: '#17120E', overflow: 'hidden' }}>
      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFile} />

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
          <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--ink)' }}>Foto &amp; Input Tugas</div>
          <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>Unggah foto atau ketik judul soalmu</div>
        </div>
        <div style={{ width: 34 }} />
      </div>

      <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '18px 22px', gap: 14 }}>
        <div style={{ position: 'relative', width: '100%', maxWidth: 310, height: 240, display: 'grid', placeItems: 'center' }}>
          {[
            { top: 0, left: 0, borderTop: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderTopLeftRadius: 14 },
            { top: 0, right: 0, borderTop: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderTopRightRadius: 14 },
            { bottom: 0, left: 0, borderBottom: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderBottomLeftRadius: 14 },
            { bottom: 0, right: 0, borderBottom: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderBottomRightRadius: 14 },
          ].map((s, idx) => (
            <span key={idx} style={{ position: 'absolute', width: 28, height: 28, ...s }} />
          ))}

          {imageUrl ? (
            <div style={{ position: 'relative', width: '86%', height: '84%', background: '#fff', borderRadius: 18, overflow: 'hidden', display: 'grid', placeItems: 'center' }}>
              <img src={imageUrl} alt="Soal" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              <div className="scan-line" />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              style={{
                width: '86%',
                height: '82%',
                borderRadius: 18,
                border: '1.5px dashed rgba(255,232,215,0.35)',
                color: '#FFE8D7',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: 16,
              }}
            >
              <ImageIcon size={24} color="#FF7A2F" />
              <span style={{ fontSize: 12, fontWeight: 700 }}>Ketuk untuk Pilih Foto Soal</span>
            </button>
          )}
        </div>

        <div style={{ width: '100%', maxWidth: 310 }}>
          <input
            className="input-pill"
            placeholder="Tulis judul atau isi soal (opsional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ height: 40, fontSize: 12 }}
          />
        </div>
      </div>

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
            onClick={() => fileRef.current?.click()}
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
            onClick={handleSave}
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
            aria-label="Simpan tugas"
          >
            <Plus size={28} strokeWidth={2.5} />
          </motion.button>

          <button
            type="button"
            onClick={() => { setImageUrl(null); setTitle(''); }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, fontSize: 11, fontWeight: 700, color: 'var(--ink)' }}
          >
            <span className="btn-icon-circle" style={{ width: 42, height: 42, borderRadius: 14 }}>
              <RotateCcw size={18} color="#EE5E14" />
            </span>
            Reset
          </button>
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--orange-500)', letterSpacing: '0.06em' }}>
          SIMPAN &amp; BIMBING AI
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2 }}>
          Ketuk tombol tengah untuk menyimpan soal &amp; mulai diskusi
        </div>
      </div>
    </div>
  );
}
