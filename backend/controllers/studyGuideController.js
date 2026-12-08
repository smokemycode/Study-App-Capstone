// Study guide logic: AI summary, key terms, code examples and questions for one module
import Question from "../models/Question.js";
import { generateStudyGuide } from "../utils/ai.js";
import { textFromNotes, textFromPdf, textFromUrl } from "../utils/extractText.js";

// Makes an Error that carries an HTTP status for our error handler
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Works out which kind of material was sent. Only one is allowed: a PDF file, a link, or pasted notes.
async function getStudyText(req) {
  const notes = req.body?.notes?.trim();
  const url = req.body?.url?.trim();
  const sent = [req.file, url, notes].filter(Boolean).length;

  if (sent === 0) throw httpError(400, 'Paste some notes or add a link.');
  if (sent > 1) throw httpError(400, 'Send only one of notes or a link, not both.');

  if (req.file) return { text: await textFromPdf(req.file.buffer), saved: {} };
  if (url) return { text: await textFromUrl(url), saved: { link: url } };
  return { text: textFromNotes(notes), saved: { text: notes } };
}

// POST /api/modules/:moduleId/study-guide (loadOwnedModule already checked the owner). Builds a guide + 10 questions with AI and saves the module. Running it again replaces the guide and the questions, never yours.
export async function createStudyGuide(req, res) {
  const { text, saved } = await getStudyText(req);
  const guide = await generateStudyGuide(text, req.module.title);

  Object. assign(req.module, saved, {
    summary: guide.summary,
    keyTerms: guide.keyTerms,
    codeExamples: guide.codeExamples.filter((ex) => ex.code.trim()),
  });
  const module = await req.module.save();

  await Question.deleteMany({ module: module._id, source: 'AI' });
  const questions = await Question.insertMany(
    guide.questions.map((q) => ({ ...q, module: module._id, owner:req.user._id, source: 'AI' }))
  );

  res.status(201).json({ module, questions });
}

// DELETE /api/modules/:moduleId/study-guide: Clears the guide and deletes only the questions the AI wrote
export async function deleteStudyGuide(req, res) {
  req.module.summary = '';
  req.module.keyTerms = [];
  req.module.codeExamples = [];
  const module = await req.module.save();

  await Question.deleteMany({ module: module._id, source: 'AI' });
  res.json({ module });
}