import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ClassSession, SessionDocument } from './schemas/session.schema';
import { CreateSessionDto } from './dto/create-session.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@Injectable()
export class SessionsService {
  constructor(@InjectModel(ClassSession.name) private sessionModel: Model<SessionDocument>) {}

  create(dto: CreateSessionDto) {
    return this.sessionModel.create(dto);
  }

  findAll() {
    return this.sessionModel.find().populate('course', 'name code').exec();
  }

  async findOne(id: string) {
    const session = await this.sessionModel.findById(id).populate('course', 'name code').exec();
    if (!session) throw new NotFoundException(`Sesion ${id} no encontrada`);
    return session;
  }

  async update(id: string, dto: UpdateSessionDto) {
    const session = await this.sessionModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    if (!session) throw new NotFoundException(`Sesion ${id} no encontrada`);
    return session;
  }

  async remove(id: string) {
    const session = await this.sessionModel.findByIdAndDelete(id).exec();
    if (!session) throw new NotFoundException(`Sesion ${id} no encontrada`);
    return { deleted: true, id };
  }
}
