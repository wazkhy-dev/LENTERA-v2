const HARI_PANJANG = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
const HARI_TITLE = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_PANJANG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const BULAN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const HARI_SINGKAT_SENIN = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** Format Date object to local YYYY-MM-DD (avoids UTC shift in WIB/WITA/WIT) */
export function toLocalIsoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayIso() {
  return toLocalIsoDate(new Date());
}

export function parseLocalIsoDate(isoStr) {
  if (!isoStr || typeof isoStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) {
    return new Date();
  }
  const [y, m, d] = isoStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** e.g. "SELASA, 29 DESEMBER 2026" */
export function formatLongHeaderDate(date = new Date()) {
  const dayName = HARI_PANJANG[date.getDay()];
  const dayNum = date.getDate();
  const monthName = BULAN_PANJANG[date.getMonth()].toUpperCase();
  const year = date.getFullYear();
  return `${dayName}, ${dayNum} ${monthName} ${year}`;
}

/** e.g. "Desember 2026" */
export function formatMonthYear(year, monthIndex) {
  return `${BULAN_PANJANG[monthIndex]} ${year}`;
}

/** e.g. "29 Des 2026" */
export function formatShortDate(isoStr) {
  const dt = parseLocalIsoDate(isoStr);
  return `${dt.getDate()} ${BULAN_PENDEK[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** e.g. "Selasa, 29 Des 2026" */
export function formatFullScheduleDate(isoStr) {
  const dt = parseLocalIsoDate(isoStr);
  return `${HARI_TITLE[dt.getDay()]}, ${dt.getDate()} ${BULAN_PENDEK[dt.getMonth()]} ${dt.getFullYear()}`;
}

/** Returns 'Sen' | 'Sel' | 'Rab' | 'Kam' | 'Jum' | 'Sab' | 'Min' for a given Date */
export function getDayShortLabel(date = new Date()) {
  const jsDay = date.getDay(); // 0=Sun..6=Sat
  const mondayIdx = (jsDay + 6) % 7;
  return HARI_SINGKAT_SENIN[mondayIdx];
}

/**
 * Returns the 7 days (Monday -> Sunday) of the week containing `baseDate`:
 * [{ label: 'Sen', num: 28, isoDate: '2026-12-28', isToday: false }, ...]
 */
export function getCurrentWeekStrip(baseDate = new Date()) {
  const todayIso = getTodayIso();
  const mondayOffset = (baseDate.getDay() + 6) % 7;
  const monday = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - mondayOffset);

  return HARI_SINGKAT_SENIN.map((label, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const isoDate = toLocalIsoDate(d);
    return {
      label,
      num: d.getDate(),
      monthIndex: d.getMonth(),
      year: d.getFullYear(),
      isoDate,
      isToday: isoDate === todayIso,
    };
  });
}

/** Header label for a week strip, e.g. "Desember 2026" or "Des 2026 – Jan 2027" */
export function formatWeekStripTitle(weekStrip) {
  if (!weekStrip || weekStrip.length === 0) {
    const now = new Date();
    return formatMonthYear(now.getFullYear(), now.getMonth());
  }
  const first = weekStrip[0];
  const last = weekStrip[weekStrip.length - 1];
  if (first.monthIndex === last.monthIndex && first.year === last.year) {
    return formatMonthYear(first.year, first.monthIndex);
  }
  if (first.year === last.year) {
    return `${BULAN_PENDEK[first.monthIndex]} – ${BULAN_PENDEK[last.monthIndex]} ${first.year}`;
  }
  return `${BULAN_PENDEK[first.monthIndex]} ${first.year} – ${BULAN_PENDEK[last.monthIndex]} ${last.year}`;
}

/**
 * Builds a Monday-first monthly calendar grid (35 or 42 cells) for any (year, monthIndex).
 * Each cell: { d, isoDate, dim, isToday }
 */
export function buildMonthGrid(year, monthIndex) {
  const todayIso = getTodayIso();
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const totalCells = startOffset + daysInMonth > 35 ? 42 : 35;

  const cells = [];
  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, 1 - startOffset + i);
    const isoDate = toLocalIsoDate(cellDate);
    const dim = cellDate.getMonth() !== monthIndex;
    cells.push({
      d: cellDate.getDate(),
      isoDate,
      dim,
      isToday: isoDate === todayIso,
    });
  }
  return cells;
}

/** e.g. "Hari ini, 02.38" */
export function formatNowTimeLabel(prefix = 'Diunggah') {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${prefix}: Hari ini, ${hh}.${mm}`;
}
