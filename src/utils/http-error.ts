// Error con mensaje y estado HTTP.
// Lo lanzan el servicio o el controlador y lo recoge el middleware de errores.
export class HttpError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}
