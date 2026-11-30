import { Router } from 'express';
import { controllers } from './container.js';

const { opsController } = controllers;
const router = Router();

router.get('/summary', opsController.handle('getDashboardSummary'));

export default router;
