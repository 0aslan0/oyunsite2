'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Clock, TrendingUp, Target, Flame, Trophy, Users, Lock } from 'lucide-react'

interface GameMode {
  id: string
  name: string
  description: string
  icon: any
  color: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
  rounds: number
  timePerRound: number
  playerLimit: number
  premium?: boolean
}

const gameModes: GameMode[] = [
  {
    id: 'classic',
    name: 'Classic',
    description: '5 rounds, 30 seconds each. Perfect for beginners.',
    icon: Target,
    color: 'from-blue-500 to-cyan-500',
    difficulty: 'Easy',
    rounds: 5,
    timePerRound: 30,
    playerLimit: 8
  },
  {
    id: 'speed',
    name: 'Speed Run',
    description: '10 rounds, 15 seconds each. Fast and furious!',
    icon: Zap,
    color: 'from-yellow-500 to-orange-500',
    difficulty: 'Hard',
    rounds: 10,
    timePerRound: 15,
    playerLimit: 6
  },
  {
    id: 'expert',
    name: 'Expert',
    description: '15 rounds, 20 seconds each. For price guessing masters.',
    icon: Trophy,
    color: 'from-purple-500 to-pink-500',
    difficulty: 'Hard',
    rounds: 15,
    timePerRound: 20,
    playerLimit: 4
  },
  {
    id: 'blitz',
    name: 'Blitz',
    description: '20 rounds, 10 seconds each. Lightning fast!',
    icon: Flame,
    color: 'from-red-500 to-orange-500',
    difficulty: 'Hard',
    rounds: 20,
    timePerRound: 10,
    playerLimit: 4
  },
  {
    id: 'marathon',
    name: 'Marathon',
    description: '25 rounds, 45 seconds each. Test your endurance.',
    icon: Clock,
    color: 'from-green-500 to-teal-500',
    difficulty: 'Medium',
    rounds: 25,
    timePerRound: 45,
    playerLimit: 6
  },
  {
    id: 'ultimate',
    name: 'Ultimate',
    description: '30 rounds, 25 seconds each. The ultimate challenge!',
    icon: TrendingUp,
    color: 'from-indigo-500 to-purple-500',
    difficulty: 'Hard',
    rounds: 30,
    timePerRound: 25,
    playerLimit: 4,
    premium: true
  }
]

interface GameModeSelectorProps {
  onSelect: (mode: GameMode) => void
  onClose: () => void
}

export function GameModeSelector({ onSelect, onClose }: GameModeSelectorProps) {
  const [selectedMode, setSelectedMode] = useState<string>('classic')

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gradient-to-br from-slate-900 to-purple-900 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-white/10"
      >
        <div className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Select Game Mode</h2>
              <p className="text-white/60">Choose your challenge level</p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors text-white"
            >
              ✕
            </button>
          </div>

          {/* Game Modes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {gameModes.map((mode) => {
              const Icon = mode.icon
              const isSelected = selectedMode === mode.id
              
              return (
                <motion.button
                  key={mode.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedMode(mode.id)}
                  className={`relative p-6 rounded-2xl border-2 transition-all text-left ${
                    isSelected
                      ? 'bg-gradient-to-br from-purple-500/20 to-pink-500/20 border-purple-500'
                      : 'bg-white/5 border-white/10 hover:border-white/20'
                  }`}
                >
                  {mode.premium && (
                    <div className="absolute top-4 right-4 bg-yellow-500/20 px-2 py-1 rounded-full text-yellow-400 text-xs flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Premium
                    </div>
                  )}
                  
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${mode.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  
                  <h3 className="text-xl font-bold text-white mb-2">{mode.name}</h3>
                  <p className="text-white/60 text-sm mb-4">{mode.description}</p>
                  
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      mode.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                      mode.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/20 text-red-400'
                    }`}>
                      {mode.difficulty}
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs bg-white/10 text-white/60">
                      {mode.rounds} rounds
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs bg-white/10 text-white/60">
                      {mode.timePerRound}s each
                    </span>
                    <span className="px-2 py-1 rounded-full text-xs bg-white/10 text-white/60 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {mode.playerLimit}
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </div>

          {/* Selected Mode Details */}
          {selectedMode && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 rounded-2xl p-6 mb-6 border border-white/10"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-white mb-2">
                    {gameModes.find(m => m.id === selectedMode)?.name}
                  </h3>
                  <p className="text-white/60">
                    {gameModes.find(m => m.id === selectedMode)?.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-bold text-white mb-1">
                    {gameModes.find(m => m.id === selectedMode)?.rounds}
                  </div>
                  <div className="text-white/60 text-sm">Rounds</div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Action Button */}
          <button
            onClick={() => {
              const mode = gameModes.find(m => m.id === selectedMode)
              if (mode) onSelect(mode)
            }}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-2xl font-bold text-xl text-white transition-all transform hover:scale-105 shadow-2xl"
          >
            Start Game
          </button>
        </div>
      </motion.div>
    </div>
  )
}
