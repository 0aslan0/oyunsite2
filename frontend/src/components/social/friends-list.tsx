'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { 
  UserPlus, 
  UserMinus, 
  MessageCircle, 
  MoreVertical, 
  Search,
  Clock,
  Check,
  X,
  CheckCircle,
  XCircle
} from 'lucide-react'
import api from '@/lib/api'

interface Friend {
  id: string
  username: string
  avatar: string
  status: 'online' | 'offline' | 'away' | 'busy'
  level: number
  lastSeen: string
  isFriend: boolean
  friendRequestSent: boolean
  friendRequestReceived: boolean
}

export function FriendsList() {
  const { t } = useLanguage()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'online' | 'requests'>('all')
  const [friends, setFriends] = useState<Friend[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchFriends = async () => {
      try {
        const response = await api.get('/friends')
        setFriends(response.data)
      } catch (error) {
        console.error('Failed to fetch friends:', error)
        setFriends([])
      } finally {
        setLoading(false)
      }
    }

    fetchFriends()
  }, [])

  const filteredFriends = friends.filter(friend => 
    friend.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500'
      case 'away': return 'bg-yellow-500'
      case 'busy': return 'bg-red-500'
      default: return 'bg-gray-500'
    }
  }

  const handleSendRequest = async (friendId: string) => {
    try {
      await api.post(`/friends/request/${friendId}`)
      setFriends(friends.map(f => 
        f.id === friendId 
          ? { ...f, friendRequestSent: true }
          : f
      ))
    } catch (error) {
      console.error('Failed to send friend request:', error)
    }
  }

  const handleAcceptRequest = async (friendId: string) => {
    try {
      await api.post(`/friends/accept/${friendId}`)
      setFriends(friends.map(f => 
        f.id === friendId 
          ? { ...f, friendRequestReceived: false, isFriend: true }
          : f
      ))
    } catch (error) {
      console.error('Failed to accept friend request:', error)
    }
  }

  const handleRejectRequest = async (friendId: string) => {
    try {
      await api.post(`/friends/reject/${friendId}`)
      setFriends(friends.map(f => 
        f.id === friendId 
          ? { ...f, friendRequestReceived: false }
          : f
      ))
    } catch (error) {
      console.error('Failed to reject friend request:', error)
    }
  }

  const handleRemoveFriend = async (friendId: string) => {
    try {
      await api.delete(`/friends/${friendId}`)
      setFriends(friends.map(f => 
        f.id === friendId 
          ? { ...f, isFriend: false }
          : f
      ))
    } catch (error) {
      console.error('Failed to remove friend:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8">
      <div className="container-custom max-w-4xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-h3 gradient-text mb-2">{t('social.friends')}</h1>
          <p className="text-text-secondary">Manage your friends and connections</p>
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-tertiary w-5 h-5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search friends..."
              className="input-base pl-12"
            />
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 mb-6"
        >
          {[
            { id: 'all', label: 'All Friends', count: friends.filter(f => f.isFriend).length },
            { id: 'online', label: 'Online', count: friends.filter(f => f.status === 'online' && f.isFriend).length },
            { id: 'requests', label: 'Requests', count: friends.filter(f => f.friendRequestReceived).length },
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full bg-white/20 text-xs">
                  {tab.count}
                </span>
              )}
            </motion.button>
          ))}
        </motion.div>

        {/* Friends List */}
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-8 text-text-tertiary">
              <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto mb-4" />
              <p>Arkadaşlar yükleniyor...</p>
            </div>
          ) : filteredFriends.length === 0 ? (
            <div className="text-center py-12 text-text-tertiary">
              <UserPlus className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg mb-2">Henüz arkadaşın yok</p>
              <p className="text-sm">Diğer oyuncuları bul ve arkadaş ekle</p>
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {filteredFriends.map((friend, index) => (
              <motion.div
                key={friend.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className="glass-card rounded-xl p-4 flex items-center gap-4"
              >
                {/* Avatar */}
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-2xl">
                    {friend.avatar}
                  </div>
                  <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-bg-card ${getStatusColor(friend.status)}`} />
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold">{friend.username}</p>
                    <span className="text-xs text-text-tertiary">Level {friend.level}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-text-tertiary">
                    {friend.status === 'online' ? (
                      <>
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        <span>Online</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-gray-400" />
                        <span>{friend.lastSeen}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  {friend.friendRequestReceived ? (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleAcceptRequest(friend.id)}
                        className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 hover:bg-green-500/30 flex items-center justify-center transition-colors"
                      >
                        <Check className="w-5 h-5" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleRejectRequest(friend.id)}
                        className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 flex items-center justify-center transition-colors"
                      >
                        <X className="w-5 h-5" />
                      </motion.button>
                    </>
                  ) : friend.friendRequestSent ? (
                    <div className="flex items-center gap-2 text-sm text-text-tertiary">
                      <Clock className="w-4 h-4" />
                      <span>Pending</span>
                    </div>
                  ) : friend.isFriend ? (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        className="w-10 h-10 rounded-full bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 flex items-center justify-center transition-colors"
                      >
                        <MessageCircle className="w-5 h-5" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleRemoveFriend(friend.id)}
                        className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 hover:bg-red-500/30 flex items-center justify-center transition-colors"
                      >
                        <UserMinus className="w-5 h-5" />
                      </motion.button>
                    </>
                  ) : (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleSendRequest(friend.id)}
                      className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 hover:bg-green-500/30 flex items-center justify-center transition-colors"
                    >
                      <UserPlus className="w-5 h-5" />
                    </motion.button>
                  )}
                  
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-10 h-10 rounded-full bg-white/5 text-text-tertiary hover:bg-white/10 flex items-center justify-center transition-colors"
                  >
                    <MoreVertical className="w-5 h-5" />
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  )
}      </div>
    </div>
  )
}      </div>
    </div>
  )
}