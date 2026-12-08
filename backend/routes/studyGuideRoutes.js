// Study guide URLs: /api/modules/:moduleId/study-guide
import { Router } from 'express';
import { createStudyGuide, deleteStudyGuide } from '../controllers/studyGuideController.js';

// mergeParams lets this router read :moduleId from the module URL
const router = Router({ mergeParams: true });

router.post('/', createStudyGuide); // JSON { notes }
router.delete('/', deleteStudyGuide);

export default router;