import { Injectable, Logger } from '@nestjs/common';
// import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { ProductsService } from '../products/products.service';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { OpenAI } from 'openai';

@Injectable()
export class ProductIngestionService {
  private readonly logger = new Logger(ProductIngestionService.name);
  private openai: OpenAI;

  constructor(
    private prisma: PrismaService,
    private productsService: ProductsService
  ) {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
    }
  }

  // @Cron(CronExpression.EVERY_HOUR)
  async handleProductRefresh() {
    this.logger.log('Starting product price refresh...');
    await this.refreshProductPrices();
    this.logger.log('Product price refresh completed');
  }

  // @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async handleProductIngestion() {
    this.logger.log('Starting product ingestion...');
    await this.ingestNewProducts();
    this.logger.log('Product ingestion completed');
  }

  // @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async handleProductCleanup() {
    this.logger.log('Starting product cleanup...');
    await this.cleanupDiscontinuedProducts();
    this.logger.log('Product cleanup completed');
  }

  async refreshProductPrices() {
    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        discontinuedAt: null
      },
      take: 100 // Process in batches
    });

    for (const product of products) {
      try {
        const newPrice = await this.fetchProductPrice(product.officialUrl);
        if (newPrice && newPrice !== product.price) {
          await this.productsService.update(product.id, { price: newPrice });
        }
      } catch (error) {
        this.logger.error(`Failed to refresh price for product ${product.id}: ${error.message}`);
      }
    }
  }

  async ingestNewProducts() {
    // Example: Ingest from Amazon API
    await this.ingestFromAmazon();
    
    // Example: Ingest from other sources
    // await this.ingestFromEbay();
    // await this.ingestFromBestBuy();
  }

  async ingestFromAmazon() {
    if (!process.env.AMAZON_ACCESS_KEY || !process.env.AMAZON_SECRET_KEY) {
      this.logger.warn('Amazon API credentials not configured');
      return;
    }

    // This would use the Amazon Product Advertising API
    // For demo purposes, we'll simulate product ingestion
    const categories = await this.prisma.category.findMany({
      where: { enabled: true }
    });

    for (const category of categories) {
      try {
        const products = await this.fetchAmazonProducts(category.name);
        
        for (const productData of products) {
          await this.processProduct(productData, category.id);
        }
      } catch (error) {
        this.logger.error(`Failed to ingest from Amazon for category ${category.name}: ${error.message}`);
      }
    }
  }

  async fetchAmazonProducts(category: string): Promise<any[]> {
    // This would use actual Amazon API
    // For demo, return mock data
    return [
      {
        title: `Premium ${category} Product`,
        brand: 'Premium Brand',
        image: 'https://example.com/image.jpg',
        description: 'High-quality product',
        price: 99.99,
        url: 'https://amazon.com/product'
      }
    ];
  }

  async fetchProductPrice(url: string): Promise<number | null> {
    try {
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      
      // This would need to be customized for each website
      const priceText = $('.price').first().text() || $('#priceblock_ourprice').first().text();
      const price = parseFloat(priceText.replace(/[^0-9.]/g, ''));
      
      return isNaN(price) ? null : price;
    } catch (error) {
      this.logger.error(`Failed to fetch price from ${url}: ${error.message}`);
      return null;
    }
  }

  async processProduct(productData: any, categoryId: string) {
    // Check for duplicates
    const existing = await this.prisma.product.findFirst({
      where: {
        name: productData.title,
        brand: productData.brand
      }
    });

    if (existing) {
      // Update existing product
      await this.productsService.update(existing.id, {
        price: productData.price
      });
      return;
    }

    // Generate AI description and difficulty
    const aiDescription = await this.generateAIDescription(productData);
    const difficulty = await this.calculateDifficulty(productData);

    // Create new product
    await this.productsService.create({
      name: productData.title,
      brand: productData.brand,
      image: productData.image,
      description: productData.description,
      categoryId,
      country: 'US',
      currency: 'USD',
      price: productData.price,
      officialUrl: productData.url,
      aiDescription,
      difficulty
    });
  }

  async generateAIDescription(product: any): Promise<string> {
    if (!this.openai) {
      return product.description;
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful assistant that writes product descriptions for a price guessing game.'
          },
          {
            role: 'user',
            content: `Write a brief, engaging description for this product: ${product.title} by ${product.brand}. ${product.description}`
          }
        ],
        max_tokens: 150
      });

      return response.choices[0].message.content || product.description;
    } catch (error) {
      this.logger.error(`Failed to generate AI description: ${error.message}`);
      return product.description;
    }
  }

  async calculateDifficulty(product: any): Promise<number> {
    // Simple heuristic based on price and brand familiarity
    const price = product.price;
    const brand = product.brand.toLowerCase();
    
    const popularBrands = ['apple', 'samsung', 'sony', 'nike', 'adidas', 'microsoft', 'google'];
    const isPopularBrand = popularBrands.some(pb => brand.includes(pb));
    
    let difficulty = 0.5; // Base difficulty
    
    // Higher prices are generally harder to guess
    if (price > 1000) difficulty += 0.2;
    else if (price > 500) difficulty += 0.1;
    else if (price < 50) difficulty -= 0.1;
    
    // Popular brands are easier to guess
    if (isPopularBrand) difficulty -= 0.15;
    
    // Ensure difficulty is between 0 and 1
    return Math.max(0, Math.min(1, difficulty));
  }

  async cleanupDiscontinuedProducts() {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    
    const discontinuedProducts = await this.prisma.product.findMany({
      where: {
        lastUpdated: {
          lt: thirtyDaysAgo
        },
        isActive: true
      }
    });

    for (const product of discontinuedProducts) {
      // Check if product is still available
      const isAvailable = await this.checkProductAvailability(product.officialUrl);
      
      if (!isAvailable) {
        await this.productsService.remove(product.id);
        this.logger.log(`Archived discontinued product: ${product.name}`);
      }
    }
  }

  async checkProductAvailability(url: string): Promise<boolean> {
    try {
      const response = await axios.head(url);
      return response.status === 200;
    } catch {
      return false;
    }
  }

  async detectDuplicates() {
    const products = await this.prisma.product.findMany({
      where: { isActive: true }
    });

    const duplicates = new Map<string, string[]>();

    for (const product of products) {
      const key = `${product.name.toLowerCase()}-${product.brand.toLowerCase()}`;
      
      if (!duplicates.has(key)) {
        duplicates.set(key, []);
      }
      
      duplicates.get(key).push(product.id);
    }

    for (const [key, productIds] of duplicates) {
      if (productIds.length > 1) {
        // Keep the oldest, archive the rest
        const [keep, ...archive] = productIds;
        
        for (const id of archive) {
          await this.productsService.remove(id);
          this.logger.log(`Archived duplicate product: ${id}`);
        }
      }
    }
  }

  async triggerManualIngestion(source: string) {
    this.logger.log(`Manual ingestion triggered for source: ${source}`);
    
    switch (source) {
      case 'amazon':
        await this.ingestFromAmazon();
        break;
      case 'refresh':
        await this.refreshProductPrices();
        break;
      case 'cleanup':
        await this.cleanupDiscontinuedProducts();
        break;
      case 'duplicates':
        await this.detectDuplicates();
        break;
      default:
        await this.ingestNewProducts();
    }
    
    return { message: 'Ingestion completed' };
  }
}
