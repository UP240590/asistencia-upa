import { IsDateString, IsMongoId, IsString } from 'class-validator';

export class CreateSessionDto {
  @IsMongoId()
  course: string;

  @IsDateString()
  date: string;

  @IsString()
  topic: string;
}
