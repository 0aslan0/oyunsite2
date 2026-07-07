// User Types
export interface User {
  id: string;
  email?: string;
  username: string;
  avatar?: string;
  bio?: string;
  country?: string;
  currency?: string;
  isVerified: boolean;
  isAdmin: boolean;
  isPremium: boolean;
  isGuest: boolean;
  isBanned: boolean;
  banReason?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface UserProfile extends User {
  stats: UserStats;
  achievements: Achievement[];
  friends: Friend[];
}

// User Statistics
export interface UserStats {
  gamesPlayed: number;
  wins: number;
  losses: number;
  winRate: number;
  accuracy: number;
  averageError: number;
  fastestGuess: number;
  longestWinStreak: number;
  currentWinStreak: number;
  totalScore: number;
  rank: Rank;
  elo: number;
}

// Rank System
export enum Rank {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
  DIAMOND = 'DIAMOND',
  MASTER = 'MASTER',
  GRANDMASTER = 'GRANDMASTER'
}

// Achievement
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  unlockedAt: Date;
  progress: number;
  maxProgress: number;
}

// Friend
export interface Friend {
  id: string;
  user: User;
  status: 'online' | 'offline' | 'in_game' | 'away';
  isFavorite: boolean;
  addedAt: Date;
}

// Product Types
export interface Product {
  id: string;
  title: string;
  brand: string;
  image: string;
  description: string;
  aiDescription: string;
  category: string;
  subcategory?: string;
  country: string;
  currency: string;
  currentPrice: number;
  originalPrice?: number;
  priceHistory: PriceHistoryPoint[];
  difficulty: number;
  lastUpdated: Date;
  createdAt: Date;
  discontinuedAt?: Date;
  officialUrl: string;
  isActive: boolean;
  similarityScore?: number;
}

export interface PriceHistoryPoint {
  price: number;
  date: Date;
  source: string;
}

// Game Types
export interface Game {
  id: string;
  name: string;
  mode: GameMode;
  status: GameStatus;
  host: User;
  players: GamePlayer[];
  spectators: User[];
  currentRound: number;
  totalRounds: number;
  currentQuestion?: GameQuestion;
  settings: GameSettings;
  roomCode: string;
  inviteLink?: string;
  isPrivate: boolean;
  password?: string;
  createdAt: Date;
  startedAt?: Date;
  endedAt?: Date;
}

export enum GameMode {
  SOLO = 'SOLO',
  RANKED = 'RANKED',
  CASUAL = 'CASUAL',
  DAILY_CHALLENGE = 'DAILY_CHALLENGE',
  PARTY_MODE = 'PARTY_MODE',
  STREAMER_MODE = 'STREAMER_MODE',
  PRIVATE_ROOM = 'PRIVATE_ROOM',
  PUBLIC_ROOM = 'PUBLIC_ROOM',
  CUSTOM_ROOM = 'CUSTOM_ROOM',
  HIGHER_OR_LOWER = 'HIGHER_OR_LOWER',
  CLOSEST_PRICE_WINS = 'CLOSEST_PRICE_WINS',
  ELIMINATION = 'ELIMINATION',
  TOURNAMENT = 'TOURNAMENT'
}

export enum GameStatus {
  WAITING = 'WAITING',
  PLAYING = 'PLAYING',
  PAUSED = 'PAUSED',
  FINISHED = 'FINISHED',
  CANCELLED = 'CANCELLED'
}

export interface GamePlayer {
  id: string;
  user: User;
  score: number;
  roundScores: number[];
  guesses: PlayerGuess[];
  isEliminated: boolean;
  isReady: boolean;
  joinedAt: Date;
}

export interface GameSettings {
  timePerQuestion: number;
  pointsPerCorrect: number;
  pointsBonusSpeed: number;
  allowHints: boolean;
  showCorrectAnswer: boolean;
  skipQuestion: boolean;
  maxPlayers: number;
  minPlayers: number;
  categories: string[];
  countries: string[];
  difficulty: 'easy' | 'medium' | 'hard' | 'mixed';
  eloRequired?: number;
}

export interface GameQuestion {
  id: string;
  product: Product;
  timeLimit: number;
  startTime: Date;
  endTime: Date;
  correctAnswer: number;
  hint?: string;
}

export interface PlayerGuess {
  questionId: string;
  value: number;
  timestamp: Date;
  isCorrect: boolean;
  error: number;
  points: number;
  timeTaken: number;
}

// Leaderboard
export interface LeaderboardEntry {
  rank: number;
  user: User;
  score: number;
  wins: number;
  gamesPlayed: number;
  winRate: number;
  change?: number;
}

export interface Leaderboard {
  id: string;
  name: string;
  type: 'global' | 'country' | 'category' | 'daily' | 'weekly' | 'monthly' | 'season';
  period?: LeaderboardPeriod;
  country?: string;
  category?: string;
  entries: LeaderboardEntry[];
  updatedAt: Date;
}

export enum LeaderboardPeriod {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  SEASON = 'SEASON',
  ALL_TIME = 'ALL_TIME'
}

// Room
export interface Room {
  id: string;
  code: string;
  name: string;
  host: User;
  players: GamePlayer[];
  spectators: User[];
  settings: GameSettings;
  mode: GameMode;
  isPrivate: boolean;
  password?: string;
  inviteLink?: string;
  maxPlayers: number;
  currentPlayers: number;
  status: GameStatus;
  createdAt: Date;
  expiresAt?: Date;
}

// Notification
export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
}

export enum NotificationType {
  FRIEND_REQUEST = 'FRIEND_REQUEST',
  FRIEND_ACCEPTED = 'FRIEND_ACCEPTED',
  GAME_INVITE = 'GAME_INVITE',
  ACHIEVEMENT_UNLOCKED = 'ACHIEVEMENT_UNLOCKED',
  RANK_UP = 'RANK_UP',
  SYSTEM = 'SYSTEM',
  MODERATION = 'MODERATION'
}

// Inventory
export interface InventoryItem {
  id: string;
  userId: string;
  type: 'avatar' | 'theme' | 'badge' | 'effect';
  name: string;
  description: string;
  image: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  isEquipped: boolean;
  obtainedAt: Date;
}

// Country & Currency
export interface Country {
  code: string;
  name: string;
  flag: string;
  currency: string;
  enabled: boolean;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
  rate: number;
  lastUpdated: Date;
}

// Category
export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string;
  parent?: string;
  productCount: number;
  enabled: boolean;
}

// Report
export interface Report {
  id: string;
  reporterId: string;
  reportedUserId?: string;
  reportedProductId?: string;
  type: 'user' | 'product' | 'bug' | 'other';
  reason: string;
  description: string;
  status: 'pending' | 'reviewing' | 'resolved' | 'rejected';
  createdAt: Date;
  resolvedAt?: Date;
  resolvedBy?: string;
}

// Game History
export interface GameHistory {
  id: string;
  userId: string;
  game: Game;
  mode: GameMode;
  score: number;
  rank: number;
  totalPlayers: number;
  accuracy: number;
  averageError: number;
  playedAt: Date;
  duration: number;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// WebSocket Events
export interface SocketEvent {
  event: string;
  data: any;
  timestamp: Date;
}

export interface JoinRoomEvent {
  roomCode: string;
  password?: string;
}

export interface LeaveRoomEvent {
  roomCode: string;
}

export interface GameGuessEvent {
  roomId: string;
  questionId: string;
  guess: number;
}

export interface ChatMessage {
  id: string;
  userId: string;
  username: string;
  avatar?: string;
  message: string;
  roomId: string;
  timestamp: Date;
  isSystem: boolean;
}

// Admin Types
export interface AdminDashboard {
  totalUsers: number;
  activeUsers: number;
  totalGames: number;
  activeGames: number;
  totalProducts: number;
  activeProducts: number;
  reports: number;
  pendingReports: number;
  systemHealth: SystemHealth;
}

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'unhealthy';
  cpu: number;
  memory: number;
  disk: number;
  database: 'connected' | 'disconnected';
  redis: 'connected' | 'disconnected';
}

export interface AdminUser extends User {
  loginCount: number;
  lastLoginIP?: string;
  isFlagged: boolean;
  flagReason?: string;
}

export interface AdminProduct extends Product {
  addedBy: string;
  views: number;
  plays: number;
  averageDifficulty: number;
  reports: number;
}
