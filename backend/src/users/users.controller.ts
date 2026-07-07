import { Controller, Get, Put, Post, Body, Param, Query, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  async getCurrentUser(@Request() req) {
    return this.usersService.getUserProfile(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiResponse({ status: 200, description: 'User retrieved' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserById(@Param('id') id: string) {
    return this.usersService.getUserProfile(id);
  }

  @Put('me')
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated' })
  async updateProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Put('me/settings')
  @ApiOperation({ summary: 'Update user settings' })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  async updateSettings(@Request() req, @Body() updateSettingsDto: UpdateSettingsDto) {
    return this.usersService.updateSettings(req.user.id, updateSettingsDto);
  }

  @Get('premium')
  @ApiOperation({ summary: 'Get premium status' })
  @ApiResponse({ status: 200, description: 'Premium status retrieved' })
  async getPremiumStatus(@Request() req) {
    // TODO: Implement premium status check
    return { isPremium: req.user.isPremium };
  }

  @Post('convert-guest')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Convert guest account to full account' })
  @ApiResponse({ status: 200, description: 'Account converted successfully' })
  @ApiResponse({ status: 400, description: 'Account is not a guest account or email exists' })
  async convertGuestAccount(@Request() req, @Body('email') email: string, @Body('password') password: string) {
    // TODO: Implement guest account conversion
    return { message: 'Guest account conversion not yet implemented' };
  }

  @Get('search')
  @ApiOperation({ summary: 'Search users' })
  @ApiResponse({ status: 200, description: 'Search results' })
  async searchUsers(
    @Query('q') query: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20
  ) {
    return this.usersService.searchUsers(query, page, limit);
  }
}
