// Countries
export const COUNTRIES = [
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', currency: 'TRY' },
  { code: 'US', name: 'United States', flag: '🇺🇸', currency: 'USD' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', currency: 'GBP' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', currency: 'EUR' },
  { code: 'FR', name: 'France', flag: '🇫🇷', currency: 'EUR' },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', currency: 'EUR' },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', currency: 'EUR' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', currency: 'JPY' },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', currency: 'KRW' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦', currency: 'CAD' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', currency: 'AUD' }
] as const;

// Currencies
export const CURRENCIES = [
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' }
] as const;

// Product Categories
export const CATEGORIES = [
  { id: 'electronics', name: 'Electronics', icon: '📱' },
  { id: 'fashion', name: 'Fashion', icon: '👕' },
  { id: 'home', name: 'Home & Garden', icon: '🏠' },
  { id: 'sports', name: 'Sports', icon: '⚽' },
  { id: 'beauty', name: 'Beauty', icon: '💄' },
  { id: 'toys', name: 'Toys & Games', icon: '🎮' },
  { id: 'books', name: 'Books', icon: '📚' },
  { id: 'food', name: 'Food & Grocery', icon: '🍔' },
  { id: 'automotive', name: 'Automotive', icon: '🚗' },
  { id: 'health', name: 'Health', icon: '💊' }
] as const;

// Game Settings
export const DEFAULT_GAME_SETTINGS = {
  timePerQuestion: 30,
  pointsPerCorrect: 1000,
  pointsBonusSpeed: 500,
  allowHints: true,
  showCorrectAnswer: true,
  skipQuestion: false,
  maxPlayers: 10,
  minPlayers: 2,
  categories: [],
  countries: [],
  difficulty: 'mixed' as const
} as const;

// Ranks
export const RANKS = [
  { name: 'Bronze', minElo: 0, color: '#CD7F32' },
  { name: 'Silver', minElo: 1200, color: '#C0C0C0' },
  { name: 'Gold', minElo: 1400, color: '#FFD700' },
  { name: 'Platinum', minElo: 1600, color: '#E5E4E2' },
  { name: 'Diamond', minElo: 1800, color: '#B9F2FF' },
  { name: 'Master', minElo: 2000, color: '#FF69B4' },
  { name: 'Grandmaster', minElo: 2200, color: '#FF4500' }
] as const;

// Achievements
export const ACHIEVEMENTS = [
  {
    id: 'first_win',
    name: 'First Win',
    description: 'Win your first game',
    icon: '🏆',
    rarity: 'common' as const,
    maxProgress: 1
  },
  {
    id: 'streak_5',
    name: 'Hot Streak',
    description: 'Win 5 games in a row',
    icon: '🔥',
    rarity: 'rare' as const,
    maxProgress: 5
  },
  {
    id: 'streak_10',
    name: 'On Fire',
    description: 'Win 10 games in a row',
    icon: '💥',
    rarity: 'epic' as const,
    maxProgress: 10
  },
  {
    id: 'perfect_game',
    name: 'Perfect Game',
    description: 'Get all questions correct in a game',
    icon: '⭐',
    rarity: 'epic' as const,
    maxProgress: 1
  },
  {
    id: 'games_100',
    name: 'Dedicated Player',
    description: 'Play 100 games',
    icon: '🎮',
    rarity: 'common' as const,
    maxProgress: 100
  },
  {
    id: 'games_1000',
    name: 'PriceGuess Master',
    description: 'Play 1000 games',
    icon: '👑',
    rarity: 'legendary' as const,
    maxProgress: 1000
  },
  {
    id: 'accuracy_90',
    name: 'Sharp Eye',
    description: 'Achieve 90% accuracy',
    icon: '🎯',
    rarity: 'rare' as const,
    maxProgress: 90
  },
  {
    id: 'rank_master',
    name: 'Master Rank',
    description: 'Reach Master rank',
    icon: '💎',
    rarity: 'legendary' as const,
    maxProgress: 1
  }
] as const;

// Pagination
export const DEFAULT_PAGINATION = {
  page: 1,
  limit: 20
} as const;

// Time Limits
export const TIME_LIMITS = {
  timePerQuestion: [15, 30, 45, 60],
  roundCount: [5, 10, 15, 20]
} as const;

// Room Codes
export const ROOM_CODE_LENGTH = 6;
export const ROOM_CODE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

// File Upload
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Rate Limiting
export const RATE_LIMITS = {
  auth: { windowMs: 15 * 60 * 1000, max: 5 }, // 5 requests per 15 minutes
  api: { windowMs: 60 * 1000, max: 100 }, // 100 requests per minute
  game: { windowMs: 60 * 1000, max: 30 }, // 30 requests per minute
  chat: { windowMs: 10 * 1000, max: 5 } // 5 messages per 10 seconds
} as const;

// JWT
export const JWT_EXPIRATION = '15m';
export const JWT_REFRESH_EXPIRATION = '7d';

// Session
export const SESSION_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// Cache
export const CACHE_TTL = {
  short: 60, // 1 minute
  medium: 300, // 5 minutes
  long: 3600, // 1 hour
  day: 86400 // 1 day
} as const;

// Product Difficulty
export const DIFFICULTY_LEVELS = {
  easy: { min: 0, max: 0.33 },
  medium: { min: 0.33, max: 0.66 },
  hard: { min: 0.66, max: 1 }
} as const;

// Scoring
export const SCORING = {
  basePoints: 1000,
  maxBonusPoints: 500,
  accuracyMultiplier: 1.5,
  speedMultiplier: 0.5
} as const;
