'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useLanguage } from '@/contexts/language-context'
import { 
  LayoutDashboard, 
  Users, 
  Package, 
  Gamepad2, 
  TrendingUp, 
  Settings, 
  Shield, 
  BarChart3,
  Activity,
  DollarSign,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  Search,
  Filter,
  Download,
  RefreshCw,
  Crown
} from 'lucide-react'
import api from '@/lib/api'
import { toast } from 'react-hot-toast'
import { EnhancedButton } from '@/components/ui/enhanced-button'

interface DashboardStats {
  totalUsers: number
  activeUsers: number
  totalGames: number
  activeGames: number
  totalProducts: number
  activeProducts: number
  reports: number
  pendingReports: number
  systemHealth: {
    status: string
    cpu: number
    memory: number
    disk: number
    database: string
    redis: string
  }
}

export function ProfessionalDashboard() {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'products' | 'games' | 'analytics' | 'settings' | 'home'>('overview')
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d' | '90d'>('7d')
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [homeContent, setHomeContent] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get('/admin/dashboard')
        setStats(response.data)
      } catch {
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  useEffect(() => {
    const fetchHomeContent = async () => {
      try {
        const response = await api.get('/admin/home-content')
        setHomeContent(response.data)
      } catch {
        // Set defaults if no content exists
        setHomeContent({
          home_title: 'Fiyatları Tahmin Et, Kazanmaya Başla!',
          home_subtitle: 'Arkadaşlarınla rekabet et, fiyat tahmin oyununda yeteneklerini göster ve ödüller kazan!',
          home_cta: 'Hemen Oyna',
          home_stats_players: '1M+',
          home_stats_games: '5M+',
          home_stats_products: '50K+',
          home_stats_rating: '4.8',
        })
      }
    }
    fetchHomeContent()
  }, [])

  const handleSaveHomeContent = async () => {
    setSaving(true)
    try {
      await api.put('/admin/home-content', homeContent)
      toast.success('Ana sayfa içeriği güncellendi!')
    } catch {
      toast.error('İçerik güncellenemedi')
    } finally {
      setSaving(false)
    }
  }

  const tabs = [
    { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
    { id: 'users' as const, label: 'Users', icon: Users },
    { id: 'products' as const, label: 'Products', icon: Package },
    { id: 'games' as const, label: 'Games', icon: Gamepad2 },
    { id: 'analytics' as const, label: 'Analytics', icon: BarChart3 },
    { id: 'home' as const, label: 'Home Page', icon: Activity },
    { id: 'settings' as const, label: 'Settings', icon: Settings },
  ]

  const statCards = stats ? [
    { id: 'users', label: 'Total Users', value: stats.totalUsers, change: 0, icon: Users, color: 'from-blue-500 to-cyan-500' as const },
    { id: 'active', label: 'Active Users', value: stats.activeUsers, change: 0, icon: Activity, color: 'from-green-500 to-emerald-500' as const },
    { id: 'games', label: 'Total Games', value: stats.totalGames, change: 0, icon: Gamepad2, color: 'from-purple-500 to-pink-500' as const },
    { id: 'products', label: 'Products', value: stats.totalProducts, change: 0, icon: Package, color: 'from-orange-500 to-red-500' as const },
  ] : []

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8 flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4" />
          <p className="text-text-tertiary">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg-primary via-bg-secondary to-bg-tertiary p-4 md:p-8">
      <div className="container-custom max-w-7xl">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row items-center justify-between mb-8 gap-4"
        >
          <div>
            <h1 className="text-h3 gradient-text mb-2">{t('admin.dashboard')}</h1>
            <p className="text-text-secondary">Platform overview and management</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 glass-card px-4 py-2 rounded-xl">
              <Clock className="w-4 h-4 text-primary-400" />
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value as any)}
                className="bg-transparent text-sm font-medium focus:outline-none"
              >
                <option value="24h">24 Hours</option>
                <option value="7d">7 Days</option>
                <option value="30d">30 Days</option>
                <option value="90d">90 Days</option>
              </select>
            </div>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => window.location.reload()}
              className="btn-outline px-4 py-2 flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="btn-outline px-4 py-2 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </motion.button>
          </div>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-2 mb-8 overflow-x-auto pb-2"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary-500 to-pink-500 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </motion.button>
            )
          })}
        </motion.div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {statCards.map((stat, index) => {
                const Icon = stat.icon
                return (
                  <motion.div
                    key={stat.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05, y: -4 }}
                    className="card-base p-6 cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      {stat.change > 0 && (
                        <div className={`flex items-center gap-1 text-sm text-green-400`}>
                          <ArrowUpRight className="w-4 h-4" />
                          <span className="font-medium">{stat.change}%</span>
                        </div>
                      )}
                    </div>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.1 + 0.2 }}
                      className="text-3xl font-bold gradient-text mb-2"
                    >
                      {stat.value.toLocaleString()}
                    </motion.div>
                    <p className="text-text-tertiary">{stat.label}</p>
                  </motion.div>
                )
              })}
            </div>

            {/* Server Health */}
            {stats?.systemHealth && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-h3 gradient-text mb-6 flex items-center gap-3">
                  <Activity className="w-6 h-6" />
                  Server Health
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: 'CPU', value: stats.systemHealth.cpu, color: 'from-blue-500 to-cyan-500' as const },
                    { label: 'Memory', value: stats.systemHealth.memory, color: 'from-purple-500 to-pink-500' as const },
                    { label: 'Disk', value: stats.systemHealth.disk, color: 'from-green-500 to-emerald-500' as const },
                  ].map((metric, index) => (
                    <div key={metric.label} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-white">{metric.label}</span>
                        <span className="text-sm text-text-tertiary">{metric.value}%</span>
                      </div>
                      <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${metric.value}%` }}
                          transition={{ delay: index * 0.1, duration: 1 }}
                          className={`h-full bg-gradient-to-r ${metric.color} rounded-full`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1 text-text-tertiary">
                    Database: <span className={stats.systemHealth.database === 'connected' ? 'text-green-400' : 'text-red-400'}>{stats.systemHealth.database}</span>
                  </span>
                  <span className="flex items-center gap-1 text-text-tertiary">
                    Redis: <span className={stats.systemHealth.redis === 'connected' ? 'text-green-400' : 'text-red-400'}>{stats.systemHealth.redis}</span>
                  </span>
                </div>
              </motion.div>
            )}

            {/* Reports Summary */}
            {stats && (stats.reports > 0 || stats.pendingReports > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card rounded-2xl p-6"
              >
                <h3 className="text-h3 gradient-text mb-4 flex items-center gap-3">
                  <Shield className="w-6 h-6" />
                  Reports
                </h3>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold gradient-text">{stats.reports}</p>
                    <p className="text-sm text-text-tertiary">Total Reports</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-yellow-400">{stats.pendingReports}</p>
                    <p className="text-sm text-text-tertiary">Pending</p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Kullanıcı Yönetimi</h3>
                  <p className="text-xs text-text-tertiary">Toplam: {stats?.totalUsers || 0} kullanıcı</p>
                </div>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input type="text" placeholder="Kullanıcı ara..."
                  className="input-base pl-10 py-2 text-sm w-48" />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left py-3 text-text-tertiary font-medium">Kullanıcı</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Email</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Durum</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Kayıt</th>
                    <th className="text-right py-3 text-text-tertiary font-medium">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'Test User', email: 'test@example.com', status: 'Aktif', date: '2024-01-15', premium: false },
                    { name: 'Admin', email: 'admin@priceguess.com', status: 'Aktif', date: '2024-01-01', premium: true },
                  ].map((u, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-xs">
                            {u.name.charAt(0)}
                          </div>
                          <span className="text-white">{u.name}</span>
                          {u.premium && <Crown className="w-3.5 h-3.5 text-yellow-400" />}
                        </div>
                      </td>
                      <td className="py-3 text-text-tertiary">{u.email}</td>
                      <td className="py-3"><span className="text-xs px-2 py-1 rounded-full bg-green-500/10 text-green-400 border border-green-500/20">Aktif</span></td>
                      <td className="py-3 text-text-tertiary">{u.date}</td>
                      <td className="py-3 text-right">
                        <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors">Düzenle</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Products Tab */}
        {activeTab === 'products' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Ürün Yönetimi</h3>
                  <p className="text-xs text-text-tertiary">Toplam: {stats?.totalProducts || 0} ürün</p>
                </div>
              </div>
              <EnhancedButton variant="primary" size="sm">
                <Package className="w-4 h-4" /> Ürün Ekle
              </EnhancedButton>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left py-3 text-text-tertiary font-medium">Ürün</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Kategori</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Fiyat</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Durum</th>
                    <th className="text-right py-3 text-text-tertiary font-medium">İşlem</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { name: 'iPhone 15 Pro', cat: 'smartphones', price: 999, active: true },
                    { name: 'MacBook Air M3', cat: 'laptops', price: 1099, active: true },
                    { name: 'Samsung Galaxy S24', cat: 'smartphones', price: 899, active: true },
                  ].map((p, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 text-white">{p.name}</td>
                      <td className="py-3"><span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">{p.cat}</span></td>
                      <td className="py-3 text-text-tertiary">${p.price.toLocaleString()}</td>
                      <td className="py-3"><span className={`text-xs px-2 py-1 rounded-full ${p.active ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>{p.active ? 'Aktif' : 'Pasif'}</span></td>
                      <td className="py-3 text-right">
                        <button className="text-xs text-purple-400 hover:text-purple-300 transition-colors">Düzenle</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Games Tab */}
        {activeTab === 'games' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Oyun Yönetimi</h3>
                  <p className="text-xs text-text-tertiary">Toplam: {stats?.totalGames || 0} oyun</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="text-green-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  {stats?.activeGames || 0} aktif
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="text-left py-3 text-text-tertiary font-medium">Oda</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Mod</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Oyuncu</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Süre</th>
                    <th className="text-left py-3 text-text-tertiary font-medium">Tarih</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { room: 'ABC123', mode: 'Casual', players: 4, dur: '12dk', date: '2024-01-15' },
                    { room: 'DEF456', mode: 'Ranked', players: 6, dur: '18dk', date: '2024-01-14' },
                  ].map((g, i) => (
                    <tr key={i} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 text-white font-mono">{g.room}</td>
                      <td className="py-3"><span className="text-xs px-2 py-1 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">{g.mode}</span></td>
                      <td className="py-3 text-text-tertiary">{g.players} oyuncu</td>
                      <td className="py-3 text-text-tertiary">{g.dur}</td>
                      <td className="py-3 text-text-tertiary">{g.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Analytics</h3>
                <p className="text-xs text-text-tertiary">Platform istatistikleri</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="glass-card rounded-2xl p-5 border border-white/5">
                <p className="text-sm text-text-tertiary mb-4">Oyun Trendi (7 Gün)</p>
                <div className="flex items-end gap-2 h-32">
                  {[40, 65, 45, 80, 55, 70, 90].map((h, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ delay: i * 0.08, duration: 0.6 }}
                        className="w-full bg-gradient-to-t from-purple-600 to-pink-500 rounded-t-lg"
                      />
                      <span className="text-[10px] text-text-tertiary">{['Pt','Sa','Ça','Pe','Cu','Ct','Pz'][i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/5">
                <p className="text-sm text-text-tertiary mb-4">Kategori Dağılımı</p>
                <div className="space-y-3">
                  {[
                    { label: 'Telefon', pct: 35, color: 'from-purple-500 to-pink-500' },
                    { label: 'Laptop', pct: 25, color: 'from-blue-500 to-cyan-500' },
                    { label: 'Oyun', pct: 20, color: 'from-green-500 to-emerald-500' },
                    { label: 'Moda', pct: 12, color: 'from-yellow-500 to-orange-500' },
                    { label: 'Diğer', pct: 8, color: 'from-gray-500 to-gray-400' },
                  ].map((cat, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-white">{cat.label}</span>
                        <span className="text-text-tertiary">{cat.pct}%</span>
                      </div>
                      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${cat.pct}%` }}
                          transition={{ delay: i * 0.1, duration: 0.8 }}
                          className={`h-full rounded-full bg-gradient-to-r ${cat.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Home Page Tab */}
        {activeTab === 'home' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Ana Sayfa İçeriği</h3>
                <p className="text-xs text-text-tertiary">Ana sayfa metinlerini düzenle</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Ana Başlık</label>
                <input
                  type="text"
                  value={homeContent.home_title || ''}
                  onChange={(e) => setHomeContent({ ...homeContent, home_title: e.target.value })}
                  className="input-base w-full"
                  placeholder="Ana başlık metni"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">Alt Başlık</label>
                <textarea
                  value={homeContent.home_subtitle || ''}
                  onChange={(e) => setHomeContent({ ...homeContent, home_subtitle: e.target.value })}
                  className="input-base w-full h-24 resize-none"
                  placeholder="Alt başlık metni"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">CTA Buton Metni</label>
                <input
                  type="text"
                  value={homeContent.home_cta || ''}
                  onChange={(e) => setHomeContent({ ...homeContent, home_cta: e.target.value })}
                  className="input-base w-full"
                  placeholder="CTA buton metni"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Oyuncu Sayısı</label>
                  <input
                    type="text"
                    value={homeContent.home_stats_players || ''}
                    onChange={(e) => setHomeContent({ ...homeContent, home_stats_players: e.target.value })}
                    className="input-base w-full"
                    placeholder="Örn: 1M+"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Oyun Sayısı</label>
                  <input
                    type="text"
                    value={homeContent.home_stats_games || ''}
                    onChange={(e) => setHomeContent({ ...homeContent, home_stats_games: e.target.value })}
                    className="input-base w-full"
                    placeholder="Örn: 5M+"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Ürün Sayısı</label>
                  <input
                    type="text"
                    value={homeContent.home_stats_products || ''}
                    onChange={(e) => setHomeContent({ ...homeContent, home_stats_products: e.target.value })}
                    className="input-base w-full"
                    placeholder="Örn: 50K+"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Puan</label>
                  <input
                    type="text"
                    value={homeContent.home_stats_rating || ''}
                    onChange={(e) => setHomeContent({ ...homeContent, home_stats_rating: e.target.value })}
                    className="input-base w-full"
                    placeholder="Örn: 4.8"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => window.location.reload()}
                  className="px-6 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-white font-medium transition-all"
                >
                  İptal
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSaveHomeContent}
                  disabled={saving}
                  className="px-6 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium shadow-lg hover:shadow-glow transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-heavy rounded-2xl p-6 border border-white/5"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-white">Platform Ayarları</h3>
                <p className="text-xs text-text-tertiary">Sistem yapılandırması</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Kayıt Açık', desc: 'Yeni kullanıcı kaydına izin ver', enabled: true },
                { label: 'Bakım Modu', desc: 'Siteyi bakım moduna al', enabled: false },
                { label: 'Misafir Girişi', desc: 'Misafir oyunculara izin ver', enabled: true },
                { label: 'Rate Limiting', desc: 'API istek sınırlaması (30/dk)', enabled: true },
              ].map((setting, i) => (
                <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <div>
                    <p className="font-medium text-white">{setting.label}</p>
                    <p className="text-xs text-text-tertiary">{setting.desc}</p>
                  </div>
                  <button
                    className={`w-11 h-6 rounded-full transition-colors relative ${setting.enabled ? 'bg-purple-500' : 'bg-white/10'}`}
                  >
                    <motion.div
                      animate={{ x: setting.enabled ? 22 : 2 }}
                      className="w-4 h-4 rounded-full bg-white shadow absolute top-1"
                    />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 rounded-xl bg-yellow-500/5 border border-yellow-500/20 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-300">Yapılandırma Değişiklikleri</p>
                <p className="text-xs text-text-tertiary">Bazı ayarlar değiştirildikten sonra sunucunun yeniden başlatılmasını gerektirebilir.</p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
