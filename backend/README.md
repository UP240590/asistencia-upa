# Sistema de Control de Asistencia y Cursos — Backend (NestJS + MongoDB)

Proyecto Final — Bases de Datos Avanzadas — UPA

## 1. Tecnologías y librerías

- NestJS 10 (TypeScript)
- @nestjs/mongoose + Mongoose (conexión y esquemas de MongoDB)
- class-validator / class-transformer (validación de DTOs)

## 2. Instalación

```bash
npm install
cp .env.example .env
# Editar .env si tu MongoDB no corre en localhost:27017
```

## 3. Ejecución

Requiere tener la base de datos ya creada y con datos (ver carpeta `database/` del repositorio,
sección de Base de Datos: `01-create-collections.js` y `02-seed-data.js`).

```bash
npm run start:dev
```

El servidor queda disponible en `http://localhost:3000/api`.

## 4. Endpoints — CRUD (ABCD)

| Recurso | Crear | Listar | Ver uno | Actualizar | Eliminar |
|---|---|---|---|---|---|
| Usuarios | `POST /api/users` | `GET /api/users` | `GET /api/users/:id` | `PATCH /api/users/:id` | `DELETE /api/users/:id` |
| Cursos | `POST /api/courses` | `GET /api/courses` | `GET /api/courses/:id` | `PATCH /api/courses/:id` | `DELETE /api/courses/:id` |
| Sesiones | `POST /api/sessions` | `GET /api/sessions` | `GET /api/sessions/:id` | `PATCH /api/sessions/:id` | `DELETE /api/sessions/:id` |
| Asistencias | `POST /api/attendances` | `GET /api/attendances` | `GET /api/attendances/:id` | `PATCH /api/attendances/:id` | `DELETE /api/attendances/:id` |

## 5. Consultas avanzadas (Aggregation Framework)

Implementadas en `src/modules/reports/reports.service.ts`.

### `GET /api/reports/attendance-rate`
**Objetivo de negocio:** calcula el porcentaje de asistencia de cada curso, relacionando
`sessions` → `attendances` → `courses` con `$lookup`, `$group` y `$project`. Permite a
coordinación académica detectar cursos con mayor ausentismo general.

### `GET /api/reports/at-risk-students?threshold=75`
**Objetivo de negocio:** identifica estudiantes con menos del 75% de asistencia en algún curso,
relacionando `attendances` → `sessions` → `users` → `courses`, agrupando por la combinación
`{estudiante, curso}`. Permite avisar a tiempo a quienes están en riesgo de perder la materia por
inasistencia.

## 6. Estructura de carpetas

```
src/
  modules/
    users/        (schema, dto, service, controller, module)
    courses/       (schema, dto, service, controller, module)
    sessions/       (schema, dto, service, controller, module)
    attendances/    (schema, dto, service, controller, module)
    reports/         (service + controller de las 2 agregaciones)
  app.module.ts
  main.ts
```
