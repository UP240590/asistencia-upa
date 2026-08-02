import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AttendanceDocument = Attendance & Document;

@Schema({ collection: 'attendances' })
export class Attendance {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  student: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'ClassSession', required: true })
  session: Types.ObjectId;

  @Prop({ required: true, enum: ['presente', 'ausente', 'tardanza', 'justificado'] })
  status: string;
}

export const AttendanceSchema = SchemaFactory.createForClass(Attendance);
// Indice unico: evita registrar dos veces la asistencia de un mismo estudiante en la misma sesion
AttendanceSchema.index({ student: 1, session: 1 }, { unique: true });
