import express from "express";
import type { Request, Response } from "express";

const app = express();

// Permite leer el body JSON en req.body
app.use(express.json());

// Ruta de comprobación
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Aquí montaremos las rutas de incidencias
// Aquí irá el middleware de errores (siempre al final)

export default app;
