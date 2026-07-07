import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get admin dashboard' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved' })
  async getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  @ApiOperation({ summary: 'Get all users' })
  @ApiResponse({ status: 200, description: 'Users retrieved' })
  async getUsers(@Query() query: any) {
    return this.adminService.getUsers(query);
  }

  @Post('users/:id/ban')
  @ApiOperation({ summary: 'Ban a user' })
  @ApiResponse({ status: 200, description: 'User banned' })
  async banUser(@Param('id') id: string, @Body('reason') reason: string) {
    return this.adminService.banUser(id, reason);
  }

  @Post('users/:id/unban')
  @ApiOperation({ summary: 'Unban a user' })
  @ApiResponse({ status: 200, description: 'User unbanned' })
  async unbanUser(@Param('id') id: string) {
    return this.adminService.unbanUser(id);
  }

  @Delete('users/:id')
  @ApiOperation({ summary: 'Delete a user' })
  @ApiResponse({ status: 200, description: 'User deleted' })
  async deleteUser(@Param('id') id: string) {
    return this.adminService.deleteAdminUser(id);
  }

  @Get('products')
  @ApiOperation({ summary: 'Get all products' })
  @ApiResponse({ status: 200, description: 'Products retrieved' })
  async getProducts(@Query() query: any) {
    return this.adminService.getProducts(query);
  }

  @Get('reports')
  @ApiOperation({ summary: 'Get all reports' })
  @ApiResponse({ status: 200, description: 'Reports retrieved' })
  async getReports(@Query() query: any) {
    return this.adminService.getReports(query);
  }

  @Post('reports/:id/resolve')
  @ApiOperation({ summary: 'Resolve a report' })
  @ApiResponse({ status: 200, description: 'Report resolved' })
  async resolveReport(
    @Param('id') id: string,
    @Request() req,
    @Body('action') action: string
  ) {
    return this.adminService.resolveReport(id, req.user.id, action);
  }

  @Get('analytics')
  @ApiOperation({ summary: 'Get analytics data' })
  @ApiResponse({ status: 200, description: 'Analytics retrieved' })
  async getAnalytics(@Query('period') period: 'daily' | 'weekly' | 'monthly' = 'daily') {
    return this.adminService.getAnalytics(period);
  }

  @Get('config')
  @ApiOperation({ summary: 'Get system configuration' })
  @ApiResponse({ status: 200, description: 'Configuration retrieved' })
  async getSystemConfig() {
    return this.adminService.getSystemConfig();
  }

  @Put('config/:key')
  @ApiOperation({ summary: 'Update system configuration' })
  @ApiResponse({ status: 200, description: 'Configuration updated' })
  async updateSystemConfig(@Param('key') key: string, @Body('value') value: string) {
    return this.adminService.updateSystemConfig(key, value);
  }

  @Get('feature-flags')
  @ApiOperation({ summary: 'Get feature flags' })
  @ApiResponse({ status: 200, description: 'Feature flags retrieved' })
  async getFeatureFlags() {
    return this.adminService.getFeatureFlags();
  }

  @Put('feature-flags/:id')
  @ApiOperation({ summary: 'Update feature flag' })
  @ApiResponse({ status: 200, description: 'Feature flag updated' })
  async updateFeatureFlag(
    @Param('id') id: string,
    @Body('enabled') enabled: boolean,
    @Body('rollout') rollout: number
  ) {
    return this.adminService.updateFeatureFlag(id, enabled, rollout);
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'Get audit logs' })
  @ApiResponse({ status: 200, description: 'Audit logs retrieved' })
  async getAuditLogs(@Query() query: any) {
    return this.adminService.getAuditLogs(query);
  }

  @Get('home-content')
  @ApiOperation({ summary: 'Get home page content' })
  @ApiResponse({ status: 200, description: 'Home page content retrieved' })
  async getHomePageContent() {
    return this.adminService.getHomePageContent();
  }

  @Put('home-content')
  @ApiOperation({ summary: 'Update home page content' })
  @ApiResponse({ status: 200, description: 'Home page content updated' })
  async updateHomePageContent(@Body() updates: Record<string, string>) {
    return this.adminService.updateHomePageContent(updates);
  }
}
