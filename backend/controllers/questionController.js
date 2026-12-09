// Question logic: practice questions inside one of the user's modules
import mongoose from 'mongoose';
import Question from '../models/Question.js';
import User from '../models/User.js';
import { nextStreak } from '../utils/streak.js';

// The steps a question climbs as you get it right
const STATUS_STEPS = ['New', 'Learning', 'Mastered'];

// Checks a question's fields. Returns an error message, or '' if all good
function checkQuestion({ prompt, choices, answer }) {
    if (!prompt || !prompt.trim()) return 'Question prompt is required';
    if (!Array.isArray(choices) || choices.length < 2) return 'Give at least 2 choices';
    if (choices.some((c) => !c || !String(c).trim())) return 'Choices cannot be empty';
    if (!choices.includes(answer)) return 'The answer must be one of the choices';
    return '';
}

// Finds one question inside this module. Sends a 404 and returns null if it isn't there
async function findQuestion(req, res) {
    const { questionId } = req.params;
    if (!mongoose.isValidObjectId(questionId)) {
        res.status(404).json({ message: 'Question not found' });
        return null;
    }
    const question = await Question.findOne({ _id: questionId, module: req.module._id });
    if (!question) {
        res.status(404).json({ message: 'Question not found' });
    }
    return question;
}

// GET /api/modules/:moduleId/questions: every question in this module, oldest first
export async function getQuestions(req, res) {
    const questions = await Question.find({ module: req.module._id }).sort({ createdAt: 1 });
    res.json(questions);
}

// POST /api/modules/:moduleId/questions: add a hand-written question
export async function createQuestion(req, res) {
    const { topic, prompt, choices, answer } = req.body;
    const problem = checkQuestion({ prompt, choices, answer });
    if (problem) {
        return res.status(400).json({ message: problem });
    }
    const created = await Question.create({
        module: req.module._id,
        owner: req.user._id,
        topic,
        prompt,
        choices,
        answer,
        source: 'manual',
    });
    res.status(201).json(created);
}

// PUT /api/modules/:moduleId/questions/:questionId: edit a question
export async function updateQuestion(req, res) {
    const question = await findQuestion(req, res);
    if (!question) return;
    const { topic, prompt, choices, answer } = req.body;
    // Start from what's saved, then swap in whatever was sent
    const updated = {
        topic: topic ?? question.topic,
        prompt: prompt ?? question.prompt,
        choices: choices ?? question.choices,
        answer: answer ?? question.answer,
    };
    const problem = checkQuestion(updated);
    if (problem) {
        return res.status(400).json({ message: problem });
    }
    question.set(updated);
    const saved = await question.save();
    res.json(saved);
}

// DELETE /api/modules/:moduleId/questions/:questionId: delete a question
export async function deleteQuestion(req, res) {
    const question = await findQuestion(req, res);
    if (!question) return;
    await question.deleteOne();
    res.json({ message: 'Question deleted', id: question._id });
}

// POST /api/modules/:moduleId/questions/:questionId/answer  body: { "choice": "..." }
export async function answerQuestion(req, res) {
    const question = await findQuestion(req, res);
    if (!question) return;
    const { choice } = req.body;
    if (!question.choices.includes(choice)) {
        return res.status(400).json({ message: 'Pick one of the choices' });
    }
    const correct = choice === question.answer;
    const step = STATUS_STEPS.indexOf(question.status);
    const lastStep = STATUS_STEPS.length - 1;
    const newStep = correct ? Math.min(step + 1, lastStep) : Math.max(step - 1, 0);
    question.status = STATUS_STEPS[newStep];
    await question.save();
    
    // XP: 10 for a right answer, 2 for trying. Streak counts study days in a row.
    const xpGained = correct ? 10 : 2;
    const streak = nextStreak(req.user);
    const player = await User.findByIdAndUpdate(
        req.user._id,
        {
            $inc: { xp: xpGained },
            $set: { streak, lastStudied: new Date() },
            $max: { bestStreak: streak },
        },
        { returnDocument: 'after' },
    );

    res.json({
        correct,
        answer: question.answer,
        status: question.status,
        xpGained,
        xp: player.xp,
        streak: player.streak,
    });
}