import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CourseDocument = Course & Document;

@Schema()
export class Schedule {
  @Prop({ type: [String], required: true })
  days: string[];

  @Prop({ required: true })
  startTime: string;

  @Prop({ required: true })
  endTime: string;
}

@Schema({ collection: 'courses' })
export class Course {
  @Prop({ required: true, minlength: 3 })
  name: string;

  @Prop({ required: true, unique: true })
  code: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  professor: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 10 })
  credits: number;

  @Prop({ type: Schedule, required: true })
  schedule: Schedule;

  @Prop({ default: true })
  active: boolean;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
