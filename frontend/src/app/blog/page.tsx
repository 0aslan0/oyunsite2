'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { motion } from 'framer-motion'
import { Calendar, Clock, ArrowRight, BookOpen, Tag } from 'lucide-react'

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
}

const posts = [
  { title: 'PriceGuess Nedir?', category: 'Rehber', date: 'Yakında' },
  { title: 'İpuçları ve Taktikler', category: 'Rehber', date: 'Yakında' },
  { title: 'Topluluk Turnuvası', category: 'Haber', date: 'Yakında' },
  { title: 'Yeni Oyun Modları', category: 'Güncelleme', date: 'Yakında' },
  { title: 'Liderlik Tablosu Stratejileri', category: 'Rehber', date: 'Yakında' },
  { title: 'Geliştirici Günlüğü', category: 'Haber', date: 'Yakında' },
]

export default function BlogPage() {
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
            <BookOpen className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-h2 gradient-text mb-4">Blog</h1>
          <p className="text-lg text-text-tertiary max-w-xl mx-auto">
            PriceGuess haberleri ve rehberler
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {posts.map((post) => (
            <motion.div
              key={post.title}
              variants={fadeUp}
              whileHover={{ y: -6 }}
              className="glass-card-heavy rounded-3xl p-6 border border-white/5 group cursor-pointer"
            >
              <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-purple-500/10 via-pink-500/10 to-amber-500/10 flex items-center justify-center mb-5 border border-white/5">
                <BookOpen className="w-10 h-10 text-purple-400/50 group-hover:text-purple-400 transition-colors" />
              </div>

              <div className="flex items-center gap-2 mb-3">
                <span className="badge badge-primary text-xs">
                  <Tag className="w-3 h-3" />
                  {post.category}
                </span>
                <span className="badge badge-warning text-xs">
                  <Calendar className="w-3 h-3" />
                  {post.date}
                </span>
              </div>

              <h3 className="text-lg font-semibold mb-2 group-hover:text-purple-400 transition-colors">{post.title}</h3>

              <p className="text-sm text-text-tertiary mb-4 line-clamp-2">
                Bu yazı henüz yayınlanmadı. Çok yakında sizlerle olacak!
              </p>

              <div className="flex items-center text-xs text-text-tertiary gap-1">
                <Clock className="w-3 h-3" />
                <span>Yakında okunabilir</span>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="text-center mt-16"
        >
          <p className="text-text-tertiary mb-2">Yeni yazılar yayınlandığında haberdar olmak için bizi takip edin</p>
          <a href="/contact" className="text-purple-400 hover:text-purple-300 inline-flex items-center gap-1 text-sm">
            İletişime Geç <ArrowRight className="w-4 h-4" />
          </a>
        </motion.div>
      </div>
    </div>
  )
}
