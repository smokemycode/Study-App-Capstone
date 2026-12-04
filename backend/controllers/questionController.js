// Question logic: practice questions inside one of the user's modules
import Question from '../models/Question.js';

// Checks a question's fields. Returns an error message, or '' if all good
function checkQuestion({ prompt, choices, answer }) {
    if (!prompt || !prompt.trim()) return 'Question prompt is required';
    if (!Array.isArray(choices) || choices.length < 2) return 'Give at least 2 choices';
    if (choices.some((c) => !c || !String(c).trim())) return 'Choices cannot be empty';
    if (!choices.includes(answer)) return 'The answer must be one of the choices';
    return '';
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