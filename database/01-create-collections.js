// =========================================================
// Sistema de Control de Asistencia y Cursos - UPA
// Creacion de colecciones con validadores $jsonSchema
// Ejecutar: mongosh "mongodb://localhost:27017/asistencia_upa" database/01-create-collections.js
// =========================================================

db = db.getSiblingDB("asistencia_upa");

// ---------- USERS (estudiantes y profesores) ----------
db.createCollection("users", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "email", "password", "role", "active", "createdAt"],
      properties: {
        name: { bsonType: "string", minLength: 3 },
        email: { bsonType: "string", pattern: "^.+@.+\\..+$" },
        password: { bsonType: "string", description: "Hash de contrasena" },
        role: { enum: ["student", "professor", "admin"] },
        carnet: { bsonType: ["string", "null"], description: "Solo aplica a estudiantes" },
        active: { bsonType: "bool" },
        createdAt: { bsonType: "date" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });

// ---------- COURSES ----------
db.createCollection("courses", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["name", "code", "professor", "credits", "schedule", "active"],
      properties: {
        name: { bsonType: "string", minLength: 3 },
        code: { bsonType: "string", description: "Codigo unico de materia, ej. BD-301" },
        professor: { bsonType: "objectId", description: "Referencia a users._id (role=professor)" },
        credits: { bsonType: "int", minimum: 1, maximum: 10 },
        schedule: {
          bsonType: "object",
          required: ["days", "startTime", "endTime"],
          properties: {
            days: {
              bsonType: "array",
              items: { enum: ["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado"] }
            },
            startTime: { bsonType: "string" },
            endTime: { bsonType: "string" }
          }
        },
        active: { bsonType: "bool" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});
db.courses.createIndex({ code: 1 }, { unique: true });
db.courses.createIndex({ professor: 1 });
db.courses.createIndex({ name: "text" });

// ---------- SESSIONS (clases individuales de un curso) ----------
db.createCollection("sessions", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["course", "date", "topic"],
      properties: {
        course: { bsonType: "objectId", description: "Referencia a courses._id" },
        date: { bsonType: "date" },
        topic: { bsonType: "string" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});
db.sessions.createIndex({ course: 1, date: 1 }); // indice compuesto: sesiones de un curso ordenadas por fecha

// ---------- ATTENDANCES ----------
db.createCollection("attendances", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["student", "session", "status"],
      properties: {
        student: { bsonType: "objectId", description: "Referencia a users._id (role=student)" },
        session: { bsonType: "objectId", description: "Referencia a sessions._id" },
        status: { enum: ["presente", "ausente", "tardanza", "justificado"] }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
});
// indice compuesto: consulta principal del sistema (asistencia de un estudiante por sesion)
db.attendances.createIndex({ student: 1, session: 1 }, { unique: true }); // evita doble registro
db.attendances.createIndex({ session: 1, status: 1 }); // acelera % de asistencia por sesion/curso

print("Colecciones creadas con validadores $jsonSchema e indices.");
