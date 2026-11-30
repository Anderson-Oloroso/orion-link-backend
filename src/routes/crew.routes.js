import { Router } from 'express';
import { controllers } from './container.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { opsController } = controllers;
const router = Router();

router.get('/', requireAuth, requireRole('admin', 'support_agent', 'field_tech'), opsController.handle('listCrews'));

export default router;
