import { Type } from 'class-transformer';
import { IsArray, IsInt, IsMongoId, IsString, Max, Min, MinLength, ValidateNested } from 'class-validator';

class ScheduleDto {
  @IsArray()
  days: string[];

  @IsString()
  startTime: string;

  @IsString()
  endTime: string;
}

export class CreateCourseDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsString()
  code: string;

  @IsMongoId()
  professor: string;

  @IsInt()
  @Min(1)
  @Max(10)
  credits: number;

  @ValidateNested()
  @Type(() => ScheduleDto)
  schedule: ScheduleDto;
}
