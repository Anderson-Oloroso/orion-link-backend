import { Router } from 'express';
import { controllers } from './container.js';
import { requireAuth, requireRole } from '../middlewares/auth.middleware.js';

const { contractController } = controllers;
const router = Router();

router.get('/', contractController.handle('listPlans'));
router.post('/', requireAuth, requireRole('admin'), contractController.handle('createPlan'));

export default router;
