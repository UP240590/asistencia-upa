import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Attendance, AttendanceDocument } from './schemas/attendance.schema';
import { CreateAttendanceDto } from './dto/create-attendance.dto';
import { UpdateAttendanceDto } from './dto/update-attendance.dto';

@Injectable()
export class AttendancesService {
  constructor(@InjectModel(Attendance.name) private attendanceModel: Model<AttendanceDocument>) {}

  async create(dto: CreateAttendanceDto) {
    try {
      return await this.attendanceModel.create(dto);
    } catch (err: any) {
      if (err.code === 11000) {
        throw new ConflictException('Este estudiante ya tiene asistencia registrada en esta sesion');
      }
      throw err;
    }
  }

  findAll() {
    return this.attendanceModel
      .find()
      .populate('student', 'name carnet')
      .populate('session', 'topic date')
      .exec();
  }

  async findOne(id: string) {
    const attendance = await this.attendanceModel
      .findById(id)
      .populate('student', 'name carnet')
      .populate('session', 'topic date')
      .exec();
    if (!attendance) throw new NotFoundException(`Asistencia ${id} no encontrada`);
    return attendance;
  }

  async update(id: string, dto: UpdateAttendanceDto) {
    const attendance = await this.attendanceModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!attendance) throw new NotFoundException(`Asistencia ${id} no encontrada`);
    return attendance;
  }

  async remove(id: string) {
    const attendance = await this.attendanceModel.findByIdAndDelete(id).exec();
    if (!attendance) throw new NotFoundException(`Asistencia ${id} no encontrada`);
    return { deleted: true, id };
  }
}
