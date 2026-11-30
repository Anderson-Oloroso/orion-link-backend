import { Router } from 'express';
import { controllers } from './container.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { opsController } = controllers;
const router = Router();

router.get('/', opsController.handle('listOutages'));
router.post('/', requireAuth, requireRole('admin', 'support_agent'), opsController.handle('declareOutage'));
router.put('/:id/resolve', requireAuth, requireRole('admin', 'support_agent'), opsController.handle('resolveOutage'));

export default router;
