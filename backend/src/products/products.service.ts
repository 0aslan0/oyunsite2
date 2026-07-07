import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params: {
    category?: string;
    brand?: string;
    minPrice?: number;
    maxPrice?: number;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const { category, brand, minPrice, maxPrice, search, limit = 50, offset = 0 } = params;

    const where: any = {
      isActive: true
    };

    if (category) {
      // Find category by name and use its ID
      const categoryRecord = await this.prisma.category.findFirst({
        where: { name: category }
      });
      if (categoryRecord) {
        where.categoryId = categoryRecord.id;
      }
    }

    if (brand) {
      where.brand = brand;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        where.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice;
      }
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { brand: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } }
      ];
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        take: limit,
        skip: offset,
        orderBy: { lastUpdated: 'desc' }
      }),
      this.prisma.product.count({ where })
    ]);

    return {
      products,
      total,
      limit,
      offset
    };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  async getRandom(category?: string, exclude?: string) {
    const where: any = {
      isActive: true
    };

    if (category) {
      const categoryRecord = await this.prisma.category.findFirst({
        where: { name: category }
      });
      if (categoryRecord) {
        where.categoryId = categoryRecord.id;
      }
    }

    const products = await this.prisma.product.findMany({
      where,
      take: 100
    });

    if (products.length === 0) {
      throw new NotFoundException('No products found');
    }

    const randomIndex = Math.floor(Math.random() * products.length);
    return products[randomIndex];
  }

  async getRandomProducts(count: number, categories?: string[], countries?: string[], difficulty?: number) {
    const where: any = {
      isActive: true
    };

    if (categories && categories.length > 0) {
      // Find category IDs
      const categoryRecords = await this.prisma.category.findMany({
        where: { name: { in: categories } }
      });
      const categoryIds = categoryRecords.map(c => c.id);
      where.categoryId = { in: categoryIds };
    }

    if (countries && countries.length > 0) {
      where.country = { in: countries };
    }

    if (difficulty !== undefined) {
      where.difficulty = { gte: difficulty - 0.2, lte: difficulty + 0.2 };
    }

    const products = await this.prisma.product.findMany({
      where,
      take: count * 2 // Get more to ensure we have enough
    });

    // Shuffle and return requested count
    const shuffled = products.sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  async create(createProductDto: CreateProductDto) {
    const { title, currentPrice, ...rest } = createProductDto as any;
    return this.prisma.product.create({
      data: {
        name: title || createProductDto.name,
        price: currentPrice || createProductDto.price,
        ...rest,
        lastUpdated: new Date(),
        isActive: true
      }
    });
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const { title, currentPrice, ...rest } = updateProductDto as any;
    return this.prisma.product.update({
      where: { id },
      data: {
        ...(title && { name: title }),
        ...(currentPrice && { price: currentPrice }),
        ...rest,
        lastUpdated: new Date()
      }
    });
  }

  async remove(id: string) {
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false }
    });
  }
}