import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async getGameMessages(gameId: string, page: number = 1, limit: number = 50) {
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.chatMessage.findMany({
        where: { gameId },
        skip,
        take: limit,
        include: {
          user: true
        },
        orderBy: { createdAt: 'desc' }
      }),
      this.prisma.chatMessage.count({
        where: { gameId }
      })
    ]);

    return {
      data: messages.reverse(),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async sendMessage(gameId: string, userId: string, message: string) {
    // Check if user is in game
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: {
        players: true,
        spectators: true
      }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    const isPlayer = game.players.some(p => p.userId === userId);
    const isSpectator = game.spectators.some(s => s.userId === userId);

    if (!isPlayer && !isSpectator) {
      throw new ForbiddenException('You are not in this game');
    }

    const chatMessage = await this.prisma.chatMessage.create({
      data: {
        gameId,
        userId,
        message
      },
      include: {
        user: true
      }
    });

    return chatMessage;
  }

  async sendSystemMessage(gameId: string, message: string) {
    const systemUser = await this.prisma.user.findFirst({
      where: { username: 'system' }
    });

    if (!systemUser) {
      throw new NotFoundException('System user not found');
    }

    const chatMessage = await this.prisma.chatMessage.create({
      data: {
        gameId,
        userId: systemUser.id,
        message,
        isSystem: true
      },
      include: {
        user: true
      }
    });

    return chatMessage;
  }

  async deleteMessage(messageId: string, userId: string) {
    const message = await this.prisma.chatMessage.findUnique({
      where: { id: messageId }
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.userId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    await this.prisma.chatMessage.delete({
      where: { id: messageId }
    });

    return { message: 'Message deleted' };
  }
}
