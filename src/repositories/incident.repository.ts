import type {
  CreateIncidentInput,
  IIncident,
} from '../interfaces/incident.interface.js';

// Array tipado en memoria: se reinicia al reiniciar el proceso
const incidents: IIncident[] = [
  { id: 1, title: 'Proyector sin señal', priority: 'high', resolved: false },
  { id: 2, title: 'Ratón sustituido', priority: 'low', resolved: true },
];

// Contador para generar los ids de las siguientes altas
let nextId = 3;

export function findAll(): IIncident[] {
  return [...incidents];
}

export function findById(id: number): IIncident | null {
  return incidents.find((incident) => incident.id === id) ?? null;
}

// Busca por título sin espacios en los extremos y sin distinguir mayúsculas
export function findByTitle(title: string): IIncident | null {
  const normalized = title.trim().toLowerCase();
  return (
    incidents.find(
      (incident) => incident.title.trim().toLowerCase() === normalized
    ) ?? null
  );
}

export function create(input: CreateIncidentInput): IIncident {
  const incident: IIncident = {
    id: nextId++,
    title: input.title,
    priority: input.priority,
    resolved: false,
  };
  incidents.push(incident);
  return incident;
}
