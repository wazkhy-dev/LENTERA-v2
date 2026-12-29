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
  X,
} from 'lucide-react';
import { CubeWatermark, SparkleIcon } from '../../components/ui';
import { useLentera } from '../../context/LenteraContext';
import { inferSubjectFromText } from '../../services/aiTutorEngine';

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });
}

/* ============ F. DESKTOP AI TUTOR HOME ============ */
export function DesktopAiHome({ profile, onNavigate, onToast, onConfirm }) {
  const {
    isGeminiConfigured,
    conversations,
    activeConversationId,
    setActiveConversationId,
    startNewConversation,
    deleteConversation,
  } = useLentera();

  const [prompt, setPrompt] = useState('');
  const [attachedImg, setAttachedImg] = useState(null);
  const fileInputRef = useRef(null);

  const openChatWith = async ({ initialText = '', tab = 'Bimbing', convId = null, imageUrl = null } = {}) => {
    if (convId) {
      setActiveConversationId(convId);
      onNavigate('chat', { convId });
      return;
    }
    if (!initialText && !imageUrl) {
      const created = await startNewConversation({
        title: `Sesi ${tab} Baru`,
        mode: tab,
      });
      onNavigate('chat', { convId: created.id, tab });
      return;
    }
    onNavigate('chat', { initial: initialText, imageUrl, tab, forceNew: true });
  };

  const handleAttachFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setAttachedImg(dataUrl);
      onToast(`Gambar "${file.name}" siap dikirim ke AI Tutor`);
    } catch (err) {
      onToast(err.message);
    }
  };

  return (
    <div className="d-container">
      <div className="d-grid-2" style={{ gridTemplateColumns: '1.8fr 0.85fr' }}>
        {/* Center Main AI Home Card */}
        <div className="d-card" style={{ minHeight: 740, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>Lentera AI Tutor</h1>
              <span className="d-pill peach" style={{ fontSize: 11 }}>Homepage Tanya AI • Chat Baru</span>
            </div>
            <span className={`d-pill ${isGeminiConfigured ? 'mint' : 'peach'}`} style={{ fontSize: 10.5 }}>
              {isGeminiConfigured ? 'Gemini 2.5 Flash Aktif' : 'Socratic Engine Aktif'}
            </span>
          </div>

          <div style={{ textAlign: 'center', maxWidth: 540, margin: '24px auto' }}>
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
              Pilih mode belajar atau ketik soalmu di bawah untuk mulai percakapan baru yang tersimpan otomatis
            </p>

            <div className="d-grid-even" style={{ gap: 12, marginBottom: 16 }}>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                onClick={() => openChatWith({ tab: 'Bimbing' })}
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
                onClick={() => openChatWith({ tab: 'Konsep' })}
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
              {[
                { label: 'Selesaikan 3x + 6 = 24', mode: 'Bimbing' },
                { label: 'Konsep Hukum II Newton', mode: 'Konsep' },
                { label: 'Latihan Aljabar Kelas 11', mode: 'Latihan' },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => openChatWith({ initialText: chip.label, tab: chip.mode })}
                  className="d-pill"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, fontWeight: 700, marginBottom: 8 }}>
              <span>{profile.aiPoints ?? 200} Poin belajar tersisa (-5 poin/prompt)</span>
              <button type="button" onClick={() => onNavigate('upload')} style={{ color: 'var(--d-primary)' }}>
                Pindai &amp; Simpan Tugas →
              </button>
            </div>

            {attachedImg && (
              <div className="d-card-soft" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 10px', marginBottom: 8 }}>
                <img src={attachedImg} alt="Lampiran soal" style={{ width: 38, height: 38, objectFit: 'cover', borderRadius: 8 }} />
                <span style={{ fontSize: 11.5, fontWeight: 700 }}>Gambar soal terlampir</span>
                <button type="button" onClick={() => setAttachedImg(null)} aria-label="Hapus lampiran">
                  <X size={14} />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAttachFile}
            />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!prompt.trim() && !attachedImg) return;
                openChatWith({ initialText: prompt.trim(), imageUrl: attachedImg, tab: 'Bimbing' });
              }}
              className="d-card-soft"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 999, background: '#fff' }}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }}
                title="Lampirkan gambar soal"
                aria-label="Lampirkan gambar soal"
              >
                <Plus size={18} />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('upload')}
                style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }}
                title="Buka halaman Foto & Analisis Tugas"
                aria-label="Kamera"
              >
                <Camera size={17} />
              </button>
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ketik soal (misal: 2x + 5 = 17) atau tanya konsep materi..."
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

        {/* Right Real History Rail */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <h2 className="d-section-title">Riwayat Tanya AI ({conversations.length})</h2>
            <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--d-muted)' }}>
              Tersimpan di database akunmu
            </p>
          </div>
          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%', height: 40, fontSize: 12.5 }}
            onClick={() => openChatWith({ tab: 'Bimbing' })}
          >
            <Plus size={15} /> Percakapan Baru
          </button>

          {conversations.length === 0 ? (
            <div className="d-card-soft" style={{ textAlign: 'center', padding: '28px 14px', color: 'var(--d-muted)', fontSize: 12 }}>
              Belum ada riwayat percakapan. Ketik pertanyaan pertamamu di sebelah kiri!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 580, overflowY: 'auto' }}>
              {conversations.map((c) => {
                const isCurrent = c.id === activeConversationId;
                return (
                  <div
                    key={c.id}
                    className="d-card-soft"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      borderColor: isCurrent ? 'rgba(238,94,20,0.35)' : undefined,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => openChatWith({ convId: c.id })}
                      style={{ textAlign: 'left', flex: 1, minWidth: 0 }}
                    >
                      <div style={{ fontSize: 12.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>
                        {c.subject} • Mode {c.mode}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirm?.({
                          title: 'Hapus Riwayat Chat?',
                          message: `Hapus percakapan "${c.title}" beserta seluruh pesannya?`,
                          confirmLabel: 'Hapus',
                          danger: true,
                          onConfirm: async () => {
                            await deleteConversation(c.id);
                            onToast('Riwayat percakapan dihapus');
                          },
                        })
                      }
                      style={{ color: 'var(--d-danger)', padding: 4, flexShrink: 0 }}
                      aria-label="Hapus percakapan"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============ G. DESKTOP TANYA AI CHAT ============ */
export function DesktopAiChat({ params, onNavigate, onConfirm, onToast }) {
  const {
    profile,
    conversations,
    messagesByConv,
    activeConversationId,
    setActiveConversationId,
    startNewConversation,
    changeConversationMode,
    deleteConversation,
    sendAiMessage,
  } = useLentera();

  const currentConvId = params?.forceNew ? null : params?.convId || activeConversationId;
  const activeConv = conversations.find((c) => c.id === currentConvId) || null;
  const messages = activeConv ? messagesByConv[activeConv.id] || [] : [];

  const [tab, setTab] = useState(params?.tab || activeConv?.mode || 'Bimbing');
  const [draft, setDraft] = useState('');
  const [attachedImg, setAttachedImg] = useState(null);
  const [previewImg, setPreviewImg] = useState(null);
  const [typing, setTyping] = useState(false);
  const [suggestions, setSuggestions] = useState([
    'Beri petunjuk langkah 1',
    'Jelaskan konsep dasarnya',
    'Berikan contoh soal serupa',
  ]);
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const sentInitialRef = useRef(false);

  const tabs = ['Bimbing', 'Konsep', 'Latihan', 'Review'];

  useEffect(() => {
    if (activeConv?.mode) setTab(activeConv.mode);
  }, [activeConv?.id, activeConv?.mode]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages.length, typing]);

  const handleSend = async (textToSend, imgToSend = null, forceConvId = activeConv?.id || null) => {
    const clean = String(textToSend || '').trim();
    if (!clean && !imgToSend) return;
    setDraft('');
    setAttachedImg(null);
    setTyping(true);
    try {
      const res = await sendAiMessage({
        conversationId: forceConvId,
        text: clean,
        imageUrl: imgToSend,
        mode: tab,
        taskId: params?.taskId || null,
      });
      if (res?.suggestions?.length) {
        setSuggestions(res.suggestions);
      }
    } catch (err) {
      onToast?.(err.message || 'Gagal mengirim pesan ke AI Tutor');
    } finally {
      setTyping(false);
    }
  };

  useEffect(() => {
    if ((params?.initial || params?.imageUrl) && !sentInitialRef.current) {
      sentInitialRef.current = true;
      handleSend(params.initial || '', params.imageUrl || null, params.forceNew ? null : activeConv?.id || null);
    }
  }, [params?.initial, params?.imageUrl]);

  const handleSwitchMode = (nextMode) => {
    setTab(nextMode);
    if (activeConv) {
      changeConversationMode(activeConv.id, nextMode);
    }
  };

  const handleAttachFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await readFileAsDataUrl(file);
      setAttachedImg(url);
    } catch (err) {
      onToast?.(err.message);
    }
  };

  return (
    <div className="d-container">
      <div className="d-grid-2" style={{ gridTemplateColumns: '1.8fr 0.85fr' }}>
        {/* Center Active Chat */}
        <div className="d-card" style={{ height: 760, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '18px 22px 14px', borderBottom: '1px solid var(--d-line)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <button
                  type="button"
                  onClick={() => onNavigate('ai-home')}
                  style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--d-cream-soft)', display: 'grid', placeItems: 'center' }}
                  aria-label="Kembali ke Homepage AI"
                >
                  <ChevronLeft size={18} />
                </button>
                <div>
                  <h1 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>
                    {activeConv ? `Tanya AI — ${activeConv.title}` : 'Tanya AI — Percakapan Baru'}
                  </h1>
                  <div style={{ fontSize: 11.5, color: 'var(--d-muted)' }}>
                    {activeConv ? `${activeConv.subject} • ` : ''}Sisa poin belajar: {profile.aiPoints ?? 200} poin
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              {tabs.map((t) => {
                const active = tab === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleSwitchMode(t)}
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
            {messages.length === 0 && !typing && (
              <div className="d-card-soft" style={{ background: '#fff', textAlign: 'center', padding: '26px 20px', margin: 'auto 0' }}>
                <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>Mulai Sesi {tab}</div>
                <div style={{ fontSize: 12, color: 'var(--d-muted)', lineHeight: 1.5 }}>
                  Ketik soal atau konsep yang ingin kamu tanyakan di bawah, atau lampirkan gambar soalmu. Semua percakapan tersimpan otomatis.
                </div>
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((m) => {
                const isUser = m.role === 'user';
                const hasImg = Boolean(m.imageUrl);
                return (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    style={{
                      display: 'flex',
                      justifyContent: isUser ? 'flex-end' : 'flex-start',
                      gap: 10,
                      alignItems: 'flex-end',
                    }}
                  >
                    {!isUser && (
                      <div
                        className="d-brand-orb"
                        style={{
                          width: 32,
                          height: 32,
                          marginBottom: 2,
                          boxShadow: '0 6px 14px rgba(225, 86, 12, 0.28)',
                        }}
                      >
                        <SparkleIcon size={14} />
                      </div>
                    )}

                    <div
                      style={{
                        width: hasImg ? 320 : 'auto',
                        maxWidth: '72%',
                        padding: hasImg ? 10 : '13px 17px',
                        borderRadius: isUser ? '20px 20px 6px 20px' : '20px 20px 20px 6px',
                        background: isUser ? 'var(--d-grad-btn)' : '#FFFFFF',
                        color: isUser ? '#FFFFFF' : 'var(--d-ink)',
                        border: isUser ? '1px solid rgba(255, 255, 255, 0.18)' : '1px solid rgba(238, 94, 20, 0.14)',
                        fontSize: 13,
                        lineHeight: 1.55,
                        fontWeight: isUser ? 700 : 500,
                        boxShadow: isUser
                          ? '0 12px 26px -5px rgba(225, 86, 12, 0.38), 0 4px 10px -2px rgba(72, 36, 17, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.24)'
                          : '0 10px 26px -5px rgba(72, 36, 17, 0.12), 0 3px 9px -2px rgba(72, 36, 17, 0.06)',
                        whiteSpace: 'pre-line',
                      }}
                    >
                      {m.step && (
                        <div
                          style={{
                            display: 'inline-block',
                            padding: '3px 9px',
                            borderRadius: 999,
                            background: 'var(--d-peach-surface)',
                            color: 'var(--d-deep)',
                            fontSize: 10.5,
                            fontWeight: 800,
                            marginBottom: 7,
                          }}
                        >
                          {m.step}
                        </div>
                      )}

                      {hasImg && (
                        <button
                          type="button"
                          onClick={() => setPreviewImg(m.imageUrl)}
                          title="Klik untuk perbesar gambar"
                          style={{
                            display: 'block',
                            width: '100%',
                            aspectRatio: '16 / 11',
                            borderRadius: 13,
                            overflow: 'hidden',
                            background: 'rgba(0, 0, 0, 0.14)',
                            border: isUser
                              ? '1.5px solid rgba(255, 255, 255, 0.28)'
                              : '1px solid var(--d-line)',
                            boxShadow: '0 6px 14px rgba(0, 0, 0, 0.14)',
                          }}
                        >
                          <img
                            src={m.imageUrl}
                            alt="Soal terlampir"
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block',
                            }}
                          />
                        </button>
                      )}

                      {m.text && (
                        <div
                          style={
                            hasImg
                              ? { padding: '9px 4px 3px', textAlign: 'left', wordBreak: 'break-word' }
                              : undefined
                          }
                        >
                          {m.text}
                        </div>
                      )}
                    </div>

                    {isUser && (
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: 'var(--d-peach-surface)',
                          color: 'var(--d-deep)',
                          fontSize: 12,
                          fontWeight: 800,
                          display: 'grid',
                          placeItems: 'center',
                          flexShrink: 0,
                          marginBottom: 2,
                          border: '1px solid rgba(238, 94, 20, 0.2)',
                          boxShadow: '0 4px 10px rgba(72, 36, 17, 0.08)',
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
                  Lentera AI sedang menyusun bimbingan...
                </span>
              </motion.div>
            )}
          </div>

          <div style={{ padding: '12px 20px 16px', borderTop: '1px solid var(--d-line)', background: '#fff' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              {suggestions.map((q) => (
                <button key={q} type="button" onClick={() => handleSend(q)} className="d-pill" disabled={typing}>
                  {q}
                </button>
              ))}
            </div>

            {attachedImg && (
              <div className="d-card-soft" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 10px', marginBottom: 8 }}>
                <img src={attachedImg} alt="Preview" style={{ width: 32, height: 32, borderRadius: 6, objectFit: 'cover' }} />
                <span style={{ fontSize: 11, fontWeight: 700 }}>Gambar siap dikirim</span>
                <button type="button" onClick={() => setAttachedImg(null)}><X size={13} /></button>
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAttachFile} />

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(draft, attachedImg);
              }}
              className="d-card-soft"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', borderRadius: 999, background: 'var(--d-cream-soft)' }}
            >
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{ color: 'var(--d-primary)', display: 'grid', placeItems: 'center' }}
                title="Lampirkan gambar soal"
                aria-label="Foto soal"
              >
                <Camera size={17} />
              </button>
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Tulis langkah jawabanmu atau pertanyaan berikutnya..."
                style={{ flex: 1, border: 0, background: 'transparent', outline: 'none', fontSize: 13 }}
              />
              <button
                type="submit"
                disabled={typing}
                style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--d-grad-btn)', color: '#fff', display: 'grid', placeItems: 'center' }}
                aria-label="Kirim"
              >
                <Send size={15} />
              </button>
            </form>
          </div>
        </div>

        {/* Right History + Guided Learning CTA */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 760 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <h2 className="d-section-title">Riwayat Tanya AI ({conversations.length})</h2>
              <p style={{ margin: '3px 0 0', fontSize: 11.5, color: 'var(--d-muted)' }}>Klik untuk pindah percakapan</p>
            </div>
            <button
              type="button"
              className="d-btn-secondary"
              style={{ width: '100%', height: 40, fontSize: 12 }}
              onClick={async () => {
                const c = await startNewConversation({ title: `Sesi ${tab} Baru`, mode: tab });
                onNavigate('chat', { convId: c.id, tab });
              }}
            >
              <Plus size={14} /> Percakapan Baru
            </button>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 520, overflowY: 'auto' }}>
              {conversations.map((c) => {
                const isSelected = activeConv?.id === c.id;
                return (
                  <div
                    key={c.id}
                    className="d-card-soft"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      borderColor: isSelected ? 'var(--d-primary)' : undefined,
                      background: isSelected ? 'var(--d-peach-soft)' : undefined,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveConversationId(c.id);
                        onNavigate('chat', { convId: c.id });
                      }}
                      style={{ textAlign: 'left', flex: 1, minWidth: 0 }}
                    >
                      <div style={{ fontSize: 12.5, fontWeight: 800, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {c.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--d-muted)', marginTop: 2 }}>
                        {c.subject} • {c.mode}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirm?.({
                          title: 'Hapus Percakapan?',
                          message: `Hapus "${c.title}" secara permanen?`,
                          confirmLabel: 'Hapus',
                          danger: true,
                          onConfirm: async () => {
                            await deleteConversation(c.id);
                            onToast?.('Percakapan dihapus');
                          },
                        })
                      }
                      style={{ color: 'var(--d-danger)', padding: 4 }}
                      aria-label="Hapus"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <button type="button" className="d-btn-primary" style={{ width: '100%' }} onClick={() => onNavigate('guided')}>
            Buka Latihan Guided Learning
          </button>
        </div>
      </div>

      {/* Lightbox Preview Gambar Chat */}
      <AnimatePresence>
        {previewImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="d-modal-backdrop"
            onClick={() => setPreviewImg(null)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'relative',
                background: '#fff',
                padding: 12,
                borderRadius: 20,
                maxWidth: '86vw',
                maxHeight: '86vh',
                boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
              }}
            >
              <button
                type="button"
                onClick={() => setPreviewImg(null)}
                style={{
                  position: 'absolute',
                  top: -12,
                  right: -12,
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: '#2C180E',
                  color: '#fff',
                  display: 'grid',
                  placeItems: 'center',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.28)',
                }}
                aria-label="Tutup preview"
              >
                <X size={16} />
              </button>
              <img
                src={previewImg}
                alt="Preview penuh"
                style={{ maxWidth: '82vw', maxHeight: '80vh', borderRadius: 12, display: 'block', objectFit: 'contain' }}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============ H. DESKTOP UPLOAD TUGAS (+ Mulai Belajar / Tugas) ============ */
export function DesktopUpload({ onAddTask, onNavigate, onToast }) {
  const [imageUrl, setImageUrl] = useState(null);
  const [taskTitle, setTaskTitle] = useState('');
  const [problemText, setProblemText] = useState('');
  const [flash, setFlash] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => () => stopCamera(), []);

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 60);
    } catch {
      onToast('Kamera tidak tersedia atau izin ditolak. Gunakan Pilih Gambar / Unggah File.');
      fileRef.current?.click();
    }
  };

  const snapWebcam = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setFlash(true);
    setImageUrl(dataUrl);
    if (!taskTitle.trim()) setTaskTitle('Foto Soal Tugas');
    stopCamera();
    onToast('Foto soal berhasil diambil!');
    setTimeout(() => setFlash(false), 320);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setFlash(true);
      setImageUrl(dataUrl);
      const baseName = file.name.replace(/\.[^.]+$/, '');
      if (!taskTitle.trim()) setTaskTitle(baseName);
      onToast(`File "${file.name}" berhasil dimuat!`);
      setTimeout(() => setFlash(false), 320);
    } catch (err) {
      onToast(err.message);
    }
  };

  const hasContent = Boolean(imageUrl || taskTitle.trim() || problemText.trim());

  const handleSaveAndAnalyze = async (goToChat = false) => {
    if (!hasContent) {
      onToast('Unggah foto soal atau tulis judul/isi soal terlebih dahulu.');
      return;
    }
    setSaving(true);
    try {
      const detectedSubject = inferSubjectFromText(`${taskTitle} ${problemText}`);
      const finalTitle = taskTitle.trim() || `Foto Soal ${detectedSubject}`;
      const finalDesc = problemText.trim() || 'Soal diunggah melalui Foto & Analisis Tugas.';
      const created = await onAddTask({
        title: finalTitle,
        subject: detectedSubject,
        desc: finalDesc,
        progress: 10,
        imageUrl,
        target: goToChat ? 'chat' : 'analysis',
      });
      onToast('Tugas berhasil disimpan ke My Tasks!');
      if (goToChat) {
        onNavigate('chat', {
          taskId: created?.id,
          initial: problemText.trim() || `Bimbing aku mengerjakan soal ini: ${finalTitle}`,
          imageUrl,
          forceNew: true,
        });
      } else {
        onNavigate('analysis', {
          task: created,
          problemText: problemText.trim() || finalTitle,
          subject: detectedSubject,
          imageUrl,
        });
      }
    } catch (err) {
      onToast(err.message || 'Gagal menyimpan tugas');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">MULAI BELAJAR • UNGGAH &amp; INPUT TUGAS</div>
          <h1 className="d-hero-title">Foto &amp; Upload Tugas</h1>
          <p className="d-hero-sub">Unggah gambar soal dari perangkatmu, gunakan kamera, atau ketik soal langsung untuk disimpan ke My Tasks &amp; dibimbing AI</p>
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleFileChange} />

      <div className="d-grid-2">
        {/* Left Camera / Image Dropzone */}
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
            {cameraActive ? 'Arahkan kamera ke kertas soal lalu klik tombol kamera' : 'Unggah gambar soal atau aktifkan kamera'}
          </div>

          <div style={{ position: 'relative', maxWidth: 430, width: '100%', height: 300, margin: '18px auto', display: 'grid', placeItems: 'center' }}>
            {[
              { top: 0, left: 0, borderTop: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderTopLeftRadius: 14 },
              { top: 0, right: 0, borderTop: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderTopRightRadius: 14 },
              { bottom: 0, left: 0, borderBottom: '3px solid #EE5E14', borderLeft: '3px solid #EE5E14', borderBottomLeftRadius: 14 },
              { bottom: 0, right: 0, borderBottom: '3px solid #EE5E14', borderRight: '3px solid #EE5E14', borderBottomRightRadius: 14 },
            ].map((s, idx) => (
              <span key={idx} style={{ position: 'absolute', width: 32, height: 32, ...s }} />
            ))}

            {cameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '88%', height: '86%', objectFit: 'cover', borderRadius: 16 }}
              />
            ) : imageUrl ? (
              <div style={{ position: 'relative', width: '88%', height: '86%', borderRadius: 16, overflow: 'hidden', background: '#fff', display: 'grid', placeItems: 'center' }}>
                <img src={imageUrl} alt="Preview soal" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                <div className="d-scan-line" />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{
                  width: '86%',
                  height: '82%',
                  borderRadius: 18,
                  border: '1.5px dashed rgba(255, 232, 215, 0.35)',
                  background: 'rgba(255, 255, 255, 0.05)',
                  color: '#FFE8D7',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  padding: 20,
                }}
              >
                <Upload size={28} color="#FF7A2F" />
                <div style={{ fontSize: 13.5, fontWeight: 800 }}>Klik untuk Pilih Gambar Soal</div>
                <div style={{ fontSize: 11.5, opacity: 0.7 }}>Mendukung JPG, PNG, WebP — atau ketik soal di panel kanan</div>
              </button>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
            <button type="button" className="d-btn-white" onClick={() => fileRef.current?.click()}>
              <ImageIcon size={15} /> Pilih Galeri
            </button>
            <motion.button
              type="button"
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => (cameraActive ? snapWebcam() : startWebcam())}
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
              aria-label="Kamera"
              title={cameraActive ? 'Ambil Foto' : 'Buka Kamera'}
            >
              <Camera size={22} />
            </motion.button>
            {cameraActive ? (
              <button type="button" className="d-btn-white" onClick={stopCamera}>
                Tutup Kamera
              </button>
            ) : (
              <button type="button" className="d-btn-white" onClick={() => fileRef.current?.click()}>
                <Upload size={15} /> Unggah File
              </button>
            )}
          </div>
        </div>

        {/* Right Form & Preview Card */}
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="d-section-title">Detail &amp; Isi Tugas</h2>
            <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
              Lengkapi judul atau ketik teks soal agar siap disimpan ke My Tasks &amp; dibimbing AI
            </p>
          </div>

          <div>
            <label className="d-label" htmlFor="up-title">Judul Tugas</label>
            <input
              id="up-title"
              className="d-input"
              placeholder="Contoh: PR Aljabar Bab 2"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
            />
          </div>

          <div>
            <label className="d-label" htmlFor="up-text">Teks Soal / Catatan (Opsional jika sudah unggah foto)</label>
            <textarea
              id="up-text"
              rows={4}
              className="d-textarea"
              placeholder="Contoh: Tentukan nilai x dari 2x + 5 = 17 beserta langkahnya..."
              value={problemText}
              onChange={(e) => setProblemText(e.target.value)}
            />
          </div>

          {imageUrl && (
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="d-btn-secondary" style={{ flex: 1 }} onClick={() => fileRef.current?.click()}>
                <RotateCcw size={14} /> Ganti Gambar
              </button>
              <button
                type="button"
                className="d-btn-secondary"
                style={{ flex: 1, background: 'var(--d-danger-bg)', color: 'var(--d-danger)', borderColor: 'transparent' }}
                onClick={() => setImageUrl(null)}
              >
                <Trash2 size={14} /> Hapus Gambar
              </button>
            </div>
          )}

          <div className="d-card-peach" style={{ fontSize: 12, lineHeight: 1.5 }}>
            <div style={{ fontWeight: 800, color: 'var(--d-deep)', marginBottom: 2 }}>Tersimpan Otomatis ke Database:</div>
            Tugas ini langsung masuk ke halaman <strong>My Tasks</strong> milikmu dan siap dibahas di Lentera AI Tutor.
          </div>

          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%' }}
            disabled={!hasContent || saving}
            onClick={() => handleSaveAndAnalyze(true)}
          >
            {saving ? 'Menyimpan...' : 'Simpan Tugas & Bahas di Lentera AI Tutor'} <ArrowRight size={15} />
          </button>

          <button
            type="button"
            className="d-btn-secondary"
            style={{ width: '100%' }}
            disabled={!hasContent || saving}
            onClick={() => handleSaveAndAnalyze(false)}
          >
            Simpan &amp; Lihat Pemetaan Konsep Soal
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============ I. DESKTOP AI TASK ANALYSIS ============ */
export function DesktopAnalysis({ params, onNavigate }) {
  const subject = params?.subject || params?.task?.subject || 'Matematika';
  const problemText = params?.problemText || params?.task?.title || 'Belum ada soal dipilih';
  const imageUrl = params?.imageUrl || params?.task?.imageUrl || null;

  const concepts = [
    { num: '1', title: 'Identifikasi Informasi Soal', desc: 'Tentukan variabel/besaran yang diketahui serta apa yang ditanyakan pada soal.' },
    { num: '2', title: 'Prinsip & Operasi Bertahap', desc: 'Gunakan aturan dasar konsep secara seimbang langkah demi langkah tanpa melompati proses.' },
    { num: '3', title: 'Verifikasi Jawaban Akhir', desc: 'Substitusikan atau periksa kembali hasil akhirmu terhadap kondisi soal semula.' },
  ];

  return (
    <div className="d-container">
      <div className="d-hero">
        <CubeWatermark size={82} className="d-cube-float" style={{ right: 24, top: -6, opacity: 0.24 }} />
        <div>
          <div className="d-hero-eyebrow">AI TASK ANALYSIS • PEMETAAN KONSEP</div>
          <h1 className="d-hero-title">Hasil Analisis Soal AI</h1>
          <p className="d-hero-sub">Identifikasi mata pelajaran, pembacaan soal, dan konsep prasyarat sebelum mulai belajar</p>
        </div>
      </div>

      <div className="d-grid-even">
        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <h2 className="d-section-title" style={{ marginBottom: 10 }}>1. Identifikasi Mata Pelajaran</h2>
            <div style={{ display: 'flex', gap: 8 }}>
              <span className="d-pill active">{subject}</span>
              <span className="d-pill peach">Tersimpan di My Tasks</span>
            </div>
          </div>

          <div>
            <h2 className="d-section-title" style={{ marginBottom: 8 }}>2. Soal yang Dianalisis</h2>
            <div className="d-card-soft" style={{ padding: 18 }}>
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt="Gambar tugas"
                  style={{ maxWidth: '100%', maxHeight: 200, borderRadius: 12, marginBottom: 12, display: 'block', marginInline: 'auto' }}
                />
              )}
              <div style={{ background: 'var(--d-peach-surface)', borderRadius: 14, padding: '18px 14px', textAlign: 'center', fontSize: 18, fontWeight: 800 }}>
                {problemText}
              </div>
            </div>
          </div>

          <div className="d-card-peach" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="d-brand-orb" style={{ width: 36, height: 36 }}>
              <SparkleIcon size={16} />
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--d-deep)' }}>Tugas Tercatat di Database</div>
              <div style={{ fontSize: 11.5, color: 'var(--d-ink-2)' }}>
                Kamu bisa langsung mendiskusikan soal ini bersama Lentera AI Tutor atau melatihnya di Guided Learning.
              </div>
            </div>
          </div>
        </div>

        <div className="d-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="d-section-title">3. Langkah &amp; Konsep yang Dibutuhkan</h2>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--d-muted)' }}>
              Pahami 3 kerangka berpikir ini sebelum mengerjakan langkah demi langkah:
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

          <button
            type="button"
            className="d-btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            onClick={() =>
              onNavigate('chat', {
                taskId: params?.task?.id,
                initial: `Bimbing aku langkah demi langkah untuk soal ${subject}: ${problemText}`,
                imageUrl,
                forceNew: true,
              })
            }
          >
            Diskusikan Soal Ini di Tanya AI Chat <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="d-btn-secondary"
            style={{ width: '100%' }}
            onClick={() => onNavigate('tasks')}
          >
            Lihat di Halaman My Tasks
          </button>
        </div>
      </div>
    </div>
  );
}
