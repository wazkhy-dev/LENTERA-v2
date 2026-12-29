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
    uploaded: row.uploaded_label || row.uploaded || 'Baru saja',
    cta: row.cta_label || row.cta || 'Mulai Belajar',
    target: row.target_screen || row.target || 'guided',
  };
}

export function normalizeSchedule(row) {
  const isoDate = row.iso_date || row.isoDate || getTodayIso();
  const parsed = parseLocalIsoDate(isoDate);
  return {
    id: String(row.id),
    isoDate,
    day: parsed.getDate(),
    date: row.date_label || row.date || formatShortDate(isoDate),
    title: row.title,
    time: row.time_label || row.time || '19.00 - 20.00',
    subtitle: row.subtitle || '',
    detail: row.subject || 'Matematika',
    category: row.category || 'Tugas',
    repeat: row.repeat_cycle || row.repeat || 'Sekali',
    subject: row.subject || 'Matematika',
    color: row.color || 'orange',
    target: row.target_screen || row.target || 'guided',
  };
}

export function computeHomeSummary(tasks = [], sessions = []) {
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
    totalMinutes,
    consistencyPercent,
    weeklyBars,
  };
}

/* ============================================================================
   CLEAN LOCAL FALLBACK STORE (0 fake tasks, 0 fake schedules, 0 fake sessions)
   ============================================================================ */
function readLocalDb() {
  try {
    localStorage.removeItem(OLD_LS_KEY);
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw);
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
    daily_target_minutes: 45,
  };
  const initial = {
    currentUserId: null,
    users: [seedUser],
    tasksByUser: { 'local-rezqa': [] },
    schedulesByUser: { 'local-rezqa': [] },
    sessionsByUser: { 'local-rezqa': [] },
  };
  localStorage.setItem(LS_KEY, JSON.stringify(initial));
  return initial;
}

function writeLocalDb(db) {
  localStorage.setItem(LS_KEY, JSON.stringify(db));
}

/* ============================================================================
   UNIFIED SERVICE API (SUPABASE CLOUD + LOCAL FALLBACK)
   ============================================================================ */

export async function fetchBootstrapSession() {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    if (!db.currentUserId) return null;
    const u = db.users.find((x) => x.id === db.currentUserId);
    if (!u) return null;
    return {
      profile: normalizeProfile(u),
      tasks: (db.tasksByUser[u.id] || []).map(normalizeTask),
      schedules: (db.schedulesByUser[u.id] || []).map(normalizeSchedule),
      sessions: db.sessionsByUser[u.id] || [],
    };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const authUser = sessionData?.session?.user;
  if (!authUser) return null;
  return fetchUserDataFromSupabase(authUser);
}

export async function fetchUserDataFromSupabase(authUser) {
  const userId = authUser.id;
  const [profRes, tasksRes, schedRes, sessRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('schedules').select('*').eq('user_id', userId).order('iso_date', { ascending: true }),
    supabase.from('learning_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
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
    };
    const { data: inserted } = await supabase.from('profiles').upsert(fallbackProfile).select('*').single();
    profileRow = inserted || fallbackProfile;
  }

  return {
    profile: normalizeProfile(profileRow),
    tasks: (tasksRes.data || []).map(normalizeTask),
    schedules: (schedRes.data || []).map(normalizeSchedule),
    sessions: sessRes.data || [],
  };
}

export async function signInAccount({ identifier, password }) {
  const cleanId = String(identifier || '').trim();
  if (!cleanId || !password) {
    throw new Error('Username/email dan password wajib diisi.');
  }

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === cleanId.toLowerCase() ||
        u.username.toLowerCase() === cleanId.toLowerCase()
    );
    if (!user) {
      throw new Error('Akun tidak ditemukan. Silakan daftar akun baru terlebih dahulu.');
    }
    if (user.password !== password) {
      throw new Error('Password belum sesuai. (Akun demo: lentera123)');
    }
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

  if (!cleanName || !cleanEmail || !password) {
    throw new Error('Nama panggilan, email, dan password wajib diisi.');
  }
  if (!cleanEmail.includes('@')) {
    throw new Error('Masukkan alamat email yang valid.');
  }
  if (password.length < 6) {
    throw new Error('Password minimal 6 karakter.');
  }

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const exists = db.users.some(
      (u) => u.email.toLowerCase() === cleanEmail || u.username.toLowerCase() === cleanUsername
    );
    if (exists) {
      throw new Error('Email atau username sudah terdaftar.');
    }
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
      daily_target_minutes: 45,
    };
    db.users.push(newUser);
    db.tasksByUser[newId] = [];
    db.schedulesByUser[newId] = [];
    db.sessionsByUser[newId] = [];
    db.currentUserId = newId;
    writeLocalDb(db);
    return fetchBootstrapSession();
  }

  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: cleanName,
        username: cleanUsername,
      },
    },
  });

  if (error) throw new Error(error.message);
  if (!data.session) {
    return { needsEmailConfirm: true, email: cleanEmail };
  }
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
  if (!isSupabaseConfigured) {
    return 'Simulasi: Tautan reset password dikirim ke email pelajar.';
  }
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

/* ============ MY TASKS CRUD ============ */

export async function createTaskRecord(userId, { title, desc = '', subject = 'Matematika', progress = 0, target = 'guided' }) {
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
      uploaded_label: uploadedLabel,
      cta_label: ctaLabel,
      target_screen: target,
    })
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

export async function createScheduleRecord(userId, scheduleInput) {
  const isoDate = scheduleInput.isoDate || getTodayIso();
  const dateLabel = scheduleInput.date || formatShortDate(isoDate);

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    const newItem = normalizeSchedule({
      ...scheduleInput,
      isoDate,
      date: dateLabel,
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
      time_label: scheduleInput.time || '19.00 - 20.00',
      subtitle: scheduleInput.subtitle || '',
      category: scheduleInput.category || 'Tugas',
      repeat_cycle: scheduleInput.repeat || 'Sekali',
      subject: scheduleInput.subject || scheduleInput.detail || 'Matematika',
      color: scheduleInput.color || 'orange',
      target_screen: scheduleInput.target || 'guided',
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);
  return normalizeSchedule(data);
}
