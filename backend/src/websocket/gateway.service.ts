import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';
import { GamesService } from '../games/games.service';
import { ChatService } from '../chat/chat.service';

@Injectable()
export class GatewayService {
  private connectedUsers: Map<string, Set<string>> = new Map(); // userId -> socketIds
  private userSockets: Map<string, string> = new Map(); // socketId -> userId

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private gamesService: GamesService,
    private chatService: ChatService
  ) {}

  getUserIdFromToken(client: Socket): string | null {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.replace('Bearer ', '');
      if (!token) return null;

      const payload = this.jwtService.verify(token);
      return payload.sub;
    } catch {
      return null;
    }
  }

  async handleConnection(userId: string, socketId: string) {
    if (!this.connectedUsers.has(userId)) {
      this.connectedUsers.set(userId, new Set());
    }
    this.connectedUsers.get(userId).add(socketId);
    this.userSockets.set(socketId, userId);

    // Update user online status
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() }
    });
  }

  async handleDisconnect(userId: string, socketId: string) {
    const userSockets = this.connectedUsers.get(userId);
    if (userSockets) {
      userSockets.delete(socketId);
      if (userSockets.size === 0) {
        this.connectedUsers.delete(userId);
      }
    }
    this.userSockets.delete(socketId);
  }

  async joinRoom(userId: string, roomCode: string, password?: string) {
    try {
      const game = await this.gamesService.getGameByRoomCode(roomCode);
      
      if (game.status !== 'waiting') {
        return { success: false, message: 'Game is not accepting players' };
      }

      await this.gamesService.joinGame(userId, { roomCode, password });
      
      const user = await this.prisma.user.findUnique({
        where: { id: userId }
      });

      return {
        success: true,
        username: user?.username,
        game
      };
    } catch (error) {
      return {
        success: false,
        message: error.message
      };
    }
  }

  async leaveRoom(userId: string, roomCode: string) {
    try {
      const game = await this.gamesService.getGameByRoomCode(roomCode);
      await this.gamesService.leaveGame(userId, game.id);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async submitGuess(userId: string, data: { roomCode: string; guess: number }) {
    try {
      const game = await this.gamesService.getGameByRoomCode(data.roomCode);
      
      // Get current question for this round
      const question = await this.prisma.gameQuestion.findFirst({
        where: { gameId: game.id, roundNumber: game.currentRound }
      });

      if (!question) {
        return { success: false, message: 'No question for current round' };
      }

      const result = await this.gamesService.submitGuess(userId, {
        gameId: game.id,
        questionId: question.id,
        guess: data.guess
      });
      return { success: true, result };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async sendChat(userId: string, gameId: string, message: string) {
    try {
      const chatMessage = await this.chatService.sendMessage(gameId, userId, message);
      return chatMessage;
    } catch (error) {
      throw error;
    }
  }

  async startGame(userId: string, roomCode: string) {
    try {
      const game = await this.gamesService.getGameByRoomCode(roomCode);
      const result = await this.gamesService.startGame(game.id, userId);
      
      // Get first product for the round
      const product = await this.prisma.product.findFirst({
        where: { isActive: true },
        include: { category: true },
        orderBy: { createdAt: 'desc' }
      });

      return { 
        success: true, 
        product: {
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category.name,
          price: product.price,
          description: product.description,
          imageUrl: product.imageUrl || product.image
        },
        round: 1
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async nextRound(userId: string, roomCode: string) {
    try {
      const game = await this.gamesService.getGameByRoomCode(roomCode);
      const currentRound = game.currentRound + 1;
      
      // Get next product
      const product = await this.prisma.product.findFirst({
        where: { isActive: true },
        include: { category: true },
        skip: currentRound - 1,
        orderBy: { createdAt: 'desc' }
      });

      await this.prisma.game.update({
        where: { id: game.id },
        data: { currentRound }
      });

      return { 
        success: true, 
        product: {
          id: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category.name,
          price: product.price,
          description: product.description,
          imageUrl: product.imageUrl || product.image
        },
        round: currentRound
      };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  async getRoomPlayers(roomCode: string) {
    try {
      const game = await this.gamesService.getGameByRoomCode(roomCode);
      const players = await this.prisma.gamePlayer.findMany({
        where: { gameId: game.id },
        include: { user: true }
      });

      return players.map(player => ({
        id: player.userId,
        username: player.user.username,
        avatar: player.user.avatar || player.user.username.charAt(0).toUpperCase(),
        isReady: player.isReady,
        hasGuessed: false, // This will be updated when player guesses
        score: player.score
      }));
    } catch (error) {
      return [];
    }
  }

  async setReady(userId: string, gameId: string, isReady: boolean) {
    try {
      await this.gamesService.setPlayerReady(gameId, userId, isReady);
      return { success: true };
    } catch (error) {
      return { success: false, message: error.message };
    }
  }

  isUserOnline(userId: string): boolean {
    return this.connectedUsers.has(userId) && this.connectedUsers.get(userId).size > 0;
  }

  getOnlineUsers(): string[] {
    return Array.from(this.connectedUsers.keys());
  }
}
