import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StatisticsService } from './statistics.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('statistics')
@Controller('statistics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StatisticsController {
  constructor(private statisticsService: StatisticsService) {}

  @Get('my')
  @ApiOperation({ summary: 'Get current user statistics' })
  @ApiResponse({ status: 200, description: 'Statistics retrieved' })
  async getUserStatistics(@Request() req) {
    return this.statisticsService.getUserStatistics(req.user.id);
  }

  @Get('my/history')
  @ApiOperation({ summary: 'Get user game history' })
  @ApiResponse({ status: 200, description: 'Game history retrieved' })
  async getUserGameHistory(
    @Request() req,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('mode') mode?: string
  ) {
    return this.statisticsService.getUserGameHistory(req.user.id, { page, limit, mode });
  }

  @Get('my/categories')
  @ApiOperation({ summary: 'Get user category statistics' })
  @ApiResponse({ status: 200, description: 'Category statistics retrieved' })
  async getCategoryStatistics(@Request() req) {
    return this.statisticsService.getCategoryStatistics(req.user.id);
  }

  @Get('my/countries')
  @ApiOperation({ summary: 'Get user country statistics' })
  @ApiResponse({ status: 200, description: 'Country statistics retrieved' })
  async getCountryStatistics(@Request() req) {
    return this.statisticsService.getCountryStatistics(req.user.id);
  }

  @Get('global')
  @ApiOperation({ summary: 'Get global statistics' })
  @ApiResponse({ status: 200, description: 'Global statistics retrieved' })
  async getGlobalStatistics() {
    return this.statisticsService.getGlobalStatistics();
  }
}
