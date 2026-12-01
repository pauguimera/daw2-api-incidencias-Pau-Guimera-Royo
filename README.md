# API de incidencias del aula

Práctica de 2.º DAW (Node.js). Es una API pequeña hecha con Express y TypeScript para gestionar las incidencias del aula: se pueden listar, consultar por id y crear nuevas. De momento no hay base de datos, las incidencias se guardan en un array en memoria, así que cada vez que se reinicia el servidor vuelven a estar solo las dos del principio.

He partido de este template: [template-node-ts-api-mongo](https://github.com/oriolcortes/template-node-ts-api-mongo)

## Cómo ponerlo en marcha

Hace falta Node 22 o superior y pnpm.

```bash
pnpm install
copy .env.example .env
pnpm dev
```

(En Linux o Mac sería `cp .env.example .env`).

Para probar la versión compilada:

```bash
pnpm build
pnpm start:local
```

## Lo que he aprendido del template

Antes de empezar estuve mirando el `package.json` y el `tsconfig.json`:

- `pnpm dev` usa `tsx watch`, que ejecuta directamente el TypeScript de `src/server.ts` y reinicia el servidor cada vez que guardo. Esto también hace que se pierdan los datos del array, cosa que tuve en cuenta al hacer las pruebas.
- `pnpm build` ejecuta `tsc` y deja el JavaScript compilado en la carpeta `dist`.
- `pnpm start:local` ejecuta ese JavaScript de `dist` cargando el `.env`.
- `noImplicitAny` hace que TypeScript se queje si algo se queda sin tipo y acabaría siendo `any`. Me obligó a tipar todos los parámetros.
- `noEmitOnError` hace que, si hay algún error de tipos, no se genere nada en `dist`.

Lo único que he cambiado de la configuración es `module` y `moduleResolution` a `NodeNext`, porque el `package.json` tiene `"type": "module"`. Por eso los imports entre mis archivos llevan `.js` al final aunque los archivos sean `.ts`, que al principio me parecía raro.

## Para qué sirve cada carpeta

- **interfaces**: aquí van los tipos. He puesto la interfaz `IIncident`, el tipo `Priority` (que solo puede ser `'low'` o `'high'`) y el tipo para crear una incidencia, que solo tiene `title` y `priority`.
- **routes**: dice qué función del controlador se ejecuta para cada método y URL.
- **controllers**: es la parte que habla con HTTP. Recibe la petición, comprueba que los datos sean correctos y devuelve la respuesta con su código.
- **services**: aquí están las reglas de negocio, como que no puede haber dos incidencias con el mismo título. También decide cuándo algo es un 404 o un 409.
- **repositories**: es la única parte que toca el array. Busca, lista y añade incidencias, y nada más.

Además he usado `utils` para la clase `HttpError` y `middlewares` para el middleware que gestiona los errores.

## Endpoints

- `GET /health` → `{"status":"ok"}`
- `GET /api/v1/incidents` → todas las incidencias
- `GET /api/v1/incidents/:id` → una incidencia
- `POST /api/v1/incidents` → crea una incidencia

Cuando algo va mal la respuesta tiene este formato: `{"error": "mensaje"}`.

## Pruebas

Hice las pruebas con la extensión REST Client usando el archivo `comprobar-api.http` que está en la raíz. Reinicié el servidor antes de empezar y no toqué el código mientras las hacía, para que no se reiniciara el array.

| Prueba | Resultado |
|---|---|
| `GET /health` | 200 |
| Listado | 200 |
| `GET` por id 1 | 200 |
| `GET` por id 9999 | 404 |
| `GET` por id abc | 400 |
| Alta de "Teclado del puesto 7" (high) | 201 |
| Repetir el alta con "  TECLADO DEL PUESTO 7  " | 409 |
| Título con tres espacios | 400 |
| Prioridad "urgent" | 400 |
| Listado final | 200, con 3 incidencias |

Respuesta del alta:

```json
{
  "data": {
    "id": 3,
    "title": "Teclado del puesto 7",
    "priority": "high",
    "resolved": false
  }
}
```

Algunos de los errores:

```json
{ "error": "Ya existe una incidencia con ese título" }
{ "error": "El campo title no puede estar vacío" }
{ "error": "El campo priority debe ser 'low' o 'high'" }
{ "error": "No existe ninguna incidencia con id 9999" }
{ "error": "El id debe ser un número entero positivo" }
```

También comprobé que el id nuevo es el 3, que el título se guarda sin los espacios de los extremos, que `resolved` empieza en `false` y que las altas rechazadas no añaden nada al listado. Al final compilé con `pnpm build`, arranqué con `pnpm start:local` y la versión de `dist` respondía igual.

## Qué pasa cuando llega un POST

1. La ruta recibe el `POST /api/v1/incidents` y llama a `createIncident` del controlador.
2. El controlador mira que el body sea un objeto, que `title` sea un texto que no quede vacío después de quitarle los espacios y que `priority` sea `low` o `high`. Si algo falla, devuelve un 400. Si está bien, crea un objeto solo con `title` y `priority`, así que si el cliente manda un `id` o un `resolved` se ignoran.
3. El servicio quita los espacios del título y le pregunta al repositorio si ya existe uno igual (sin mirar mayúsculas). Si existe, lanza un 409 y no se guarda nada.
4. Si no existe, el repositorio le pone el siguiente id, `resolved: false`, y la añade al array.
5. El controlador devuelve un 201 con la incidencia creada. Si en cualquier paso ha habido un error, se pasa con `next(error)` al middleware de errores, que es quien responde con el código y el mensaje.

## Si lo pasara a MongoDB

Lo que más cambiaría sería el repositorio: en lugar del array usaría un modelo de Mongoose (en la carpeta `models`) y las funciones serían asíncronas. Al servicio y al controlador habría que añadirles `async/await`, pero lo que hacen (validar, comprobar duplicados y responder) seguiría igual. Esto es justo lo bueno de separar en capas: el cambio queda bastante localizado.
