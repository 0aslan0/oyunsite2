'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Check, Trophy, User, Gamepad2, Crown } from 'lucide-react'

interface Notification {
  id: string
  type: 'achievement' | 'friend' | 'game' | 'system'
  title: string
  message: string
  time: string
  read: boolean
}

export function NotificationPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'achievement',
      title: 'Başarım Kazanıldı!',
      message: 'İlk oyununu tamamladın! +100 XP',
      time: '2 dakika önce',
      read: false
    },
    {
      id: '2',
      type: 'friend',
      title: 'Arkadaş İsteği',
      message: 'Player1 seni arkadaş olarak eklemek istiyor',
      time: '1 saat önce',
      read: false
    },
    {
      id: '3',
      type: 'game',
      title: 'Oyun Daveti',
      message: 'GamerPro seni oyununa davet ediyor',
      time: '3 saat önce',
      read: true
    },
  ])

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => 
      n.id === id ? { ...n, read: true } : n
    ))
  }

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'achievement': return Trophy
      case 'friend': return User
      case 'game': return Gamepad2
      default: return Bell
    }
  }

  const getIconColor = (type: string) => {
    switch (type) {
      case 'achievement': return 'from-yellow-500 to-orange-500'
      case 'friend': return 'from-blue-500 to-cyan-500'
      case 'game': return 'from-purple-500 to-pink-500'
      default: return 'from-gray-500 to-gray-400'
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, x: 20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95, x: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-20 right-4 w-96 max-w-[calc(100vw-2rem)] z-50"
          >
            <div className="glass-card-heavy rounded-2xl p-4 border border-white/10 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-purple-400" />
                  <h3 className="font-semibold text-white">Bildirimler</h3>
                  {unreadCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 text-xs font-medium">
                      {unreadCount} yeni
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {unreadCount > 0 && (
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={markAllAsRead}
                      className="p-2 rounded-lg hover:bg-white/10 transition-colors text-sm text-text-tertiary hover:text-white"
                    >
                      Tümünü oku
                    </motion.button>
                  )}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onClose}
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5 text-text-tertiary" />
                  </motion.button>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto space-y-2">
                {notifications.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Bildirim yok</p>
                  </div>
                ) : (
                  notifications.map((notification) => {
                    const Icon = getIcon(notification.type)
                    return (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.02 }}
                        className={`p-3 rounded-xl transition-all cursor-pointer ${
                          !notification.read ? 'bg-purple-500/10 border border-purple-500/20' : 'bg-white/5 hover:bg-white/10'
                        }`}
                        onClick={() => markAsRead(notification.id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getIconColor(notification.type)} flex items-center justify-center shrink-0`}>
                            <Icon className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <p className="font-medium text-white text-sm">{notification.title}</p>
                              {!notification.read && (
                                <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                              )}
                            </div>
                            <p className="text-sm text-text-tertiary mb-1">{notification.message}</p>
                            <p className="text-xs text-text-tertiary">{notification.time}</p>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 text-center">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="text-sm text-purple-400 hover:text-purple-300 transition-colors"
                >
                  Tüm bildirimleri gör
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
