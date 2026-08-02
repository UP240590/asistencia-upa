import { IsEnum, IsMongoId } from 'class-validator';

export enum AttendanceStatus {
  PRESENTE = 'presente',
  AUSENTE = 'ausente',
  TARDANZA = 'tardanza',
  JUSTIFICADO = 'justificado',
}

export class CreateAttendanceDto {
  @IsMongoId()
  student: string;

  @IsMongoId()
  session: string;

  @IsEnum(AttendanceStatus)
  status: AttendanceStatus;
}
