// Progress: counts the signed-in user's questions by status, per module and per topic
import Question from "../models/Question.js";
import { currentStreak } from "../utils/streak.js";
import { getTrophies } from "../utils/trophies.js";

// A fresh set of counters
function emptyCounts() {
  return { New: 0, Learning: 0, Mastered: 0, total: 0 };
}

// Adds one question's status to a set of counters
function addTo(counts, status) {
  counts[status] += 1;
  counts.total += 1;
}

// GET /api/progress
export async function getProgress(req, res) {
  const questions = await Question.find({ owner: req.user._id }).populate(
    "module",
    "title",
  );

  const totals = emptyCounts();
  const byModule = {};

  for (const q of questions) {
    if (!q.module) continue;
    addTo(totals, q.status);

    const id = q.module._id.toString();
    if (!byModule[id]) {
      byModule[id] = {
        moduleId: id,
        title: q.module.title,
        ...emptyCounts(),
        topics: {},
      };
    }
    addTo(byModule[id], q.status);

    const topic = q.topic || "General";
    if (!byModule[id].topics[topic]) byModule[id].topics[topic] = emptyCounts();
    addTo(byModule[id].topics[topic], q.status);
  }

  const modules = Object.values(byModule);
  const { xp, bestStreak } = req.user;

  res.json({
    totals,
    modules,
    player: { xp, streak: currentStreak(req.user), bestStreak },
    trophies: getTrophies({ xp, bestStreak, totals, modules }),
  });
}
