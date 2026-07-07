'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { motion } from 'framer-motion'
import { Crown, Sparkles, Check, Star, ArrowRight } from 'lucide-react'

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const plans = [
  {
    name: 'Ücretsiz',
    price: '₺0',
    period: 'süresiz',
    icon: Sparkles,
    gradient: 'from-green-500 to-emerald-500',
    features: [
      'Sınırsız klasik oyun',
      'Liderlik tabloları',
      'Başarı sistemleri',
      'Arkadaş ekleme',
      'Temel istatistikler',
    ],
    cta: 'Oynamaya Başla',
    href: '/play',
  },
  {
    name: 'Premium',
    price: '₺49',
    period: '/ay',
    icon: Crown,
    gradient: 'from-amber-500 to-yellow-500',
    gold: true,
    features: [
      'Tüm ücretsiz özellikler',
      'Reklamsız deneyim',
      'Premium rozeti',
      'Özel temalar',
      'Öncelikli destek',
      'Günlük ödüller',
      'Detaylı istatistikler',
    ],
    cta: 'Premium Ol',
    href: '#',
  },
  {
    name: 'Premium+',
    price: '₺99',
    period: '/ay',
    icon: Star,
    gradient: 'from-purple-500 to-pink-500',
    features: [
      'Tüm premium özellikler',
      'Arkadaşlarınla premium',
      'Özel turnuvalar',
      'Beta özellikler',
      'Özel destek kanalı',
      'Profil özelleştirme',
      'Topluluk lideri rozeti',
    ],
    cta: 'Premium+ Ol',
    href: '#',
  },
]

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05050A] via-[#0A0A1A] to-[#0F0A1A]">
      <PremiumNavbar />

      <div className="container-custom max-w-6xl pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-h2 gradient-text mb-4">Fiyatlandırma</h1>
          <p className="text-lg text-text-tertiary max-w-2xl mx-auto">
            Sana en uygun planı seç ve PriceGuess deneyimini bir üst seviyeye taşı
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto"
        >
          {plans.map((plan) => {
            const Icon = plan.icon
            return (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                whileHover={{ y: -8 }}
                className={`glass-card-heavy rounded-3xl p-6 md:p-8 border border-white/5 flex flex-col ${plan.gold ? 'relative ring-2 ring-amber-500/40 shadow-glow-gold' : ''}`}
              >
                {plan.gold && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="badge badge-gold text-xs px-4 py-1">En Popüler</span>
                  </div>
                )}

                <div className="flex items-center gap-3 mb-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.gradient} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">{plan.name}</h2>
                    <p className="text-xs text-text-tertiary">{plan.period === 'süresiz' ? 'Herkes için' : plan.period}</p>
                  </div>
                </div>

                <p className="text-3xl font-bold mb-6">
                  {plan.price}
                  <span className="text-sm text-text-tertiary font-normal">/{plan.period}</span>
                </p>

                <ul className="space-y-3 mb-8 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-sm">
                      <Check className="w-4 h-4 text-green-400 shrink-0" />
                      <span className="text-text-tertiary">{feature}</span>
                    </li>
                  ))}
                </ul>

                <EnhancedButton
                  variant={plan.gold ? 'gradient' : 'primary'}
                  size="md"
                  className="w-full"
                  onClick={() => window.location.href = plan.href}
                  icon={<ArrowRight className="w-4 h-4" />}
                >
                  {plan.cta}
                </EnhancedButton>
              </motion.div>
            )
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-16"
        >
          <h2 className="text-h3 gradient-text mb-4">Soru mu Var?</h2>
          <p className="text-text-tertiary max-w-lg mx-auto mb-8">
            Tüm planlar istediğin zaman iptal edilebilir. Faturalandırma ile ilgili soruların için bize ulaş.
          </p>
          <EnhancedButton variant="outline" size="lg" onClick={() => window.location.href = '/contact'}>
            İletişime Geç
          </EnhancedButton>
        </motion.div>
      </div>
    </div>
  )
}
