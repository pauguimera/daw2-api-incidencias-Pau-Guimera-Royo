import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../utils/http-error.js';

// Middleware de errores: Express lo reconoce porque tiene 4 parámetros
export function errorMiddleware(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message });
    return;
  }

  // JSON mal formado: express.json() lanza un SyntaxError con status 400
  if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
    res.status(400).json({ error: 'El cuerpo no es un JSON válido' });
    return;
  }

  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
