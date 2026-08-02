// =========================================================
// Sistema de Control de Asistencia y Cursos - Seed Data
// Ejecutar DESPUES de 01-create-collections.js
// mongosh "mongodb://localhost:27017/asistencia_upa" database/02-seed-data.js
// =========================================================

db = db.getSiblingDB("asistencia_upa");

const hashedPassword = "$2b$10$examplehashvalueusedforseeddatapurposesonly1234567890";

// ---------- USERS ----------
const usersResult = db.users.insertMany([
  { name: "Dra. Patricia Alas", email: "palas@upa.edu.sv", password: hashedPassword, role: "professor", carnet: null, active: true, createdAt: new Date() },
  { name: "Ing. Roberto Cea", email: "rcea@upa.edu.sv", password: hashedPassword, role: "professor", carnet: null, active: true, createdAt: new Date() },
  { name: "Rafael Gomez", email: "rafael@upa.edu.sv", password: hashedPassword, role: "student", carnet: "UPA-2023-0101", active: true, createdAt: new Date() },
  { name: "Maria Lopez", email: "maria@upa.edu.sv", password: hashedPassword, role: "student", carnet: "UPA-2023-0102", active: true, createdAt: new Date() },
  { name: "Carlos Ruiz", email: "carlos@upa.edu.sv", password: hashedPassword, role: "student", carnet: "UPA-2023-0103", active: true, createdAt: new Date() },
  { name: "Sofia Martinez", email: "sofia@upa.edu.sv", password: hashedPassword, role: "student", carnet: "UPA-2023-0104", active: true, createdAt: new Date() }
]);
const ids = Object.values(usersResult.insertedIds);
const [profPatricia, profRoberto, rafael, maria, carlos, sofia] = ids;

// ---------- COURSES ----------
const coursesResult = db.courses.insertMany([
  { name: "Bases de Datos Avanzadas", code: "BD-301", professor: profPatricia, credits: 4, schedule: { days: ["Lunes", "Miercoles"], startTime: "18:00", endTime: "20:00" }, active: true },
  { name: "Desarrollo Web con NestJS", code: "DW-410", professor: profRoberto, credits: 4, schedule: { days: ["Martes", "Jueves"], startTime: "17:00", endTime: "19:00" }, active: true }
]);
const [courseBD, courseDW] = Object.values(coursesResult.insertedIds);

// ---------- SESSIONS ----------
const sessionsResult = db.sessions.insertMany([
  { course: courseBD, date: new Date("2026-07-06"), topic: "Modelado de colecciones en MongoDB" },
  { course: courseBD, date: new Date("2026-07-13"), topic: "Aggregation Framework" },
  { course: courseBD, date: new Date("2026-07-20"), topic: "Indices y validadores $jsonSchema" },
  { course: courseDW, date: new Date("2026-07-07"), topic: "Modulos y controladores en NestJS" },
  { course: courseDW, date: new Date("2026-07-14"), topic: "Mongoose y Schemas" }
]);
const [s1, s2, s3, s4, s5] = Object.values(sessionsResult.insertedIds);

// ---------- ATTENDANCES ----------
db.attendances.insertMany([
  // Sesion 1 - BD
  { student: rafael, session: s1, status: "presente" },
  { student: maria, session: s1, status: "presente" },
  { student: carlos, session: s1, status: "ausente" },
  { student: sofia, session: s1, status: "tardanza" },
  // Sesion 2 - BD
  { student: rafael, session: s2, status: "presente" },
  { student: maria, session: s2, status: "ausente" },
  { student: carlos, session: s2, status: "ausente" },
  { student: sofia, session: s2, status: "presente" },
  // Sesion 3 - BD
  { student: rafael, session: s3, status: "presente" },
  { student: maria, session: s3, status: "justificado" },
  { student: carlos, session: s3, status: "ausente" },
  { student: sofia, session: s3, status: "presente" },
  // Sesion 4 - DW
  { student: rafael, session: s4, status: "presente" },
  { student: maria, session: s4, status: "presente" },
  // Sesion 5 - DW
  { student: rafael, session: s5, status: "tardanza" },
  { student: maria, session: s5, status: "presente" }
]);

print("Seed insertado: " + ids.length + " usuarios, 2 cursos, 5 sesiones, 16 registros de asistencia.");
