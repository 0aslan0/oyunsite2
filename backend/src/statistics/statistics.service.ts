import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class StatisticsService {
  constructor(private prisma: PrismaService) {}

  async getUserStatistics(userId: string) {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId },
      include: {
        user: true
      }
    });

    if (!stats) {
      throw new NotFoundException('Statistics not found');
    }

    return stats;
  }

  async getUserGameHistory(userId: string, params: {
    page?: number;
    limit?: number;
    mode?: string;
  }) {
    const { page = 1, limit = 20, mode } = params;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (mode) {
      where.mode = mode;
    }

    const [history, total] = await Promise.all([
      this.prisma.gameHistory.findMany({
        where,
        skip,
        take: limit,
        orderBy: { playedAt: 'desc' }
      }),
      this.prisma.gameHistory.count({ where })
    ]);

    return {
      data: history,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getGlobalStatistics() {
    const [
      totalUsers,
      totalGames,
      totalProducts,
      activeUsersToday,
      gamesPlayedToday
    ] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.game.count(),
      this.prisma.product.count(),
      this.prisma.user.count({
        where: {
          lastLoginAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      }),
      this.prisma.gameHistory.count({
        where: {
          playedAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      })
    ]);

    return {
      totalUsers,
      totalGames,
      totalProducts,
      activeUsersToday,
      gamesPlayedToday
    };
  }

  async getCategoryStatistics(userId: string) {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId }
    });

    if (!stats) {
      throw new NotFoundException('Statistics not found');
    }

    return stats.categoryStats || {};
  }

  async getCountryStatistics(userId: string) {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId }
    });

    if (!stats) {
      throw new NotFoundException('Statistics not found');
    }

    return stats.countryStats || {};
  }

  async updateStatistics(userId: string, gameData: {
    score: number;
    accuracy: number;
    averageError: number;
    mode: string;
  }) {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId }
    });

    if (!stats) {
      throw new NotFoundException('Statistics not found');
    }

    const updatedStats = await this.prisma.userStats.update({
      where: { userId },
      data: {
        gamesPlayed: { increment: 1 },
        totalScore: { increment: gameData.score },
        wins: gameData.score > 0 ? { increment: 1 } : undefined,
        losses: gameData.score === 0 ? { increment: 1 } : undefined,
        winRate: (stats.wins + (gameData.score > 0 ? 1 : 0)) / (stats.gamesPlayed + 1),
        accuracy: (stats.accuracy * stats.gamesPlayed + gameData.accuracy) / (stats.gamesPlayed + 1),
        averageError: (stats.averageError * stats.gamesPlayed + gameData.averageError) / (stats.gamesPlayed + 1)
      }
    });

    return updatedStats;
  }
}
