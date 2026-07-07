import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { GatewayService } from './gateway.service';
import { GatewayGateway } from './gateway.gateway';
import { PrismaModule } from '../prisma/prisma.module';
import { GamesModule } from '../games/games.module';
import { ChatModule } from '../chat/chat.module';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-secret-key',
      signOptions: { expiresIn: '1d' }
    }),
    PrismaModule,
    GamesModule,
    ChatModule
  ],
  providers: [GatewayService, GatewayGateway]
})
export class WebsocketModule {}
