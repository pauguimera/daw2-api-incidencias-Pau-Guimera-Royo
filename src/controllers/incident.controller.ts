import type { NextFunction, Request, Response } from 'express';
import type {
  CreateIncidentInput,
  Priority,
} from '../interfaces/incident.interface.js';
import * as incidentService from '../services/incident.service.js';
import { HttpError } from '../utils/http-error.js';

// ---------- Validaciones de entrada ----------

// Convierte el parámetro de ruta a número entero positivo o lanza 400
function parseId(raw: string): number {
  if (!/^\d+$/.test(raw)) {
    throw new HttpError(400, 'El id debe ser un número entero positivo');
  }
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) {
    throw new HttpError(400, 'El id debe ser un número entero positivo');
  }
  return id;
}

function isPriority(value: unknown): value is Priority {
  return value === 'low' || value === 'high';
}

// Valida el body y construye la entrada SOLO con title y priority
function parseCreateBody(body: unknown): CreateIncidentInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'El cuerpo debe ser un objeto JSON');
  }

  const { title, priority } = body as Record<string, unknown>;

  if (typeof title !== 'string') {
    throw new HttpError(400, 'El campo title es obligatorio y debe ser texto');
  }
  if (title.trim() === '') {
    throw new HttpError(400, 'El campo title no puede estar vacío');
  }
  if (!isPriority(priority)) {
    throw new HttpError(400, "El campo priority debe ser 'low' o 'high'");
  }

  // Se ignoran id, resolved y cualquier otro campo del body
  return { title: title.trim(), priority };
}

// ---------- Handlers ----------

export function listIncidents(
  _req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    res.status(200).json({ data: incidentService.getAllIncidents() });
  } catch (error) {
    next(error);
  }
}

export function getIncident(
  req: Request<{ id: string }>,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = parseId(req.params.id);
    res.status(200).json({ data: incidentService.getIncidentById(id) });
  } catch (error) {
    next(error);
  }
}

export function createIncident(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const input = parseCreateBody(req.body);
    res.status(201).json({ data: incidentService.createIncident(input) });
  } catch (error) {
    next(error);
  }
}
