import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClassSession, SessionSchema } from './schemas/session.schema';
import { SessionsService } from './sessions.service';
import { SessionsController } from './sessions.controller';

@Module({
  imports: [MongooseModule.forFeature([{ name: ClassSession.name, schema: SessionSchema }])],
  controllers: [SessionsController],
  providers: [SessionsService],
  exports: [MongooseModule],
})
export class SessionsModule {}
