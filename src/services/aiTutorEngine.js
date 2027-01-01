/* AI asli dipanggil lewat Edge Function `supabase/functions/ai` (token hanya di server).
   File ini hanya berisi pembantu teks dan balasan skrip untuk mode demo saat development. */

const SUBJECT_WORDS = [
  ['Fisika', 'newton|gaya|massa|percepatan|kecepatan|energi|listrik|optik|fisika|gerak|gesek|gesekan'],
  ['Biologi', 'sel|mitosis|meiosis|dna|gen|genetika|ekosistem|fotosintesis|respirasi|organ|biologi|bakteri'],
  ['Kimia', 'atom|molekul|reaksi|asam|basa|mol|periodik|ikatan|kimia|stoikiometri'],
  ['Bahasa Inggris', 'tense|tenses|grammar|english|bahasa inggris|essay|vocabulary'],
  ['Informatika', 'algoritma|python|javascript|kode|program|informatika|coding'],
];

export function inferSubjectFromText(text = '') {
  const lower = text.toLowerCase();
  const hit = SUBJECT_WORDS.find(([, words]) => new RegExp(`\\b(${words})\\b`).test(lower));
  return hit ? hit[0] : 'Matematika';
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

/** Balasan skrip untuk mode demo (development tanpa Supabase). */
export function generateDemoReply({ userText, mode = 'Bimbing', history = [], profile, hasImage }) {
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
