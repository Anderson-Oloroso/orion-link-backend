import { Router } from 'express';
import { controllers } from './container.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { topologyController } = controllers;
const router = Router();

router.get('/olts', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), topologyController.handle('listOlts'));
router.post('/olts', requireAuth, requireRole('admin'), topologyController.handle('createOlt'));
router.get('/naps', topologyController.handle('listNaps'));
router.post('/naps', requireAuth, requireRole('admin'), topologyController.handle('createNap'));
router.get('/onus', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), topologyController.handle('listOnus'));
router.post('/onus', requireAuth, requireRole('admin', 'support_agent'), topologyController.handle('createOnu'));

export default router;
