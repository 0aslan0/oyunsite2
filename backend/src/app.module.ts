import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { Reflector } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
// import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { GamesModule } from './games/games.module';
import { ProductsModule } from './products/products.module';
import { LeaderboardsModule } from './leaderboards/leaderboards.module';
import { AdminModule } from './admin/admin.module';
import { ChatModule } from './chat/chat.module';
import { FriendsModule } from './friends/friends.module';
import { NotificationsModule } from './notifications/notifications.module';
import { CustomThrottlerGuard } from './common/guards/throttler.guard';
import { AchievementsModule } from './achievements/achievements.module';
import { InventoryModule } from './inventory/inventory.module';
import { ReportsModule } from './reports/reports.module';
import { StatisticsModule } from './statistics/statistics.module';
import { WebsocketModule } from './websocket/websocket.module';
import { ProductIngestionModule } from './product-ingestion/product-ingestion.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env'
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 30,
        },
      ],
    }),
    // ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    GamesModule,
    ProductsModule,
    LeaderboardsModule,
    AdminModule,
    ChatModule,
    FriendsModule,
    NotificationsModule,
    AchievementsModule,
    InventoryModule,
    ReportsModule,
    StatisticsModule,
    WebsocketModule,
    ProductIngestionModule
  ],
  providers: [
    Reflector,
    {
      provide: APP_GUARD,
      useClass: CustomThrottlerGuard,
    },
  ]
})
export class AppModule {}
