import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      include: {
        statistics: true,
        achievements: {
          include: {
            achievement: true
          }
        },
        inventory: true
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email }
    });
  }

  async findByUsername(username: string) {
    return this.prisma.user.findUnique({
      where: { username }
    });
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const { username, bio, country, currency, avatar } = updateProfileDto;

    // Check if username is taken by another user
    if (username) {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          username,
          NOT: { id: userId }
        }
      });

      if (existingUser) {
        throw new BadRequestException('Username already taken');
      }
    }

    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        username,
        bio,
        country,
        currency,
        avatar
      },
      include: {
        statistics: true
      }
    });

    return this.sanitizeUser(user);
  }

  async updateSettings(userId: string, updateSettingsDto: UpdateSettingsDto) {
    // Settings would be stored in a separate settings table or as JSON
    // For now, we'll update user fields directly
    const user = await this.prisma.user.update({
      where: { id: userId },
      data: {
        country: updateSettingsDto.country,
        currency: updateSettingsDto.currency
      }
    });

    return this.sanitizeUser(user);
  }

  async getUserProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        statistics: true,
        achievements: {
          include: {
            achievement: true
          },
          orderBy: {
            unlockedAt: 'desc'
          },
          take: 10
        },
        inventory: {
          where: { isEquipped: true }
        }
      }
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.sanitizeUser(user);
  }

  async searchUsers(query: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: {
          OR: [
            { username: { contains: query } },
            { email: { contains: query } }
          ],
          isBanned: false
        },
        skip,
        take: limit,
        include: {
          statistics: true
        }
      }),
      this.prisma.user.count({
        where: {
          OR: [
            { username: { contains: query } },
            { email: { contains: query } }
          ],
          isBanned: false
        }
      })
    ]);

    return {
      data: users.map(user => this.sanitizeUser(user)),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async deleteUser(userId: string) {
    await this.prisma.user.delete({
      where: { id: userId }
    });

    return { message: 'User deleted successfully' };
  }

  sanitizeUser(user: any) {
    if (!user) return null;
    const { password, verificationToken, resetToken, resetTokenExpiry, lastLoginIP, email, ...sanitized } = user;
    return sanitized;
  }
}
