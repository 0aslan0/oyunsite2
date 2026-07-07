import { Controller, Get, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LeaderboardsService } from './leaderboards.service';

@ApiTags('leaderboards')
@Controller('leaderboards')
export class LeaderboardsController {
  constructor(private leaderboardsService: LeaderboardsService) {}

  @Get('global')
  @ApiOperation({ summary: 'Get global leaderboard' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async getGlobalLeaderboard(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 100,
    @Query('period') period: 'daily' | 'weekly' | 'monthly' | 'season' | 'all_time' = 'all_time'
  ) {
    return this.leaderboardsService.getGlobalLeaderboard({ page, limit, period });
  }

  @Get('country/:country')
  @ApiOperation({ summary: 'Get country leaderboard' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async getCountryLeaderboard(
    @Param('country') country: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 100
  ) {
    return this.leaderboardsService.getCountryLeaderboard(country, { page, limit });
  }

  @Get('category/:categoryId')
  @ApiOperation({ summary: 'Get category leaderboard' })
  @ApiResponse({ status: 200, description: 'Leaderboard retrieved' })
  async getCategoryLeaderboard(
    @Param('categoryId') categoryId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 100
  ) {
    return this.leaderboardsService.getCategoryLeaderboard(categoryId, { page, limit });
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get user rank' })
  @ApiResponse({ status: 200, description: 'User rank retrieved' })
  async getUserRank(@Param('userId') userId: string) {
    return this.leaderboardsService.getUserRank(userId);
  }

  @Get('top')
  @ApiOperation({ summary: 'Get top players' })
  @ApiResponse({ status: 200, description: 'Top players retrieved' })
  async getTopPlayers(@Query('count') count: number = 10) {
    return this.leaderboardsService.getTopPlayers(count);
  }
}
