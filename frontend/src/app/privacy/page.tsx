'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { motion } from 'framer-motion'
import { Shield, ChevronDown } from 'lucide-react'

const sections = [
  {
    title: 'Veri Toplama',
    content: 'PriceGuess olarak, hizmetlerimizi sağlamak ve geliştirmek için belirli bilgileri topluyoruz. Kayıt sırasında ad, kullanıcı adı ve e-posta adresi gibi bilgileri sizden alıyoruz. Oyun istatistikleriniz, tercihleriniz ve profil bilgileriniz de hizmet kalitesini artırmak için kaydedilmektedir. Ödeme bilgileriniz güvenli üçüncü taraf sağlayıcılar tarafından işlenir ve bizim tarafımızdan saklanmaz.',
  },
  {
    title: 'Kullanım',
    content: 'Topladığımız bilgileri, hizmetlerimizi sağlamak, sürdürmek ve iyileştirmek için kullanıyoruz. Hesabınızla ilgili bildirimler göndermek, teknik destek sağlamak ve kullanıcı deneyimini kişiselleştirmek amacıyla verilerinizi kullanabiliriz. Ayrıca, hizmetlerimizin kullanımını analiz ederek trendleri belirler ve oyun deneyimini optimize ederiz.',
  },
  {
    title: 'Güvenlik',
    content: 'Kişisel bilgilerinizi korumak için endüstri standardı güvenlik önlemleri uyguluyoruz. Verileriniz şifrelenmiş bağlantılar üzerinden iletilir ve yetkisiz erişime karşı korunur. Düzenli güvenlik denetimleri yapıyor ve sistemlerimizi sürekli güncelliyoruz. Ancak, internet üzerinden veri iletiminin %100 güvenli olmadığını unutmayın.',
  },
  {
    title: 'Çerezler',
    content: 'PriceGuess, hizmetlerimizi kişiselleştirmek ve kullanıcı deneyimini iyileştirmek için çerezler ve benzer izleme teknolojilerini kullanır. Çerezler, tarayıcınızda saklanan küçük metin dosyalarıdır. Çerez tercihlerinizi tarayıcı ayarlarınızdan yönetebilirsiniz. Üçüncü taraf çerezlerini reklam ve analiz amaçlı kullanmıyoruz.',
  },
  {
    title: 'İletişim',
    content: 'Gizlilik politikamız hakkında sorularınız veya endişeleriniz varsa, lütfen privacy@priceguess.com adresinden bize ulaşın. Verilerinize erişim, düzeltme veya silme taleplerinizi de aynı adres üzerinden iletebilirsiniz. Taleplerinizi en kısa sürede yanıtlayacağız.',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#05050A] via-[#0A0A1A] to-[#0F0A1A]">
      <PremiumNavbar />

      <div className="container-custom max-w-4xl pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-6">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-h2 gradient-text mb-4">Gizlilik Politikası</h1>
          <p className="text-text-tertiary max-w-xl mx-auto">
            Verilerinizi nasıl topladığımız, kullandığımız ve koruduğumuz hakkında bilgi edinin
          </p>
        </motion.div>

        <motion.div
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }}
          initial="hidden"
          animate="visible"
          className="glass-card-heavy rounded-3xl p-4 md:p-6 border border-white/5 divide-y divide-white/5"
        >
          {sections.map((section) => (
            <motion.details
              key={section.title}
              variants={fadeUp}
              className="group [&[open]>summary_.chevron]:rotate-180"
            >
              <summary className="flex items-center justify-between p-4 cursor-pointer list-none hover:bg-white/[0.02] rounded-2xl transition-colors">
                <h2 className="text-lg font-semibold">{section.title}</h2>
                <ChevronDown className="w-5 h-5 text-text-tertiary chevron transition-transform duration-300" />
              </summary>
              <div className="px-4 pb-6 pt-2">
                <p className="text-sm text-text-tertiary leading-relaxed">{section.content}</p>
              </div>
            </motion.details>
          ))}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-xs text-text-tertiary text-center mt-8"
        >
          Son güncelleme: Mart 2026
        </motion.p>
      </div>
    </div>
  )
}
