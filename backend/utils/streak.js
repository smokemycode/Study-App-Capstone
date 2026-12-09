// Study streak helpers. A "day" is a calendar day in UTC.
const DAY_MS = 24 * 60 * 60 * 1000;

// Turns a date into a whole day number, so two times on the same day match
function dayNumber(date) {
  return Math.floor(new Date(date).getTime() / DAY_MS);
}

// The streak after studying right now
export function nextStreak(user) {
  if (!user.lastStudied) return 1;
  const gap = dayNumber(Date.now()) - dayNumber(user.lastStudied);
  if (gap === 0) return user.streak || 1; // already studied today
  if (gap === 1) return user.streak + 1; // studied yesterday, keep it going
  return 1; // missed a day, start over
}

// The streak to show: 0 once a whole day has been missed
export function currentStreak(user) {
  if (!user.lastStudied) return 0;
  const gap = dayNumber(Date.now()) - dayNumber(user.lastStudied);
  return gap <= 1 ? user.streak : 0;
}
