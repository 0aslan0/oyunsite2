'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, X, Users, Gamepad2, Package } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface SearchResult {
  id: string
  type: 'user' | 'game' | 'product'
  title: string
  subtitle?: string
  url: string
}

export function SearchModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const router = useRouter()

  useEffect(() => {
    if (!isOpen) {
      setQuery('')
      setResults([])
    }
  }, [isOpen])

  useEffect(() => {
    if (query.length < 2) {
      setResults([])
      return
    }

    // Mock search results - in real app, this would be an API call
    const mockResults: SearchResult[] = [
      { id: '1', type: 'user' as const, title: 'Player1', subtitle: 'Level 15', url: '/profile/1' },
      { id: '2', type: 'user' as const, title: 'GamerPro', subtitle: 'Level 28', url: '/profile/2' },
      { id: '3', type: 'game' as const, title: 'Oda ABC123', subtitle: '4 oyuncu', url: '/game/ABC123' },
      { id: '4', type: 'product' as const, title: 'iPhone 15 Pro', subtitle: 'Elektronik', url: '/products/1' },
    ].filter(result => 
      result.title.toLowerCase().includes(query.toLowerCase())
    )

    setResults(mockResults)
  }, [query])

  const handleResultClick = (url: string) => {
    router.push(url)
    onClose()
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
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed top-20 left-1/2 transform -translate-x-1/2 w-full max-w-2xl z-50 px-4"
          >
            <div className="glass-card-heavy rounded-2xl p-4 border border-white/10 shadow-2xl">
              <div className="flex items-center gap-3 mb-4">
                <Search className="w-5 h-5 text-purple-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Kullanıcı, oyun veya ürün ara..."
                  className="flex-1 bg-transparent text-white placeholder-text-tertiary focus:outline-none text-lg"
                  autoFocus
                />
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-text-tertiary" />
                </motion.button>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {query.length < 2 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>Aramak için en az 2 karakter girin</p>
                  </div>
                ) : results.length === 0 ? (
                  <div className="text-center py-8 text-text-tertiary">
                    <p>Sonuç bulunamadı</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {results.map((result) => {
                      const Icon = result.type === 'user' ? Users : result.type === 'game' ? Gamepad2 : Package
                      return (
                        <motion.button
                          key={result.id}
                          whileHover={{ scale: 1.02, x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleResultClick(result.url)}
                          className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-all text-left"
                        >
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
                            <Icon className="w-5 h-5 text-purple-400" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-white">{result.title}</p>
                            {result.subtitle && (
                              <p className="text-sm text-text-tertiary">{result.subtitle}</p>
                            )}
                          </div>
                        </motion.button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-text-tertiary">
                <div className="flex items-center gap-4">
                  <span>Arama ipuçları:</span>
                  <kbd className="px-2 py-1 rounded bg-white/5">ESC</kbd>
                  <span>kapat</span>
                </div>
                <span>{results.length} sonuç</span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
