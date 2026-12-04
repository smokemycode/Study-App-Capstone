// Module URLs: /api/modules/...
import { Router } from 'express';
import { getModules, createModule } from '../controllers/moduleController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Every module route needs a signed-in user
router.use(requireAuth);
router.get('/', getModules);
router.post('/', createModule);

export default router;