'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { EnhancedButton } from '@/components/ui/enhanced-button'
import { motion } from 'framer-motion'
import { Briefcase, MapPin, Users, Code, Monitor, Gamepad2, MessageCircle, ArrowRight, Star } from 'lucide-react'

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const jobs = [
  {
    title: 'Frontend Developer',
    icon: Monitor,
    location: 'Uzaktan / İstanbul',
    type: 'Tam Zamanlı',
    description: 'Next.js, React ve TailwindCSS ile kullanıcı arayüzleri geliştirecek yetenekli bir frontend geliştirici arıyoruz.',
  },
  {
    title: 'Backend Developer',
    icon: Code,
    location: 'Uzaktan / İstanbul',
    type: 'Tam Zamanlı',
    description: 'NestJS, Prisma ve PostgreSQL ile ölçeklenebilir backend servisleri inşa edecek bir geliştirici arıyoruz.',
  },
  {
    title: 'Game Designer',
    icon: Gamepad2,
    location: 'Uzaktan',
    type: 'Yarı Zamanlı',
    description: 'Oyun mekanikleri tasarlayacak, denge ayarlamaları yapacak yaratıcı bir oyun tasarımcısı arıyoruz.',
  },
  {
    title: 'Community Manager',
    icon: MessageCircle,
    location: 'Uzaktan',
    type: 'Yarı Zamanlı',
    description: 'Topluluğumuzu büyütecek, etkinlikler düzenleyecek ve oyuncularla iletişimi güçlendirecek bir ekip arkadaşı arıyoruz.',
  },
]

const perks = [
  'Esnek çalışma saatleri',
  'Uzaktan çalışma imkanı',
  'Rekabetçi maaş',
  'Ekip etkinlikleri',
  'Profesyonel gelişim desteği',
  'Yan haklar paketi',
]

export default function CareersPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05050A] via-[#0A0A1A] to-[#0F0A1A]">
      <PremiumNavbar />

      <div className="container-custom max-w-6xl pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-6">
            <Briefcase className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-h2 gradient-text mb-4">Kariyer</h1>
          <p className="text-lg text-text-tertiary max-w-2xl mx-auto">
            PriceGuess ailesine katıl, oyun dünyasında fark yarat. Seni bekleyen fırsatları keşfet.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 gap-6 mb-16"
        >
          {jobs.map((job) => {
            const Icon = job.icon
            return (
              <motion.div
                key={job.title}
                variants={fadeUp}
                whileHover={{ y: -6 }}
                className="glass-card-heavy rounded-3xl p-6 md:p-8 border border-white/5"
              >
                <div className="flex items-start gap-4 mb-5">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shrink-0">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold mb-1">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-text-tertiary">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {job.location}
                      </span>
                      <span className="badge badge-primary text-xs">{job.type}</span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-text-tertiary mb-6 line-clamp-2">{job.description}</p>

                <EnhancedButton variant="primary" size="sm" onClick={() => window.location.href = 'mailto:careers@priceguess.com'} icon={<ArrowRight className="w-4 h-4" />}>
                  Başvur
                </EnhancedButton>
              </motion.div>
            )
          })}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card-heavy rounded-3xl p-6 md:p-10 border border-white/5 text-center mb-16"
        >
          <h2 className="text-h3 gradient-text mb-6">Neden PriceGuess?</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
            {perks.map((perk) => (
              <div key={perk} className="flex items-center gap-2 text-sm text-text-tertiary">
                <Star className="w-4 h-4 text-amber-400 shrink-0" />
                {perk}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="text-center"
        >
          <h2 className="text-h3 gradient-text mb-4">Uygun Pozisyon Bulamadın mı?</h2>
          <p className="text-text-tertiary max-w-lg mx-auto mb-8">
            Yetenekli olduğuna inanıyorsan ve ekibimize katılmak istiyorsan, bize ulaş!
          </p>
          <EnhancedButton variant="outline" size="lg" onClick={() => window.location.href = 'mailto:careers@priceguess.com'}>
            <Users className="w-5 h-5" />
            Genel Başvuru
          </EnhancedButton>
        </motion.div>
      </div>
    </div>
  )
}
