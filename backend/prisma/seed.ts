import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

const prisma = new PrismaClient();

function generateStrongPassword(): string {
  return randomBytes(16).toString('hex');
}

async function main() {
  console.log('Starting seed...');

  // Create categories
  const categories = [
    { name: 'Electronics', slug: 'electronics', icon: '📱' },
    { name: 'Fashion', slug: 'fashion', icon: '👕' },
    { name: 'Home & Garden', slug: 'home-garden', icon: '🏠' },
    { name: 'Sports', slug: 'sports', icon: '⚽' },
    { name: 'Beauty', slug: 'beauty', icon: '💄' },
    { name: 'Toys & Games', slug: 'toys-games', icon: '🎮' },
    { name: 'Books', slug: 'books', icon: '📚' },
    { name: 'Food & Grocery', slug: 'food-grocery', icon: '🍔' },
    { name: 'Automotive', slug: 'automotive', icon: '🚗' },
    { name: 'Health', slug: 'health', icon: '💊' }
  ];

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category
    });
  }

  // Generate random strong passwords for development
  const adminPassword = generateStrongPassword();
  const testPassword = generateStrongPassword();

  console.log('========================================');
  console.log('DEVELOPMENT CREDENTIALS (SAVE THESE!)');
  console.log('========================================');
  console.log(`Admin Email: admin@priceguess.com`);
  console.log(`Admin Password: ${adminPassword}`);
  console.log(`Test Email: test@priceguess.com`);
  console.log(`Test Password: ${testPassword}`);
  console.log('========================================');

  // Create admin user
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@priceguess.com' },
    update: {},
    create: {
      email: 'admin@priceguess.com',
      username: 'admin',
      password: hashedAdminPassword,
      isAdmin: true,
      isVerified: true,
      country: 'US',
      currency: 'USD'
    }
  });

  // Create test user
  const hashedTestPassword = await bcrypt.hash(testPassword, 10);
  const testUser = await prisma.user.upsert({
    where: { email: 'test@priceguess.com' },
    update: {},
    create: {
      email: 'test@priceguess.com',
      username: 'testuser',
      password: hashedTestPassword,
      isAdmin: false,
      isVerified: true,
      country: 'US',
      currency: 'USD'
    }
  });

  // Create user stats for test users
  await prisma.userStats.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      elo: 2500,
      rank: 'GRANDMASTER',
      gamesPlayed: 100,
      wins: 75,
      losses: 25,
      winRate: 0.75,
      accuracy: 0.85,
      averageError: 0.15,
      fastestGuess: 5000,
      longestWinStreak: 15,
      currentWinStreak: 3,
      totalScore: 150000,
      countryStats: '{}',
      categoryStats: '{}'
    }
  });

  await prisma.userStats.upsert({
    where: { userId: testUser.id },
    update: {},
    create: {
      userId: testUser.id,
      elo: 1200,
      rank: 'SILVER',
      gamesPlayed: 20,
      wins: 10,
      losses: 10,
      winRate: 0.5,
      accuracy: 0.6,
      averageError: 0.25,
      fastestGuess: 10000,
      longestWinStreak: 3,
      currentWinStreak: 0,
      totalScore: 15000,
      countryStats: '{}',
      categoryStats: '{}'
    }
  });

  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
