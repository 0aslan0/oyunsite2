'use client'

import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { useRouter } from 'next/navigation'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { Play, Plus, Users, ArrowRight } from 'lucide-react'

export function HeroSection() {
  const { t } = useLanguage()
  const router = useRouter()

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary">
        <div className="absolute inset-0 bg-grid opacity-20" />
        <div className="absolute inset-0 bg-dots opacity-10" />
        
        {/* Enhanced Floating Orbs */}
        <motion.div
          animate={{
            y: [0, -120, 0],
            x: [0, 120, 0],
            scale: [1, 1.3, 1],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            y: [0, 120, 0],
            x: [0, -120, 0],
            scale: [1, 1.4, 1],
            rotate: [0, -180, -360],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-600/30 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            y: [0, -60, 0],
            x: [0, 60, 0],
            scale: [1, 1.2, 1],
            rotate: [0, 90, -90],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-600/30 rounded-full blur-3xl"
        />
      </div>

      {/* Content */}
      <div className="relative z-10 container-custom text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-purple-600/20 border border-purple-500/30 backdrop-blur-sm"
          >
            <span className="text-sm font-semibold text-purple-300">
              {t('home.hero.playNow')}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
            className="text-h1 gradient-text animate-gradient"
          >
            {t('home.hero.title')}
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-xl text-text-secondary max-w-2xl mx-auto leading-relaxed"
          >
            {t('home.hero.subtitle')}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <EnhancedButton
              variant="gradient"
              size="xl"
              onClick={() => router.push('/play')}
              icon={<Play className="w-6 h-6" />}
              iconPosition="left"
              glow
            >
              {t('home.hero.playNow')}
            </EnhancedButton>

            <EnhancedButton
              variant="secondary"
              size="xl"
              onClick={() => router.push('/room/create')}
              icon={<Plus className="w-6 h-6" />}
              iconPosition="left"
            >
              {t('home.hero.createRoom')}
            </EnhancedButton>

            <EnhancedButton
              variant="neon"
              size="xl"
              onClick={() => router.push('/room/join')}
              icon={<Users className="w-6 h-6" />}
              iconPosition="left"
            >
              {t('home.hero.joinRoom')}
            </EnhancedButton>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex flex-wrap gap-8 justify-center pt-8"
          >
            <StatItem value="Gerçek Zamanlı" label={t('home.statistics.playersOnline')} />
            <StatItem value="Sıralı Sistemi" label={t('home.statistics.activeRooms')} />
            <StatItem value="Ödüllü Turnuvalar" label={t('home.statistics.gamesPlayed')} />
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-purple-500/30 flex items-start justify-center p-2 backdrop-blur-sm"
          >
            <motion.div
              animate={{ y: [0, 12, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-1.5 h-1.5 rounded-full bg-purple-400 shadow-glow-sm"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center group">
      <motion.div
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.7, type: 'spring', stiffness: 200 }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        className="text-3xl font-bold gradient-text"
      >
        {value}
      </motion.div>
      <div className="text-sm text-text-tertiary mt-1 group-hover:text-purple-300 transition-colors">{label}</div>
    </div>
  )
}