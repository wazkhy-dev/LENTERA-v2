export const WEEKLY_FOCUS = [
  { day: "Sen", minutes: 34 },
  { day: "Sel", minutes: 52 },
  { day: "Rab", minutes: 43 },
  { day: "Kam", minutes: 76 },
  { day: "Jum", minutes: 67 },
  { day: "Sab", minutes: 35 },
  { day: "Min", minutes: 37 },
];

export const TOTAL_FOCUS_MINUTES = WEEKLY_FOCUS.reduce(
  (total, { minutes }) => total + minutes,
  0,
);
