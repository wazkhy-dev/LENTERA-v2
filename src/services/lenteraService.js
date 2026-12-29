import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  getTodayIso,
  formatShortDate,
  getDayShortLabel,
  formatNowTimeLabel,
  parseLocalIsoDate,
} from '../utils/dateUtils';

const OLD_LS_KEY = 'lentera_local_db_v1';
const LS_KEY = 'lentera_local_db_v2';

const SUBJECT_COLOR_MAP = {
  matematika: 'orange',
  fisika: 'blue',
  biologi: 'amber',
  kimia: 'purple',
};

export function pickSubjectColor(subject = '') {
  return SUBJECT_COLOR_MAP[subject.trim().toLowerCase()] || 'orange';
}

export function normalizeProfile(row) {
  const level = row?.level || 'SMA / SMK';
  const kelas = row?.kelas || 'Kelas 11';
  const subjects = row?.subjects || 'Matematika, Fisika, Biologi';
  return {
    id: row?.id || 'local-demo',
    name: row?.name || 'Rezqa',
    username: row?.username || 'rezqa',
    email: row?.email || 'rezqa.student@gmail.com',
    level,
    kelas,
    grade: `${level} • ${kelas}`,
    subjects,
    subjectsList: subjects.split(',').map((s) => s.trim()).filter(Boolean),
    studyTime: row?.study_time || row?.studyTime || 'Sore (16.00-18.00)',
    aiStyle: row?.ai_style || row?.aiStyle || 'Bertahap (Sokratik)',
    streakDays: Number(row?.streak_days ?? row?.streakDays ?? 0),
    xpPoints: Number(row?.xp_points ?? row?.xpPoints ?? 0),
    aiPoints: Number(row?.ai_points ?? row?.aiPoints ?? 200),
    dailyTargetMinutes: Number(row?.daily_target_minutes ?? row?.dailyTargetMinutes ?? 45),
  };
}

export function normalizeTask(row) {
  return {
    id: String(row.id),
    subject: row.subject || 'Matematika',
    subjectColor: row.subject_color || row.subjectColor || pickSubjectColor(row.subject),
    status: row.status_label || row.status || 'Belum Dimulai',
    statusTab: row.status_tab || row.statusTab || 'pending',
    badge: row.mastery_badge ?? row.badge ?? undefined,
    title: row.title,
    desc: row.description ?? row.desc ?? '',
    progress: Number(row.progress ?? 0),
    imageUrl: row.image_url || row.imageUrl || null,
    uploaded: row.uploaded_label || row.uploaded || 'Baru saja',
    cta: row.cta_label || row.cta || 'Mulai Belajar',
    target: row.target_screen || row.target || 'guided',
  };
}

export function normalizeSchedule(row) {
  const isoDate = row.iso_date || row.isoDate || getTodayIso();
  const parsed = parseLocalIsoDate(isoDate);
  const startTime = row.start_time || row.startTime || '19:00';
  const endTime = row.end_time || row.endTime || '20:00';
  const timeLabel =
    row.time_label ||
    row.time ||
    `${startTime.replace(':', '.')} - ${endTime.replace(':', '.')}`;

  return {
    id: String(row.id),
    isoDate,
    day: parsed.getDate(),
    date: row.date_label || row.date || formatShortDate(isoDate),
    title: row.title,
    time: timeLabel,
    startTime,
    endTime,
    subtitle: row.subtitle || '',
    detail: row.subject || 'Matematika',
    category: row.category || 'Tugas',
    repeat: row.repeat_cycle || row.repeat || 'Sekali',
    subject: row.subject || 'Matematika',
    color: row.color || 'orange',
    remindBefore: Boolean(row.remind_before ?? row.remindBefore ?? true),
    isCompleted: Boolean(row.is_completed ?? row.isCompleted ?? false),
    target: row.target_screen || row.target || 'guided',
  };
}

export function normalizeConversation(row) {
  return {
    id: String(row.id),
    taskId: row.task_id || row.taskId || null,
    title: row.title || 'Percakapan Baru',
    subject: row.subject || 'Matematika',
    mode: row.mode || 'Bimbing',
    statusLabel: row.status_label || row.statusLabel || 'Aktif',
    updatedAt: row.updated_at || row.updatedAt || new Date().toISOString(),
  };
}

export function normalizeMessage(row) {
  return {
    id: String(row.id),
    conversationId: String(row.conversation_id || row.conversationId),
    role: row.role,
    step: row.step_label || row.step || undefined,
    text: row.content || row.text || '',
    content: row.content || row.text || '',
    imageUrl: row.image_url || row.imageUrl || null,
    createdAt: row.created_at || row.createdAt || new Date().toISOString(),
  };
}

export function computeHomeSummary(tasks = [], sessions = [], schedules = []) {
  const activeTasks = tasks.filter((t) => t.statusTab !== 'archived');
  const completionPercent =
    activeTasks.length > 0
      ? Math.round(activeTasks.reduce((acc, t) => acc + Number(t.progress || 0), 0) / activeTasks.length)
      : 0;
  const completedCount = activeTasks.filter((t) => t.statusTab === 'done').length;
  const priorityTask =
    activeTasks.find((t) => t.statusTab === 'in_progress') ||
    activeTasks.find((t) => t.statusTab === 'pending') ||
    null;

  const todayIso = getTodayIso();
  const todayReminders = schedules.filter((s) => s.isoDate === todayIso && !s.isCompleted && s.remindBefore);

  const weekOrder = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
  const minsByDay = Object.fromEntries(weekOrder.map((d) => [d, 0]));
  for (const s of sessions) {
    const lbl = s.day_label || s.dayLabel;
    if (lbl && minsByDay[lbl] !== undefined) {
      minsByDay[lbl] += Number(s.duration_minutes ?? s.durationMinutes ?? 0);
    }
  }
  const maxM = Math.max(45, ...Object.values(minsByDay));
  const weeklyBars = weekOrder.map((day) => {
    const minutes = minsByDay[day];
    return {
      day,
      minutes,
      value: minutes > 0 ? Math.max(18, Math.round((minutes / maxM) * 100)) : 8,
    };
  });

  const totalMinutes = Object.values(minsByDay).reduce((s, m) => s + m, 0);
  const activeDays = Object.values(minsByDay).filter((m) => m > 0).length;
  const consistencyPercent = activeDays > 0 ? Math.min(100, Math.round((activeDays / 7) * 100)) : 0;

  return {
    totalActive: activeTasks.length,
    completedCount,
    completionPercent,
    priorityTask,
    todayReminders,
    totalMinutes,
    consistencyPercent,
    weeklyBars,
  };
}

/* ============================================================================
   CLEAN LOCAL FALLBACK STORE
   ============================================================================ */
function readLocalDb() {
  try {
    localStorage.removeItem(OLD_LS_KEY);
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      parsed.conversationsByUser = parsed.conversationsByUser || {};
      parsed.messagesByConv = parsed.messagesByConv || {};
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const seedUser = {
    id: 'local-rezqa',
    name: 'Rezqa',
    username: 'rezqa',
    email: 'rezqa.student@gmail.com',
    password: 'lentera123',
    level: 'SMA / SMK',
    kelas: 'Kelas 11',
    subjects: 'Matematika, Fisika, Biologi',
    study_time: 'Sore (16.00-18.00)',
    ai_style: 'Bertahap (Sokratik)',
    streak_days: 0,
    xp_points: 0,
    ai_points: 200,
    daily_target_minutes: 45,
  };
  const initial = {
    currentUserId: null,
    users: [seedUser],
    tasksByUser: { 'local-rezqa': [] },
    schedulesByUser: { 'local-rezqa': [] },
    sessionsByUser: { 'local-rezqa': [] },
    conversationsByUser: { 'local-rezqa': [] },
    messagesByConv: {},
  };
  localStorage.setItem(LS_KEY, JSON.stringify(initial));
  return initial;
}

function writeLocalDb(db) {
  localStorage.setItem(LS_KEY, JSON.stringify(db));
}

/* ============================================================================
   BOOTSTRAP & AUTH
   ============================================================================ */

export async function fetchBootstrapSession() {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    if (!db.currentUserId) return null;
    const u = db.users.find((x) => x.id === db.currentUserId);
    if (!u) return null;
    const convs = (db.conversationsByUser[u.id] || []).map(normalizeConversation);
    const messagesByConv = {};
    for (const c of convs) {
      messagesByConv[c.id] = (db.messagesByConv[c.id] || []).map(normalizeMessage);
    }
    return {
      profile: normalizeProfile(u),
      tasks: (db.tasksByUser[u.id] || []).map(normalizeTask),
      schedules: (db.schedulesByUser[u.id] || []).map(normalizeSchedule),
      sessions: db.sessionsByUser[u.id] || [],
      conversations: convs,
      messagesByConv,
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const authUser = sessionData?.session?.user;
  if (!authUser) return null;
  return fetchUserDataFromSupabase(authUser);
}

export async function fetchUserDataFromSupabase(authUser) {
  const userId = authUser.id;
  const [profRes, tasksRes, schedRes, sessRes, convRes, msgRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('schedules').select('*').eq('user_id', userId).order('iso_date', { ascending: true }),
    supabase.from('learning_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('ai_conversations').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
    supabase.from('ai_messages').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
  ]);

  let profileRow = profRes.data;
  if (!profileRow) {
    const fallbackProfile = {
      id: userId,
      name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'Pelajar',
      username: authUser.user_metadata?.username || authUser.email?.split('@')[0] || `user_${userId.slice(0, 5)}`,
      email: authUser.email || '',
      streak_days: 0,
      xp_points: 0,
      ai_points: 200,
    };
    const { data: inserted } = await supabase.from('profiles').upsert(fallbackProfile).select('*').single();
    profileRow = inserted || fallbackProfile;
  }

  const conversations = (convRes.data || []).map(normalizeConversation);
  const messagesByConv = {};
  for (const c of conversations) {
    messagesByConv[c.id] = [];
  }
  for (const rawMsg of msgRes.data || []) {
    const msg = normalizeMessage(rawMsg);
    if (!messagesByConv[msg.conversationId]) messagesByConv[msg.conversationId] = [];
    messagesByConv[msg.conversationId].push(msg);
  }

  return {
    profile: normalizeProfile(profileRow),
    tasks: (tasksRes.data || []).map(normalizeTask),
    schedules: (schedRes.data || []).map(normalizeSchedule),
    sessions: sessRes.data || [],
    conversations,
    messagesByConv,
  };
}

export async function signInAccount({ identifier, password }) {
  const cleanId = String(identifier || '').trim();
  if (!cleanId || !password) throw new Error('Username/email dan password wajib diisi.');

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === cleanId.toLowerCase() ||
        u.username.toLowerCase() === cleanId.toLowerCase()
    );
    if (!user) throw new Error('Akun tidak ditemukan. Silakan daftar akun baru terlebih dahulu.');
    if (user.password !== password) throw new Error('Password belum sesuai. (Akun demo: lentera123)');
    db.currentUserId = user.id;
    writeLocalDb(db);
    return fetchBootstrapSession();
  }

  if (!cleanId.includes('@')) {
    throw new Error('Gunakan alamat email terdaftar untuk masuk ke Supabase Auth.');
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email: cleanId, password });
  if (error) {
    throw new Error(
      error.message.includes('Invalid login credentials')
        ? 'Email atau password salah. Periksa kembali.'
        : error.message
    );
  }
  return fetchUserDataFromSupabase(data.user);
}

export async function signUpAccount({ name, username, email, password }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanUsername =
    String(username || '').trim().toLowerCase() ||
    cleanEmail.split('@')[0].replace(/[^a-z0-9_]/g, '');

  if (!cleanName || !cleanEmail || !password) throw new Error('Nama panggilan, email, dan password wajib diisi.');
  if (!cleanEmail.includes('@')) throw new Error('Masukkan alamat email yang valid.');
  if (password.length < 6) throw new Error('Password minimal 6 karakter.');

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername
    );
    if (exists) throw new Error('Email atau username sudah terdaftar.');
    const newId = `local-${Date.now()}`;
    const newUser = {
      id: newId,
      name: cleanName,
      username: cleanUsername,
      email: cleanEmail,
      password,
      level: 'SMA / SMK',
      kelas: 'Kelas 11',
      subjects: 'Matematika, Fisika, Biologi',
      study_time: 'Sore (16.00-18.00)',
      ai_style: 'Bertahap (Sokratik)',
      streak_days: 0,
      xp_points: 0,
      ai_points: 200,
      daily_target_minutes: 45,
    };
    db.users.push(newUser);
    db.tasksByUser[newId] = [];
    db.schedulesByUser[newId] = [];
    db.sessionsByUser[newId] = [];
    db.conversationsByUser[newId] = [];
    db.currentUserId = newId;
    writeLocalDb(db);
    return fetchBootstrapSession();
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: { data: { name: cleanName, username: cleanUsername } },
  });
  if (error) throw new Error(error.message);
  if (!data.session) return { needsEmailConfirm: true, email: cleanEmail };
  return fetchUserDataFromSupabase(data.user);
}

export async function signInWithGoogleAccount() {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.currentUserId = db.users[0].id;
    writeLocalDb(db);
    return fetchBootstrapSession();
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw new Error(error.message);
  return { redirecting: true };
}

export async function sendPasswordReset(emailOrId) {
  const clean = String(emailOrId || '').trim();
  if (!isSupabaseConfigured) return 'Simulasi: Tautan reset password dikirim ke email pelajar.';
  if (!clean || !clean.includes('@')) {
    throw new Error('Masukkan alamat email terlebih dahulu pada kolom email untuk reset password.');
  }
  const { error } = await supabase.auth.resetPasswordForEmail(clean, {
    redirectTo: window.location.origin,
  });
  if (error) throw new Error(error.message);
  return `Tautan reset password telah dikirim ke ${clean}`;
}

export async function signOutAccount() {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.currentUserId = null;
    writeLocalDb(db);
    return;
  }
  await supabase.auth.signOut();
}

export async function saveProfileUpdates(userId, updates) {
  const subjectsStr = Array.isArray(updates.subjectsList)
    ? updates.subjectsList.join(', ')
    : updates.subjects;

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.users = db.users.map((u) =>
      u.id === userId
        ? {
            ...u,
            name: updates.name ?? u.name,
            level: updates.level ?? u.level,
            kelas: updates.kelas ?? u.kelas,
            subjects: subjectsStr ?? u.subjects,
            study_time: updates.studyTime ?? u.study_time,
            ai_style: updates.aiStyle ?? u.ai_style,
          }
        : u
    );
    writeLocalDb(db);
    return normalizeProfile(db.users.find((u) => u.id === userId));
  }

  const { data, error } = await supabase
    .from('profiles')
    .update({
      name: updates.name,
      level: updates.level,
      kelas: updates.kelas,
      subjects: subjectsStr,
      study_time: updates.studyTime,
      ai_style: updates.aiStyle,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeProfile(data);
}

/* ============================================================================
   MY TASKS CRUD (CREATE, EDIT, PROGRESS, COMPLETE, ARCHIVE, DELETE)
   ============================================================================ */

export async function createTaskRecord(
  userId,
  { title, desc = '', subject = 'Matematika', progress = 0, imageUrl = null, target = 'guided' }
) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) throw new Error('Judul tugas wajib diisi.');

  const pct = Math.max(0, Math.min(100, Number(progress) || 0));
  const statusTab = pct >= 100 ? 'done' : pct > 0 ? 'in_progress' : 'pending';
  const statusLabel =
    statusTab === 'done' ? 'Tugas Selesai' : statusTab === 'in_progress' ? 'Sedang Dipelajari' : 'Belum Dimulai';
  const ctaLabel =
    statusTab === 'done' ? 'Lihat Ringkasan' : statusTab === 'in_progress' ? 'Lanjutkan Belajar' : 'Mulai Belajar';
  const uploadedLabel = formatNowTimeLabel('Diunggah');
  const subjectColor = pickSubjectColor(subject);

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const newTask = normalizeTask({
      id: `t-${Date.now()}`,
      title: cleanTitle,
      description: desc.trim() || 'Tugas baru siap dipelajari bertahap bersama Lentera AI.',
      subject,
      subject_color: subjectColor,
      status_tab: statusTab,
      status_label: statusLabel,
      mastery_badge: pct >= 100 ? 'Sudah Dikuasai' : null,
      progress: pct,
      image_url: imageUrl,
      uploaded_label: uploadedLabel,
      cta_label: ctaLabel,
      target_screen: target,
    });
    db.tasksByUser[userId] = [newTask, ...(db.tasksByUser[userId] || [])];
    writeLocalDb(db);
    return newTask;
  }

  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      title: cleanTitle,
      description: desc.trim() || 'Tugas baru siap dipelajari bertahap bersama Lentera AI.',
      subject,
      subject_color: subjectColor,
      status_tab: statusTab,
      status_label: statusLabel,
      mastery_badge: pct >= 100 ? 'Sudah Dikuasai' : null,
      progress: pct,
      image_url: imageUrl,
      uploaded_label: uploadedLabel,
      cta_label: ctaLabel,
      target_screen: target,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeTask(data);
}

export async function editTaskRecord(userId, taskId, { title, desc, subject, progress }) {
  const cleanTitle = String(title || '').trim();
  if (!cleanTitle) throw new Error('Judul tugas tidak boleh kosong.');
  const cleanSubject = String(subject || 'Matematika').trim();
  const subjectColor = pickSubjectColor(cleanSubject);
  const pct = Math.max(0, Math.min(100, Number(progress) || 0));
  const statusTab = pct >= 100 ? 'done' : pct > 0 ? 'in_progress' : 'pending';
  const statusLabel =
    statusTab === 'done' ? 'Tugas Selesai' : statusTab === 'in_progress' ? 'Sedang Dipelajari' : 'Belum Dimulai';
  const ctaLabel =
    statusTab === 'done' ? 'Lihat Ringkasan' : statusTab === 'in_progress' ? 'Lanjutkan Belajar' : 'Mulai Belajar';

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let updated = null;
    db.tasksByUser[userId] = (db.tasksByUser[userId] || []).map((t) => {
      if (String(t.id) === String(taskId)) {
        const keepArchive = t.statusTab === 'archived';
        updated = {
          ...t,
          title: cleanTitle,
          desc: String(desc ?? t.desc),
          subject: cleanSubject,
          subjectColor,
          progress: pct,
          statusTab: keepArchive ? 'archived' : statusTab,
          status: keepArchive ? 'Arsip' : statusLabel,
          cta: ctaLabel,
        };
        return updated;
      }
      return t;
    });
    writeLocalDb(db);
    return updated;
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: cleanTitle,
      description: String(desc ?? ''),
      subject: cleanSubject,
      subject_color: subjectColor,
      progress: pct,
      status_tab: statusTab,
      status_label: statusLabel,
      cta_label: ctaLabel,
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeTask(data);
}

export async function updateTaskProgressRecord(userId, taskId, nextProgress) {
  const pct = Math.max(0, Math.min(100, Number(nextProgress) || 0));
  const statusTab = pct >= 100 ? 'done' : pct > 0 ? 'in_progress' : 'pending';
  const statusLabel =
    statusTab === 'done' ? 'Tugas Selesai' : statusTab === 'in_progress' ? 'Sedang Dipelajari' : 'Belum Dimulai';
  const ctaLabel =
    statusTab === 'done' ? 'Lihat Ringkasan' : statusTab === 'in_progress' ? 'Lanjutkan Belajar' : 'Mulai Belajar';

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.tasksByUser[userId] = (db.tasksByUser[userId] || []).map((t) =>
      String(t.id) === String(taskId)
        ? {
            ...t,
            progress: pct,
            statusTab,
            status: statusLabel,
            cta: ctaLabel,
            badge: pct >= 100 ? t.badge || 'Sudah Dikuasai' : t.badge,
          }
        : t
    );
    writeLocalDb(db);
    return db.tasksByUser[userId].find((t) => String(t.id) === String(taskId));
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      progress: pct,
      status_tab: statusTab,
      status_label: statusLabel,
      cta_label: ctaLabel,
      mastery_badge: pct >= 100 ? 'Sudah Dikuasai' : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeTask(data);
}

export async function completeTaskRecord(userId, taskId, score = 90) {
  const badge = score >= 75 ? 'Sudah Dikuasai' : 'Perlu Latihan Lagi';
  const uploadedLabel = formatNowTimeLabel('Selesai');
  const todayIso = getTodayIso();
  const todayDayLabel = getDayShortLabel(new Date());

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let completedTask = null;
    db.tasksByUser[userId] = (db.tasksByUser[userId] || []).map((t) => {
      if (String(t.id) === String(taskId)) {
        completedTask = {
          ...t,
          statusTab: 'done',
          status: 'Tugas Selesai',
          badge,
          progress: 100,
          uploaded: uploadedLabel,
          cta: 'Lihat Ringkasan',
          target: 'summary',
        };
        return completedTask;
      }
      return t;
    });
    const newSession = {
      id: `ls-${Date.now()}`,
      iso_date: todayIso,
      day_label: todayDayLabel,
      subject: completedTask?.subject || 'Matematika',
      topic: completedTask?.title || 'Sesi Belajar',
      duration_minutes: 25,
      score,
    };
    db.sessionsByUser[userId] = [newSession, ...(db.sessionsByUser[userId] || [])];
    db.users = db.users.map((u) =>
      u.id === userId
        ? {
            ...u,
            xp_points: Number(u.xp_points || 0) + 35,
            streak_days: Math.max(1, Number(u.streak_days || 0)),
          }
        : u
    );
    writeLocalDb(db);
    return { task: completedTask, session: newSession };
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      status_tab: 'done',
      status_label: 'Tugas Selesai',
      mastery_badge: badge,
      progress: 100,
      uploaded_label: uploadedLabel,
      cta_label: 'Lihat Ringkasan',
      target_screen: 'summary',
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);

  const { data: sessionRow } = await supabase
    .from('learning_sessions')
    .insert({
      user_id: userId,
      iso_date: todayIso,
      day_label: todayDayLabel,
      subject: data.subject,
      topic: data.title,
      duration_minutes: 25,
      score,
    })
    .select('*')
    .single();

  return { task: normalizeTask(data), session: sessionRow };
}

export async function archiveTaskRecord(userId, taskId, restore = false) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let updated = null;
    db.tasksByUser[userId] = (db.tasksByUser[userId] || []).map((t) => {
      if (String(t.id) === String(taskId)) {
        const pct = Number(t.progress || 0);
        const restoredTab = pct >= 100 ? 'done' : pct > 0 ? 'in_progress' : 'pending';
        const restoredLabel =
          restoredTab === 'done' ? 'Tugas Selesai' : restoredTab === 'in_progress' ? 'Sedang Dipelajari' : 'Belum Dimulai';
        updated = {
          ...t,
          statusTab: restore ? restoredTab : 'archived',
          status: restore ? restoredLabel : 'Arsip',
        };
        return updated;
      }
      return t;
    });
    writeLocalDb(db);
    return updated;
  }

  let nextTab = 'archived';
  let nextLabel = 'Arsip';
  if (restore) {
    const { data: cur } = await supabase.from('tasks').select('progress').eq('id', taskId).single();
    const pct = Number(cur?.progress || 0);
    nextTab = pct >= 100 ? 'done' : pct > 0 ? 'in_progress' : 'pending';
    nextLabel =
      nextTab === 'done' ? 'Tugas Selesai' : nextTab === 'in_progress' ? 'Sedang Dipelajari' : 'Belum Dimulai';
  }

  const { data, error } = await supabase
    .from('tasks')
    .update({
      status_tab: nextTab,
      status_label: nextLabel,
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeTask(data);
}

export async function deleteTaskRecord(userId, taskId) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.tasksByUser[userId] = (db.tasksByUser[userId] || []).filter((t) => String(t.id) !== String(taskId));
    writeLocalDb(db);
    return taskId;
  }
  const { error } = await supabase.from('tasks').delete().eq('id', taskId).eq('user_id', userId);
  if (error) throw new Error(error.message);
  return taskId;
}

/* ============================================================================
   KALENDER BELAJAR & BUAT PENGINGAT CRUD (schedules)
   ============================================================================ */

export async function createScheduleRecord(userId, scheduleInput) {
  const isoDate = scheduleInput.isoDate || getTodayIso();
  const dateLabel = scheduleInput.date || formatShortDate(isoDate);
  const startTime = scheduleInput.startTime || '19:00';
  const endTime = scheduleInput.endTime || '20:00';
  const timeLabel = scheduleInput.time || `${startTime.replace(':', '.')} - ${endTime.replace(':', '.')}`;

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const newItem = normalizeSchedule({
      ...scheduleInput,
      isoDate,
      date: dateLabel,
      startTime,
      endTime,
      time: timeLabel,
      remindBefore: scheduleInput.remindBefore ?? true,
      isCompleted: false,
      id: `s-${Date.now()}`,
    });
    db.schedulesByUser[userId] = [newItem, ...(db.schedulesByUser[userId] || [])];
    writeLocalDb(db);
    return newItem;
  }

  const { data, error } = await supabase
    .from('schedules')
    .insert({
      user_id: userId,
      iso_date: isoDate,
      date_label: dateLabel,
      title: scheduleInput.title,
      time_label: timeLabel,
      start_time: startTime,
      end_time: endTime,
      subtitle: scheduleInput.subtitle || '',
      category: scheduleInput.category || 'Tugas',
      repeat_cycle: scheduleInput.repeat || 'Sekali',
      subject: scheduleInput.subject || scheduleInput.detail || 'Matematika',
      color: scheduleInput.color || 'orange',
      remind_before: scheduleInput.remindBefore ?? true,
      is_completed: false,
      target_screen: scheduleInput.target || 'guided',
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeSchedule(data);
}

export async function updateScheduleRecord(userId, scheduleId, updates) {
  const isoDate = updates.isoDate || getTodayIso();
  const dateLabel = formatShortDate(isoDate);
  const startTime = updates.startTime || '19:00';
  const endTime = updates.endTime || '20:00';
  const timeLabel = updates.time || `${startTime.replace(':', '.')} - ${endTime.replace(':', '.')}`;
  const color =
    updates.color ||
    (updates.category === 'Latihan'
      ? 'purple'
      : updates.category === 'Materi'
        ? 'blue'
        : updates.category === 'Ujian'
          ? 'amber'
          : 'orange');

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let updatedItem = null;
    db.schedulesByUser[userId] = (db.schedulesByUser[userId] || []).map((s) => {
      if (String(s.id) === String(scheduleId)) {
        updatedItem = normalizeSchedule({
          ...s,
          ...updates,
          isoDate,
          date: dateLabel,
          startTime,
          endTime,
          time: timeLabel,
          color,
        });
        return updatedItem;
      }
      return s;
    });
    writeLocalDb(db);
    return updatedItem;
  }

  const { data, error } = await supabase
    .from('schedules')
    .update({
      iso_date: isoDate,
      date_label: dateLabel,
      title: updates.title,
      time_label: timeLabel,
      start_time: startTime,
      end_time: endTime,
      subtitle: updates.subtitle || '',
      category: updates.category || 'Tugas',
      repeat_cycle: updates.repeat || 'Sekali',
      subject: updates.subject || 'Matematika',
      color,
      remind_before: updates.remindBefore ?? true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', scheduleId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeSchedule(data);
}

export async function toggleScheduleCompleteRecord(userId, scheduleId, isCompleted) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let updatedItem = null;
    db.schedulesByUser[userId] = (db.schedulesByUser[userId] || []).map((s) => {
      if (String(s.id) === String(scheduleId)) {
        updatedItem = { ...s, isCompleted: Boolean(isCompleted) };
        return updatedItem;
      }
      return s;
    });
    writeLocalDb(db);
    return updatedItem;
  }

  const { data, error } = await supabase
    .from('schedules')
    .update({ is_completed: Boolean(isCompleted), updated_at: new Date().toISOString() })
    .eq('id', scheduleId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeSchedule(data);
}

export async function deleteScheduleRecord(userId, scheduleId) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.schedulesByUser[userId] = (db.schedulesByUser[userId] || []).filter(
      (s) => String(s.id) !== String(scheduleId)
    );
    writeLocalDb(db);
    return scheduleId;
  }
  const { error } = await supabase.from('schedules').delete().eq('id', scheduleId).eq('user_id', userId);
  if (error) throw new Error(error.message);
  return scheduleId;
}

/* ============================================================================
   LENTERA AI TUTOR CRUD (ai_conversations & ai_messages + ai_points)
   ============================================================================ */

export async function createAiConversationRecord(
  userId,
  { title = 'Percakapan Baru', subject = 'Matematika', mode = 'Bimbing', taskId = null }
) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const conv = normalizeConversation({
      id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      task_id: taskId,
      title,
      subject,
      mode,
      status_label: 'Aktif',
      updated_at: new Date().toISOString(),
    });
    db.conversationsByUser[userId] = [conv, ...(db.conversationsByUser[userId] || [])];
    db.messagesByConv[conv.id] = [];
    writeLocalDb(db);
    return conv;
  }

  const { data, error } = await supabase
    .from('ai_conversations')
    .insert({
      user_id: userId,
      task_id: taskId,
      title,
      subject,
      mode,
      status_label: 'Aktif',
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeConversation(data);
}

export async function updateAiConversationRecord(userId, convId, patch) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let updated = null;
    db.conversationsByUser[userId] = (db.conversationsByUser[userId] || []).map((c) => {
      if (String(c.id) === String(convId)) {
        updated = {
          ...c,
          title: patch.title ?? c.title,
          mode: patch.mode ?? c.mode,
          subject: patch.subject ?? c.subject,
          statusLabel: patch.statusLabel ?? c.statusLabel,
          updatedAt: new Date().toISOString(),
        };
        return updated;
      }
      return c;
    });
    writeLocalDb(db);
    return updated;
  }

  const payload = { updated_at: new Date().toISOString() };
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.mode !== undefined) payload.mode = patch.mode;
  if (patch.subject !== undefined) payload.subject = patch.subject;
  if (patch.statusLabel !== undefined) payload.status_label = patch.statusLabel;

  const { data, error } = await supabase
    .from('ai_conversations')
    .update(payload)
    .eq('id', convId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeConversation(data);
}

export async function deleteAiConversationRecord(userId, convId) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.conversationsByUser[userId] = (db.conversationsByUser[userId] || []).filter(
      (c) => String(c.id) !== String(convId)
    );
    delete db.messagesByConv[convId];
    writeLocalDb(db);
    return convId;
  }
  const { error } = await supabase
    .from('ai_conversations')
    .delete()
    .eq('id', convId)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  return convId;
}

export async function appendAiMessageRecord(
  userId,
  convId,
  { role, stepLabel = null, content, imageUrl = null }
) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const msg = normalizeMessage({
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      conversation_id: convId,
      role,
      step_label: stepLabel,
      content,
      image_url: imageUrl,
      created_at: new Date().toISOString(),
    });
    db.messagesByConv[convId] = [...(db.messagesByConv[convId] || []), msg];
    writeLocalDb(db);
    return msg;
  }

  const { data, error } = await supabase
    .from('ai_messages')
    .insert({
      conversation_id: convId,
      user_id: userId,
      role,
      step_label: stepLabel,
      content,
      image_url: imageUrl,
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return normalizeMessage(data);
}

export async function deductAiPointsRecord(userId, cost = 5) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    let nextPts = 200;
    db.users = db.users.map((u) => {
      if (u.id === userId) {
        nextPts = Math.max(0, Number(u.ai_points ?? 200) - cost);
        return { ...u, ai_points: nextPts };
      }
      return u;
    });
    writeLocalDb(db);
    return nextPts;
  }

  const { data: prof } = await supabase.from('profiles').select('ai_points').eq('id', userId).single();
  const nextPts = Math.max(0, Number(prof?.ai_points ?? 200) - cost);
  await supabase.from('profiles').update({ ai_points: nextPts }).eq('id', userId);
  return nextPts;
}
