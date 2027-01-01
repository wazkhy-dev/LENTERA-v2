import { supabase, isSupabaseConfigured } from '../lib/supabase.js';
import {
  getTodayIso,
  toLocalIsoDate,
  formatShortDate,
  getDayShortLabel,
  formatNowTimeLabel,
  parseLocalIsoDate,
} from '../utils/dateUtils.js';
import { dataUrlToBytes, sniffImageType, MAX_IMAGE_BYTES, MAX_IMAGE_ERROR } from '../utils/image.js';
import { generateDemoReply } from './aiTutorEngine.js';

const OLD_LS_KEY = 'lentera_local_db_v1';
const LS_KEY = 'lentera_local_db_v2';
const BUCKET = 'task-images';
const AI_COST = 5;

/** Mode demo (localStorage) hanya untuk development; tidak aktif di build produksi. */
export const DEMO_ALLOWED = import.meta.env?.PROD !== true;

function assertBackend() {
  if (!isSupabaseConfigured && !DEMO_ALLOWED) {
    throw new Error('Server belum dikonfigurasi. Hubungi pengelola aplikasi (VITE_SUPABASE_URL).');
  }
}

const unwrap = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

const SUBJECT_COLOR_MAP = {
  matematika: 'orange',
  fisika: 'blue',
  biologi: 'amber',
  kimia: 'purple',
};

export function pickSubjectColor(subject = '') {
  return SUBJECT_COLOR_MAP[subject.trim().toLowerCase()] || 'orange';
}

export function currentStreak(row) {
  const days = Number(row?.streak_days ?? row?.streakDays ?? 0);
  if (!row?.last_active_date) return days;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  return row.last_active_date >= toLocalIsoDate(y) ? days : 0;
}

export function normalizeProfile(row) {
  const level = row?.level || 'SMA / SMK';
  const kelas = row?.kelas || 'Kelas 11';
  const subjects = row?.subjects || 'Matematika, Fisika, Biologi';
  return {
    id: row?.id || 'local-demo',
    name: row?.name ?? 'Pelajar',
    username: row?.username || '',
    email: row?.email || '',
    level,
    kelas,
    grade: `${level} • ${kelas}`,
    subjects,
    subjectsList: subjects.split(',').map((s) => s.trim()).filter(Boolean),
    studyTime: row?.study_time || row?.studyTime || 'Sore (16.00-18.00)',
    aiStyle: row?.ai_style || row?.aiStyle || 'Bertahap (Sokratik)',
    streakDays: currentStreak(row),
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
    imageUrl: row.imageUrl || row.image_url || null,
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
    imageUrl: row.imageUrl || row.image_url || null,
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
  const since = new Date();
  since.setDate(since.getDate() - 6);
  const sinceIso = toLocalIsoDate(since);
  const activeDates = new Set();
  let todayMinutes = 0;
  for (const s of sessions) {
    const iso = s.iso_date || s.isoDate;
    if (!iso || iso < sinceIso || iso > todayIso) continue;
    const minutes = Number(s.duration_minutes ?? s.durationMinutes ?? 0);
    minsByDay[getDayShortLabel(parseLocalIsoDate(iso))] += minutes;
    activeDates.add(iso);
    if (iso === todayIso) todayMinutes += minutes;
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
  const consistencyPercent = Math.round((activeDates.size / 7) * 100);

  return {
    totalActive: activeTasks.length,
    completedCount,
    completionPercent,
    priorityTask,
    todayReminders,
    totalMinutes,
    todayMinutes,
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
      parsed.notificationsByUser = parsed.notificationsByUser || {};
      parsed.settingsByUser = parsed.settingsByUser || {};
      parsed.focusByUser = parsed.focusByUser || {};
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
    notificationsByUser: {},
    settingsByUser: {},
    focusByUser: {},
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
    if (!DEMO_ALLOWED) return null;
    const db = readLocalDb();
    if (!db.currentUserId) return null;
    const u = db.users.find((x) => x.id === db.currentUserId);
    if (!u) return null;
    const convs = (db.conversationsByUser[u.id] || []).map(normalizeConversation);
    const messagesByConv = {};
    for (const c of convs) {
      messagesByConv[c.id] = (db.messagesByConv[c.id] || []).map(normalizeMessage);
    }
    demoReminders(db, u.id);
    writeLocalDb(db);
    return {
      notifications: (db.notificationsByUser[u.id] || []).map(normalizeNotification),
      settings: normalizeSettings(db.settingsByUser[u.id]),
      focus: demoFocus(db.focusByUser[u.id]),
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

async function signPaths(paths) {
  const list = [...new Set(paths.filter((p) => p && !p.startsWith('data:')))];
  if (!list.length) return {};
  const { data } = await supabase.storage.from(BUCKET).createSignedUrls(list, 3600);
  return Object.fromEntries((data || []).filter((d) => d.signedUrl).map((d) => [d.path, d.signedUrl]));
}

async function withImage(rows, normalize) {
  const urls = await signPaths(rows.map((r) => r.image_url));
  return rows.map((r) => ({
    ...normalize({ ...r, imageUrl: urls[r.image_url] || (r.image_url?.startsWith('data:') ? r.image_url : null) }),
    imagePath: r.image_url,
  }));
}

export async function fetchUserDataFromSupabase(authUser) {
  const userId = authUser.id;
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  await supabase.rpc('set_timezone', { p_tz: tz });
  await supabase.rpc('sync_my_reminders');
  const results = await Promise.all([
    supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
    supabase.from('schedules').select('*').eq('user_id', userId).order('iso_date', { ascending: true }),
    supabase.from('learning_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(500),
    supabase.from('ai_conversations').select('*').eq('user_id', userId).order('updated_at', { ascending: false }),
    supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100),
    supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle(),
    supabase.rpc('focus_current'),
  ]);
  const [profileData, tasks, schedules, sessions, convs, notifs, settings, focus] = results.map(unwrap);

  let profileRow = profileData;
  if (!profileRow) {
    const base = authUser.email?.split('@')[0] || 'pelajar';
    profileRow = unwrap(
      await supabase
        .from('profiles')
        .insert({
          id: userId,
          name: authUser.user_metadata?.name || base,
          username: `${base}_${userId.slice(0, 4)}`,
          email: authUser.email || '',
        })
        .select('*')
        .single()
    );
  }

  return {
    profile: normalizeProfile(profileRow),
    tasks: await withImage(tasks || [], normalizeTask),
    schedules: (schedules || []).map(normalizeSchedule),
    sessions: sessions || [],
    conversations: (convs || []).map(normalizeConversation),
    messagesByConv: {},
    notifications: (notifs || []).map(normalizeNotification),
    settings: normalizeSettings(settings),
    focus: normalizeFocus(focus),
  };
}

export async function fetchMessagesRecord(userId, convId) {
  if (!isSupabaseConfigured) return (readLocalDb().messagesByConv[convId] || []).map(normalizeMessage);
  const rows = unwrap(
    await supabase
      .from('ai_messages')
      .select('*')
      .eq('user_id', userId)
      .eq('conversation_id', convId)
      .order('created_at', { ascending: false })
      .limit(200)
  );
  return withImage(rows.reverse(), normalizeMessage);
}

export async function signInAccount({ identifier, password }) {
  const cleanId = String(identifier || '').trim();
  if (!cleanId || !password) throw new Error('Username/email dan password wajib diisi.');
  assertBackend();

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
  assertBackend();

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
  assertBackend();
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

export async function updatePassword(password) {
  if (String(password || '').length < 6) throw new Error('Password minimal 6 karakter.');
  if (!isSupabaseConfigured) return;
  unwrap(await supabase.auth.updateUser({ password }));
}

export async function sendPasswordReset(emailOrId) {
  assertBackend();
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

  const name = String(updates.name ?? '').trim().slice(0, 60) || undefined;

  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.users = db.users.map((u) =>
      u.id === userId
        ? {
            ...u,
            name: name ?? u.name,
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
      name,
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

export async function uploadTaskImage(userId, dataUrl) {
  const bytes = dataUrlToBytes(dataUrl);
  const type = sniffImageType(bytes);
  if (!type) throw new Error('Format foto harus JPG, PNG, atau WEBP.');
  if (bytes.length > MAX_IMAGE_BYTES) throw new Error(MAX_IMAGE_ERROR);
  const path = `${userId}/${crypto.randomUUID()}.${type.split('/')[1]}`;
  unwrap(await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: type }));
  return path;
}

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
    demoNotify(db, userId, `task:${newTask.id}`, 'Tugas baru ditambahkan', `${newTask.title} (${newTask.subject})`, 'tasks');
    writeLocalDb(db);
    return newTask;
  }

  const imagePath = imageUrl ? await uploadTaskImage(userId, imageUrl) : null;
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
      image_url: imagePath,
      uploaded_label: uploadedLabel,
      cta_label: ctaLabel,
      target_screen: target,
    })
    .select('*')
    .single();
  if (error) {
    if (imagePath) await supabase.storage.from(BUCKET).remove([imagePath]);
    throw new Error(error.message);
  }
  return (await withImage([data], normalizeTask))[0];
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

  const current = unwrap(await supabase.from('tasks').select('status_tab').eq('id', taskId).eq('user_id', userId).single());
  const archived = current.status_tab === 'archived';
  const { data, error } = await supabase
    .from('tasks')
    .update({
      title: cleanTitle,
      description: String(desc ?? ''),
      subject: cleanSubject,
      subject_color: subjectColor,
      progress: pct,
      status_tab: archived ? 'archived' : statusTab,
      status_label: archived ? 'Arsip' : statusLabel,
      cta_label: ctaLabel,
      updated_at: new Date().toISOString(),
    })
    .eq('id', taskId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return (await withImage([data], normalizeTask))[0];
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
  return (await withImage([data], normalizeTask))[0];
}

export async function completeTaskRecord(userId, taskId, score = null) {
  if (isSupabaseConfigured) {
    const res = unwrap(await supabase.rpc('complete_task', { p_task_id: taskId, p_score: score }));
    return {
      task: (await withImage([res.task], normalizeTask))[0],
      session: res.session,
      profile: normalizeProfile(res.profile),
    };
  }

  const db = readLocalDb();
  const task = (db.tasksByUser[userId] || []).find((t) => String(t.id) === String(taskId));
  if (!task) throw new Error('Tugas tidak ditemukan.');
  Object.assign(task, {
    statusTab: 'done',
    status: 'Tugas Selesai',
    badge: score == null ? task.badge : score >= 75 ? 'Sudah Dikuasai' : 'Perlu Latihan Lagi',
    progress: 100,
    uploaded: formatNowTimeLabel('Selesai'),
    cta: 'Lihat Ringkasan',
    target: 'summary',
  });
  let session = null;
  const list = db.sessionsByUser[userId] || [];
  if (!list.some((x) => x.source !== 'focus' && x.task_id === task.id)) {
    session = demoSession(db, userId, { task_id: task.id, source: 'task', subject: task.subject, topic: task.title, duration_minutes: 0, score });
    const u = db.users.find((x) => x.id === userId);
    u.xp_points = Number(u.xp_points || 0) + 35;
    demoNotify(db, userId, `done:${task.id}`, 'Tugas selesai!', `${task.title} • +35 XP`, 'progress');
  }
  writeLocalDb(db);
  return { task, session, profile: normalizeProfile(db.users.find((x) => x.id === userId)) };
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
  return (await withImage([data], normalizeTask))[0];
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
  if (endTime <= startTime) throw new Error('Jam selesai harus setelah jam mulai.');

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
    demoNotify(db, userId, `schedule:${newItem.id}`, 'Pengingat belajar dijadwalkan', `${newItem.title} • ${newItem.date} ${newItem.startTime}`, 'calendar');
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
  if (endTime <= startTime) throw new Error('Jam selesai harus setelah jam mulai.');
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

/* ============================================================================
   AI (Edge Function `ai`), MODE FOKUS, NOTIFIKASI, PENGATURAN
   ============================================================================ */

async function invokeAi(body) {
  const { data, error } = await supabase.functions.invoke('ai', { body });
  if (!error) return data;
  const payload = await error.context?.json?.().catch(() => null);
  throw new Error(payload?.error || 'Layanan AI tidak bisa dihubungi.');
}

export async function sendChatRecord(userId, { conversationId, text, imageUrl = null, mode = 'Bimbing', requestId, profile, history = [] }) {
  if (isSupabaseConfigured) {
    const imagePath = imageUrl ? await uploadTaskImage(userId, imageUrl) : null;
    try {
      const res = await invokeAi({ action: 'chat', conversationId, text, imagePath, mode, requestId });
      return { ...res, messages: await withImage(res.messages, normalizeMessage) };
    } catch (err) {
      if (imagePath) await supabase.storage.from(BUCKET).remove([imagePath]);
      throw err;
    }
  }

  const db = readLocalDb();
  const u = db.users.find((x) => x.id === userId);
  if (Number(u.ai_points ?? 200) < AI_COST) throw new Error('Poin belajarmu habis.');
  const reply = generateDemoReply({ userText: text, mode, history, profile, hasImage: Boolean(imageUrl) });
  const make = (m, i) => ({ id: `msg-${Date.now()}-${i}`, conversationId, createdAt: new Date().toISOString(), ...m });
  const messages = [
    make({ role: 'user', content: text || 'Tolong bimbing aku mengerjakan foto soal ini.', imageUrl }, 0),
    make({ role: 'ai', step: `Demo • ${reply.stepLabel}`, content: reply.content }, 1),
  ].map(normalizeMessage);
  db.messagesByConv[conversationId] = [...(db.messagesByConv[conversationId] || []), ...messages];
  u.ai_points = Number(u.ai_points ?? 200) - AI_COST;
  writeLocalDb(db);
  return { messages, aiPoints: u.ai_points, suggestions: reply.suggestions };
}

export async function analyzeTaskRecord(taskId, force = false) {
  if (!isSupabaseConfigured) throw new Error('Analisis AI membutuhkan Supabase dan Edge Function `ai`.');
  return invokeAi({ action: 'analyze', taskId, force });
}

export function normalizeFocus(row) {
  if (!row) return null;
  return {
    id: row.id,
    taskId: row.task_id || null,
    subject: row.subject,
    topic: row.topic,
    status: row.status,
    plannedSeconds: row.planned_seconds,
    elapsedSeconds: row.elapsed_seconds,
    syncedAt: Date.now(),
  };
}

/** Hanya sesi yang masih berjalan/jeda, lengkap dengan durasi terpakai. */
function demoFocus(f) {
  if (!f || !['running', 'paused'].includes(f.status)) return null;
  return normalizeFocus({ ...f, elapsed_seconds: demoElapsed(f) });
}

function demoElapsed(f) {
  const live = f.status === 'running' ? Math.floor((Date.now() - f.resumed_at) / 1000) : 0;
  return Math.min(f.planned_seconds, f.accumulated + live);
}

export async function focusStartRecord(userId, plannedSeconds, task = null) {
  if (isSupabaseConfigured) {
    return normalizeFocus(unwrap(await supabase.rpc('focus_start', { p_planned_seconds: plannedSeconds, p_task_id: task?.id || null })));
  }
  const db = readLocalDb();
  let f = db.focusByUser[userId];
  if (!f || !['running', 'paused'].includes(f.status)) {
    f = {
      id: `f-${Date.now()}`, task_id: task?.id || null, subject: task?.subject || 'Umum', topic: task?.title || 'Sesi Fokus',
      planned_seconds: Math.max(60, plannedSeconds), accumulated: 0, resumed_at: Date.now(), status: 'running',
    };
    db.focusByUser[userId] = f;
    writeLocalDb(db);
  }
  return normalizeFocus({ ...f, elapsed_seconds: demoElapsed(f) });
}

/** action: pause | resume | complete | interrupt */
export async function focusTransitionRecord(userId, id, action) {
  if (isSupabaseConfigured) {
    return normalizeFocus(unwrap(await supabase.rpc('focus_transition', { p_id: id, p_action: action })));
  }
  const db = readLocalDb();
  const f = db.focusByUser[userId];
  const allowed = { pause: ['running'], resume: ['paused'], complete: ['running', 'paused'], interrupt: ['running', 'paused'] };
  if (!f || f.id !== id || !allowed[action]?.includes(f.status)) throw new Error('Perubahan status sesi fokus tidak valid.');
  const elapsed = demoElapsed(f);
  f.accumulated = elapsed;
  f.resumed_at = Date.now();
  f.status = { pause: 'paused', resume: 'running', complete: 'completed', interrupt: 'interrupted' }[action];
  if ((action === 'complete' || action === 'interrupt') && elapsed >= 60) {
    demoSession(db, userId, { task_id: f.task_id, source: 'focus', subject: f.subject, topic: f.topic, duration_minutes: Math.floor(elapsed / 60), score: null });
  }
  writeLocalDb(db);
  return normalizeFocus({ ...f, elapsed_seconds: elapsed });
}

export async function fetchSessionsRecord(userId) {
  if (!isSupabaseConfigured) return readLocalDb().sessionsByUser[userId] || [];
  return unwrap(await supabase.from('learning_sessions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(500));
}

export async function fetchProfileRecord(userId) {
  if (!isSupabaseConfigured) return normalizeProfile(readLocalDb().users.find((u) => u.id === userId));
  return normalizeProfile(unwrap(await supabase.from('profiles').select('*').eq('id', userId).single()));
}

const NOTIF_CTA = { tasks: 'Lihat di My Tasks', calendar: 'Buka Kalender Belajar', progress: 'Lihat Progres Belajar', focus: 'Mulai Fokus' };

export function normalizeNotification(row) {
  const created = new Date(row.created_at);
  return {
    id: row.id,
    title: row.title,
    desc: row.body,
    shortDesc: row.body,
    fullDesc: row.body,
    target: row.target,
    cta: NOTIF_CTA[row.target] || 'Buka',
    unread: !row.read_at,
    timeAgo: created.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
  };
}

export async function fetchNotificationsRecord(userId) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    demoReminders(db, userId);
    writeLocalDb(db);
    return (db.notificationsByUser[userId] || []).map(normalizeNotification);
  }
  await supabase.rpc('sync_my_reminders');
  return unwrap(
    await supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(100)
  ).map(normalizeNotification);
}

/** id kosong = tandai semua */
export async function markNotificationsReadRecord(userId, id = null) {
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    for (const n of db.notificationsByUser[userId] || []) if (!id || n.id === id) n.read_at = n.read_at || new Date().toISOString();
    writeLocalDb(db);
    return;
  }
  let q = supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('user_id', userId).is('read_at', null);
  if (id) q = q.eq('id', id);
  unwrap(await q);
}

export function normalizeSettings(row) {
  return {
    deadline: row?.notif_deadline ?? true,
    daily: row?.notif_daily ?? true,
    weekly: row?.notif_weekly ?? true,
  };
}

export async function saveSettingsRecord(userId, settings) {
  const row = { notif_deadline: settings.deadline, notif_daily: settings.daily, notif_weekly: settings.weekly };
  if (!isSupabaseConfigured) {
    const db = readLocalDb();
    db.settingsByUser[userId] = row;
    writeLocalDb(db);
    return;
  }
  unwrap(await supabase.from('user_settings').upsert({ user_id: userId, ...row, updated_at: new Date().toISOString() }));
}

/* ---------- pembantu mode demo ---------- */
function demoNotify(db, userId, key, title, body, target) {
  const list = (db.notificationsByUser[userId] ||= []);
  if (list.some((n) => n.id === key)) return;
  list.unshift({ id: key, title, body, target, created_at: new Date().toISOString(), read_at: null });
}

function demoReminders(db, userId) {
  if (db.settingsByUser[userId]?.notif_deadline === false) return;
  const now = new Date();
  const today = toLocalIsoDate(now);
  const weekday = now.getDay();
  for (const s of db.schedulesByUser[userId] || []) {
    const due =
      s.repeat === 'Harian' ? today >= s.isoDate
      : s.repeat === 'Mingguan' ? today >= s.isoDate && parseLocalIsoDate(s.isoDate).getDay() === weekday
      : s.isoDate === today && !s.isCompleted;
    const [h, m] = String(s.startTime).split(':').map(Number);
    const diff = h * 60 + m - (now.getHours() * 60 + now.getMinutes());
    if (s.remindBefore && due && diff >= 0 && diff <= 30) {
      demoNotify(db, userId, `remind:${s.id}:${today}`, 'Jadwal segera dimulai', `${s.title} pukul ${s.startTime}`, 'calendar');
    }
  }
}

function demoSession(db, userId, data) {
  const now = new Date();
  const session = { id: `ls-${Date.now()}`, iso_date: toLocalIsoDate(now), day_label: getDayShortLabel(now), ...data };
  db.sessionsByUser[userId] = [session, ...(db.sessionsByUser[userId] || [])];
  const u = db.users.find((x) => x.id === userId);
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  if (u.last_active_date !== session.iso_date) {
    u.streak_days = u.last_active_date === toLocalIsoDate(y) ? Number(u.streak_days || 0) + 1 : 1;
    u.last_active_date = session.iso_date;
  }
  return session;
}
