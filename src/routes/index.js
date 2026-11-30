import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import planRoutes from './plan.routes.js';
import contractRoutes from './contract.routes.js';
import topologyRoutes from './topology.routes.js';
import diagnosticRoutes from './diagnostic.routes.js';
import outageRoutes from './outage.routes.js';
import ticketRoutes from './ticket.routes.js';
import crewRoutes from './crew.routes.js';
import dispatchRoutes from './dispatch.routes.js';
import dashboardRoutes from './dashboard.routes.js';

/**
 * Enrutador Agregador `/api/v1` — Reúne los 11 sub-enrutadores desacoplados por entidad.
 */
const apiRouter = Router();

apiRouter.use('/auth', authRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/plans', planRoutes);
apiRouter.use('/contracts', contractRoutes);
apiRouter.use('/topology', topologyRoutes);
apiRouter.use('/diagnostics', diagnosticRoutes);
apiRouter.use('/outages', outageRoutes);
apiRouter.use('/tickets', ticketRoutes);
apiRouter.use('/crews', crewRoutes);
apiRouter.use('/dispatches', dispatchRoutes);
apiRouter.use('/dashboard', dashboardRoutes);

export default apiRouter;
