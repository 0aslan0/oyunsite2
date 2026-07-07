import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('chat')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Get('game/:gameId')
  @ApiOperation({ summary: 'Get chat messages for a game' })
  @ApiResponse({ status: 200, description: 'Messages retrieved' })
  async getGameMessages(
    @Param('gameId') gameId: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 50
  ) {
    return this.chatService.getGameMessages(gameId, page, limit);
  }

  @Post('game/:gameId')
  @ApiOperation({ summary: 'Send a chat message' })
  @ApiResponse({ status: 201, description: 'Message sent' })
  async sendMessage(
    @Param('gameId') gameId: string,
    @Request() req,
    @Body('message') message: string
  ) {
    return this.chatService.sendMessage(gameId, req.user.id, message);
  }

  @Delete('message/:messageId')
  @ApiOperation({ summary: 'Delete a chat message' })
  @ApiResponse({ status: 200, description: 'Message deleted' })
  async deleteMessage(@Param('messageId') messageId: string, @Request() req) {
    return this.chatService.deleteMessage(messageId, req.user.id);
  }
}
