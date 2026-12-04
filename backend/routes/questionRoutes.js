// Question URLs: /api/modules/:moduleId/questions/...
import { Router } from 'express';
import { getQuestions, createQuestion } from '../controllers/questionController.js';

// mergeParams lets this router read :moduleId from the module URL
const router = Router({ mergeParams: true });

router.get('/', getQuestions);
router.post('/', createQuestion);

export default router;