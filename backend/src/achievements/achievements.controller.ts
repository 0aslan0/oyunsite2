import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AchievementsService } from './achievements.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('achievements')
@Controller('achievements')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AchievementsController {
  constructor(private achievementsService: AchievementsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all achievements' })
  @ApiResponse({ status: 200, description: 'Achievements retrieved' })
  async getAllAchievements() {
    return this.achievementsService.getAllAchievements();
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user achievements' })
  @ApiResponse({ status: 200, description: 'User achievements retrieved' })
  async getUserAchievements(@Request() req) {
    return this.achievementsService.getUserAchievements(req.user.id);
  }

  @Post('check')
  @ApiOperation({ summary: 'Check and unlock achievements' })
  @ApiResponse({ status: 200, description: 'Achievements checked' })
  async checkAchievements(@Request() req) {
    return this.achievementsService.checkAndUnlockAchievements(req.user.id);
  }
}
