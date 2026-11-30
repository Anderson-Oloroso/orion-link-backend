import { Router } from 'express';
import { controllers } from './container.js';
import { OperationsValidator } from '../validators/orion.validators.js';
import { requireAuth } from '../middlewares/auth.middleware.js';

const { opsController } = controllers;
const router = Router();

router.get('/', requireAuth, opsController.handle('listDiagnostics'));
router.post('/run', requireAuth, OperationsValidator.runDiagnostic(), opsController.handle('runDiagnostic'));

export default router;
