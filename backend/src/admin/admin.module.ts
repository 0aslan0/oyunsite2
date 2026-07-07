import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UsersModule } from '../users/users.module';
import { ProductsModule } from '../products/products.module';
import { ReportsModule } from '../reports/reports.module';

@Module({
  imports: [UsersModule, ProductsModule, ReportsModule],
  controllers: [AdminController],
  providers: [AdminService]
})
export class AdminModule {}
