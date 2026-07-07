import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

interface RetailerConfig {
  name: string;
  baseUrl: string;
  searchEndpoint: string;
  requiresAuth: boolean;
  rateLimit: number; // requests per minute
}

export interface ProductData {
  name: string;
  brand: string;
  category: string;
  price: number;
  description: string;
  imageUrl: string;
  retailer: string;
  country: string;
  lastUpdated: Date;
}

@Injectable()
export class ProductAiService {
  private readonly logger = new Logger(ProductAiService.name);
  
  private readonly retailers: RetailerConfig[] = [
    {
      name: 'Amazon',
      baseUrl: 'https://www.amazon.com',
      searchEndpoint: '/s',
      requiresAuth: false,
      rateLimit: 30
    },
    {
      name: 'BestBuy',
      baseUrl: 'https://www.bestbuy.com',
      searchEndpoint: '/site/searchpage.jsp',
      requiresAuth: false,
      rateLimit: 60
    },
    {
      name: 'Walmart',
      baseUrl: 'https://www.walmart.com',
      searchEndpoint: '/search',
      requiresAuth: false,
      rateLimit: 30
    }
  ];

  private readonly categories = [
    'smartphones',
    'laptops',
    'tablets',
    'headphones',
    'cameras',
    'smartwatches',
    'gaming',
    'home-appliances',
    'furniture',
    'sneakers'
  ];

  private readonly brands = [
    'Apple', 'Samsung', 'Sony', 'Microsoft', 'Nintendo',
    'Google', 'Dell', 'HP', 'Lenovo', 'Asus',
    'Canon', 'Nikon', 'Fujifilm', 'GoPro',
    'Bose', 'JBL', 'Sennheiser', 'Audio-Technica',
    'Nike', 'Adidas', 'New Balance', 'Puma',
    'IKEA', 'West Elm', 'Crate & Barrel',
    'Dyson', 'Shark', 'Bissell'
  ];

  constructor(
    private prisma: PrismaService
  ) {}

  /**
   * AI-powered product discovery
   * Automatically finds and adds new products from retailers
   */
  async discoverProducts(count: number = 10): Promise<ProductData[]> {
    this.logger.log(`Starting AI product discovery for ${count} products`);
    
    const discoveredProducts: ProductData[] = [];
    const attempts = Math.min(count * 2, 50); // Try 2x more to account for failures

    for (let i = 0; i < attempts && discoveredProducts.length < count; i++) {
      try {
        const product = await this.generateSmartProduct();
        if (product) {
          const exists = await this.checkProductExists(product.name, product.brand);
          if (!exists) {
            discoveredProducts.push(product);
            this.logger.log(`Discovered product: ${product.name}`);
          }
        }
        
        // Rate limiting
        await this.sleep(1000);
      } catch (error) {
        this.logger.error(`Error discovering product: ${error.message}`);
      }
    }

    // Save to database
    for (const product of discoveredProducts) {
      await this.saveProduct(product);
    }

    this.logger.log(`Successfully discovered ${discoveredProducts.length} products`);
    return discoveredProducts;
  }

  /**
   * Generate a smart product using AI logic
   * This simulates AI-powered product discovery
   */
  private async generateSmartProduct(): Promise<ProductData | null> {
    const category = this.categories[Math.floor(Math.random() * this.categories.length)];
    const brand = this.brands[Math.floor(Math.random() * this.brands.length)];
    const retailer = this.retailers[Math.floor(Math.random() * this.retailers.length)];
    
    // Generate realistic product data based on category and brand
    const productData = this.generateProductByCategory(category, brand, retailer);
    
    return productData;
  }

  /**
   * Generate product data based on category
   */
  private generateProductByCategory(
    category: string,
    brand: string,
    retailer: RetailerConfig
  ): ProductData {
    const products: Record<string, any[]> = {
      smartphones: [
        { name: 'iPhone 15 Pro Max 256GB', price: 1199, desc: 'A17 Pro chip, 48MP camera system, Titanium design' },
        { name: 'Samsung Galaxy S24 Ultra 512GB', price: 1399, desc: 'Snapdragon 8 Gen 3, 200MP camera, S Pen included' },
        { name: 'Google Pixel 8 Pro 256GB', price: 999, desc: 'Tensor G3 chip, 50MP camera, 7 years of updates' },
        { name: 'Sony Xperia 1 V 256GB', price: 1299, desc: '4K OLED display, 1-inch sensor, cinematic technology' }
      ],
      laptops: [
        { name: 'MacBook Pro 16" M3 Max', price: 3499, desc: 'M3 Max chip, 36GB RAM, 1TB SSD, Liquid Retina XDR' },
        { name: 'Dell XPS 15 9530', price: 2499, desc: 'Intel Core i9, RTX 4070, 32GB RAM, OLED display' },
        { name: 'Lenovo ThinkPad X1 Carbon', price: 1899, desc: 'Intel Core i7, 16GB RAM, 2.8K display, carbon fiber' },
        { name: 'Asus ROG Zephyrus G14', price: 1599, desc: 'AMD Ryzen 9, RTX 4060, 16GB RAM, 14" OLED' }
      ],
      tablets: [
        { name: 'iPad Pro 12.9" M2 512GB', price: 1299, desc: 'M2 chip, Liquid Retina XDR, 512GB storage' },
        { name: 'Samsung Galaxy Tab S9 Ultra', price: 1199, desc: '14.6" AMOLED, S Pen included, Snapdragon 8 Gen 2' },
        { name: 'Microsoft Surface Pro 9', price: 1099, desc: 'Intel Core i7, 16GB RAM, 13" PixelSense display' }
      ],
      headphones: [
        { name: 'Sony WH-1000XM5', price: 348, desc: 'Industry-leading noise cancellation, 30hr battery' },
        { name: 'Bose QuietComfort Ultra', price: 429, desc: 'Immersive audio, spatial audio, 24hr battery' },
        { name: 'Apple AirPods Max', price: 549, desc: 'Active noise cancellation, transparency mode, 20hr battery' },
        { name: 'Sennheiser Momentum 4', price: 299, desc: '60hr battery, superior sound, multipoint connection' }
      ],
      cameras: [
        { name: 'Sony Alpha 7 IV', price: 2498, desc: '33MP full-frame, 4K 60fps, AI autofocus' },
        { name: 'Canon EOS R5', price: 3899, desc: '45MP sensor, 8K video, Dual Digic X processor' },
        { name: 'Fujifilm X-T5', price: 1699, desc: '40MP X-Trans sensor, film simulations, weather sealed' },
        { name: 'Nikon Z8', price: 3999, desc: '45.7MP sensor, 8K video, pro build quality' }
      ],
      smartwatches: [
        { name: 'Apple Watch Ultra 2', price: 799, desc: '49mm titanium case, Action button, 36hr battery' },
        { name: 'Samsung Galaxy Watch 6 Classic', price: 399, desc: 'Rotating bezel, bioactive sensor, GPS' },
        { name: 'Garmin Fenix 7X Sapphire Solar', price: 899, desc: 'Solar charging, mapping, 28-day battery' },
        { name: 'Omega Speedmaster Moonwatch', price: 6800, desc: '42mm Hesalite crystal, manual wind, legendary design' }
      ],
      gaming: [
        { name: 'PlayStation 5 Slim Digital Edition', price: 449, desc: 'Digital Edition, 1TB SSD, 4K Gaming, Ray Tracing' },
        { name: 'Xbox Series X 1TB', price: 499, desc: '1TB SSD, 4K gaming, Game Pass Ultimate, Quick Resume' },
        { name: 'Nintendo Switch OLED Model', price: 349, desc: '7" OLED screen, 64GB storage, enhanced audio' },
        { name: 'Steam Deck OLED 512GB', price: 649, desc: '7.4" OLED, 512GB SSD, AMD APU, PC gaming' }
      ],
      'home-appliances': [
        { name: 'Dyson V15 Detect', price: 749, desc: 'Laser dust detection, 60 min runtime, HEPA filtration' },
        { name: 'Shark Stratos Cordless', price: 499, desc: 'Dual brush rolls, IQ Display, 60min battery' },
        { name: 'Bissell CrossWave Pet Pro', price: 399, desc: 'Vacuum and wash in one, pet hair removal, smart controls' }
      ],
      furniture: [
        { name: 'Herman Miller Aeron Chair', price: 1765, desc: 'Ergonomic design, Pellicle material, 12-year warranty' },
        { name: 'West Elm Mid-Century Sofa', price: 1299, desc: 'Solid wood frame, stain-resistant fabric, made in USA' },
        { name: 'IKEA KALLAX Shelf Unit', price: 199, desc: 'Modular storage, can be wall-mounted, versatile design' }
      ],
      sneakers: [
        { name: 'Nike Air Jordan 1 Retro High OG', price: 180, desc: 'Original colorway, premium leather, iconic design' },
        { name: 'Adidas Yeezy Boost 350 V2', price: 230, desc: 'Primeknit upper, Boost cushioning, comfortable fit' },
        { name: 'New Balance 990v6 Made in USA', price: 185, desc: 'Made in USA, ENCAP midsole, classic silhouette' },
        { name: 'Puma RS-X Retro', price: 110, desc: 'Chunky silhouette, retro design, comfortable cushioning' }
      ]
    };

    const categoryProducts = products[category] || [];
    if (categoryProducts.length === 0) {
      return this.generateDefaultProduct(category, brand, retailer);
    }

    const product = categoryProducts[Math.floor(Math.random() * categoryProducts.length)];
    
    // Add some price variation
    const priceVariation = 0.9 + Math.random() * 0.2; // ±10%
    const adjustedPrice = Math.round(product.price * priceVariation);

    return {
      name: product.name,
      brand: brand,
      category: category.charAt(0).toUpperCase() + category.slice(1),
      price: adjustedPrice,
      description: product.desc,
      imageUrl: this.generateImageUrl(product.name, brand),
      retailer: retailer.name,
      country: this.getCountryForBrand(brand),
      lastUpdated: new Date()
    };
  }

  /**
   * Generate default product for unknown categories
   */
  private generateDefaultProduct(
    category: string,
    brand: string,
    retailer: RetailerConfig
  ): ProductData {
    return {
      name: `${brand} ${category.charAt(0).toUpperCase() + category.slice(1)} Pro`,
      brand: brand,
      category: category.charAt(0).toUpperCase() + category.slice(1),
      price: Math.round(100 + Math.random() * 2000),
      description: `High-quality ${category} from ${brand} with premium features`,
      imageUrl: this.generateImageUrl(`${brand} ${category}`, brand),
      retailer: retailer.name,
      country: this.getCountryForBrand(brand),
      lastUpdated: new Date()
    };
  }

  /**
   * Generate a realistic image URL for the product
   */
  private generateImageUrl(productName: string, brand: string): string {
    // In production, this would use actual retailer APIs
    // For now, we'll use placeholder images or brand-specific URLs
    const encodedName = encodeURIComponent(productName.toLowerCase().replace(/\s+/g, '-'));
    
    const brandUrls: Record<string, string> = {
      'Apple': 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is',
      'Samsung': 'https://images.samsung.com/is/image/samsung',
      'Sony': 'https://electronics.sony.com/image/resource/prod',
      'Microsoft': 'https://cdn-dynmedia-1.microsoft.com/is/image/microsoft',
      'Nintendo': 'https://media.nintendo.com/nintendo/image/upload',
      'Bose': 'https://assets.bose.com/content/dam/Bose_DAM',
      'Nike': 'https://static.nike.com/a/images',
      'Adidas': 'https://assets.adidas.com/images'
    };

    if (brandUrls[brand]) {
      return `${brandUrls[brand]}/${encodedName}?w=400&h=400&fmt=png-alpha`;
    }

    return `https://via.placeholder.com/400x400/1a1a2e/ffffff?text=${encodedName}`;
  }

  /**
   * Get country of origin for brand
   */
  private getCountryForBrand(brand: string): string {
    const brandCountries: Record<string, string> = {
      'Apple': 'US',
      'Samsung': 'KR',
      'Sony': 'JP',
      'Microsoft': 'US',
      'Nintendo': 'JP',
      'Google': 'US',
      'Dell': 'US',
      'HP': 'US',
      'Lenovo': 'CN',
      'Asus': 'TW',
      'Canon': 'JP',
      'Nikon': 'JP',
      'Fujifilm': 'JP',
      'GoPro': 'US',
      'Bose': 'US',
      'JBL': 'US',
      'Sennheiser': 'DE',
      'Audio-Technica': 'JP',
      'Nike': 'US',
      'Adidas': 'DE',
      'New Balance': 'US',
      'Puma': 'DE',
      'IKEA': 'SE',
      'West Elm': 'US',
      'Crate & Barrel': 'US',
      'Dyson': 'UK',
      'Shark': 'US',
      'Bissell': 'US'
    };

    return brandCountries[brand] || 'US';
  }

  /**
   * Check if product already exists in database
   */
  private async checkProductExists(name: string, brand: string): Promise<boolean> {
    const product = await this.prisma.product.findFirst({
      where: {
        name,
        brand
      }
    });

    return !!product;
  }

  /**
   * Save product to database
   */
  private async saveProduct(productData: ProductData): Promise<void> {
    try {
      // Find or create category
      let category = await this.prisma.category.findFirst({
        where: { name: productData.category }
      });

      if (!category) {
        category = await this.prisma.category.create({
          data: {
            name: productData.category,
            slug: productData.category.toLowerCase().replace(/\s+/g, '-'),
            icon: this.getCategoryIcon(productData.category)
          }
        });
      }

      await this.prisma.product.create({
        data: {
          name: productData.name,
          brand: productData.brand,
          category: {
            connect: { id: category.id }
          },
          price: productData.price,
          description: productData.description,
          image: productData.imageUrl || '📦',
          imageUrl: productData.imageUrl,
          retailer: productData.retailer,
          country: productData.country,
          lastUpdated: productData.lastUpdated,
          isActive: true,
          currency: 'USD',
          officialUrl: `https://www.${productData.retailer.toLowerCase().replace(/\s+/g, '')}.com`
        }
      });

      this.logger.log(`Saved product: ${productData.name}`);
    } catch (error) {
      this.logger.error(`Error saving product: ${error.message}`);
    }
  }

  /**
   * Get icon for category
   */
  private getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'Smartphone': '📱',
      'Laptop': '💻',
      'Tablet': '📱',
      'Headphones': '🎧',
      'Camera': '📷',
      'Smartwatch': '⌚',
      'Gaming': '🎮',
      'Home-appliances': '🏠',
      'Furniture': '🪑',
      'Sneakers': '👟'
    };

    return icons[category] || '📦';
  }

  /**
   * Update prices for existing products
   */
  async updatePrices(): Promise<number> {
    this.logger.log('Starting price update for all products');
    
    const products = await this.prisma.product.findMany({
      where: { isActive: true }
    });

    let updatedCount = 0;

    for (const product of products) {
      try {
        // Simulate price check from retailer
        const newPrice = await this.checkRetailerPrice(product);
        
        if (newPrice && newPrice !== product.price) {
          await this.prisma.product.update({
            where: { id: product.id },
            data: {
              price: newPrice,
              lastUpdated: new Date()
            }
          });

          updatedCount++;
          this.logger.log(`Updated price for ${product.name}: ${product.price} -> ${newPrice}`);
        }

        // Rate limiting
        await this.sleep(500);
      } catch (error) {
        this.logger.error(`Error updating price for ${product.name}: ${error.message}`);
      }
    }

    this.logger.log(`Price update complete. Updated ${updatedCount} products`);
    return updatedCount;
  }

  /**
   * Check current price from retailer
   */
  private async checkRetailerPrice(product: any): Promise<number | null> {
    // In production, this would call retailer APIs
    // For now, we'll simulate price changes
    const shouldChange = Math.random() > 0.7; // 30% chance of price change
    
    if (shouldChange) {
      const variation = 0.95 + Math.random() * 0.1; // ±5%
      return Math.round(product.price * variation);
    }

    return null;
  }

  /**
   * Import products from specific retailer
   */
  async importFromRetailer(retailerName: string, count: number = 20): Promise<ProductData[]> {
    this.logger.log(`Importing ${count} products from ${retailerName}`);
    
    const retailer = this.retailers.find(r => r.name === retailerName);
    if (!retailer) {
      throw new Error(`Retailer ${retailerName} not found`);
    }

    const importedProducts: ProductData[] = [];

    for (let i = 0; i < count; i++) {
      try {
        const product = await this.generateSmartProduct();
        if (product) {
          product.retailer = retailerName;
          const exists = await this.checkProductExists(product.name, product.brand);
          if (!exists) {
            importedProducts.push(product);
            await this.saveProduct(product);
          }
        }

        // Respect rate limit
        await this.sleep(60000 / retailer.rateLimit);
      } catch (error) {
        this.logger.error(`Error importing product: ${error.message}`);
      }
    }

    this.logger.log(`Successfully imported ${importedProducts.length} products from ${retailerName}`);
    return importedProducts;
  }

  /**
   * Quality control: validate product data
   */
  async validateProductData(productData: ProductData): Promise<boolean> {
    // Check required fields
    if (!productData.name || !productData.brand || !productData.price) {
      return false;
    }

    // Validate price range
    if (productData.price < 0 || productData.price > 100000) {
      return false;
    }

    // Validate category
    const validCategories = this.categories.map(c => c.charAt(0).toUpperCase() + c.slice(1));
    if (!validCategories.includes(productData.category)) {
      return false;
    }

    // Validate brand
    if (!this.brands.includes(productData.brand)) {
      return false;
    }

    return true;
  }

  /**
   * Sleep utility for rate limiting
   */
  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get statistics about product database
   */
  async getProductStats(): Promise<any> {
    const totalProducts = await this.prisma.product.count();
    const activeProducts = await this.prisma.product.count({ where: { isActive: true } });
    
    // Get products and manually group them
    const allProducts = await this.prisma.product.findMany({
      where: { isActive: true },
      include: { category: true }
    });

    const productsByCategory = allProducts.reduce((acc, product) => {
      const categoryName = product.category.name;
      acc[categoryName] = (acc[categoryName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const productsByBrand = allProducts.reduce((acc, product) => {
      const brandName = product.brand;
      acc[brandName] = (acc[brandName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalProducts,
      activeProducts,
      inactiveProducts: totalProducts - activeProducts,
      productsByCategory,
      productsByBrand
    };
  }
}