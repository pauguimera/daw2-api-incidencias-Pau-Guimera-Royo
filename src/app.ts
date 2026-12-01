import express from 'express';
import type { Request, Response } from 'express';
import { errorMiddleware } from './middlewares/error.middleware.js';
import incidentRoutes from './routes/incident.routes.js';

const app = express();

// Permite leer el body JSON en req.body
app.use(express.json());

// Ruta de comprobación
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Rutas de incidencias
app.use('/api/v1/incidents', incidentRoutes);

// Middleware de errores: siempre al final
app.use(errorMiddleware);

export default app;
