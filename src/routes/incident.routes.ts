import { Router } from 'express';
import * as incidentController from '../controllers/incident.controller.js';

// Asocia método + URL con el controlador. Se monta en /api/v1/incidents
const router = Router();

router.get('/', incidentController.listIncidents);
router.get('/:id', incidentController.getIncident);
router.post('/', incidentController.createIncident);

export default router;
