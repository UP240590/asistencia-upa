import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SessionDocument = ClassSession & Document;

@Schema({ collection: 'sessions' })
export class ClassSession {
  @Prop({ type: Types.ObjectId, ref: 'Course', required: true })
  course: Types.ObjectId;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  topic: string;
}

export const SessionSchema = SchemaFactory.createForClass(ClassSession);
