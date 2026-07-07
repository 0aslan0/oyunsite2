# Development Guide

## Prerequisites

- Node.js 18+
- npm 9+
- Git

## Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd priceguess
npm install
cd shared && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

### 2. Environment Configuration

Create `.env` files:

**Backend (.env):**
```env
DATABASE_URL="file:./dev.db"
REDIS_URL=redis://localhost:6379
BACKEND_PORT=3001
NODE_ENV=development
JWT_SECRET=dev-secret-jwt-key-change-in-production-12345
JWT_REFRESH_SECRET=dev-secret-refresh-key-change-in-production-12345
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
```

### 3. Database Setup

```bash
cd backend
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

### 4. Development Mode

**Start Backend:**
```bash
cd backend
npm run start:dev
```

**Start Frontend:**
```bash
cd frontend
npm run dev
```

**Or use root:**
```bash
npm run dev
```

## Available Scripts

### Root Level
- `npm run dev` - Start both frontend and backend
- `npm run build` - Build all packages
- `npm run test` - Run all tests
- `npm run lint` - Lint all packages

### Backend
- `npm run start:dev` - Development mode with hot reload
- `npm run build` - Build for production
- `npm run start:prod` - Start production server
- `npm run lint` - Lint code
- `npm run test` - Run tests
- `npx prisma generate` - Generate Prisma client
- `npx prisma migrate dev` - Run migrations
- `npx prisma db seed` - Seed database

### Frontend
- `npm run dev` - Development mode
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Lint code
- `npm run type-check` - Type check

## Architecture

### Backend (NestJS)
- **Auth**: JWT authentication, OAuth providers
- **Users**: User management, profiles
- **Games**: Game logic, rooms, WebSocket
- **Products**: Product management, categories
- **Admin**: Admin panel, moderation
- **Statistics**: User stats, leaderboards

### Frontend (Next.js)
- **App Router**: Next.js 14 app directory
- **Components**: Reusable UI components
- **Lib**: API client, utilities
- **Store**: Zustand state management
- **Auth**: JWT token management

### Shared
- **Types**: TypeScript interfaces
- **Constants**: App constants
- **Utils**: Shared utility functions

## Testing

### Unit Tests
```bash
npm run test
```

### E2E Tests
```bash
cd backend
npm run test:e2e
```

## Database Schema

The application uses SQLite for development and PostgreSQL for production. Key models:
- User, Product, Game, GamePlayer, Category, etc.

## API Documentation

Swagger documentation available at: http://localhost:3001/api/docs

## Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Verify DATABASE_URL in .env
- Run `npx prisma generate`

### Frontend build errors
- Clear .next directory: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check NEXT_PUBLIC_API_URL in .env.local

### Database issues
- Run `npx prisma migrate reset` to reset database
- Check Prisma schema for syntax errors
- Verify SQLite file permissions

## Code Style

- ESLint for linting
- Prettier for formatting
- TypeScript strict mode enabled
- Follow existing code patterns

## Git Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit
3. Push to remote
4. Create pull request

## Performance Optimization

- Backend: Rate limiting, caching, query optimization
- Frontend: Code splitting, lazy loading, image optimization
- Database: Indexes, connection pooling
