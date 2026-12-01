import type {
  CreateIncidentInput,
  IIncident,
} from '../interfaces/incident.interface.js';
import * as incidentRepository from '../repositories/incident.repository.js';
import { HttpError } from '../utils/http-error.js';

export function getAllIncidents(): IIncident[] {
  return incidentRepository.findAll();
}

// El repositorio devuelve null; el servicio decide que eso es un 404
export function getIncidentById(id: number): IIncident {
  const incident = incidentRepository.findById(id);
  if (incident === null) {
    throw new HttpError(404, `No existe ninguna incidencia con id ${id}`);
  }
  return incident;
}

// Regla de negocio: no puede haber dos incidencias con el mismo título.
// Si hay conflicto se lanza el error ANTES de tocar el array.
export function createIncident(input: CreateIncidentInput): IIncident {
  const title = input.title.trim();

  if (incidentRepository.findByTitle(title) !== null) {
    throw new HttpError(409, 'Ya existe una incidencia con ese título');
  }

  return incidentRepository.create({ title, priority: input.priority });
}
