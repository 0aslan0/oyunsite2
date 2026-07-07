import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReportDto } from './dto/create-report.dto';

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a report' })
  @ApiResponse({ status: 201, description: 'Report created' })
  async createReport(@Request() req, @Body() createReportDto: CreateReportDto) {
    return this.reportsService.createReport(req.user.id, createReportDto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get user reports' })
  @ApiResponse({ status: 200, description: 'Reports retrieved' })
  async getUserReports(
    @Request() req,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('status') status?: string
  ) {
    return this.reportsService.getUserReports(req.user.id, { page, limit, status });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get report by ID' })
  @ApiResponse({ status: 200, description: 'Report retrieved' })
  async getReport(@Param('id') id: string) {
    return this.reportsService.getReport(id);
  }
}
