import { Controller, Get, Query } from '@nestjs/common';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  // GET /api/reports/attendance-rate
  @Get('attendance-rate')
  getAttendanceRate() {
    return this.reportsService.getAttendanceRateByCourse();
  }

  // GET /api/reports/at-risk-students?threshold=75
  @Get('at-risk-students')
  getAtRiskStudents(@Query('threshold') threshold?: string) {
    const t = threshold ? Number(threshold) : 75;
    return this.reportsService.getAtRiskStudents(t);
  }
}
