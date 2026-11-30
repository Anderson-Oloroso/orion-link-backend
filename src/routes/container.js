import { Database } from '../config/database.config.js';
import { UserRepository } from '../repositories/user.repository.js';
import { OltRepository, NapBoxRepository, OnuRepository } from '../repositories/topology.repository.js';
import { ServicePlanRepository, ContractRepository } from '../repositories/contract.repository.js';
import { DiagnosticRepository, MassOutageRepository } from '../repositories/diagnostic-outage.repository.js';
import { TicketRepository, CrewRepository, DispatchRepository } from '../repositories/ticket-dispatch.repository.js';
import { AuthService, UserService } from '../services/auth-user.service.js';
import { TopologyService, ContractService } from '../services/topology-contract.service.js';
import { DiagnosticService, MassOutageService, TicketService, DispatchService } from '../services/operations.service.js';
import { AuthController, UserController } from '../controllers/auth-user.controller.js';
import { TopologyController, ContractController, OperationsController } from '../controllers/operations.controller.js';

/**
 * Contenedor de Inyección de Dependencias Orientado a Objetos
 * Instancia Repositorios → Servicios → Controladores compartidos por los enrutadores de entidad.
 */
const pool = Database.getPool();

// 1. Instancias de Repositorios
const userRepo = new UserRepository(pool);
const oltRepo = new OltRepository(pool);
const napRepo = new NapBoxRepository(pool);
const onuRepo = new OnuRepository(pool);
const planRepo = new ServicePlanRepository(pool);
const contractRepo = new ContractRepository(pool);
const diagnosticRepo = new DiagnosticRepository(pool);
const outageRepo = new MassOutageRepository(pool);
const ticketRepo = new TicketRepository(pool);
const crewRepo = new CrewRepository(pool);
const dispatchRepo = new DispatchRepository(pool);

// 2. Instancias de Servicios
const authService = new AuthService(userRepo);
const userService = new UserService(userRepo);
const topologyService = new TopologyService(oltRepo, napRepo, onuRepo);
const contractService = new ContractService(contractRepo, planRepo);
const diagnosticService = new DiagnosticService(diagnosticRepo, contractRepo);
const outageService = new MassOutageService(outageRepo);
const ticketService = new TicketService(ticketRepo, contractRepo);
const dispatchService = new DispatchService(dispatchRepo, crewRepo);

// 3. Instancias de Controladores
const authController = new AuthController(authService);
const userController = new UserController(userService);
const topologyController = new TopologyController(topologyService);
const contractController = new ContractController(contractService);
const opsController = new OperationsController({
    diagnosticService,
    outageService,
    ticketService,
    dispatchService
});

export const controllers = {
    authController,
    userController,
    topologyController,
    contractController,
    opsController
};
