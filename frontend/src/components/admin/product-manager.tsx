'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RefreshCw, 
  Upload, 
  Download, 
  Sparkles,
  Package,
  DollarSign,
  Image as ImageIcon,
  Save,
  X,
  Check,
  AlertCircle,
  TrendingUp,
  Globe,
  Settings
} from 'lucide-react'
import { toast } from 'react-hot-toast'
import api from '@/lib/api'

function Input(p: React.InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return <input {...p} className={`input-base w-full ${p.className || ''}`} />
}

function Label({ children, className, ...p }: any) {
  return <label {...p} className={`block text-sm font-medium text-white mb-2 ${className || ''}`}>{children}</label>
}

function Select({ children, className, ...p }: any) {
  return <select {...p} className={`input-base w-full ${className || ''}`}>{children}</select>
}

function Button({ children, className, variant = 'default', size, ...p }: any) {
  const base = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 cursor-pointer disabled:opacity-50'
  const variants: Record<string, string> = {
    default: 'bg-purple-600 hover:bg-purple-700 text-white px-4 py-2',
    outline: 'border border-white/20 hover:bg-white/10 text-white px-4 py-2',
    ghost: 'hover:bg-white/10 text-white/70 px-3 py-2',
    destructive: 'bg-red-600 hover:bg-red-700 text-white px-4 py-2',
  }
  return <button {...p} className={`${base} ${variants[variant] || variants.default} ${className || ''}`}>{children}</button>
}

interface Product {
  id: string
  name: string
  brand: string
  country: string
  retailer: string
  image: string
  categoryId: string
  price: number
  description: string
  realImageUrl?: string
  lastUpdated?: string
}

interface Category {
  id: string
  name: string
  icon: string
  count: number
}

const categories: Category[] = [
  { id: 'smartphone', name: 'Smartphones', icon: '📱', count: 0 },
  { id: 'laptop', name: 'Laptops', icon: '💻', count: 0 },
  { id: 'gaming', name: 'Gaming', icon: '🎮', count: 0 },
  { id: 'audio', name: 'Audio', icon: '🎧', count: 0 },
  { id: 'camera', name: 'Cameras', icon: '📷', count: 0 },
  { id: 'watch', name: 'Watches', icon: '⌚', count: 0 },
  { id: 'vehicle', name: 'Vehicles', icon: '🚗', count: 0 },
  { id: 'furniture', name: 'Furniture', icon: '🪑', count: 0 },
  { id: 'sneakers', name: 'Sneakers', icon: '👟', count: 0 },
  { id: 'kitchen', name: 'Kitchen', icon: '🍳', count: 0 },
  { id: 'accessories', name: 'Accessories', icon: '🔌', count: 0 }
]

export function ProductManager() {
  const [products, setProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [newProduct, setNewProduct] = useState({
    name: '',
    brand: '',
    category: '',
    price: '',
    description: '',
    realImageUrl: ''
  })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const response = await api.get('/products')
      const formattedProducts = (response.data.products || response.data).map((p: any) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        country: p.country,
        retailer: p.retailer || '',
        image: p.image || '',
        categoryId: p.categoryId || p.category || '',
        price: p.price,
        description: p.description,
        realImageUrl: p.image || '',
        lastUpdated: p.lastUpdated
      }))
      setProducts(formattedProducts)
    } catch (error) {
      toast.error('Failed to load products')
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.brand.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || 
                           product.categoryId.toLowerCase() === selectedCategory.toLowerCase()
    return matchesSearch && matchesCategory
  })

  const handleAddProduct = async () => {
    setIsProcessing(true)
    
    try {
      const categoryRecord = categories.find(c => c.name === newProduct.category)
      const response = await api.post('/products', {
        name: newProduct.name,
        brand: newProduct.brand,
        categoryId: categoryRecord?.id || '',
        price: parseFloat(newProduct.price),
        description: newProduct.description,
        image: newProduct.realImageUrl || '',
        country: 'US',
        currency: 'USD',
        officialUrl: ''
      })
      
      const product: Product = {
        id: response.data.id,
        name: response.data.name,
        brand: response.data.brand,
        country: response.data.country,
        retailer: '',
        image: response.data.image || '📦',
        categoryId: response.data.categoryId || '',
        price: response.data.price,
        description: response.data.description,
        realImageUrl: response.data.image || '',
        lastUpdated: response.data.lastUpdated
      }
      
      setProducts([...products, product])
      setShowAddModal(false)
      setNewProduct({ name: '', brand: '', category: '', price: '', description: '', realImageUrl: '' })
      toast.success('Product added successfully!')
    } catch (error) {
      toast.error('Failed to add product')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleEditProduct = async () => {
    setIsProcessing(true)
    
    try {
      if (editingProduct) {
        const categoryRecord = categories.find(c => c.name === newProduct.category)
        await api.put(`/products/${editingProduct.id}`, {
          name: newProduct.name,
          brand: newProduct.brand,
          categoryId: categoryRecord?.id || '',
          price: parseFloat(newProduct.price),
          description: newProduct.description,
          image: newProduct.realImageUrl
        })
        
        setProducts(products.map(p => 
          p.id === editingProduct.id 
            ? { ...p, name: newProduct.name, brand: newProduct.brand, categoryId: categoryRecord?.id || p.categoryId, price: parseFloat(newProduct.price), description: newProduct.description, realImageUrl: newProduct.realImageUrl }
            : p
        ))
        setShowEditModal(false)
        setEditingProduct(null)
        setNewProduct({ name: '', brand: '', category: '', price: '', description: '', realImageUrl: '' })
        toast.success('Product updated successfully!')
      }
    } catch (error) {
      toast.error('Failed to update product')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.delete(`/products/${id}`)
      setProducts(products.filter(p => p.id !== id))
      toast.success('Product deleted successfully!')
    } catch (error) {
      toast.error('Failed to delete product')
    }
  }

  const handleRefreshPrices = async () => {
    setIsProcessing(true)
    
    try {
      const response = await api.put('/products/update-prices')
      const updatedCount = response.data.updatedCount
      
      // Refresh product list
      const productsResponse = await api.get('/products')
      setProducts(productsResponse.data.products)
      
      toast.success(`Updated ${updatedCount} product prices from retailers!`)
    } catch (error) {
      toast.error('Failed to refresh prices')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleImportProducts = async () => {
    setIsProcessing(true)
    
    try {
      const response = await api.post('/products/discover', { count: 10 })
      const newProducts = response.data.map((p: any) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        country: p.country,
        retailer: p.retailer,
        image: p.image,
        category: p.category,
        price: p.price,
        description: p.description,
        realImageUrl: p.imageUrl,
        lastUpdated: p.lastUpdated
      }))
      
      setProducts([...products, ...newProducts])
      toast.success(`AI discovered ${newProducts.length} new products!`)
    } catch (error) {
      toast.error('Failed to import products')
    } finally {
      setIsProcessing(false)
    }
  }

  const openEditModal = (product: Product) => {
    setEditingProduct(product)
    setNewProduct({
      name: product.name,
      brand: product.brand,
      category: product.categoryId,
      price: product.price.toString(),
      description: product.description,
      realImageUrl: product.realImageUrl || ''
    })
    setShowEditModal(true)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Package className="w-6 h-6" />
            Product Management
          </h2>
          <p className="text-slate-400">Manage products, update prices, and import new items</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleRefreshPrices}
            disabled={isProcessing}
            className="text-white border-white/20 hover:bg-white/10"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${isProcessing ? 'animate-spin' : ''}`} />
            Refresh Prices
          </Button>
          <Button
            variant="outline"
            onClick={handleImportProducts}
            disabled={isProcessing}
            className="text-white border-white/20 hover:bg-white/10"
          >
            <Sparkles className={`w-4 h-4 mr-2 ${isProcessing ? 'animate-pulse' : ''}`} />
            AI Import
          </Button>
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-slate-400"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          <Button
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory('all')}
            className={selectedCategory === 'all' ? 'bg-purple-600' : 'border-white/20 text-white hover:bg-white/10'}
          >
            All ({products.length})
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className={selectedCategory === cat.id ? 'bg-purple-600' : 'border-white/20 text-white hover:bg-white/10 whitespace-nowrap'}
            >
              {cat.icon} {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredProducts.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 border border-white/10 rounded-xl overflow-hidden"
          >
            <div className="aspect-video bg-gradient-to-br from-purple-500/20 to-pink-500/20 flex items-center justify-center">
              {product.realImageUrl ? (
                <img 
                  src={product.realImageUrl} 
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.parentElement!.innerHTML = `<span class="text-6xl">${product.image}</span>`;
                  }}
                />
              ) : (
                <span className="text-6xl">{product.image}</span>
              )}
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-white text-sm truncate">{product.name}</h3>
                  <p className="text-xs text-slate-400">{product.brand}</p>
                </div>
                  <div className="text-right">
                  <p className="text-lg font-bold text-green-400">${product.price}</p>
                  <p className="text-xs text-slate-500">{product.categoryId}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditModal(product)}
                  className="flex-1 border-white/20 text-white hover:bg-white/10"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteProduct(product.id)}
                  className="flex-1 border-red-500/20 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Add New Product</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAddModal(false)}
                className="text-white hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-white">Product Name</Label>
                <Input
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  placeholder="iPhone 15 Pro Max"
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Brand</Label>
                <Input
                  value={newProduct.brand}
                  onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                  placeholder="Apple"
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Category</Label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-white">Price ($)</Label>
                <Input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  placeholder="999"
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Description</Label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  placeholder="Product description..."
                  rows={3}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Image URL (Optional)</Label>
                <Input
                  value={newProduct.realImageUrl}
                  onChange={(e) => setNewProduct({ ...newProduct, realImageUrl: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 border-white/20 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddProduct}
                  disabled={isProcessing || !newProduct.name || !newProduct.price}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                >
                  {isProcessing ? 'Adding...' : 'Add Product'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Product Modal */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-slate-900 border border-white/10 rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Edit Product</h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowEditModal(false)}
                className="text-white hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="space-y-4">
              <div>
                <Label className="text-white">Product Name</Label>
                <Input
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Brand</Label>
                <Input
                  value={newProduct.brand}
                  onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Category</Label>
                <select
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <Label className="text-white">Price ($)</Label>
                <Input
                  type="number"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Description</Label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label className="text-white">Image URL</Label>
                <Input
                  value={newProduct.realImageUrl}
                  onChange={(e) => setNewProduct({ ...newProduct, realImageUrl: e.target.value })}
                  placeholder="https://example.com/image.jpg"
                  className="bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 border-white/20 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditProduct}
                  disabled={isProcessing}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600"
                >
                  {isProcessing ? 'Updating...' : 'Update Product'}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}