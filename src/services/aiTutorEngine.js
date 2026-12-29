const GEMINI_KEY = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();

export const isGeminiConfigured = Boolean(GEMINI_KEY);

const MODE_INSTRUCTIONS = {
  Bimbing:
    'Gunakan metode Sokratik bertahap: JANGAN langsung memberikan jawaban akhir. Pandu pelajar langkah demi langkah, validasi langkah mereka, dan akhiri dengan satu pertanyaan pemantik untuk langkah berikutnya.',
  Konsep:
    'Jelaskan konsep inti secara ringkas, jelas, terstruktur (definisi singkat, rumus/prinsip utama, dan 1 contoh sederhana), lalu tanyakan bagian mana yang ingin diperdalam.',
  Latihan:
    'Berikan 1 soal latihan yang setara dengan topik pelajar atau periksa jawaban latihan mereka secara bertahap dengan umpan balik konstruktif.',
  Review:
    'Rangkum poin-poin penting dari percakapan ini menjadi 2-3 poin kunci yang mudah diingat sebelum ujian.',
};

export function inferSubjectFromText(text = '') {
  const lower = text.toLowerCase();
  if (/newton|gaya|massa|percepatan|kecepatan|energi|listrik|optik|fisika|gerak|gesek/.test(lower)) {
    return 'Fisika';
  }
  if (/sel|mitosis|meiosis|dna|gen|ekosistem|fotosintesis|respirasi|organ|biologi|bakteri/.test(lower)) {
    return 'Biologi';
  }
  if (/atom|molekul|reaksi|asam|basa|mol|periodik|ikatan|kimia|stoikiometri/.test(lower)) {
    return 'Kimia';
  }
  if (/tense|grammar|english|bahasa inggris|essay|vocabulary/.test(lower)) {
    return 'Bahasa Inggris';
  }
  if (/algoritma|python|javascript|kode|program|informatika|coding/.test(lower)) {
    return 'Informatika';
  }
  return 'Matematika';
}

export function buildConversationTitle(text = '', mode = 'Bimbing') {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return `Sesi ${mode} Baru`;
  return clean.length > 38 ? `${clean.slice(0, 38)}...` : clean;
}

/** Try parsing simple linear equation ax + b = c or ax - b = c */
function parseLinearEquation(str = '') {
  const normalized = str.replace(/\s+/g, '').replace(/−/g, '-');
  const match = normalized.match(/(-?\d*)x([+-]\d+)=(-?\d+)/i);
  if (!match) return null;
  const aRaw = match[1];
  const a = aRaw === '' || aRaw === '+' ? 1 : aRaw === '-' ? -1 : Number(aRaw);
  const b = Number(match[2]);
  const c = Number(match[3]);
  if (!a || Number.isNaN(b) || Number.isNaN(c)) return null;
  const rhsAfterB = c - b;
  const x = rhsAfterB / a;
  return { a, b, c, rhsAfterB, x, raw: `${a === 1 ? '' : a}x ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`} = ${c}` };
}

/** Smart Local Socratic Responder when VITE_GEMINI_API_KEY is not configured */
function generateLocalSocraticReply({ userText, mode = 'Bimbing', history = [], profile, hasImage }) {
  const clean = userText.trim();
  const lower = clean.toLowerCase();
  const aiCount = history.filter((m) => m.role === 'ai').length;

  // Check if there is an active linear equation in current message or earlier in thread
  let eq = parseLinearEquation(clean);
  if (!eq) {
    for (let i = history.length - 1; i >= 0; i--) {
      eq = parseLinearEquation(history[i].content || history[i].text || '');
      if (eq) break;
    }
  }

  if (hasImage && !clean) {
    return {
      stepLabel: 'Analisis Gambar',
      content:
        'Gambar soalmu sudah diterima! Tuliskan bagian soal atau langkah mana yang paling membuatmu bingung supaya kita bisa membedahnya bertahap.',
      suggestions: ['Jelaskan konsep dasarnya', 'Beri petunjuk langkah 1', 'Buat contoh serupa'],
    };
  }

  if (mode === 'Konsep') {
    const subj = inferSubjectFromText(clean);
    return {
      stepLabel: `Konsep ${subj}`,
      content: eq
        ? `Pada Persamaan Linear Satu Variabel seperti ${eq.raw}, prinsip utamanya adalah Kesetaraan Kedua Ruas: setiap operasi penjumlahan, pengurangan, perkalian, atau pembagian di ruas kiri wajib dilakukan sama persis di ruas kanan agar nilai x tetap seimbang. Mau kita coba terapkan ke langkah pertama?`
        : `Mari pahami konsep "${clean}" di ${subj}: fokuslah pada hubungan antar variabel/prinsip dasarnya terlebih dahulu, lalu uji pada contoh sederhana. Bagian mana dari "${clean}" yang ingin kamu lihat contoh pembahasannya?`,
      suggestions: ['Berikan contoh soal sederhana', 'Bagaimana langkah awalnya?', 'Lanjut latihan soal'],
    };
  }

  if (mode === 'Latihan') {
    return {
      stepLabel: 'Soal Latihan',
      content:
        'Coba kerjakan soal latihan ini secara bertahap: Tentukan nilai x dari persamaan 4x + 5 = 25. Langkah pertama apa yang akan kamu lakukan untuk menghilangkan +5 di ruas kiri?',
      suggestions: ['Kurangi kedua ruas dengan 5', '4x = 20, lalu x = 5', 'Beri petunjuk'],
    };
  }

  if (mode === 'Review') {
    return {
      stepLabel: 'Ringkasan Review',
      content:
        'Ringkasan poin kunci sesi ini:\n1. Identifikasi apa yang diketahui dan apa yang ditanyakan pada soal.\n2. Isolasi variabel langkah demi langkah dengan operasi kebalikan (invers) di kedua ruas.\n3. Selalu substitusi kembali hasil akhirmu ke soal awal untuk memastikan kebenarannya.',
      suggestions: ['Beri 1 kuis cepat', 'Kembali ke mode Bimbing', 'Saya sudah paham!'],
    };
  }

  // Mode: Bimbing (Socratic step-by-step)
  if (eq) {
    const opWord = eq.b > 0 ? `mengurangi kedua ruas dengan ${eq.b}` : `menambah kedua ruas dengan ${Math.abs(eq.b)}`;
    // Did user already state final x?
    const userXMatch = clean.replace(/\s+/g, '').match(/x=(-?\d+(\.\d+)?)/i);
    if (userXMatch) {
      const guessed = Number(userXMatch[1]);
      if (Math.abs(guessed - eq.x) < 1e-6) {
        return {
          stepLabel: 'Pemahaman Tuntas!',
          content: `Tepat sekali, ${profile?.name || 'Pelajar'}! Nilai x = ${eq.x}. Kalau kita cek kembali ke persamaan awal (${eq.raw}), ruas kiri bernilai ${eq.c} — sama persis dengan ruas kanan. Mau coba latihan soal serupa?`,
          suggestions: ['Beri soal latihan serupa', 'Rangkum konsepnya', 'Terima kasih!'],
        };
      }
      return {
        stepLabel: 'Cek Kembali',
        content: `Hampir! Kalau x = ${guessed} dimasukkan ke ${eq.raw}, hasilnya belum sama dengan ${eq.c}. Ingat bahwa setelah ${opWord}, kita mendapat ${eq.a}x = ${eq.rhsAfterB}. Berapa ${eq.rhsAfterB} dibagi ${eq.a}?`,
        suggestions: [`x = ${eq.x}`, 'Ulangi dari langkah 1', 'Beri petunjuk'],
      };
    }

    if (lower.includes('petunjuk')) {
      return {
        stepLabel: 'Petunjuk Sokratik',
        content: `Perhatikan konstanta ${eq.b >= 0 ? `+${eq.b}` : eq.b} di ruas kiri pada ${eq.raw}. Supaya suku ${eq.a}x sendirian, coba lakukan operasi kebalikannya yaitu ${opWord}. Berapa nilai ruas kanan setelah itu?`,
        suggestions: [`${eq.a}x = ${eq.rhsAfterB}`, `Bagi kedua ruas dengan ${eq.a}`, `x = ${eq.x}`],
      };
    }

    if (clean.includes(String(eq.rhsAfterB)) || lower.includes('kurang') || lower.includes('tambah')) {
      return {
        stepLabel: 'Langkah 2',
        content: `Betul! Setelah ${opWord}, sekarang persamaannya menjadi ${eq.a}x = ${eq.rhsAfterB}. Langkah terakhir: operasi apa yang harus dilakukan agar koefisien ${eq.a} di depan x menjadi 1?`,
        suggestions: [`Bagi kedua ruas dengan ${eq.a}`, `x = ${eq.x}`, 'Beri petunjuk'],
      };
    }

    if (lower.includes('bagi')) {
      return {
        stepLabel: 'Langkah 3',
        content: `Tepat! Kedua ruas dibagi ${eq.a}, sehingga x = ${eq.rhsAfterB} ÷ ${eq.a}. Jadi berapa nilai akhir x?`,
        suggestions: [`x = ${eq.x}`, 'Cek substitusi ke soal awal'],
      };
    }

    return {
      stepLabel: 'Langkah 1',
      content: `Yuk kita pecahkan ${eq.raw} secara bertahap! Supaya suku ${eq.a === 1 ? 'x' : `${eq.a}x`} sendirian di ruas kiri, operasi apa yang perlu kita lakukan untuk menghilangkan ${eq.b >= 0 ? `+${eq.b}` : eq.b}?`,
      suggestions: [
        eq.b > 0 ? `Kurangi ${eq.b} di kedua ruas` : `Tambah ${Math.abs(eq.b)} di kedua ruas`,
        'Beri petunjuk',
        'Jelaskan konsepnya dulu',
      ],
    };
  }

  // Generic Socratic guidance for non-linear / science / open questions
  if (lower.includes('petunjuk')) {
    return {
      stepLabel: 'Petunjuk Bertahap',
      content:
        'Coba pecah masalahnya menjadi dua bagian: (1) tuliskan besaran/informasi apa saja yang sudah diketahui di soal, lalu (2) hubungan atau rumus dasar apa yang menghubungkan informasi tersebut dengan yang ditanyakan?',
      suggestions: ['Ini yang diketahui di soal...', 'Jelaskan konsep intinya', 'Beri contoh sederhana'],
    };
  }

  return {
    stepLabel: `Langkah ${aiCount + 1}`,
    content: `Pertanyaan bagus tentang "${clean}"! Sesuai gaya belajar ${profile?.aiStyle || 'Bertahap (Sokratik)'}, menurutmu informasi atau konsep dasar apa yang paling pertama perlu kita identifikasi dari topik ini?`,
    suggestions: ['Beri petunjuk awal', 'Jelaskan ringkasan konsepnya', 'Berikan contoh soal'],
  };
}

/**
 * Generates an AI Tutor reply using Gemini 2.5 Flash if VITE_GEMINI_API_KEY is set,
 * otherwise falls back smoothly to the built-in Socratic responder.
 */
export async function generateAiTutorReply({
  userText,
  imageDataUrl = null,
  mode = 'Bimbing',
  history = [],
  profile = {},
}) {
  if (!isGeminiConfigured) {
    await new Promise((r) => setTimeout(r, 650));
    return generateLocalSocraticReply({
      userText,
      mode,
      history,
      profile,
      hasImage: Boolean(imageDataUrl),
    });
  }

  try {
    const systemPrompt = [
      `Kamu adalah Lentera AI Tutor, pendamping belajar Bahasa Indonesia untuk pelajar ${profile.level || 'SMA'} (${profile.kelas || 'Kelas 11'}).`,
      `Gaya belajar pelajar: ${profile.aiStyle || 'Bertahap (Sokratik)'}.`,
      `Mode aktif saat ini: ${mode}. ${MODE_INSTRUCTIONS[mode] || MODE_INSTRUCTIONS.Bimbing}`,
      'Jawab dalam Bahasa Indonesia yang hangat, ringkas (maksimal 3-4 kalimat per balasan), dan mudah dipahami pelajar.',
    ].join('\n');

    const contents = history.slice(-8).map((m) => ({
      role: m.role === 'ai' ? 'model' : 'user',
      parts: [{ text: m.content || m.text || '' }],
    }));

    const currentParts = [];
    if (imageDataUrl && imageDataUrl.startsWith('data:image/')) {
      const [meta, b64] = imageDataUrl.split(',');
      const mimeMatch = meta.match(/data:(image\/[a-zA-Z0-9.+-]+);base64/);
      if (mimeMatch && b64) {
        currentParts.push({
          inline_data: {
            mime_type: mimeMatch[1],
            data: b64,
          },
        });
      }
    }
    currentParts.push({
      text: userText.trim() || 'Tolong baca gambar soal ini dan bimbing aku langkah pertamanya.',
    });
    contents.push({ role: 'user', parts: currentParts });

    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.5, maxOutputTokens: 450 },
        }),
      }
    );

    if (!resp.ok) {
      throw new Error(`Gemini HTTP ${resp.status}`);
    }
    const json = await resp.json();
    const replyText =
      json?.candidates?.[0]?.content?.parts?.map((p) => p.text).join('\n').trim() ||
      'Mari kita bahas langkah pertamanya bersama-sama!';

    return {
      stepLabel: `AI • ${mode}`,
      content: replyText,
      suggestions: ['Beri petunjuk berikutnya', 'Jelaskan lebih sederhana', 'Coba soal latihan'],
    };
  } catch (err) {
    console.warn('Gemini fallback ke Socratic lokal:', err);
    return generateLocalSocraticReply({
      userText,
      mode,
      history,
      profile,
      hasImage: Boolean(imageDataUrl),
    });
  }
}
