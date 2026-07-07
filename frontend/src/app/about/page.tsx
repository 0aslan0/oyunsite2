'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { 
  Gamepad2, 
  Trophy, 
  Users, 
  Globe, 
  Target, 
  Sparkles,
  Zap,
  Shield,
  Heart,
  ChevronRight
} from 'lucide-react'

const features = [
  {
    icon: Gamepad2,
    title: 'Eğlenceli Oyun',
    description: 'Gerçek ürünlerin fiyatlarını tahmin et, arkadaşlarınla yarış ve ödülleri kazan!'
  },
  {
    icon: Trophy,
    title: 'Turnuvalar',
    description: 'Haftalık turnuvalara katıl, büyük ödülleri kazan ve sıralamada yüksel.'
  },
  {
    icon: Users,
    title: 'Sosyal',
    description: 'Arkadaş ekle, sohbet et, ve dünya genelindeki oyuncularla rekabet et.'
  },
  {
    icon: Globe,
    title: 'Çoklu Dil',
    description: 'Türkçe ve İngilizce dil desteği ile herkes için erişilebilir oyun.'
  },
  {
    icon: Target,
    title: 'Farklı Modlar',
    description: 'Classic, Ranked, Quick Match ve daha birçok oyun modu seçenekleri.'
  },
  {
    icon: Sparkles,
    title: 'Günlük Ödüller',
    description: 'Her gün yeni meydan okumalar ve özel ödüller kazan.'
  },
  {
    icon: Zap,
    title: 'Hızlı',
    description: 'Optimize edilmiş performans ile anında ve kesintisiz oyun deneyimi.'
  },
  {
    icon: Shield,
    title: 'Güvenli',
    description: 'Gelişmiş güvenlik sistemleri ile adil ve güvenli oyun ortamı.'
  },
]

const stats = [
  { value: '10K+', label: 'Aktif Oyuncu' },
  { value: '1M+', label: 'Oynanan Oyun' },
  { value: '50+', label: 'Ürün Kategorisi' },
  { value: '24/7', label: 'Canlı Destek' },
]

export default function AboutPage() {
  const { t } = useLanguage()

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary">
      <PremiumNavbar />
      
      <div className="container-custom max-w-6xl pt-24 pb-12">
            {/* Hero */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-16"
            >
              <h1 className="text-h3 gradient-text mb-4">Hakkımızda</h1>
              <p className="text-xl text-text-secondary max-w-2xl mx-auto">
                PriceGuess, dünyanın en eğlencili fiyat tahmin oyunudur. Gerçek ürünlerin fiyatlarını tahmin et, arkadaşlarınla yarış ve ödülleri kazan!
              </p>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16"
            >
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="card-base p-6 text-center"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 + 0.2 }}
                    className="text-3xl font-bold gradient-text mb-2"
                  >
                    {stat.value}
                  </motion.div>
                  <p className="text-text-tertiary">{stat.label}</p>
                </motion.div>
              ))}
            </motion.div>

            {/* Features */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-16"
            >
              <h2 className="text-h3 gradient-text mb-8 text-center">Özellikler</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feature, index) => {
                  const Icon = feature.icon
                  return (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, y: 30 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.05, y: -8 }}
                      className="card-base p-6 cursor-pointer"
                    >
                      <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-500 to-pink-500 flex items-center justify-center mb-4">
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                      <p className="text-sm text-text-tertiary">{feature.description}</p>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/play'}
                className="btn-base px-8 py-4 text-lg inline-flex items-center gap-2"
              >
                <span className="font-bold">Hemen Başla</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          </div>
        </div>
  )
}