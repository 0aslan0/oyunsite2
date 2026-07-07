import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { GamesService } from './games.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateGameDto } from './dto/create-game.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitGuessDto } from './dto/submit-guess.dto';
import { UpdateGameSettingsDto } from './dto/update-game-settings.dto';

@ApiTags('games')
@Controller('games')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class GamesController {
  constructor(private gamesService: GamesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new game' })
  @ApiResponse({ status: 201, description: 'Game created successfully' })
  async createGame(@Request() req, @Body() createGameDto: CreateGameDto) {
    return this.gamesService.createGame(req.user.id, createGameDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get games by status' })
  @ApiResponse({ status: 200, description: 'Games retrieved' })
  async getGames(
    @Query('status') status?: string,
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '20'
  ) {
    return this.gamesService.getGames(status, parseInt(page), parseInt(limit));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get game by ID' })
  @ApiResponse({ status: 200, description: 'Game retrieved' })
  @ApiResponse({ status: 404, description: 'Game not found' })
  async getGame(@Param('id') id: string) {
    return this.gamesService.getGame(id);
  }

  @Get('room/:roomCode')
  @ApiOperation({ summary: 'Get game by room code' })
  @ApiResponse({ status: 200, description: 'Game retrieved' })
  @ApiResponse({ status: 404, description: 'Game not found' })
  async getGameByRoomCode(@Param('roomCode') roomCode: string) {
    return this.gamesService.getGameByRoomCode(roomCode);
  }

  @Post('join')
  @ApiOperation({ summary: 'Join a game' })
  @ApiResponse({ status: 200, description: 'Joined game successfully' })
  @ApiResponse({ status: 404, description: 'Game not found' })
  async joinGame(@Request() req, @Body() joinGameDto: JoinGameDto) {
    return this.gamesService.joinGame(req.user.id, joinGameDto);
  }

  @Post('leave/:gameId')
  @ApiOperation({ summary: 'Leave a game' })
  @ApiResponse({ status: 200, description: 'Left game successfully' })
  async leaveGame(@Request() req, @Param('gameId') gameId: string) {
    return this.gamesService.leaveGame(req.user.id, gameId);
  }

  @Post(':id/start')
  @ApiOperation({ summary: 'Start a game' })
  @ApiResponse({ status: 200, description: 'Game started' })
  @ApiResponse({ status: 400, description: 'Cannot start game' })
  async startGame(@Request() req, @Param('id') id: string) {
    return this.gamesService.startGame(id, req.user.id);
  }

  @Post('guess')
  @ApiOperation({ summary: 'Submit a guess' })
  @ApiResponse({ status: 200, description: 'Guess submitted' })
  async submitGuess(@Request() req, @Body() submitGuessDto: SubmitGuessDto) {
    return this.gamesService.submitGuess(req.user.id, submitGuessDto);
  }

  @Post(':id/end')
  @ApiOperation({ summary: 'End a game' })
  @ApiResponse({ status: 200, description: 'Game ended' })
  async endGame(@Request() req, @Param('id') id: string) {
    return this.gamesService.endGame(id, req.user.id);
  }

  @Put(':id/settings')
  @ApiOperation({ summary: 'Update game settings' })
  @ApiResponse({ status: 200, description: 'Settings updated' })
  async updateGameSettings(
    @Request() req,
    @Param('id') id: string,
    @Body() updateGameSettingsDto: UpdateGameSettingsDto
  ) {
    return this.gamesService.updateGameSettings(id, req.user.id, updateGameSettingsDto);
  }

  @Post(':id/kick/:playerId')
  @ApiOperation({ summary: 'Kick a player from game' })
  @ApiResponse({ status: 200, description: 'Player kicked' })
  async kickPlayer(
    @Request() req,
    @Param('id') id: string,
    @Param('playerId') playerId: string
  ) {
    return this.gamesService.kickPlayer(id, req.user.id, playerId);
  }

  @Put(':id/ready')
  @ApiOperation({ summary: 'Set player ready status' })
  @ApiResponse({ status: 200, description: 'Ready status updated' })
  async setPlayerReady(
    @Request() req,
    @Param('id') id: string,
    @Body('isReady') isReady: boolean
  ) {
    return this.gamesService.setPlayerReady(id, req.user.id, isReady);
  }
}