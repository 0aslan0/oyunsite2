# PriceGuess

A multiplayer browser game where players guess the real-world prices of products.

## Features

- **Multiplayer Gameplay**: Play with friends or compete against players worldwide
- **Multiple Game Modes**: Casual, Ranked, Daily Challenge, Party Mode, and more
- **Real Products**: All products are real items from actual retailers
- **Competitive Leaderboards**: Climb the ranks and prove you're the best
- **Real-time Chat**: Communicate with other players during games
- **Achievements System**: Unlock achievements as you play
- **Cross-platform**: Play on desktop, tablet, or mobile

## Tech Stack

### Frontend
- Next.js 14
- React 18
- TypeScript
- TailwindCSS
- Framer Motion
- React Query
- React Hook Form
- Socket.IO Client

### Backend
- NestJS
- TypeScript
- Prisma
- PostgreSQL
- Redis
- Socket.IO
- Passport.js (Google OAuth, Discord OAuth)

### DevOps
- Docker
- Docker Compose
- NGINX
- GitHub Actions

## Getting Started

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/priceguess.git
cd priceguess
```

2. Install dependencies:
```bash
npm install
cd shared && npm install
cd ../backend && npm install
cd ../frontend && npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Set up the database:
```bash
cd backend
npx prisma generate
npx prisma migrate dev
npx prisma db seed
```

5. Start the development servers:
```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

### Docker Setup

1. Build and start all services:
```bash
docker-compose up -d
```

2. Run database migrations:
```bash
docker-compose exec backend npx prisma migrate dev
docker-compose exec backend npx prisma db seed
```

3. Access the application:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Documentation: http://localhost:3001/api/docs

## Project Structure

```
priceguess/
├── backend/              # NestJS backend API
│   ├── src/
│   │   ├── auth/        # Authentication & authorization
│   │   ├── users/       # User management
│   │   ├── games/       # Game logic & rooms
│   │   ├── products/    # Product management
│   │   ├── websocket/   # Real-time WebSocket handling
│   │   └── ...
│   ├── prisma/          # Database schema & migrations
│   └── Dockerfile
├── frontend/            # Next.js frontend
│   ├── src/
│   │   ├── app/         # Next.js app directory
│   │   ├── components/  # React components
│   │   ├── lib/         # Utilities & API client
│   │   ├── hooks/       # Custom React hooks
│   │   └── store/       # State management
│   └── Dockerfile
├── shared/              # Shared TypeScript types
│   └── src/
│       ├── types.ts
│       ├── constants.ts
│       └── utils.ts
├── nginx/               # NGINX configuration
├── docker-compose.yml   # Docker services
└── .github/             # GitHub Actions workflows
```

## API Documentation

API documentation is available via Swagger at:
- Development: http://localhost:3001/api/docs
- Production: https://api.priceguess.com/api/docs

## Game Modes

### Casual
Play for fun without pressure. No ELO changes.

### Ranked
Compete for ELO and climb the competitive ladder.

### Daily Challenge
One challenge per day. Compare with friends.

### Party Mode
Custom rooms with your own settings.

### Streamer Mode
OBS-friendly mode for content creators.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@priceguess.com or join our Discord server.
