import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { GatewayService } from './gateway.service';
import { JoinRoomDto } from './dto/join-room.dto';
import { SubmitGuessDto } from './dto/submit-guess.dto';
import { SendChatDto } from './dto/send-chat.dto';

function sanitizeMessage(message: string): string {
  // Basic XSS prevention - strip HTML tags
  return message.replace(/<[^>]*>/g, '');
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
  }
})
export class GatewayGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private gatewayService: GatewayService) {}

  async handleConnection(client: Socket) {
    try {
      const userId = this.gatewayService.getUserIdFromToken(client);
      if (userId) {
        await this.gatewayService.handleConnection(userId, client.id);
        client.data.userId = userId;
        client.join(`user:${userId}`);
      }
    } catch (error) {
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      await this.gatewayService.handleDisconnect(userId, client.id);
    }
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @MessageBody() joinRoomDto: JoinRoomDto,
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    const result = await this.gatewayService.joinRoom(userId, joinRoomDto.roomCode, joinRoomDto.password);
    
    if (result.success) {
      client.join(`room:${joinRoomDto.roomCode}`);
      
      // Send current players to the joining client
      const roomPlayers = await this.gatewayService.getRoomPlayers(joinRoomDto.roomCode);
      client.emit('room-players', roomPlayers);
      
      // Notify other players
      this.server.to(`room:${joinRoomDto.roomCode}`).emit('player-joined', {
        userId,
        username: result.username
      });
    }

    return result;
  }

  @SubscribeMessage('leave-room')
  async handleLeaveRoom(
    @MessageBody() data: { roomCode: string },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.gatewayService.leaveRoom(userId, data.roomCode);
    client.leave(`room:${data.roomCode}`);
    
    const roomPlayers = await this.gatewayService.getRoomPlayers(data.roomCode);
    this.server.to(`room:${data.roomCode}`).emit('room-players', roomPlayers);
    this.server.to(`room:${data.roomCode}`).emit('player-left', { userId });
    
    return { success: true };
  }

  @SubscribeMessage('start-game')
  async handleStartGame(
    @MessageBody() data: { roomCode: string },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    const result = await this.gatewayService.startGame(userId, data.roomCode);
    
    if (result.success) {
      const roomPlayers = await this.gatewayService.getRoomPlayers(data.roomCode);
      this.server.to(`room:${data.roomCode}`).emit('game-started', {
        product: result.product,
        round: result.round
      });
      
      // Start round timer
      this.startRoundTimer(data.roomCode, 30);
    }

    return result;
  }

  @SubscribeMessage('submit-guess')
  async handleSubmitGuess(
    @MessageBody() data: { roomCode: string; guess: number },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    const result = await this.gatewayService.submitGuess(userId, data);
    
    // Broadcast guess to room
    this.server.to(`room:${data.roomCode}`).emit('player-guessed', {
      userId,
      guess: data.guess
    });

    return result;
  }

  @SubscribeMessage('next-round')
  async handleNextRound(
    @MessageBody() data: { roomCode: string },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    const result = await this.gatewayService.nextRound(userId, data.roomCode);
    
    if (result.success) {
      this.server.to(`room:${data.roomCode}`).emit('game-started', {
        product: result.product,
        round: result.round
      });
      
      this.startRoundTimer(data.roomCode, 30);
    }

    return result;
  }

  @SubscribeMessage('send-chat')
  async handleSendChat(
    @MessageBody() sendChatDto: SendChatDto,
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    // Sanitize message to prevent XSS
    const sanitizedMessage = sanitizeMessage(sendChatDto.message);
    
    const chatMessage = await this.gatewayService.sendChat(userId, sendChatDto.gameId, sanitizedMessage);
    
    this.server.to(`room:${sendChatDto.gameId}`).emit('chat-message', chatMessage);
    
    return chatMessage;
  }

  @SubscribeMessage('set-ready')
  async handleSetReady(
    @MessageBody() data: { gameId: string; isReady: boolean },
    @ConnectedSocket() client: Socket
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.gatewayService.setReady(userId, data.gameId, data.isReady);
    
    this.server.to(`room:${data.gameId}`).emit('player-ready', {
      userId,
      isReady: data.isReady
    });

    return { success: true };
  }

  private startRoundTimer(roomCode: string, duration: number) {
    let timeLeft = duration;
    const timer = setInterval(() => {
      timeLeft--;
      this.server.to(`room:${roomCode}`).emit('round-timer', timeLeft);
      
      if (timeLeft <= 0) {
        clearInterval(timer);
        this.server.to(`room:${roomCode}`).emit('round-ended', { roomCode });
      }
    }, 1000);
  }
}
