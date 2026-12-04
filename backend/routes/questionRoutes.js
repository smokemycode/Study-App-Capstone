// Question URLs: /api/modules/:moduleId/questions/...
import { Router } from 'express';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, answerQuestion } from '../controllers/questionController.js';

// mergeParams lets this router read :moduleId from the module URL
const router = Router({ mergeParams: true });

router.get('/', getQuestions);
router.post('/', createQuestion);
router.put('/:questionId', updateQuestion);
router.delete('/:questionId', deleteQuestion);
router.post('/:questionId/answer', answerQuestion);

export default router;