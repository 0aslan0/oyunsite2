'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { Settings, Users, Clock, Gamepad2, Lock, Eye, Check, X } from 'lucide-react'
import api from '@/lib/api'
import { toast } from 'react-hot-toast'

const gameModes = [
  { id: 'classic', name: 'Classic', description: 'Standard gameplay' },
  { id: 'ranked', name: 'Ranked', description: 'Competitive matches' },
  { id: 'quick', name: 'Quick Match', description: 'Fast-paced games' },
  { id: 'private', name: 'Private', description: 'Invite only' },
  { id: 'tournament', name: 'Tournament', description: 'Elimination style' },
  { id: '1v1', name: '1v1', description: 'Head to head' },
  { id: 'practice', name: 'Practice', description: 'No pressure' },
  { id: 'daily', name: 'Daily Challenge', description: 'Daily rewards' },
]

const categories = [
  { id: 'all', name: 'All Categories', icon: '🎯' },
  { id: 'smartphones', name: 'Smartphones', icon: '📱' },
  { id: 'laptops', name: 'Laptops', icon: '💻' },
  { id: 'gaming', name: 'Gaming', icon: '🎮' },
  { id: 'fashion', name: 'Fashion', icon: '👗' },
  { id: 'cars', name: 'Cars', icon: '🚗' },
  { id: 'luxury', name: 'Luxury', icon: '💎' },
  { id: 'technology', name: 'Technology', icon: '⚡' },
]

export function RoomCreator() {
  const { t } = useLanguage()
  const router = useRouter()
  const [settings, setSettings] = useState({
    roomName: '',
    gameMode: 'classic',
    maxPlayers: 8,
    rounds: 10,
    guessTime: 30,
    categories: ['all'],
    difficulty: 'medium',
    isPrivate: false,
    password: '',
    allowSpectators: true,
  })

  const [selectedCategories, setSelectedCategories] = useState(['all'])

  const handleCategoryToggle = (categoryId: string) => {
    if (categoryId === 'all') {
      setSelectedCategories(['all'])
    } else {
      setSelectedCategories(prev => {
        const newCategories = prev.filter(c => c !== 'all')
        if (newCategories.includes(categoryId)) {
          return newCategories.length > 1 ? newCategories.filter(c => c !== categoryId) : ['all']
        } else {
          return [...newCategories, categoryId]
        }
      })
    }
  }

  const handleCreateRoom = async () => {
    try {
      const response = await api.post('/games', {
        name: settings.roomName || 'Price Guessing Game',
        mode: settings.gameMode,
        maxPlayers: settings.maxPlayers,
        totalRounds: settings.rounds,
        guessTime: settings.guessTime,
        categories: selectedCategories,
        difficulty: settings.difficulty,
        isPrivate: settings.isPrivate,
        password: settings.password,
        allowSpectators: settings.allowSpectators
      })
      
      toast.success('Oda başarıyla oluşturuldu!')
      router.push(`/game/${response.data.roomCode}`)
    } catch (error: any) {
      toast.error('Oda oluşturulurken hata oluştu')
      console.error('Failed to create room:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8">
      <div className="container-custom max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-h3 gradient-text mb-4">{t('room.create.title')}</h1>
          <p className="text-text-secondary">Customize your game room settings</p>
        </motion.div>

        <div className="glass-card rounded-3xl p-8 space-y-8">
          {/* Room Name */}
          <div>
            <label className="block text-sm font-medium mb-2">{t('room.create.roomName')}</label>
            <input
              type="text"
              value={settings.roomName}
              onChange={(e) => setSettings({ ...settings, roomName: e.target.value })}
              placeholder="Enter room name..."
              className="input-base"
            />
          </div>

          {/* Game Mode */}
          <div>
            <label className="block text-sm font-medium mb-4">{t('room.create.gameMode')}</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {gameModes.map((mode) => (
                <motion.button
                  key={mode.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSettings({ ...settings, gameMode: mode.id })}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    settings.gameMode === mode.id
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <Gamepad2 className="w-6 h-6 mx-auto mb-2 text-purple-400" />
                  <p className="font-medium text-sm">{mode.name}</p>
                  <p className="text-xs text-text-tertiary">{mode.description}</p>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Max Players */}
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                {t('room.create.maxPlayers')}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="2"
                  max="16"
                  value={settings.maxPlayers}
                  onChange={(e) => setSettings({ ...settings, maxPlayers: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <span className="text-lg font-bold w-12 text-center">{settings.maxPlayers}</span>
              </div>
            </div>

            {/* Rounds */}
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                {t('room.create.rounds')}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="5"
                  max="20"
                  value={settings.rounds}
                  onChange={(e) => setSettings({ ...settings, rounds: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <span className="text-lg font-bold w-12 text-center">{settings.rounds}</span>
              </div>
            </div>

            {/* Guess Time */}
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                {t('room.create.guessTime')}
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="15"
                  max="60"
                  value={settings.guessTime}
                  onChange={(e) => setSettings({ ...settings, guessTime: parseInt(e.target.value) })}
                  className="flex-1"
                />
                <span className="text-lg font-bold w-12 text-center">{settings.guessTime}s</span>
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium mb-2">{t('room.create.difficulty')}</label>
              <select
                value={settings.difficulty}
                onChange={(e) => setSettings({ ...settings, difficulty: e.target.value })}
                className="input-base"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="extreme">Extreme</option>
              </select>
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className="block text-sm font-medium mb-4">{t('room.create.categories')}</label>
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <motion.button
                  key={category.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleCategoryToggle(category.id)}
                  className={`px-4 py-2 rounded-full border-2 transition-all flex items-center gap-2 ${
                    selectedCategories.includes(category.id)
                      ? 'border-purple-500 bg-purple-500/20'
                      : 'border-white/10 bg-white/5 hover:border-white/20'
                  }`}
                >
                  <span>{category.icon}</span>
                  <span className="text-sm">{category.name}</span>
                  {selectedCategories.includes(category.id) && (
                    <Check className="w-4 h-4 text-purple-400" />
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          {/* Privacy Settings */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-purple-400" />
                <div>
                  <p className="font-medium">{t('room.create.isPrivate')}</p>
                  <p className="text-sm text-text-tertiary">Require password to join</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setSettings({ ...settings, isPrivate: !settings.isPrivate })}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.isPrivate ? 'bg-purple-500' : 'bg-white/10'
                }`}
              >
                <motion.div
                  animate={{ x: settings.isPrivate ? 24 : 0 }}
                  className="w-5 h-5 rounded-full bg-white shadow"
                />
              </motion.button>
            </div>

            {settings.isPrivate && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="ml-8"
              >
                <input
                  type="password"
                  value={settings.password}
                  onChange={(e) => setSettings({ ...settings, password: e.target.value })}
                  placeholder="Enter password..."
                  className="input-base"
                />
              </motion.div>
            )}

            <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-purple-400" />
                <div>
                  <p className="font-medium">{t('room.create.allowSpectators')}</p>
                  <p className="text-sm text-text-tertiary">Allow players to watch</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setSettings({ ...settings, allowSpectators: !settings.allowSpectators })}
                className={`w-12 h-6 rounded-full transition-colors ${
                  settings.allowSpectators ? 'bg-purple-500' : 'bg-white/10'
                }`}
              >
                <motion.div
                  animate={{ x: settings.allowSpectators ? 24 : 0 }}
                  className="w-5 h-5 rounded-full bg-white shadow"
                />
              </motion.button>
            </div>
          </div>

          {/* Create Button */}
          <EnhancedButton
            onClick={handleCreateRoom}
            variant="primary"
            size="lg"
            className="w-full"
          >
            {t('room.create.create')}
          </EnhancedButton>
        </div>
      </div>
    </div>
  )
}