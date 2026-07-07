import { Module } from '@nestjs/common';
import { ProductIngestionController } from './product-ingestion.controller';
import { ProductIngestionService } from './product-ingestion.service';
import { ProductsModule } from '../products/products.module';

@Module({
  imports: [ProductsModule],
  controllers: [ProductIngestionController],
  providers: [ProductIngestionService]
})
export class ProductIngestionModule {}
