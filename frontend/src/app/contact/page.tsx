'use client'

import { useState } from 'react'
import { PremiumNavbar } from '@/components/navigation/premium-navbar'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import api from '@/lib/api'
import { Send, Mail, MessageSquare, MapPin, Loader2, CheckCircle, AlertCircle } from 'lucide-react'

interface FormData {
  name: string
  email: string
  subject: string
  message: string
}

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error'

export default function ContactPage() {
  const { t } = useLanguage()
  const [status, setStatus] = useState<SubmitStatus>('idle')
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    subject: '',
    message: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')

    try {
      await api.post('/contact', formData)
      setStatus('success')
      setFormData({ name: '', email: '', subject: '', message: '' })
    } catch {
      setStatus('error')
    }
  }

  const handleChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }))
    if (status === 'error') setStatus('idle')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary">
      <PremiumNavbar />

      <div className="container-custom max-w-5xl pt-24 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-h2 text-gradient mb-4">İletişim</h1>
          <p className="text-lg text-text-secondary max-w-xl mx-auto">
            Soruların mı var? Görüşlerini duymak isteriz. En kısa sürede dönüş yapacağız.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-3"
          >
            <div className="glass-card p-8">
              <h2 className="text-xl font-semibold mb-6">Mesaj Gönder</h2>

              {status === 'success' ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center py-12 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Mesajınız İletildi</h3>
                  <p className="text-text-tertiary text-sm mb-6">
                    En kısa sürede size dönüş yapacağız.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="btn-base px-6 py-2 text-sm"
                  >
                    Yeni Mesaj
                  </button>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-2">
                      Adınız
                    </label>
                    <input
                      id="name"
                      value={formData.name}
                      onChange={handleChange('name')}
                      placeholder="Adınız"
                      required
                      className="input-base w-full"
                    />
                  </div>

                  <div>
                    <label htmlFor="email" className="block text-sm font-medium mb-2">
                      E-posta
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange('email')}
                      placeholder="ornek@email.com"
                      required
                      className="input-base w-full"
                    />
                  </div>

                  <div>
                    <label htmlFor="subject" className="block text-sm font-medium mb-2">
                      Konu
                    </label>
                    <input
                      id="subject"
                      value={formData.subject}
                      onChange={handleChange('subject')}
                      placeholder="Konu"
                      required
                      className="input-base w-full"
                    />
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-sm font-medium mb-2">
                      Mesaj
                    </label>
                    <textarea
                      id="message"
                      value={formData.message}
                      onChange={handleChange('message')}
                      placeholder="Mesajınız..."
                      required
                      className="input-base w-full min-h-[120px] resize-y"
                    />
                  </div>

                  {status === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center gap-2 text-red-400 text-sm"
                    >
                      <AlertCircle className="w-4 h-4" />
                      <span>Bir hata oluştu. Lütfen tekrar deneyin.</span>
                    </motion.div>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    disabled={status === 'loading'}
                    className="btn-base w-full py-3 inline-flex items-center justify-center gap-2"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Gönderiliyor...
                      </>
                    ) : (
                      <>
                        Gönder
                        <Send className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </form>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="md:col-span-2 space-y-5"
          >
            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-blue-500 flex items-center justify-center">
                  <Mail className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold">E-posta</h3>
              </div>
              <p className="text-text-tertiary text-sm">
                <a href="mailto:support@priceguess.com" className="hover:text-primary-400 transition-colors">
                  support@priceguess.com
                </a>
              </p>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold">Discord</h3>
              </div>
              <p className="text-text-tertiary text-sm mb-2">
                Topluluğumuza katılın, anında destek alın.
              </p>
              <a
                href="https://discord.gg/priceguess"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary-400 hover:text-primary-300 text-sm font-medium transition-colors"
              >
                discord.gg/priceguess
              </a>
            </div>

            <div className="glass-card p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <h3 className="font-semibold">Yanıt Süresi</h3>
              </div>
              <p className="text-text-tertiary text-sm">
                İş günlerinde genellikle 24-48 saat içinde yanıt veriyoruz.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
