import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Course, CourseDocument } from './schemas/course.schema';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';

@Injectable()
export class CoursesService {
  constructor(@InjectModel(Course.name) private courseModel: Model<CourseDocument>) {}

  create(dto: CreateCourseDto) {
    return this.courseModel.create(dto);
  }

  findAll() {
    return this.courseModel.find().populate('professor', 'name email').exec();
  }

  async findOne(id: string) {
    const course = await this.courseModel.findById(id).populate('professor', 'name email').exec();
    if (!course) throw new NotFoundException(`Curso ${id} no encontrado`);
    return course;
  }

  async update(id: string, dto: UpdateCourseDto) {
    const course = await this.courseModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!course) throw new NotFoundException(`Curso ${id} no encontrado`);
    return course;
  }

  async remove(id: string) {
    const course = await this.courseModel.findByIdAndDelete(id).exec();
    if (!course) throw new NotFoundException(`Curso ${id} no encontrado`);
    return { deleted: true, id };
  }
}
