// Trophies are worked out from your stats each time, so nothing extra is saved
const TROPHIES = [
  {
    id: "first-steps",
    icon: "🌱",
    name: "First Steps",
    hint: "Answer your first question",
    test: (s) => s.xp > 0,
  },
  {
    id: "rising-star",
    icon: "⭐",
    name: "Rising Star",
    hint: "Earn 100 XP",
    test: (s) => s.xp >= 100,
  },
  {
    id: "on-fire",
    icon: "🔥",
    name: "On Fire",
    hint: "Study 3 days in a row",
    test: (s) => s.bestStreak >= 3,
  },
  {
    id: "week-warrior",
    icon: "📅",
    name: "Week Warrior",
    hint: "Study 7 days in a row",
    test: (s) => s.bestStreak >= 7,
  },
  {
    id: "ten-mastered",
    icon: "🧠",
    name: "Big Brain",
    hint: "Master 10 questions",
    test: (s) => s.totals.Mastered >= 10,
  },
  {
    id: "module-master",
    icon: "🏆",
    name: "Module Master",
    hint: "Master every question in a module",
    test: (s) => s.modules.some((m) => m.total > 0 && m.Mastered === m.total),
  },
];

// Every trophy, each with earned: true or false
export function getTrophies(stats) {
  return TROPHIES.map(({ test, ...trophy }) => ({
    ...trophy,
    earned: test(stats),
  }));
}
