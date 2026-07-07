import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductIngestionService } from './product-ingestion.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('product-ingestion')
@Controller('product-ingestion')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class ProductIngestionController {
  constructor(private productIngestionService: ProductIngestionService) {}

  @Post('trigger')
  @ApiOperation({ summary: 'Trigger manual product ingestion' })
  @ApiResponse({ status: 200, description: 'Ingestion triggered' })
  async triggerIngestion(@Body('source') source: string) {
    return this.productIngestionService.triggerManualIngestion(source);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh all product prices' })
  @ApiResponse({ status: 200, description: 'Prices refreshed' })
  async refreshPrices() {
    await this.productIngestionService.refreshProductPrices();
    return { message: 'Prices refreshed' };
  }

  @Post('cleanup')
  @ApiOperation({ summary: 'Cleanup discontinued products' })
  @ApiResponse({ status: 200, description: 'Cleanup completed' })
  async cleanupProducts() {
    await this.productIngestionService.cleanupDiscontinuedProducts();
    return { message: 'Cleanup completed' };
  }

  @Post('detect-duplicates')
  @ApiOperation({ summary: 'Detect and remove duplicate products' })
  @ApiResponse({ status: 200, description: 'Duplicates removed' })
  async detectDuplicates() {
    await this.productIngestionService.detectDuplicates();
    return { message: 'Duplicates removed' };
  }
}
