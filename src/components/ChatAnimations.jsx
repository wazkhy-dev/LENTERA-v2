import React, { forwardRef, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { SparkleIcon } from './ui.jsx';

// Menyimpan ID pesan AI yang sudah selesai animasi mengetik agar tidak berulang saat pindah tab
const completedTypedIds = new Set();

/**
 * Pembungkus animasi pop-out dari bawah ke atas untuk setiap bubble chat (User & AI).
 */
export const ChatBubbleRow = forwardRef(function ChatBubbleRow(
  { isUser, isFresh = false, index = 0, gap = 10, children },
  ref
) {
  const staggerDelay = isFresh ? 0 : Math.min(index * 0.05, 0.3);

  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 32, scale: 0.88 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 14, scale: 0.94, transition: { duration: 0.16, ease: 'easeIn' } }}
      transition={{
        type: 'spring',
        stiffness: 410,
        damping: 25,
        mass: 0.85,
        delay: staggerDelay,
        opacity: { duration: 0.22, delay: staggerDelay },
      }}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        alignItems: 'flex-end',
        gap,
        transformOrigin: isUser ? '100% 100%' : '0% 100%',
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </motion.div>
  );
});

/**
 * Efek mengetik (typewriter / streaming) dengan kursor berkedip untuk balasan baru dari AI.
 */
export function TypewriterText({ messageId, text, animate = false, onProgress, style }) {
  const fullText = String(text || '');
  const shouldAnimate = Boolean(animate && fullText && !completedTypedIds.has(messageId));
  const [charCount, setCharCount] = useState(() => (shouldAnimate ? 0 : fullText.length));
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);

  useEffect(() => {
    if (!shouldAnimate) return undefined;

    // Kecepatan adaptif: selesai dalam ~1.2 - 2.1 detik tergantung panjang kalimat
    const stepSize = fullText.length > 260 ? 4 : fullText.length > 130 ? 3 : 2;
    const intervalMs = 18;
    let current = 0;
    let tick = 0;

    const timer = setInterval(() => {
      current = Math.min(fullText.length, current + stepSize);
      tick += 1;
      setCharCount(current);
      if (tick % 3 === 0 || current >= fullText.length) {
        onProgressRef.current?.();
      }
      if (current >= fullText.length) {
        completedTypedIds.add(messageId);
        clearInterval(timer);
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [fullText, messageId, shouldAnimate]);

  const isTypingNow = shouldAnimate && charCount < fullText.length;
  const visibleText = isTypingNow ? fullText.slice(0, charCount) : fullText;

  const handleSkip = () => {
    if (isTypingNow) {
      completedTypedIds.add(messageId);
      setCharCount(fullText.length);
      onProgressRef.current?.();
    }
  };

  return (
    <div
      onClick={handleSkip}
      title={isTypingNow ? 'Klik untuk tampilkan seluruh teks' : undefined}
      style={{
        ...style,
        cursor: isTypingNow ? 'pointer' : 'inherit',
      }}
    >
      {visibleText}
      {isTypingNow && <span className="chat-typing-caret" aria-hidden="true" />}
    </div>
  );
}

/**
 * Bubble indikator "AI sedang mengetik..." yang pop-out dari bawah ke atas sejajar avatar AI.
 */
export const AiTypingBubble = forwardRef(function AiTypingBubble(
  { mode = 'Bimbing', compact = false },
  ref
) {
  const avatarSize = compact ? 28 : 32;

  return (
    <motion.div
      ref={ref}
      layout="position"
      initial={{ opacity: 0, y: 28, scale: 0.86 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.9, transition: { duration: 0.15, ease: 'easeOut' } }}
      transition={{
        type: 'spring',
        stiffness: 420,
        damping: 25,
        mass: 0.8,
      }}
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'flex-start',
        gap: compact ? 8 : 10,
        transformOrigin: '0% 100%',
      }}
    >
      <div
        className="chat-ai-orb-pulse"
        style={{
          width: avatarSize,
          height: avatarSize,
          borderRadius: '50%',
          background: 'linear-gradient(145deg, #FF7D33 0%, #E1560C 100%)',
          color: '#fff',
          display: 'grid',
          placeItems: 'center',
          flexShrink: 0,
          marginBottom: 2,
          boxShadow: '0 6px 14px rgba(225, 86, 12, 0.32)',
        }}
      >
        <SparkleIcon size={14} />
      </div>

      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid rgba(238, 94, 20, 0.15)',
          borderRadius: compact ? '18px 18px 18px 5px' : '20px 20px 20px 6px',
          padding: compact ? '10px 13px' : '12px 16px',
          boxShadow:
            '0 10px 26px -5px rgba(72, 36, 17, 0.12), 0 3px 9px -2px rgba(72, 36, 17, 0.06)',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          transformOrigin: '0% 100%',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <span
            style={{
              display: 'inline-block',
              padding: '2.5px 8px',
              borderRadius: 999,
              background: '#FFE9D8',
              color: '#C84B09',
              fontSize: compact ? 9.5 : 10,
              fontWeight: 800,
            }}
          >
            AI • {mode}
          </span>
          <span
            className="chat-shimmer-label"
            style={{
              fontSize: compact ? 10.5 : 11.5,
              fontWeight: 700,
            }}
          >
            Sedang mengetik...
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 2 }}>
          <div className="chat-typing-dots" aria-label="AI sedang mengetik">
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>
    </motion.div>
  );
});
