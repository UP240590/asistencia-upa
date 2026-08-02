// =========================================================
// Sistema de Control de Asistencia y Cursos - Consultas Avanzadas
// Ejecutar: mongosh "mongodb://localhost:27017/asistencia_upa" database/03-aggregations.js
// =========================================================

db = db.getSiblingDB("asistencia_upa");

// ---------------------------------------------------------
// AGREGACION 1: Porcentaje de asistencia por curso
// UTILIDAD DE NEGOCIO: permite a coordinacion academica ver de un
// vistazo que cursos tienen mayor ausentismo general, para investigar
// causas (horario, profesor, modalidad) y tomar acciones correctivas.
// ---------------------------------------------------------
print("\n=== AGREGACION 1: Porcentaje de asistencia por curso ===");
db.sessions.aggregate([
  {
    $lookup: {
      from: "attendances",
      localField: "_id",
      foreignField: "session",
      as: "records"
    }
  },
  { $unwind: "$records" },
  {
    $group: {
      _id: "$course",
      totalRegistros: { $sum: 1 },
      presentes: {
        $sum: { $cond: [{ $in: ["$records.status", ["presente", "tardanza"]] }, 1, 0] }
      }
    }
  },
  {
    $lookup: {
      from: "courses",
      localField: "_id",
      foreignField: "_id",
      as: "courseInfo"
    }
  },
  { $unwind: "$courseInfo" },
  {
    $project: {
      _id: 0,
      curso: "$courseInfo.name",
      codigo: "$courseInfo.code",
      totalRegistros: 1,
      presentes: 1,
      porcentajeAsistencia: {
        $round: [{ $multiply: [{ $divide: ["$presentes", "$totalRegistros"] }, 100] }, 1]
      }
    }
  },
  { $sort: { porcentajeAsistencia: 1 } }
]).forEach(printjson);


// ---------------------------------------------------------
// AGREGACION 2: Estudiantes en riesgo por inasistencia (< 75% por curso)
// UTILIDAD DE NEGOCIO: identifica automaticamente a los estudiantes que
// segun el reglamento academico estan en riesgo de perder la materia
// por faltas, para que el profesor o coordinacion los contacte a tiempo.
// ---------------------------------------------------------
print("\n=== AGREGACION 2: Estudiantes en riesgo (< 75% de asistencia) ===");
db.attendances.aggregate([
  {
    $lookup: {
      from: "sessions",
      localField: "session",
      foreignField: "_id",
      as: "sessionInfo"
    }
  },
  { $unwind: "$sessionInfo" },
  {
    $group: {
      _id: { student: "$student", course: "$sessionInfo.course" },
      totalSesiones: { $sum: 1 },
      presentes: {
        $sum: { $cond: [{ $in: ["$status", ["presente", "tardanza"]] }, 1, 0] }
      }
    }
  },
  {
    $project: {
      student: "$_id.student",
      course: "$_id.course",
      totalSesiones: 1,
      presentes: 1,
      porcentaje: { $multiply: [{ $divide: ["$presentes", "$totalSesiones"] }, 100] }
    }
  },
  { $match: { porcentaje: { $lt: 75 } } },
  {
    $lookup: { from: "users", localField: "student", foreignField: "_id", as: "studentInfo" }
  },
  { $unwind: "$studentInfo" },
  {
    $lookup: { from: "courses", localField: "course", foreignField: "_id", as: "courseInfo" }
  },
  { $unwind: "$courseInfo" },
  {
    $project: {
      _id: 0,
      estudiante: "$studentInfo.name",
      carnet: "$studentInfo.carnet",
      curso: "$courseInfo.name",
      porcentajeAsistencia: { $round: ["$porcentaje", 1] }
    }
  },
  { $sort: { porcentajeAsistencia: 1 } }
]).forEach(printjson);
