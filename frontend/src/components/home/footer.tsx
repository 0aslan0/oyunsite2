'use client'

import { motion } from 'framer-motion'
import { Github, Twitter, MessageCircle, Heart, Sparkles } from 'lucide-react'
import Link from 'next/link'

const footerLinks: Record<string, { href: string; label: string }[]> = {
  product: [
    { href: '/play', label: 'Oyna' },
    { href: '/pricing', label: 'Premium' },
    { href: '/room/create', label: 'Oda Oluştur' },
    { href: '/room/join', label: 'Odaya Katıl' },
  ],
  company: [
    { href: '/about', label: 'Hakkımızda' },
    { href: '/careers', label: 'Kariyer' },
    { href: '/contact', label: 'İletişim' },
  ],
  support: [
    { href: '/contact', label: 'Yardım Merkezi' },
    { href: '/terms', label: 'Kullanım Şartları' },
    { href: '/privacy', label: 'Gizlilik Politikası' },
  ],
}

const socialLinks = [
  { icon: Github, href: 'https://github.com', label: 'GitHub' },
  { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
  { icon: MessageCircle, href: 'https://discord.com', label: 'Discord' },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

export function Footer() {
  return (
    <footer className="bg-bg-secondary border-t border-white/10 relative overflow-hidden">
      {/* Decorative gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />

      <div className="container-custom py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 lg:gap-12"
        >
          {/* Brand */}
          <motion.div variants={itemVariants} className="col-span-2 md:col-span-3 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4 group">
              <motion.div
                whileHover={{ rotate: 10, scale: 1.05 }}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xl shadow-glow-sm group-hover:shadow-glow transition-shadow"
              >
                P
              </motion.div>
              <span className="text-xl font-bold gradient-text">PriceGuess</span>
            </Link>
            <p className="text-white/40 text-sm leading-relaxed mb-6">
              Gerçek ürün fiyatlarını tahmin et, arkadaşlarınla yarış ve ödüller kazan!
            </p>
            <div className="flex gap-3">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-10 h-10 rounded-lg bg-white/5 hover:bg-purple-500/20 hover:text-purple-400 flex items-center justify-center transition-all group"
                >
                  <social.icon className="w-5 h-5 text-white/40 group-hover:text-purple-400 transition-colors" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <motion.div key={category} variants={itemVariants}>
              <h3 className="font-semibold text-white mb-4 capitalize text-sm uppercase tracking-wider">
                {category === 'product' ? 'Ürünler' : category === 'company' ? 'Şirket' : 'Destek'}
              </h3>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-white/40 hover:text-purple-400 transition-colors text-sm hover:translate-x-1 inline-block"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        {/* Bottom */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="border-t border-white/10 mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <p className="text-white/40 text-sm">
            &copy; {new Date().getFullYear()} PriceGuess. Tüm hakları saklıdır.
          </p>
          <p className="text-white/40 text-sm flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400" />
            Tutkuyla geliştirildi
            <Heart className="w-4 h-4 text-pink-500 fill-pink-500" />
          </p>
        </motion.div>
      </div>
    </footer>
  )
}
