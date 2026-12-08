// Study guide URLs: /api/modules/:moduleId/study-guide
import { Router } from 'express';
import { createStudyGuide, deleteStudyGuide } from '../controllers/studyGuideController.js';
import { uploadPdf } from '../middleware/upload.js';

// mergeParams lets this router read :moduleId from the module URL
const router = Router({ mergeParams: true });

router.post('/', uploadPdf, createStudyGuide); // JSON { notes } or { url }, or form-data with a "pdf" file
router.delete('/', deleteStudyGuide);

export default router;