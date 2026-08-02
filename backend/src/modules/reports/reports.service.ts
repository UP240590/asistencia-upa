import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassSession, SessionDocument } from '../sessions/schemas/session.schema';
import { Attendance, AttendanceDocument } from '../attendances/schemas/attendance.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(ClassSession.name) private sessionModel: Model<SessionDocument>,
    @InjectModel(Attendance.name) private attendanceModel: Model<AttendanceDocument>,
  ) {}

  // ---------------------------------------------------------
  // CONSULTA AVANZADA 1: Porcentaje de asistencia por curso
  // Utilidad de negocio: coordinacion academica detecta que cursos
  // tienen mayor ausentismo general para investigar causas y actuar.
  // ---------------------------------------------------------
  getAttendanceRateByCourse() {
    return this.sessionModel.aggregate([
      {
        $lookup: {
          from: 'attendances',
          localField: '_id',
          foreignField: 'session',
          as: 'records',
        },
      },
      { $unwind: '$records' },
      {
        $group: {
          _id: '$course',
          totalRegistros: { $sum: 1 },
          presentes: {
            $sum: { $cond: [{ $in: ['$records.status', ['presente', 'tardanza']] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'courses',
          localField: '_id',
          foreignField: '_id',
          as: 'courseInfo',
        },
      },
      { $unwind: '$courseInfo' },
      {
        $project: {
          _id: 0,
          curso: '$courseInfo.name',
          codigo: '$courseInfo.code',
          totalRegistros: 1,
          presentes: 1,
          porcentajeAsistencia: {
            $round: [{ $multiply: [{ $divide: ['$presentes', '$totalRegistros'] }, 100] }, 1],
          },
        },
      },
      { $sort: { porcentajeAsistencia: 1 } },
    ]);
  }

  // ---------------------------------------------------------
  // CONSULTA AVANZADA 2: Estudiantes en riesgo por inasistencia (< 75%)
  // Utilidad de negocio: identifica automaticamente a los estudiantes
  // en riesgo de perder la materia por faltas, segun reglamento.
  // ---------------------------------------------------------
  async getAtRiskStudents(threshold = 75) {
    return this.attendanceModel.aggregate([
      {
        $lookup: {
          from: 'sessions',
          localField: 'session',
          foreignField: '_id',
          as: 'sessionInfo',
        },
      },
      { $unwind: '$sessionInfo' },
      {
        $group: {
          _id: { student: '$student', course: '$sessionInfo.course' },
          totalSesiones: { $sum: 1 },
          presentes: {
            $sum: { $cond: [{ $in: ['$status', ['presente', 'tardanza']] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          student: '$_id.student',
          course: '$_id.course',
          totalSesiones: 1,
          presentes: 1,
          porcentaje: { $multiply: [{ $divide: ['$presentes', '$totalSesiones'] }, 100] },
        },
      },
      { $match: { porcentaje: { $lt: threshold } } },
      { $lookup: { from: 'users', localField: 'student', foreignField: '_id', as: 'studentInfo' } },
      { $unwind: '$studentInfo' },
      { $lookup: { from: 'courses', localField: 'course', foreignField: '_id', as: 'courseInfo' } },
      { $unwind: '$courseInfo' },
      {
        $project: {
          _id: 0,
          estudiante: '$studentInfo.name',
          carnet: '$studentInfo.carnet',
          curso: '$courseInfo.name',
          porcentajeAsistencia: { $round: ['$porcentaje', 1] },
        },
      },
      { $sort: { porcentajeAsistencia: 1 } },
    ]);
  }
}
