import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LeaderboardsService {
  constructor(private prisma: PrismaService) {}

  async getGlobalLeaderboard(params: {
    page?: number;
    limit?: number;
    period?: 'daily' | 'weekly' | 'monthly' | 'season' | 'all_time';
  }) {
    const { page = 1, limit = 100, period = 'all_time' } = params;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.userStats.findMany({
        where: {
          user: {
            isBanned: false
          }
        },
        skip,
        take: limit,
        include: {
          user: true
        },
        orderBy: {
          elo: 'desc'
        }
      }),
      this.prisma.userStats.count({
        where: {
          user: {
            isBanned: false
          }
        }
      })
    ]);

    const entries = users.map((stat, index) => ({
      rank: skip + index + 1,
      user: stat.user,
      score: stat.elo,
      wins: stat.wins,
      gamesPlayed: stat.gamesPlayed,
      winRate: stat.winRate
    }));

    return {
      type: 'global',
      period,
      data: entries,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getCountryLeaderboard(country: string, params: {
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 100 } = params;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.userStats.findMany({
        where: {
          user: {
            country,
            isBanned: false
          }
        },
        skip,
        take: limit,
        include: {
          user: true
        },
        orderBy: {
          elo: 'desc'
        }
      }),
      this.prisma.userStats.count({
        where: {
          user: {
            country,
            isBanned: false
          }
        }
      })
    ]);

    const entries = users.map((stat, index) => ({
      rank: skip + index + 1,
      user: stat.user,
      score: stat.elo,
      wins: stat.wins,
      gamesPlayed: stat.gamesPlayed,
      winRate: stat.winRate
    }));

    return {
      type: 'country',
      country,
      data: entries,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getCategoryLeaderboard(categoryId: string, params: {
    page?: number;
    limit?: number;
  }) {
    const { page = 1, limit = 100 } = params;
    const skip = (page - 1) * limit;

    // This would need to be calculated from game history
    // For now, return global leaderboard filtered by category
    const [users, total] = await Promise.all([
      this.prisma.userStats.findMany({
        where: {
          user: {
            isBanned: false
          }
        },
        skip,
        take: limit,
        include: {
          user: true
        },
        orderBy: {
          elo: 'desc'
        }
      }),
      this.prisma.userStats.count({
        where: {
          user: {
            isBanned: false
          }
        }
      })
    ]);

    const entries = users.map((stat, index) => ({
      rank: skip + index + 1,
      user: stat.user,
      score: stat.elo,
      wins: stat.wins,
      gamesPlayed: stat.gamesPlayed,
      winRate: stat.winRate
    }));

    return {
      type: 'category',
      categoryId,
      data: entries,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async getUserRank(userId: string) {
    const userStats = await this.prisma.userStats.findUnique({
      where: { userId },
      include: {
        user: true
      }
    });

    if (!userStats) {
      return null;
    }

    // Get global rank
    const globalRank = await this.prisma.userStats.count({
      where: {
        elo: { gt: userStats.elo },
        user: {
          isBanned: false
        }
      }
    });

    // Get country rank
    let countryRank = null;
    if (userStats.user.country) {
      countryRank = await this.prisma.userStats.count({
        where: {
          elo: { gt: userStats.elo },
          user: {
            country: userStats.user.country,
            isBanned: false
          }
        }
      });
    }

    return {
      userId,
      globalRank: globalRank + 1,
      countryRank: countryRank ? countryRank + 1 : null,
      elo: userStats.elo,
      rank: userStats.rank,
      wins: userStats.wins,
      gamesPlayed: userStats.gamesPlayed,
      winRate: userStats.winRate
    };
  }

  async getTopPlayers(count: number = 10) {
    const users = await this.prisma.userStats.findMany({
      where: {
        user: {
          isBanned: false
        }
      },
      take: count,
      include: {
        user: true
      },
      orderBy: {
        elo: 'desc'
      }
    });

    return users.map((stat, index) => ({
      rank: index + 1,
      user: stat.user,
      elo: stat.elo,
      wins: stat.wins,
      gamesPlayed: stat.gamesPlayed
    }));
  }
}
