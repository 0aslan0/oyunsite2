'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { Smartphone, Monitor, Gamepad2, Headphones, Camera, Watch, Car, Sofa } from 'lucide-react'
import api from '@/lib/api'

interface CategoryStat {
  id: string
  name: string
  count: number
  icon: string
}

const iconMap: Record<string, any> = {
  smartphone: Smartphone,
  laptop: Monitor,
  gaming: Gamepad2,
  audio: Headphones,
  camera: Camera,
  watch: Watch,
  vehicle: Car,
  furniture: Sofa,
}

const colorMap: Record<string, string> = {
  smartphone: 'from-blue-500 to-cyan-500',
  laptop: 'from-purple-500 to-pink-500',
  gaming: 'from-green-500 to-emerald-500',
  audio: 'from-yellow-500 to-orange-500',
  camera: 'from-red-500 to-pink-500',
  watch: 'from-indigo-500 to-purple-500',
  vehicle: 'from-orange-500 to-red-500',
  furniture: 'from-teal-500 to-green-500',
}

const staggerVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, duration: 0.5, ease: 'easeOut' },
  }),
}

export function TrendingCategories() {
  const { t } = useLanguage()
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/products/stats')
        const catStats = response.data?.categories || response.data || []
        setCategories(Array.isArray(catStats) ? catStats.slice(0, 8) : [])
      } catch {
        setCategories([])
      } finally {
        setLoading(false)
      }
    }
    fetchCategories()
  }, [])

  if (loading) {
    return (
      <div className="container-custom py-16">
        <h2 className="text-h3 gradient-text text-center mb-8">
          {t('home.categories.title') || 'Kategoriler'}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="glass-card-heavy rounded-2xl p-6">
              <div className="skeleton w-12 h-12 rounded-xl mx-auto mb-3" />
              <div className="skeleton h-4 w-20 mx-auto mb-2" />
              <div className="skeleton h-3 w-16 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (categories.length === 0) return null

  return (
    <div className="container-custom py-16">
      <motion.div
        initial={{ opacity: 0, y: 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
      >
        <h2 className="text-h3 gradient-text text-center mb-8">
          {t('home.categories.title') || 'Kategoriler'}
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat: any, index: number) => {
            const Icon = iconMap[cat.id || cat.name?.toLowerCase()] || Smartphone
            const colors = colorMap[cat.id || cat.name?.toLowerCase()] || 'from-purple-500 to-pink-500'
            return (
              <motion.div
                key={cat.id || index}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerVariants}
                whileHover={{ scale: 1.05, y: -6 }}
                className="glass-card-heavy rounded-2xl p-6 text-center relative overflow-hidden group cursor-pointer transition-all duration-300"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${colors} opacity-0 group-hover:opacity-15 transition-opacity duration-500`} />
                <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 shadow-[inset_0_0_20px_rgba(139,92,246,0.08)]" />
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${colors} flex items-center justify-center mx-auto mb-3 shadow-lg group-hover:shadow-glow-sm transition-all duration-300`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <p className="font-semibold text-white mb-1">{cat.name || cat.id}</p>
                <p className="text-sm text-white/50">{cat.count ?? 0} ürün</p>
              </motion.div>
            )
          })}
        </div>
      </motion.div>
    </div>
  )
}
