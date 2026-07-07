'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { HeroSection } from '@/components/home/hero-section'
import { DailyChallenge } from '@/components/home/daily-challenge'
import { TrendingCategories } from '@/components/home/trending-categories'
import { RecentWinners } from '@/components/home/recent-winners'
import { Statistics } from '@/components/home/statistics'
import { Footer } from '@/components/home/footer'
import { AdBanner } from '@/components/ads/google-ads'
import { motion } from 'framer-motion'
import { Play, Plus, Users, Sparkles } from 'lucide-react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-bg-primary">
        <PremiumNavbar />
        
        {/* Top Ad Banner */}
        <AdBanner position="top" />
        
        {/* Floating Play Button */}
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileHover={{ scale: 1.15, rotate: 5 }}
          whileTap={{ scale: 0.95, rotate: -5 }}
          onClick={() => router.push('/play')}
          className="fixed top-24 left-4 z-40 w-16 h-16 rounded-full bg-gradient-to-br from-purple-600 via-pink-500 to-purple-600 flex items-center justify-center shadow-glow animate-pulse-glow"
        >
          <Play className="w-7 h-7 text-white ml-1" />
        </motion.button>
        
        <main>
          <HeroSection />
          
          {/* Mid-page Ad */}
          <div className="container-custom">
            <AdBanner position="bottom" />
          </div>
          
          <DailyChallenge />
          <TrendingCategories />
          <RecentWinners />
          <Statistics />
        </main>
        
        <Footer />
      </div>
  )
}