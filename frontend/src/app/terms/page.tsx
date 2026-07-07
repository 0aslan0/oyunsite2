'use client'

import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { motion } from 'framer-motion'
import { FileText, ChevronDown } from 'lucide-react'

const sections = [
  {
    title: 'Kabul',
    content: 'PriceGuess hizmetlerini kullanarak bu kullanım koşullarını kabul etmiş olursunuz. Bu koşulları kabul etmiyorsanız, hizmetlerimizi kullanmayın. Bu koşullar, hizmetlerimize erişiminiz ve kullanımınızla ilgili yasal çerçeveyi belirler. Koşullarımızı önceden haber vermeksizin güncelleme hakkını saklı tutarız.',
  },
  {
    title: 'Hesap',
    content: 'Hesap oluştururken doğru, eksiksiz ve güncel bilgi sağlamayı kabul edersiniz. Hesabınızın güvenliğinden ve hesabınız altında gerçekleşen tüm faaliyetlerden siz sorumlusunuz. PriceGuess, kullanım koşullarını ihlal etmeniz durumunda hesabınızı askıya alma veya sonlandırma hakkını saklı tutar.',
  },
  {
    title: 'Kullanım',
    content: 'Hizmetlerimizi yalnızca yasal amaçlarla kullanmayı kabul edersiniz. Aşağıdaki eylemler kesinlikle yasaktır: hizmete yetkisiz erişim sağlamaya çalışmak, hizmeti veya sunucuları bozmak, başkalarını taciz etmek veya zarar vermek, hesabınızı başkalarına satmak veya devretmek, hile, hack veya yetkisiz üçüncü taraf yazılımları kullanmak.',
  },
  {
    title: 'Fikri Mülkiyet',
    content: 'PriceGuess ve içeriği, özellikleri ve işlevselliği, PriceGuess\'e aittir ve uluslararası telif hakkı, ticari marka ve diğer fikri mülkiyet yasalarıyla korunmaktadır. İsim, logo ve görsel öğelerimizi izinsiz kullanamazsınız. Kullanıcı tarafından oluşturulan içeriklerin hakları kullanıcıya aittir.',
  },
  {
    title: 'Sorumluluk',
    content: 'PriceGuess, hizmetlerini "olduğu gibi" ve "mevcut olduğu gibi" sunar. Hizmetlerin kesintisiz, hatasız veya güvenli olacağını garanti etmiyoruz. Yürürlükteki yasaların izin verdiği azami ölçüde, PriceGuess, hizmetlerimizin kullanımından kaynaklanan dolaylı, arızi veya sonuç olarak ortaya çıkan zararlardan sorumlu değildir.',
  },
  {
    title: 'İletişim',
    content: 'Kullanım koşulları hakkında herhangi bir sorunuz varsa, lütfen support@priceguess.com adresinden bize ulaşın. Yasal bildirimler için registered@priceguess.com adresini kullanabilirsiniz. Sorularınızı en kısa sürede yanıtlamak için elimizden geleni yapacağız.',
  },
]

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
}

export default function TermsPage() {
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
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-h2 gradient-text mb-4">Kullanım Koşulları</h1>
          <p className="text-text-tertiary max-w-xl mx-auto">
            PriceGuess hizmetlerini kullanırken uymanız gereken kurallar ve koşullar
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
