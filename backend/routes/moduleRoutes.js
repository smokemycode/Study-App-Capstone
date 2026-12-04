// Module URLs: /api/modules/...
import { Router } from 'express';
import { getModules, createModule, getModule, updateModule, deleteModule } from '../controllers/moduleController.js';
import { requireAuth } from '../middleware/auth.js';
import { loadOwnedModule } from '../middleware/loadModule.js';

const router = Router();

// Every module route needs a signed-in user
router.use(requireAuth);
router.get('/', getModules);
router.post('/', createModule);
router.get('/:id', loadOwnedModule, getModule);
router.put('/:id', loadOwnedModule, updateModule);
router.delete('/:id', loadOwnedModule, deleteModule);

export default router;