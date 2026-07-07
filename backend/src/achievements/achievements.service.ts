import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AchievementsService {
  constructor(private prisma: PrismaService) {}

  async getAllAchievements() {
    return this.prisma.achievement.findMany({
      orderBy: { rarity: 'asc' }
    });
  }

  async getUserAchievements(userId: string) {
    const userAchievements = await this.prisma.userAchievement.findMany({
      where: { userId },
      include: {
        achievement: true
      },
      orderBy: { unlockedAt: 'desc' }
    });

    return userAchievements;
  }

  async unlockAchievement(userId: string, achievementId: string) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { id: achievementId }
    });

    if (!achievement) {
      throw new NotFoundException('Achievement not found');
    }

    const userAchievement = await this.prisma.userAchievement.upsert({
      where: {
        userId_achievementId: {
          userId,
          achievementId
        }
      },
      update: {
        progress: achievement.maxProgress,
        unlockedAt: new Date()
      },
      create: {
        userId,
        achievementId,
        progress: achievement.maxProgress,
        unlockedAt: new Date()
      },
      include: {
        achievement: true
      }
    });

    return userAchievement;
  }

  async updateAchievementProgress(userId: string, achievementId: string, progress: number) {
    const achievement = await this.prisma.achievement.findUnique({
      where: { id: achievementId }
    });

    if (!achievement) {
      throw new NotFoundException('Achievement not found');
    }

    const userAchievement = await this.prisma.userAchievement.upsert({
      where: {
        userId_achievementId: {
          userId,
          achievementId
        }
      },
      update: {
        progress: Math.min(progress, achievement.maxProgress),
        unlockedAt: progress >= achievement.maxProgress ? new Date() : null
      },
      create: {
        userId,
        achievementId,
        progress: Math.min(progress, achievement.maxProgress),
        unlockedAt: progress >= achievement.maxProgress ? new Date() : null
      },
      include: {
        achievement: true
      }
    });

    return userAchievement;
  }

  async checkAndUnlockAchievements(userId: string) {
    const userStats = await this.prisma.userStats.findUnique({
      where: { userId }
    });

    if (!userStats) {
      return [];
    }

    const achievements = await this.prisma.achievement.findMany();
    const unlockedAchievements = [];

    for (const achievement of achievements) {
      const userAchievement = await this.prisma.userAchievement.findUnique({
        where: {
          userId_achievementId: {
            userId,
            achievementId: achievement.id
          }
        }
      });

      if (userAchievement && userAchievement.unlockedAt) {
        continue; // Already unlocked
      }

      let shouldUnlock = false;
      let progress = 0;

      switch (achievement.name) {
        case 'First Win':
          shouldUnlock = userStats.wins >= 1;
          progress = userStats.wins;
          break;
        case 'Hot Streak':
          shouldUnlock = userStats.longestWinStreak >= 5;
          progress = userStats.longestWinStreak;
          break;
        case 'On Fire':
          shouldUnlock = userStats.longestWinStreak >= 10;
          progress = userStats.longestWinStreak;
          break;
        case 'Perfect Game':
          // This would need to be checked per game
          break;
        case 'Dedicated Player':
          shouldUnlock = userStats.gamesPlayed >= 100;
          progress = userStats.gamesPlayed;
          break;
        case 'PriceGuess Master':
          shouldUnlock = userStats.gamesPlayed >= 1000;
          progress = userStats.gamesPlayed;
          break;
        case 'Sharp Eye':
          shouldUnlock = userStats.accuracy >= 0.9;
          progress = Math.floor(userStats.accuracy * 100);
          break;
        case 'Master Rank':
          shouldUnlock = userStats.rank === 'MASTER' || userStats.rank === 'GRANDMASTER';
          progress = userStats.elo;
          break;
      }

      if (shouldUnlock) {
        const unlocked = await this.unlockAchievement(userId, achievement.id);
        unlockedAchievements.push(unlocked);
      } else if (progress > 0) {
        await this.updateAchievementProgress(userId, achievement.id, progress);
      }
    }

    return unlockedAchievements;
  }
}
