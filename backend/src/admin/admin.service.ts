import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getDashboard() {
    const [
      totalUsers,
      activeUsers,
      totalGames,
      activeGames,
      totalProducts,
      activeProducts,
      reports,
      pendingReports
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
          }
        }
      }),
      this.prisma.game.count(),
      this.prisma.game.count({
        where: { status: 'playing' }
      }),
      this.prisma.product.count(),
      this.prisma.product.count({
        where: { isActive: true }
      }),
      this.prisma.report.count(),
      this.prisma.report.count({
        where: { status: 'pending' }
      })
    ]);

    return {
      totalUsers,
      activeUsers,
      totalGames,
      activeGames,
      totalProducts,
      activeProducts,
      reports,
      pendingReports,
      systemHealth: await this.getSystemHealth()
    };
  }

  async getSystemHealth() {
    // This would check actual system health
    return {
      status: 'healthy',
      cpu: 45,
      memory: 60,
      disk: 55,
      database: 'connected',
      redis: 'connected'
    };
  }

  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    isBanned?: boolean;
    isAdmin?: boolean;
  }) {
    const { page = 1, limit = 20, search, isBanned, isAdmin } = params;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (isBanned !== undefined) {
      where.isBanned = isBanned;
    }

    if (isAdmin !== undefined) {
      where.isAdmin = isAdmin;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          statistics: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.user.count({ where })
    ]);

    return {
      data: users,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async banUser(userId: string, reason: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isBanned: true,
        banReason: reason
      }
    });

    return { message: 'User banned successfully' };
  }

  async unbanUser(userId: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        isBanned: false,
        banReason: null
      }
    });

    return { message: 'User unbanned successfully' };
  }

  async deleteAdminUser(userId: string) {
    await this.prisma.user.delete({
      where: { id: userId }
    });

    return { message: 'User deleted successfully' };
  }

  async getProducts(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    isActive?: boolean;
  }) {
    const { page = 1, limit = 20, search, category, isActive } = params;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } }
      ];
    }

    if (category) {
      where.categoryId = category;
    }

    if (isActive !== undefined) {
      where.isActive = isActive;
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        skip,
        take: limit,
        include: {
          category: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      data: products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getReports(params: {
    page?: number;
    limit?: number;
    status?: string;
    type?: string;
  }) {
    const { page = 1, limit = 20, status, type } = params;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [reports, total] = await Promise.all([
      this.prisma.report.findMany({
        where,
        skip,
        take: limit,
        include: {
          reporter: true,
          reportedUser: true,
          reportedProduct: true,
          resolvedBy: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.report.count({ where })
    ]);

    return {
      data: reports,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async resolveReport(reportId: string, adminId: string, action: string) {
    await this.prisma.report.update({
      where: { id: reportId },
      data: {
        status: 'resolved',
        resolvedById: adminId,
        resolvedAt: new Date()
      }
    });

    return { message: 'Report resolved' };
  }

  async getAnalytics(period: 'daily' | 'weekly' | 'monthly' = 'daily') {
    const now = new Date();
    let startDate: Date;

    switch (period) {
      case 'daily':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'weekly':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'monthly':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }

    const [newUsers, newGames, totalGamesPlayed, avgAccuracy] = await Promise.all([
      this.prisma.user.count({
        where: {
          createdAt: { gte: startDate }
        }
      }),
      this.prisma.game.count({
        where: {
          createdAt: { gte: startDate }
        }
      }),
      this.prisma.gameHistory.count({
        where: {
          playedAt: { gte: startDate }
        }
      }),
      this.prisma.gameHistory.aggregate({
        where: {
          playedAt: { gte: startDate }
        },
        _avg: {
          accuracy: true
        }
      })
    ]);

    return {
      period,
      newUsers,
      newGames,
      totalGamesPlayed,
      averageAccuracy: avgAccuracy._avg.accuracy || 0
    };
  }

  async getSystemConfig() {
    const configs = await this.prisma.systemConfig.findMany();
    return configs.reduce((acc, config) => {
      acc[config.key] = config.value;
      return acc;
    }, {});
  }

  async updateSystemConfig(key: string, value: string) {
    await this.prisma.systemConfig.upsert({
      where: { key },
      update: { value },
      create: { key, value }
    });

    return { message: 'Config updated' };
  }

  async getHomePageContent() {
    const content = await this.prisma.systemConfig.findMany({
      where: {
        key: {
          startsWith: 'home_'
        }
      }
    });
    
    return content.reduce((acc, config) => {
      acc[config.key] = config.value;
      return acc;
    }, {});
  }

  async updateHomePageContent(updates: Record<string, string>) {
    const results = [];
    
    for (const [key, value] of Object.entries(updates)) {
      const result = await this.prisma.systemConfig.upsert({
        where: { key },
        update: { value },
        create: { key, value }
      });
      results.push(result);
    }
    
    return { message: 'Home page content updated', results };
  }

  async getFeatureFlags() {
    return this.prisma.featureFlag.findMany();
  }

  async updateFeatureFlag(flagId: string, enabled: boolean, rollout: number) {
    await this.prisma.featureFlag.update({
      where: { id: flagId },
      data: { enabled, rollout }
    });

    return { message: 'Feature flag updated' };
  }

  async getAuditLogs(params: {
    page?: number;
    limit?: number;
    action?: string;
    userId?: string;
  }) {
    const { page = 1, limit = 50, action, userId } = params;
    const skip = (page - 1) * limit;

    const where: any = {};

    if (action) {
      where.action = action;
    }

    if (userId) {
      where.userId = userId;
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.auditLog.count({ where })
    ]);

    return {
      data: logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
}
