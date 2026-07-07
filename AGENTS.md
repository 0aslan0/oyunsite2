# Project Information

## Build Commands

### Full Build
```bash
npm run build
```

### Individual Builds
```bash
npm run build:shared    # Build shared package
npm run build:backend    # Build backend
npm run build:frontend   # Build frontend
```

### Development
```bash
npm run dev              # Start both services
npm run dev:backend      # Start backend only
npm run dev:frontend     # Start frontend only
```

### Database
```bash
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate    # Run migrations
npm run prisma:studio     # Open Prisma Studio
```

## Project Structure

```
priceguess/
├── backend/              # NestJS backend
│   ├── src/
│   │   ├── auth/        # Authentication
│   │   ├── users/       # User management
│   │   ├── games/       # Game logic
│   │   ├── products/    # Product management
│   │   ├── admin/       # Admin panel
│   │   ├── websocket/   # Real-time WebSocket
│   │   └── prisma/      # Database
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── .env
├── frontend/            # Next.js frontend
│   ├── src/
│   │   ├── app/         # App Router pages
│   │   ├── components/  # React components
│   │   ├── lib/         # Utilities
│   │   └── store/       # State management
│   └── .env.local
├── shared/              # Shared TypeScript
│   └── src/
│       ├── types.ts
│       ├── constants.ts
│       └── utils.ts
└── docker-compose.yml   # Docker services
```

## Key Technologies

### Backend
- NestJS framework
- Prisma ORM
- SQLite (dev) / PostgreSQL (prod)
- Socket.IO
- Passport.js (OAuth)
- JWT authentication

### Frontend
- Next.js 14 (App Router)
- React 18
- TypeScript
- TailwindCSS
- Framer Motion
- Zustand (state)
- React Query

## Environment Variables

### Required for Development
- `DATABASE_URL` - Database connection string
- `JWT_SECRET` - JWT signing secret
- `CORS_ORIGIN` - Frontend URL

### Optional
- `REDIS_URL` - Redis for caching
- `SMTP_*` - Email configuration
- `OPENAI_API_KEY` - AI features

## Default Credentials

Development credentials are generated randomly during database seeding. Run `npm run prisma:seed` to generate new credentials.

## API Endpoints

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout

### Games
- POST /api/games
- GET /api/games/:id
- POST /api/games/join
- POST /api/games/guess

### Products
- GET /api/products
- GET /api/products/:id

## Current Status

✅ Backend builds successfully
✅ Frontend builds successfully
✅ Database migrations working
✅ Authentication functional
✅ Game creation working
✅ UI/UX improvements completed
✅ Error handling implemented
✅ Responsive design added

## Known Issues

- Email verification requires SMTP configuration
- OAuth providers need client IDs/secrets
- Redis is optional for development

## Performance Considerations

- Backend uses rate limiting (30 req/min)
- Frontend implements caching with React Query
- Database has proper indexes
- Images are optimized with Next.js Image component

## Security Notes

- Passwords hashed with bcryptjs
- JWT tokens with expiration
- CORS configured
- Rate limiting on API endpoints
- Input validation on all endpoints
