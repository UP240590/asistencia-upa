# Sistema de Control de Asistencia y Cursos — Base de Datos (MongoDB)

Proyecto Final — Bases de Datos Avanzadas — UPA

## 1. Descripción del proyecto

Sistema para que profesores registren la asistencia de sus estudiantes por sesión de clase, y que
coordinación académica pueda detectar automáticamente cursos con alto ausentismo y estudiantes en
riesgo de perder la materia por faltas, según el reglamento académico.

## 2. Justificación del diseño / valor agregado

- Se separa `sessions` de `attendances` porque una sesión (una clase en una fecha) tiene *muchos*
  registros de asistencia (uno por estudiante); modelarlo así evita documentos gigantes y permite
  agregar estudiantes a un curso sin reescribir sesiones pasadas.
- `users` unifica estudiantes y profesores con un campo `role`, evitando dos colecciones casi
  idénticas; el campo `carnet` queda nulo para profesores.
- Se usa un **índice único compuesto** `{student, session}` en `attendances` para que sea
  *imposible a nivel de base de datos* registrar dos veces la asistencia del mismo estudiante en
  la misma sesión — una regla de negocio crítica resuelta con una restricción de datos, no solo
  con lógica de aplicación.
- Validadores `$jsonSchema` en las 4 colecciones garantizan integridad aunque se inserte
  directamente en la base de datos.

## 3. Estructura de colecciones

### `users`
| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | PK |
| `name` | string | Nombre completo |
| `email` | string | Único, indexado |
| `password` | string | Hash de contraseña |
| `role` | enum `student` \| `professor` \| `admin` | Rol |
| `carnet` | string \| null | Solo para estudiantes |
| `active` | bool | Estado |
| `createdAt` | date | Fecha de registro |

### `courses`
| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | PK |
| `name` | string | Nombre de la materia |
| `code` | string | Código único, ej. `BD-301` |
| `professor` | ObjectId → `users._id` | Referencia (role=professor) |
| `credits` | int | Número de créditos |
| `schedule.days` | array de enum | Días de clase |
| `schedule.startTime` / `endTime` | string | Horario |
| `active` | bool | Estado |

### `sessions`
| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | PK |
| `course` | ObjectId → `courses._id` | Referencia |
| `date` | date | Fecha de la clase |
| `topic` | string | Tema visto |

### `attendances`
| Campo | Tipo | Descripción |
|---|---|---|
| `_id` | ObjectId | PK |
| `student` | ObjectId → `users._id` | Referencia (role=student) |
| `session` | ObjectId → `sessions._id` | Referencia |
| `status` | enum | presente, ausente, tardanza, justificado |

**Diagrama de relaciones:**

```
users(professor) ── (1:N) ── courses ── (1:N) ── sessions ── (1:N) ── attendances ── (N:1) ── users(student)
```

## 4. Característica avanzada de base de datos

1. **Validadores `$jsonSchema`** (`validationLevel: strict`, `validationAction: error`) en las 4
   colecciones, incluyendo restricciones de tipo `enum` para roles y estados de asistencia.
2. **Índice único compuesto** `attendances { student: 1, session: 1 }`: impide duplicar el
   registro de asistencia de un mismo estudiante en la misma sesión, garantizando integridad de
   negocio directamente en la base de datos.
3. Índices adicionales de rendimiento: `sessions {course, date}`, `attendances {session, status}`,
   `courses {code}` único, e índice de texto en `courses.name`.

## 5. Consultas avanzadas (Aggregation Framework)

Ambas en `database/03-aggregations.js`, con su justificación de negocio en comentarios:

1. **Porcentaje de asistencia por curso** (`$lookup` + `$group` + `$cond` + `$project`): detecta
   cursos con mayor ausentismo general.
2. **Estudiantes en riesgo de reprobar por inasistencia** (`$lookup` + `$group` por estudiante y
   curso + `$match` de porcentaje menor a 75%): lista automáticamente a quiénes contactar antes de
   que pierdan la materia.

## 6. Cómo ejecutar

Requisitos: MongoDB 6+ y `mongosh`.

```bash
# 1. Crear colecciones con validadores e índices
mongosh "mongodb://localhost:27017/asistencia_upa" database/01-create-collections.js

# 2. Insertar datos de prueba
mongosh "mongodb://localhost:27017/asistencia_upa" database/02-seed-data.js

# 3. Ejecutar las consultas avanzadas
mongosh "mongodb://localhost:27017/asistencia_upa" database/03-aggregations.js
```

## 7. Integrantes del equipo

| Nombre | Rol en el proyecto |
|---|---|
| Integrante 1 | Modelado de colecciones y validadores |
| Integrante 2 | Seed data e índices |
| Integrante 3 | Aggregation Framework y documentación |

*(Reemplazar con los nombres reales del equipo)*
