export const SCREEN_LIST = [
  { id: 'login', code: 'A', label: 'Login', group: 'Onboarding' },
  { id: 'onboarding', code: 'B', label: 'Kenalan', group: 'Onboarding' },
  { id: 'dashboard', code: 'C', label: 'Beranda', group: 'Utama' },
  { id: 'calendar', code: 'D', label: 'Kalender', group: 'Utama' },
  { id: 'reminder', code: 'E', label: 'Buat Pengingat', group: 'Utama' },
  { id: 'ai-home', code: 'F', label: 'AI Tutor', group: 'AI & Tugas' },
  { id: 'chat', code: 'G', label: 'Tanya AI', group: 'AI & Tugas' },
  { id: 'upload', code: 'H', label: 'Foto Tugas', group: 'AI & Tugas' },
  { id: 'analysis', code: 'I', label: 'Pemetaan Soal', group: 'Belajar' },
  { id: 'guided', code: 'J', label: 'Mulai Kerjakan', group: 'Belajar' },
  { id: 'focus', code: 'K', label: 'Mode Fokus', group: 'Belajar' },
  { id: 'evaluation', code: 'L', label: 'Cek Konsep', group: 'Belajar' },
  { id: 'summary', code: 'M', label: 'Ringkasan', group: 'Progres & Akun' },
  { id: 'progress', code: 'N', label: 'Progresmu', group: 'Progres & Akun' },
  { id: 'notifications', code: 'O', label: 'Notifikasi', group: 'Progres & Akun' },
  { id: 'profile', code: 'P', label: 'Profil & Pengaturan', group: 'Progres & Akun' },
];

export const INITIAL_SCHEDULES = [
  {
    id: 's1',
    day: 14,
    title: 'Tugas Matematika',
    time: '19.00',
    subtitle: 'Kumpulkan tugas',
    detail: 'Persamaan Linear',
    color: 'orange',
    target: 'guided',
  },
  {
    id: 's2',
    day: 14,
    title: 'Baca materi Fisika',
    time: '19.30 – 20.00',
    subtitle: 'Hukum II Newton',
    detail: 'Fisika Dasar',
    color: 'blue',
    target: 'chat',
  },
  {
    id: 's3',
    day: 14,
    title: 'Latihan bareng AI',
    time: '20.00 – 20.30',
    subtitle: 'Bimbingan Sokratik',
    detail: 'AI Tutor',
    color: 'purple',
    target: 'chat',
  },
  {
    id: 's4',
    day: 14,
    title: 'Siapkan ulangan Biologi',
    time: '20.30 – 21.00',
    subtitle: 'Ringkasan bab sel',
    detail: 'Biologi Kelas 11',
    color: 'amber',
    target: 'focus',
  },
  {
    id: 's5',
    day: 16,
    title: 'Kuis Aljabar Linear',
    time: '16.00 – 16.45',
    subtitle: 'Latihan mandiri',
    detail: 'Matematika',
    color: 'orange',
    target: 'evaluation',
  },
  {
    id: 's6',
    day: 18,
    title: 'Diskusi Fisika AI',
    time: '17.00 – 17.30',
    subtitle: 'Konsep Gaya & Massa',
    detail: 'AI Tutor',
    color: 'purple',
    target: 'chat',
  },
  {
    id: 's7',
    day: 22,
    title: 'Ujian Akhir Semester',
    time: '08.00 – 10.00',
    subtitle: 'Persiapan lengkap',
    detail: 'Semua Mapel',
    color: 'amber',
    target: 'focus',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Deadline hari ini',
    desc: 'Tugas Matematika, 19.00',
    unread: true,
    target: 'guided',
  },
  {
    id: 'n2',
    title: 'Waktunya belajar',
    desc: 'Baca materi Fisika, 19.30',
    unread: true,
    target: 'calendar',
  },
  {
    id: 'n3',
    title: 'Tugas selesai',
    desc: 'Rangkuman Sejarah sudah dinilai',
    unread: false,
    target: 'progress',
  },
  {
    id: 'n4',
    title: 'Jadwal diperbarui',
    desc: 'AI memindahkan satu sesi ke besok',
    unread: false,
    target: 'calendar',
  },
];

export const WEEKLY_BARS = [
  { day: 'Sen', value: 46, minutes: 35 },
  { day: 'Sel', value: 64, minutes: 48 },
  { day: 'Rab', value: 55, minutes: 42 },
  { day: 'Kam', value: 92, minutes: 70 },
  { day: 'Jum', value: 78, minutes: 58 },
  { day: 'Sab', value: 38, minutes: 28 },
  { day: 'Min', value: 62, minutes: 46 },
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'm1',
    role: 'user',
    text: 'Selesaikan 3x + 6 = 24',
  },
  {
    id: 'm2',
    role: 'ai',
    step: 'Langkah 1',
    text: 'Apa yang harus dilakukan supaya +6 hilang dari ruas kiri persamaan?',
  },
  {
    id: 'm3',
    role: 'user',
    text: 'Kurangi 6 di kedua ruas',
  },
  {
    id: 'm4',
    role: 'ai',
    step: 'Langkah 2',
    text: 'Betul! 24 − 6 = 18. Sekarang tersisa 3x = 18. Langkah berikutnya apa?',
  },
];

export const EVALUATION_QUESTIONS = [
  {
    id: 'q1',
    label: 'Pertanyaan 1 dari 3',
    prompt: 'Mengapa kedua ruas pada 3x + 7 = 22 harus dikurangi dengan angka 7?',
    options: [
      { id: 'a', text: 'Agar +7 menjadi nol & ruas tetap seimbang', correct: true },
      { id: 'b', text: 'Supaya koefisien 3x ikut hilang', correct: false },
    ],
    explanation: 'Pembahasan: Operasi sama menjaga kesetaraan ruas.',
  },
  {
    id: 'q2',
    label: 'Pertanyaan 2 dari 3',
    prompt: 'Langkah pertama menyelesaikan 5x − 8 = 27?',
    options: [
      { id: 'a', text: 'Menambahkan 8 pada kedua ruas (5x = 35)', correct: true },
      { id: 'b', text: 'Membagi 27 dengan 5 terlebih dahulu', correct: false },
    ],
    explanation: 'Pembahasan: Hilangkan konstanta −8 dulu sebelum membagi koefisien 5.',
  },
  {
    id: 'q3',
    label: 'Pertanyaan 3 dari 3',
    prompt: 'Dari 4x = 20, bagaimana cara mendapatkan nilai x?',
    options: [
      { id: 'a', text: 'Mengurangi kedua ruas dengan 4', correct: false },
      { id: 'b', text: 'Membagi kedua ruas dengan 4 (x = 5)', correct: true },
    ],
    explanation: 'Pembahasan: Koefisien dikali x, jadi operasi kebalikannya adalah pembagian.',
  },
];

export const GUIDED_PROBLEMS = [
  {
    id: 'p1',
    equation: '3x + 7 = 22',
    answer: 5,
    hints: [
      'Supaya +7 di ruas kiri menjadi nol, kurangi kedua ruas dengan 7 dulu.',
      'Sekarang kamu punya 3x = 15. Angka 3 sedang mengalikan x.',
      'Bagi kedua ruas dengan 3. Berapa 15 ÷ 3?',
    ],
  },
  {
    id: 'p2',
    equation: '2x − 4 = 10',
    answer: 7,
    hints: [
      'Ada −4 di ruas kiri. Operasi kebalikannya adalah menambah 4 di kedua ruas.',
      'Hasilnya 2x = 14. Apa yang harus dilakukan dengan angka 2?',
      'Bagi kedua ruas dengan 2. Berapa 14 ÷ 2?',
    ],
  },
  {
    id: 'p3',
    equation: '5x + 3 = 28',
    answer: 5,
    hints: [
      'Hilangkan +3 dulu dengan mengurangi kedua ruas dengan 3.',
      'Sekarang 5x = 25.',
      'Bagi kedua ruas dengan 5. Berapa 25 ÷ 5?',
    ],
  },
];

export const EDUCATION_LEVELS = ['SD', 'SMP', 'SMA / SMK', 'Mahasiswa'];

export const GRADES_BY_LEVEL = {
  SD: ['Kelas 1', 'Kelas 2', 'Kelas 3', 'Kelas 4', 'Kelas 5', 'Kelas 6'],
  SMP: ['Kelas 7', 'Kelas 8', 'Kelas 9'],
  'SMA / SMK': ['Kelas 10', 'Kelas 11', 'Kelas 12'],
  Mahasiswa: [
    'Semester 1',
    'Semester 2',
    'Semester 3',
    'Semester 4',
    'Semester 5',
    'Semester 6',
    'Semester 7',
    'Semester 8',
    'Semester >8',
  ],
};
