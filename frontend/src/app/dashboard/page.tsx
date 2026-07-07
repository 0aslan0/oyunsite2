'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth-store'
import { clearTokens } from '@/lib/auth'
import { Play, Trophy, Users, TrendingUp, Settings, LogOut } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const [stats, setStats] = useState({
    totalGames: 150,
    wins: 85,
    losses: 65,
    accuracy: 78.5,
    rank: 42,
    points: 12500
  })
  const [gameHistory, setGameHistory] = useState([
    { id: 1, result: 'win', score: 1250, date: '2024-01-15' },
    { id: 2, result: 'loss', score: 850, date: '2024-01-14' },
    { id: 3, result: 'win', score: 1100, date: '2024-01-13' },
  ])

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    clearTokens()
    router.push('/')
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold gradient-text">PriceGuess</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
                {user.username[0].toUpperCase()}
              </div>
              <span className="font-medium">{user.username}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold mb-8">Welcome back, {user.username}!</h2>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Games Played</CardTitle>
                <Play className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.totalGames || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {stats ? `${((stats.wins / stats.totalGames) * 100).toFixed(1)}%` : '0%'}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">ELO Rating</CardTitle>
                <Trophy className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.points || 1000}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Rank</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">#{stats?.rank || 100}</div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <Card>
              <CardHeader>
                <CardTitle>Quick Play</CardTitle>
                <CardDescription>Jump into a game</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" size="lg" onClick={() => router.push('/play?mode=casual')}>
                  <Play className="mr-2 h-5 w-5" />
                  Play Casual
                </Button>
                <Button className="w-full" size="lg" variant="outline" onClick={() => router.push('/play?mode=ranked')}>
                  <Trophy className="mr-2 h-5 w-5" />
                  Play Ranked
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Account</CardTitle>
                <CardDescription>Manage your settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" variant="outline" onClick={() => router.push('/dashboard/profile')}>
                  <Settings className="mr-2 h-5 w-5" />
                  Edit Profile
                </Button>
                <Button className="w-full" variant="outline" onClick={() => router.push('/dashboard/leaderboards')}>
                  <Trophy className="mr-2 h-5 w-5" />
                  View Leaderboards
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Recent Games */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Games</CardTitle>
              <CardDescription>Your latest game history</CardDescription>
            </CardHeader>
            <CardContent>
              {gameHistory && gameHistory.length > 0 ? (
                <div className="space-y-4">
                  {gameHistory.slice(0, 5).map((game: any) => (
                    <div key={game.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-medium">{game.mode}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(game.playedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">{game.score} points</p>
                        <p className="text-sm text-muted-foreground">Rank #{game.rank}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">No games played yet</p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>
    </div>
  )
}
