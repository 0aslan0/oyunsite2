import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitGuessDto } from './dto/submit-guess.dto';
import { UpdateGameSettingsDto } from './dto/update-game-settings.dto';
import * as bcrypt from 'bcryptjs';

function generateRoomCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function parseSettings(settings: string): any {
  try {
    return JSON.parse(settings);
  } catch {
    return {};
  }
}

function serializeSettings(settings: any): string {
  return JSON.stringify(settings || {});
}

function sanitizeUser(user: any) {
  if (!user) return null;
  const { password, resetToken, resetTokenExpiry, verificationToken, lastLoginIP, email, ...sanitized } = user;
  return sanitized;
}

@Injectable()
export class GamesService {
  constructor(
    private prisma: PrismaService,
    private productsService: ProductsService
  ) {}

  async createGame(userId: string, createGameDto: CreateGameDto) {
    const { name, mode, settings, isPrivate, password } = createGameDto;

    const roomCode = generateRoomCode();

    // Hash password if provided
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null;

    const game = await this.prisma.game.create({
      data: {
        name,
        mode,
        hostId: userId,
        roomCode,
        isPrivate,
        password: hashedPassword,
        totalRounds: settings.roundCount || 10,
        settings: serializeSettings(settings)
      }
    });

    // Add host as first player
    await this.prisma.gamePlayer.create({
      data: {
        gameId: game.id,
        userId,
        isReady: true
      }
    });

    return this.getGame(game.id);
  }

  async getGame(gameId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: {
        host: true,
        players: {
          include: {
            user: true
          }
        },
        spectators: {
          include: {
            user: true
          }
        },
        questions: {
          include: {
            product: true
          }
        }
      }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    // Sanitize user data and remove password
    const sanitizedGame = {
      ...game,
      password: undefined,
      host: sanitizeUser(game.host),
      players: game.players.map(player => ({
        ...player,
        user: sanitizeUser(player.user)
      })),
      spectators: game.spectators.map(spectator => ({
        ...spectator,
        user: sanitizeUser(spectator.user)
      }))
    };

    return sanitizedGame;
  }

  async getGameByRoomCode(roomCode: string) {
    const game = await this.prisma.game.findUnique({
      where: { roomCode },
      include: {
        host: true,
        players: {
          include: {
            user: true
          }
        },
        spectators: {
          include: {
            user: true
          }
        }
      }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    // Sanitize user data and remove password
    const sanitizedGame = {
      ...game,
      password: undefined,
      host: sanitizeUser(game.host),
      players: game.players.map(player => ({
        ...player,
        user: sanitizeUser(player.user)
      })),
      spectators: game.spectators.map(spectator => ({
        ...spectator,
        user: sanitizeUser(spectator.user)
      }))
    };

    return sanitizedGame;
  }

  async getGames(status?: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const where: any = {
      isPrivate: false // Only show public games
    };

    if (status) {
      where.status = status;
    }

    const [games, total] = await Promise.all([
      this.prisma.game.findMany({
        where,
        skip,
        take: limit,
        include: {
          host: true,
          players: {
            include: {
              user: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      this.prisma.game.count({ where })
    ]);

    // Sanitize games
    const sanitizedGames = games.map(game => ({
      ...game,
      password: undefined,
      host: sanitizeUser(game.host),
      players: game.players.map(player => ({
        ...player,
        user: sanitizeUser(player.user)
      }))
    }));

    return {
      data: sanitizedGames,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }

  async joinGame(userId: string, joinGameDto: JoinGameDto) {
    const { roomCode, password } = joinGameDto;

    const game = await this.prisma.game.findUnique({
      where: { roomCode },
      include: {
        players: true
      }
    }) as any;

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.status !== 'waiting') {
      throw new BadRequestException('Game is not accepting new players');
    }

    // Parse settings properly
    const settings = parseSettings(game.settings);
    if (game.players.length >= (settings.maxPlayers || 10)) {
      throw new BadRequestException('Game is full');
    }

    // Check if user is already in game
    const existingPlayer = game.players.find(p => p.userId === userId);
    if (existingPlayer) {
      throw new BadRequestException('Already in game');
    }

    // Check password if private (compare with hash)
    if (game.isPrivate && game.password) {
      const isPasswordValid = await bcrypt.compare(password, game.password);
      if (!isPasswordValid) {
        throw new BadRequestException('Incorrect password');
      }
    }

    // Add player
    await this.prisma.gamePlayer.create({
      data: {
        gameId: game.id,
        userId
      }
    });

    return this.getGame(game.id);
  }

  async leaveGame(userId: string, gameId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: {
        players: true
      }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    // Remove player
    await this.prisma.gamePlayer.deleteMany({
      where: {
        gameId,
        userId
      }
    });

    // If host left and no players, delete game
    if (game.hostId === userId && game.players.length <= 1) {
      await this.prisma.game.delete({
        where: { id: gameId }
      });
      return { message: 'Game deleted' };
    }

    // If host left, transfer to next player
    if (game.hostId === userId) {
      const nextPlayer = game.players.find(p => p.userId !== userId);
      if (nextPlayer) {
        await this.prisma.game.update({
          where: { id: gameId },
          data: { hostId: nextPlayer.userId }
        });
      }
    }

    return { message: 'Left game successfully' };
  }

  async startGame(gameId: string, userId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.hostId !== userId) {
      throw new BadRequestException('Only host can start game');
    }

    if (game.status !== 'waiting') {
      throw new BadRequestException('Game already started');
    }

    // Parse settings properly
    const settings = parseSettings(game.settings);
    const products = await this.productsService.getRandomProducts(
      game.totalRounds,
      settings.categories,
      settings.countries,
      settings.difficulty
    );

    // Create questions without startTime (will be set when round starts)
    for (let i = 0; i < products.length; i++) {
      await this.prisma.gameQuestion.create({
        data: {
          gameId: game.id,
          productId: products[i].id,
          roundNumber: i + 1,
          timeLimit: settings.timePerQuestion || 30,
          startTime: null // Will be set when round starts
        }
      });
    }

    // Update game status
    await this.prisma.game.update({
      where: { id: gameId },
      data: {
        status: 'playing',
        startedAt: new Date(),
        currentRound: 1
      }
    });

    // Start first round
    await this.startRound(gameId, 1);

    return this.getGame(gameId);
  }

  async startRound(gameId: string, roundNumber: number) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.status !== 'playing') {
      throw new BadRequestException('Game is not in playing state');
    }

    if (roundNumber > game.totalRounds) {
      throw new BadRequestException('Invalid round number');
    }

    // Find the question for this round
    const question = await this.prisma.gameQuestion.findFirst({
      where: {
        gameId,
        roundNumber
      }
    });

    if (!question) {
      throw new NotFoundException('Question not found for this round');
    }

    // Set startTime for this round
    await this.prisma.gameQuestion.update({
      where: { id: question.id },
      data: {
        startTime: new Date()
      }
    });

    // Update current round
    await this.prisma.game.update({
      where: { id: gameId },
      data: {
        currentRound: roundNumber
      }
    });

    return { message: 'Round started', roundNumber, questionId: question.id };
  }

  async endRound(gameId: string, roundNumber: number) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    // Find the question for this round
    const question = await this.prisma.gameQuestion.findFirst({
      where: {
        gameId,
        roundNumber
      }
    });

    if (!question) {
      throw new NotFoundException('Question not found for this round');
    }

    // Set endTime for this round
    await this.prisma.gameQuestion.update({
      where: { id: question.id },
      data: {
        endTime: new Date()
      }
    });

    // Check if this was the last round
    if (roundNumber >= game.totalRounds) {
      // End the game
      await this.endGame(gameId, game.hostId);
      return { message: 'Game ended', roundNumber };
    }

    // Start next round
    await this.startRound(gameId, roundNumber + 1);

    return { message: 'Round ended, next round started', roundNumber, nextRound: roundNumber + 1 };
  }

  async checkRoundProgression(gameId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: {
        players: true,
        questions: true
      }
    });

    if (!game || game.status !== 'playing') {
      return;
    }

    const currentQuestion = game.questions.find(q => q.roundNumber === game.currentRound);
    
    if (!currentQuestion || !currentQuestion.startTime) {
      return;
    }

    // Count guesses for current round
    const guesses = await this.prisma.playerGuess.findMany({
      where: {
        questionId: currentQuestion.id
      }
    });

    // Check if all players have guessed or time is up
    const allPlayersGuessed = guesses.length >= game.players.length;
    const timeIsUp = currentQuestion.timeLimit * 1000 < (Date.now() - currentQuestion.startTime.getTime());

    if (allPlayersGuessed || timeIsUp) {
      await this.endRound(gameId, game.currentRound);
    }
  }

  async submitGuess(userId: string, submitGuessDto: SubmitGuessDto) {
    const { gameId, questionId, guess } = submitGuessDto;

    const question = await this.prisma.gameQuestion.findUnique({
      where: { id: questionId },
      include: {
        product: true,
        game: true
      }
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    if (question.game.id !== gameId) {
      throw new BadRequestException('Question does not belong to this game');
    }

    if (!question.startTime) {
      throw new BadRequestException('Question not started yet');
    }

    const player = await this.prisma.gamePlayer.findUnique({
      where: {
        gameId_userId: {
          gameId,
          userId
        }
      }
    });

    if (!player) {
      throw new BadRequestException('Not in this game');
    }

    // Check if already submitted guess for this question
    const existingGuess = await this.prisma.playerGuess.findUnique({
      where: {
        questionId_playerId: {
          questionId,
          playerId: player.id
        }
      }
    });

    if (existingGuess) {
      throw new BadRequestException('Already submitted guess for this question');
    }

    const actualPrice = question.product.price;
    const error = Math.abs(guess - actualPrice);
    const errorPercentage = error / actualPrice;
    const isCorrect = errorPercentage < 0.1; // Within 10%

    const timeTaken = Math.floor((Date.now() - question.startTime.getTime()) / 1000);

    // Server-side time validation
    if (timeTaken > question.timeLimit) {
      throw new BadRequestException('Time limit exceeded');
    }

    const points = this.calculateScore(guess, actualPrice, timeTaken, question.timeLimit);

    // Save guess
    await this.prisma.playerGuess.create({
      data: {
        questionId,
        playerId: player.id,
        value: guess,
        isCorrect,
        error,
        points,
        timeTaken
      }
    });

    // Update player score
    await this.prisma.gamePlayer.update({
      where: { id: player.id },
      data: {
        score: { increment: points }
      }
    });

    // Check if round should end
    await this.checkRoundProgression(gameId);

    return {
      correct: isCorrect,
      actualPrice,
      error,
      points
    };
  }

  async endGame(gameId: string, userId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId },
      include: {
        players: {
          include: {
            user: true
          }
        }
      }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    // Authorization check - only host or player can end game
    const isHost = game.hostId === userId;
    const isPlayer = game.players.some(p => p.userId === userId);
    if (!isHost && !isPlayer) {
      throw new BadRequestException('Not authorized to end this game');
    }

    // Update game status
    await this.prisma.game.update({
      where: { id: gameId },
      data: {
        status: 'finished',
        endedAt: new Date()
      }
    });

    // Save game history for all players
    for (const player of game.players) {
      const guesses = await this.prisma.playerGuess.findMany({
        where: { playerId: player.id },
        include: {
          question: {
            include: {
              product: true
            }
          }
        }
      });

      const correctGuesses = guesses.filter(g => g.isCorrect).length;
      const accuracy = guesses.length > 0 ? correctGuesses / guesses.length : 0;
      const averageError = guesses.length > 0 
        ? guesses.reduce((sum, g) => sum + g.error, 0) / guesses.length 
        : 0;

      await this.prisma.gameHistory.create({
        data: {
          userId: player.userId,
          gameId: game.id,
          mode: game.mode,
          score: player.score,
          rank: this.getPlayerRank(game.players, player.id),
          totalPlayers: game.players.length,
          accuracy,
          averageError,
          duration: Math.floor((game.endedAt.getTime() - game.startedAt.getTime()) / 1000)
        }
      });

      // Update user statistics
      await this.updateUserStats(player.userId, player.score, correctGuesses, guesses.length);
    }

    return this.getGame(gameId);
  }

  async updateGameSettings(gameId: string, userId: string, updateGameSettingsDto: UpdateGameSettingsDto) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.hostId !== userId) {
      throw new BadRequestException('Only host can update settings');
    }

    if (game.status !== 'waiting') {
      throw new BadRequestException('Cannot update settings after game started');
    }

    await this.prisma.game.update({
      where: { id: gameId },
      data: {
        settings: serializeSettings(updateGameSettingsDto)
      }
    });

    return this.getGame(gameId);
  }

  async kickPlayer(gameId: string, hostId: string, playerId: string) {
    const game = await this.prisma.game.findUnique({
      where: { id: gameId }
    });

    if (!game) {
      throw new NotFoundException('Game not found');
    }

    if (game.hostId !== hostId) {
      throw new BadRequestException('Only host can kick players');
    }

    await this.prisma.gamePlayer.deleteMany({
      where: {
        gameId,
        userId: playerId
      }
    });

    return { message: 'Player kicked' };
  }

  async setPlayerReady(gameId: string, userId: string, isReady: boolean) {
    await this.prisma.gamePlayer.updateMany({
      where: {
        AND: [
          { gameId },
          { userId }
        ]
      },
      data: { isReady }
    });

    return { message: 'Ready status updated' };
  }

  private calculateScore(guess: number, actual: number, timeTaken: number, timeLimit: number): number {
    const error = Math.abs(guess - actual);
    const errorPercentage = error / actual;
    
    let score = 1000 * (1 - errorPercentage);
    score = Math.max(0, score);
    
    const speedBonus = 500 * (1 - timeTaken / timeLimit);
    score += speedBonus;
    
    return Math.round(score);
  }

  private getPlayerRank(players: any[], playerId: string): number {
    const sorted = [...players].sort((a, b) => b.score - a.score);
    return sorted.findIndex(p => p.id === playerId) + 1;
  }

  private async updateUserStats(userId: string, score: number, correctGuesses: number, totalGuesses: number) {
    const stats = await this.prisma.userStats.findUnique({
      where: { userId }
    });

    if (!stats) return;

    const newGamesPlayed = stats.gamesPlayed + 1;
    const newWins = stats.wins + (score > 0 ? 1 : 0);
    const newLosses = stats.losses + (score === 0 ? 1 : 0);
    const newWinRate = newWins / newGamesPlayed;
    const newAccuracy = (stats.accuracy * stats.gamesPlayed + (correctGuesses / totalGuesses)) / newGamesPlayed;

    await this.prisma.userStats.update({
      where: { userId },
      data: {
        gamesPlayed: newGamesPlayed,
        wins: newWins,
        losses: newLosses,
        winRate: newWinRate,
        accuracy: newAccuracy,
        totalScore: { increment: score }
      }
    });
  }
}