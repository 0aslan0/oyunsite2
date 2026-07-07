import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductAiService } from './product-ai.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly productAiService: ProductAiService
  ) {}

  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('brand') brand?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('search') search?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string
  ) {
    return this.productsService.findAll({
      category,
      brand,
      minPrice: minPrice ? parseFloat(minPrice) : undefined,
      maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
      search,
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined
    });
  }

  @Get('random')
  async getRandom(
    @Query('category') category?: string,
    @Query('exclude') exclude?: string
  ) {
    return this.productsService.getRandom(category, exclude);
  }

  @Get('stats')
  async getStats() {
    return this.productAiService.getProductStats();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminGuard)
  async create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Post('discover')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async discoverProducts(@Body('count') count: number = 10) {
    return this.productAiService.discoverProducts(count);
  }

  @Post('import')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async importFromRetailer(
    @Body('retailer') retailer: string,
    @Body('count') count: number = 20
  ) {
    return this.productAiService.importFromRetailer(retailer, count);
  }

  @Put('update-prices')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async updatePrices() {
    return this.productAiService.updatePrices();
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, AdminGuard)
  async remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }
}