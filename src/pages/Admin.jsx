import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../utils/api'
import TablesManagement from './TablesManagement'
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts'
import {
  Package, ShoppingBag, Users, TrendingUp, Edit2, Trash2, Plus,
  Search, Filter, Download, Eye, Star, DollarSign, Calendar,
  ArrowUp, ArrowDown, Activity, Award, AlertCircle, CheckCircle, Mail,
  Clock, BarChart3, TrendingDown, Target, Zap, Lightbulb, ChefHat, MessageCircle, BookOpen,
  Table as TableIcon, Video, Truck, Building2, Settings
} from 'lucide-react'
import ChefContentManager from '../components/ChefContentManager'
import DeliveryManagement from '../components/DeliveryManagement'
import CompanyManagement from '../components/CompanyManagement'
import AcademyResourcesManager from '../components/AcademyResourcesManager'
import { academyData } from '../data/academyData'

const COLORS = ['#FF6B35', '#F7931E', '#FFD23F', '#06FFA5', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7']

export default function Admin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [products, setProducts] = useState([])
  const [reservations, setReservations] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [userSearchTerm, setUserSearchTerm] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalReservations: 0,
    totalUsers: 0,
    totalRevenue: 0,
    todayReservations: 0,
    lowStock: 0
  })

  // Performance Dashboard States
  const [performanceStats, setPerformanceStats] = useState(null)
  const [salesData, setSalesData] = useState(null)
  const [popularityData, setPopularityData] = useState(null)
  const [peakHoursData, setPeakHoursData] = useState(null)
  const [menuOptimization, setMenuOptimization] = useState(null)
  const [performancePeriod, setPerformancePeriod] = useState('30')
  const [performanceLoading, setPerformanceLoading] = useState(false)

  // Comment States
  const [commentStats, setCommentStats] = useState(null)
  const [complaints, setComplaints] = useState([])
  const [positiveComments, setPositiveComments] = useState([])
  const [productStats, setProductStats] = useState([])

  // Referral States
  const [referrals, setReferrals] = useState([])
  const [referralStats, setReferralStats] = useState(null)

  // Live Stream State
  const [liveStatus, setLiveStatus] = useState(() => {
    const saved = localStorage.getItem('academy_live_status')
    return saved ? JSON.parse(saved) : { isLive: false, title: '', description: '', viewers: 0, roomId: '', targetCourseId: '' }
  })


  // Start/Stop Live Logic
  const toggleLiveStream = () => {
    if (!liveStatus.isLive) {
      // Validate inputs before starting
      if (!liveStatus.targetCourseId) {
        alert("Veuillez sélectionner un cours pour ce direct.")
        return
      }

      // Generate a unique Room ID for the session
      const roomId = `ISSMV_LIVE_${liveStatus.targetCourseId}_${Date.now()}`

      const newStatus = {
        ...liveStatus,
        isLive: true,
        roomId: roomId,
        viewers: 0
      }
      setLiveStatus(newStatus)
      localStorage.setItem('academy_live_status', JSON.stringify(newStatus))
      window.dispatchEvent(new Event('storage'))
      alert("La salle de classe virtuelle est ouverte ! Votre caméra va s'activer.")
    } else {
      // Stop
      const newStatus = {
        ...liveStatus,
        isLive: false,
        roomId: null,
        viewers: 0
      }
      setLiveStatus(newStatus)
      localStorage.setItem('academy_live_status', JSON.stringify(newStatus))
      window.dispatchEvent(new Event('storage'))
      alert("Le direct est terminé.")
    }
  }

  const [productForm, setProductForm] = useState({
    name: '',
    description: '',
    price: '',
    category: 'plats',
    image: '',
    prepTime: '15 min',
    featured: false,
    stock: 100,
    rating: 0
  })

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/')
      return
    }
    loadData()
    if (activeTab === 'performance') {
      loadPerformanceData()
    }
  }, [user, navigate, activeTab])

  const loadPerformanceData = async () => {
    setPerformanceLoading(true)
    try {
      const [performanceRes, salesRes, popularityRes, peakHoursRes, optimizationRes] = await Promise.all([
        api.getPerformanceStats(performancePeriod).catch(() => ({ success: false })),
        api.getSalesData(performancePeriod).catch(() => ({ success: false })),
        api.getPopularityData().catch(() => ({ success: false })),
        api.getPeakHours(performancePeriod).catch(() => ({ success: false })),
        api.getMenuOptimization().catch(() => ({ success: false }))
      ])

      if (performanceRes.success) setPerformanceStats(performanceRes.statistics)
      if (salesRes.success) setSalesData(salesRes.sales)
      if (popularityRes.success) setPopularityData(popularityRes.popularity)
      if (peakHoursRes.success) setPeakHoursData(peakHoursRes.peakHours)
      if (optimizationRes.success) setMenuOptimization(optimizationRes.optimization)
    } catch (error) {
      console.error('Erreur chargement données performance:', error)
    } finally {
      setPerformanceLoading(false)
    }
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [productsRes, reservationsRes, usersRes, commentsRes, referralsRes] = await Promise.all([
        api.getProducts({ limit: 1000 }),
        api.getAllReservations(),
        api.getAllUsers(),
        api.getCommentStatistics().catch(() => ({ success: false })),
        api.getAllReferrals().catch(() => ({ success: false }))
      ])

      if (productsRes.success) {
        const productsList = productsRes.products || []
        setProducts(productsList)
        setStats(prev => ({
          ...prev,
          totalProducts: productsList.length,
          lowStock: productsList.filter(p => p.stock < 10).length
        }))
        console.log('Produits chargés:', productsList.length)
      }

      if (reservationsRes.success) {
        const reservationsList = reservationsRes.reservations || []
        setReservations(reservationsList)
        const today = new Date().toDateString()
        const todayRes = reservationsList.filter(r =>
          new Date(r.date).toDateString() === today
        ).length
        setStats(prev => ({
          ...prev,
          totalReservations: reservationsList.length,
          todayReservations: todayRes
        }))
      }

      console.log('📥 Réponse API utilisateurs:', usersRes)

      if (usersRes && usersRes.success) {
        const usersList = usersRes.users || []
        setUsers(usersList)
        setStats(prev => ({
          ...prev,
          totalUsers: usersList.length
        }))
        console.log('✅ Utilisateurs chargés:', usersList.length, usersList)
      } else if (Array.isArray(usersRes)) {
        // Si l'API retourne directement un tableau
        setUsers(usersRes)
        setStats(prev => ({
          ...prev,
          totalUsers: usersRes.length
        }))
        console.log('✅ Utilisateurs chargés (format tableau):', usersRes.length)
      } else {
        console.error('❌ Erreur chargement utilisateurs:', usersRes)
        console.error('Type de réponse:', typeof usersRes)
        console.error('Contenu:', JSON.stringify(usersRes, null, 2))
        // Afficher un message d'erreur à l'utilisateur
        setUsers([])
        setStats(prev => ({
          ...prev,
          totalUsers: 0
        }))
      }

      // Charger les statistiques de commentaires
      if (commentsRes && commentsRes.success) {
        setCommentStats(commentsRes.statistics)
        setComplaints(commentsRes.complaints || [])
        setPositiveComments(commentsRes.positiveComments || [])
        setProductStats(commentsRes.productStats || [])
      }

      // Charger les parrainages
      if (referralsRes && referralsRes.success) {
        setReferrals(referralsRes.referrals || [])
        setReferralStats(referralsRes.stats)
        console.log('✅ Parrainages chargés:', referralsRes.referrals?.length || 0)
      }
    } catch (error) {
      console.error('Erreur chargement données:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEditProduct = (product) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name || '',
      description: product.description || '',
      price: product.price === 0 ? '0' : (product.price || ''),
      category: (product.category || 'plats').toLowerCase(),
      image: product.image || '',
      prepTime: product.prepTime || '15 min',
      featured: product.featured || false,
      stock: product.stock === 0 ? '0' : (product.stock || 100),
      rating: product.rating || 0
    })
    setShowProductModal(true)
  }

  const handleCreateProduct = () => {
    setEditingProduct(null)
    setProductForm({
      name: '',
      description: '',
      price: '',
      category: 'plats',
      image: '',
      prepTime: '15 min',
      featured: false,
      stock: 100,
      rating: 0
    })
    setShowProductModal(true)
  }

  const handleSaveProduct = async () => {
    setLoading(true)
    try {
      const price = parseFloat(productForm.price)
      const stock = parseInt(productForm.stock)

      if (isNaN(price)) {
        alert('Le prix doit être un nombre valide')
        setLoading(false)
        return
      }

      const productData = {
        ...productForm,
        price: price,
        stock: isNaN(stock) ? 0 : stock,
        rating: parseFloat(productForm.rating) || 0,
        category: productForm.category.toLowerCase()
      }

      console.log('Produit à sauvegarder:', productData)

      if (editingProduct) {
        await api.updateProduct(editingProduct._id, productData)
      } else {
        await api.createProduct(productData)
      }

      await loadData()
      setShowProductModal(false)
      setEditingProduct(null)
    } catch (error) {
      console.error('Erreur sauvegarde produit:', error)
      alert(error.message || 'Erreur lors de la sauvegarde du produit')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) return

    setLoading(true)
    try {
      await api.deleteProduct(productId)
      await loadData()
    } catch (error) {
      console.error('Erreur suppression produit:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.')) return

    setLoading(true)
    try {
      await api.deleteUser(userId)
      await loadData()
    } catch (error) {
      console.error('Erreur suppression utilisateur:', error)
      alert(error.message || 'Erreur lors de la suppression de l\'utilisateur')
    } finally {
      setLoading(false)
    }
  }

  // Données pour les graphiques
  const categoryData = products.reduce((acc, product) => {
    if (product && product.category) {
      const category = product.category.toLowerCase().trim()
      if (category) {
        acc[category] = (acc[category] || 0) + 1
      }
    }
    return acc
  }, {})

  const chartData = Object.entries(categoryData)
    .map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value: Number(value)
    }))
    .filter(item => item.value > 0)
    .sort((a, b) => b.value - a.value)

  // Debug: afficher les données du graphique
  useEffect(() => {
    if (products.length > 0) {
      console.log('Produits:', products.length)
      console.log('Données catégories:', categoryData)
      console.log('Données graphique:', chartData)
    }
  }, [products.length])

  const monthlyReservations = reservations.reduce((acc, res) => {
    const month = new Date(res.date).toLocaleDateString('fr-FR', { month: 'short' })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {})

  const monthlyData = Object.entries(monthlyReservations).map(([month, count]) => ({
    month,
    reservations: count
  }))

  const topProducts = [...products]
    .sort((a, b) => (b.reviews || 0) - (a.reviews || 0))
    .slice(0, 5)

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredUsers = users.filter(user => {
    if (!user) return false
    const searchLower = userSearchTerm.toLowerCase()
    return (
      (user.email && user.email.toLowerCase().includes(searchLower)) ||
      (user.nom && user.nom.toLowerCase().includes(searchLower)) ||
      (user.prenom && user.prenom.toLowerCase().includes(searchLower))
    )
  })

  const statCards = [
    {
      title: 'Produits',
      value: stats.totalProducts,
      icon: <Package size={24} />,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
      change: '+12%'
    },
    {
      title: 'Réservations',
      value: stats.totalReservations,
      icon: <ShoppingBag size={24} />,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
      change: '+8%'
    },
    {
      title: 'Aujourd\'hui',
      value: stats.todayReservations,
      icon: <Calendar size={24} />,
      color: 'from-purple-500 to-indigo-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
      change: '+5%'
    },
    {
      title: 'Utilisateurs',
      value: stats.totalUsers,
      icon: <Users size={24} />,
      color: 'from-indigo-500 to-purple-600',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
      change: '+15%'
    },
    {
      title: 'Stock faible',
      value: stats.lowStock,
      icon: <AlertCircle size={24} />,
      color: 'from-red-500 to-pink-600',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
      change: '-3%'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-lg border-b border-gray-200 dark:border-gray-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <Award className="text-primary" size={32} />
                Tableau de bord Admin
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Gestion complète de votre restaurant</p>
            </div>
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
            >
              Retour au site
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <div
              key={index}
              className={`${stat.bgColor} rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg hover:shadow-xl transition-transform transform hover:scale-105`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                  {stat.icon}
                </div>
                <span className="text-sm font-semibold text-green-600 dark:text-green-400 flex items-center gap-1">
                  <ArrowUp size={14} />
                  {stat.change}
                </span>
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                {stat.value}
              </div>
              <div className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {stat.title}
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700">
            <div className="flex flex-wrap gap-2 p-4">
              {[
                { id: 'dashboard', label: 'Dashboard', icon: <Activity size={18} /> },
                { id: 'performance', label: 'Performance', icon: <BarChart3 size={18} /> },
                { id: 'chefs', label: 'Chefs & Contenus', icon: <Video size={18} /> },
                { id: 'academy', label: 'Académie', icon: <BookOpen size={18} /> },
                { id: 'tables', label: 'Tables & QR', icon: <TableIcon size={18} /> },
                { id: 'products', label: 'Produits', icon: <Package size={18} /> },
                { id: 'users', label: 'Utilisateurs', icon: <Users size={18} /> },
                { id: 'reservations', label: 'Réservations', icon: <Calendar size={18} /> },
                { id: 'comments', label: 'Commentaires', icon: <Mail size={18} /> },
                { id: 'referrals', label: 'Parrainages', icon: <Award size={18} /> },
                { id: 'deliveries', label: 'Livraisons', icon: <Truck size={18} /> },
                { id: 'companies', label: 'Entreprises', icon: <Building2 size={18} /> },
                { id: 'analytics', label: 'Analytiques', icon: <TrendingUp size={18} /> },
                { id: 'live', label: 'Live Studio (Direct)', icon: <Video size={18} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all font-semibold ${activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary to-accent text-white shadow-lg'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'dashboard' && (
              <div className="space-y-6">
                {/* Charts Row */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Category Chart */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      Produits par catégorie
                    </h3>
                    {loading ? (
                      <div className="flex items-center justify-center h-[300px]">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                      </div>
                    ) : chartData && chartData.length > 0 ? (
                      <div style={{ width: '100%', height: '300px' }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={chartData}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(value) => `${value} produit(s)`}
                              contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                padding: '8px'
                              }}
                            />
                            <Legend
                              verticalAlign="bottom"
                              height={36}
                              formatter={(value) => value}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-[300px] text-gray-500 dark:text-gray-400">
                        <Package size={64} className="mb-4 text-gray-300 dark:text-gray-600" />
                        <p className="text-lg font-medium">Aucun produit disponible</p>
                        <p className="text-sm mt-2">Créez des produits pour voir les statistiques</p>
                      </div>
                    )}
                  </div>

                  {/* Monthly Reservations */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                      Réservations mensuelles
                    </h3>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="reservations" fill="#FF6B35" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top Products */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Star className="text-yellow-500" size={24} />
                    Produits les plus populaires
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {topProducts.map((product, index) => (
                      <div
                        key={product._id}
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-600 hover:shadow-lg transition"
                      >
                        <div className="relative h-32 bg-gray-200 dark:bg-gray-700 rounded-lg mb-3 overflow-hidden">
                          {product.image ? (
                            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package size={32} className="text-gray-400" />
                            </div>
                          )}
                          <div className="absolute top-2 left-2 bg-primary text-white px-2 py-1 rounded-full text-xs font-bold">
                            #{index + 1}
                          </div>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1 truncate">
                          {product.name}
                        </h4>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <Star size={14} className="text-yellow-500 fill-yellow-500" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {product.rating || 0}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-primary">
                            {product.reviews || 0} avis
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'chefs' && (
              <ChefContentManager />
            )}

            {activeTab === 'academy' && (
              <AcademyResourcesManager />
            )}

            {activeTab === 'performance' && (
              <div className="space-y-6">
                {/* Header avec sélecteur de période */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                      <BarChart3 className="text-primary" size={32} />
                      Tableau de bord des performances
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                      Analyse complète de vos performances et recommandations d'optimisation
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Période:</label>
                    <select
                      value={performancePeriod}
                      onChange={(e) => {
                        setPerformancePeriod(e.target.value)
                        setTimeout(() => loadPerformanceData(), 100)
                      }}
                      className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                      <option value="7">7 derniers jours</option>
                      <option value="30">30 derniers jours</option>
                      <option value="90">90 derniers jours</option>
                      <option value="365">1 an</option>
                    </select>
                  </div>
                </div>

                {performanceLoading ? (
                  <div className="flex items-center justify-center h-96">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                  </div>
                ) : (
                  <>
                    {/* Cartes de statistiques principales */}
                    {performanceStats && (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <ShoppingBag size={32} className="opacity-80" />
                            <ArrowUp size={20} />
                          </div>
                          <div className="text-3xl font-bold mb-1">{performanceStats.reservations?.total || 0}</div>
                          <div className="text-blue-100 text-sm">Réservations totales</div>
                          <div className="mt-2 text-xs opacity-90">
                            Taux de confirmation: {performanceStats.reservations?.confirmationRate || 0}%
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 text-white shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <Star size={32} className="opacity-80" />
                            <TrendingUp size={20} />
                          </div>
                          <div className="text-3xl font-bold mb-1">{performanceStats.comments?.satisfactionRate || 0}%</div>
                          <div className="text-green-100 text-sm">Taux de satisfaction</div>
                          <div className="mt-2 text-xs opacity-90">
                            {performanceStats.comments?.positive || 0} avis positifs
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-2xl p-6 text-white shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <Users size={32} className="opacity-80" />
                            <Activity size={20} />
                          </div>
                          <div className="text-3xl font-bold mb-1">{performanceStats.users?.active || 0}</div>
                          <div className="text-purple-100 text-sm">Utilisateurs actifs</div>
                          <div className="mt-2 text-xs opacity-90">
                            {performanceStats.users?.total || 0} nouveaux utilisateurs
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white shadow-xl">
                          <div className="flex items-center justify-between mb-4">
                            <Package size={32} className="opacity-80" />
                            <AlertCircle size={20} />
                          </div>
                          <div className="text-3xl font-bold mb-1">{performanceStats.products?.lowStock || 0}</div>
                          <div className="text-orange-100 text-sm">Stock faible</div>
                          <div className="mt-2 text-xs opacity-90">
                            {performanceStats.products?.total || 0} produits au total
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Suivi des ventes */}
                    {salesData && (
                      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between mb-6">
                          <div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                              <TrendingUp className="text-primary" size={28} />
                              Suivi des ventes
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mt-1">
                              Évolution des réservations sur {performancePeriod} jours
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">
                              {salesData.totalReservations || 0}
                            </div>
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                              Réservations confirmées
                            </div>
                            {salesData.trend && (
                              <div className={`text-sm flex items-center gap-1 mt-1 ${salesData.trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {salesData.trend > 0 ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                                {Math.abs(salesData.trend)}%
                              </div>
                            )}
                          </div>
                        </div>
                        <ResponsiveContainer width="100%" height={350}>
                          <LineChart data={salesData.byDay || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                            <XAxis
                              dataKey="_id"
                              stroke="#6b7280"
                              tick={{ fill: '#6b7280' }}
                            />
                            <YAxis
                              stroke="#6b7280"
                              tick={{ fill: '#6b7280' }}
                            />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                                border: '1px solid #e5e7eb',
                                borderRadius: '12px',
                                padding: '12px'
                              }}
                            />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="count"
                              stroke="#FF6B35"
                              strokeWidth={3}
                              dot={{ fill: '#FF6B35', r: 4 }}
                              name="Réservations"
                            />
                            <Line
                              type="monotone"
                              dataKey="totalGuests"
                              stroke="#06FFA5"
                              strokeWidth={3}
                              dot={{ fill: '#06FFA5', r: 4 }}
                              name="Invités"
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {/* Popularité des plats */}
                    {popularityData && (
                      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                          <ChefHat className="text-primary" size={28} />
                          Popularité des plats
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Top produits par commentaires */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Top 10 par commentaires
                            </h4>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                              {popularityData.byComments?.slice(0, 10).map((product, index) => (
                                <div
                                  key={index}
                                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:shadow-md transition"
                                >
                                  <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-600">
                                    {product.productImage ? (
                                      <img src={product.productImage} alt={product.productName} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <ChefHat size={20} className="text-gray-400" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-gray-900 dark:text-white truncate">
                                      {product.productName}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                      <span className="flex items-center gap-1">
                                        <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                        {product.avgRating}
                                      </span>
                                      <span>{product.totalComments} avis</span>
                                    </div>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <div className="bg-primary text-white px-3 py-1 rounded-full text-xs font-bold">
                                      #{index + 1}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Produits les mieux notés */}
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Produits les mieux notés
                            </h4>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                              {popularityData.topRated?.slice(0, 10).map((product, index) => (
                                <div
                                  key={product._id}
                                  className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl hover:shadow-md transition"
                                >
                                  <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-600">
                                    {product.image ? (
                                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center">
                                        <ChefHat size={20} className="text-gray-400" />
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="font-semibold text-gray-900 dark:text-white truncate">
                                      {product.name}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
                                      <span className="flex items-center gap-1">
                                        <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                        {product.rating || 0}
                                      </span>
                                      <span>{product.reviews || 0} avis</span>
                                    </div>
                                  </div>
                                  <div className="flex-shrink-0">
                                    <Award className="text-yellow-500" size={24} />
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Heures de forte affluence */}
                    {peakHoursData && (
                      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                          <Clock className="text-primary" size={28} />
                          Heures de forte affluence
                        </h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Répartition par heure
                            </h4>
                            <ResponsiveContainer width="100%" height={300}>
                              <BarChart data={peakHoursData.byHour || []}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis
                                  dataKey="_id"
                                  label={{ value: 'Heure', position: 'insideBottom', offset: -5 }}
                                />
                                <YAxis label={{ value: 'Réservations', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Bar dataKey="totalReservations" fill="#FF6B35" name="Réservations" />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                          <div>
                            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              Top 3 heures de pointe
                            </h4>
                            <div className="space-y-4">
                              {peakHoursData.topPeakHours?.map((peak, index) => (
                                <div
                                  key={index}
                                  className="bg-gradient-to-r from-primary/10 to-accent/10 rounded-xl p-4 border border-primary/20"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <div className="text-2xl font-bold text-primary">
                                        {peak.hour}:00
                                      </div>
                                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                        {peak.reservations} réservations • {peak.guests} invités
                                      </div>
                                    </div>
                                    <div className="bg-primary text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                                      {index + 1}
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Analyse automatique pour optimiser le menu */}
                    {menuOptimization && (
                      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 p-6">
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                          <Lightbulb className="text-primary" size={28} />
                          Analyse automatique - Optimisation du menu
                        </h3>
                        <div className="space-y-6">
                          {menuOptimization.recommendations?.map((rec, index) => (
                            <div
                              key={index}
                              className={`rounded-xl p-6 border-2 ${rec.type === 'promote'
                                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                                : rec.type === 'review'
                                  ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
                                  : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                                }`}
                            >
                              <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-lg ${rec.type === 'promote'
                                  ? 'bg-green-500 text-white'
                                  : rec.type === 'review'
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-red-500 text-white'
                                  }`}>
                                  {rec.type === 'promote' ? (
                                    <TrendingUp size={24} />
                                  ) : rec.type === 'review' ? (
                                    <AlertCircle size={24} />
                                  ) : (
                                    <Package size={24} />
                                  )}
                                </div>
                                <div className="flex-1">
                                  <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                    {rec.title}
                                  </h4>
                                  <p className="text-gray-700 dark:text-gray-300 mb-4">
                                    {rec.message}
                                  </p>
                                  <div className="bg-white dark:bg-gray-700 rounded-lg p-4 mb-4">
                                    <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
                                      💡 Action recommandée:
                                    </p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                      {rec.action}
                                    </p>
                                  </div>
                                  {rec.products && rec.products.length > 0 && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                      {rec.products.slice(0, 6).map((product, pIndex) => (
                                        <div
                                          key={pIndex}
                                          className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-600"
                                        >
                                          <div className="flex items-center gap-2">
                                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-200 dark:bg-gray-600 flex-shrink-0">
                                              {product.productImage || product.image ? (
                                                <img
                                                  src={product.productImage || product.image}
                                                  alt={product.productName || product.name}
                                                  className="w-full h-full object-cover"
                                                />
                                              ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                  <ChefHat size={16} className="text-gray-400" />
                                                </div>
                                              )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <div className="font-semibold text-sm text-gray-900 dark:text-white truncate">
                                                {product.productName || product.name}
                                              </div>
                                              {product.avgRating && (
                                                <div className="text-xs text-gray-600 dark:text-gray-400 flex items-center gap-1">
                                                  <Star size={12} className="text-yellow-500 fill-yellow-500" />
                                                  {product.avgRating}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {activeTab === 'products' && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div className="flex-1 max-w-md">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="text"
                        placeholder="Rechercher un produit..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleCreateProduct}
                    className="bg-gradient-to-r from-primary to-accent text-white px-6 py-2 rounded-xl hover:shadow-lg transition flex items-center gap-2 font-semibold"
                  >
                    <Plus size={20} />
                    Nouveau produit
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Image</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Nom</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Catégorie</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Prix</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Stock</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map((product) => (
                        <tr
                          key={product._id}
                          className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                        >
                          <td className="py-3 px-4">
                            <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-lg overflow-hidden">
                              {product.image ? (
                                <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Package size={20} className="text-gray-400" />
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-gray-900 dark:text-white">{product.name}</div>
                            {product.featured && (
                              <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                En vedette
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-gray-600 dark:text-gray-400 capitalize">
                            {product.category}
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-bold text-primary">
                              {product.price?.toLocaleString('fr-GN')} GNF
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${product.stock < 10
                              ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                              : product.stock < 50
                                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              }`}>
                              {product.stock} unités
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleEditProduct(product)}
                                className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(product._id)}
                                className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'users' && (
              <div>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Gestion des utilisateurs</h3>
                    <button
                      onClick={loadData}
                      disabled={loading}
                      className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      <Activity size={18} className={loading ? 'animate-spin' : ''} />
                      {loading ? 'Chargement...' : 'Actualiser'}
                    </button>
                  </div>
                  <div className="flex-1 max-w-md">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                      <input
                        type="text"
                        placeholder="Rechercher un utilisateur..."
                        value={userSearchTerm}
                        onChange={(e) => setUserSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 mb-4 border border-gray-200 dark:border-gray-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Total: <span className="font-bold text-gray-900 dark:text-white">{users.length}</span> utilisateur(s)
                        {users.length === 0 && (
                          <span className="ml-2 text-xs text-red-600 dark:text-red-400">
                            (Vérifiez la console pour les détails)
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Admins: <span className="font-bold text-primary">{users.filter(u => u.role === 'admin').length}</span> |
                        Clients: <span className="font-bold text-green-600">{users.filter(u => u.role === 'user').length}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Utilisateur</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Email</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Téléphone</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Rôle</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Date d'inscription</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900 dark:text-white">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="5" className="py-8 text-center">
                            <div className="flex items-center justify-center">
                              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                              <span className="ml-3 text-gray-600 dark:text-gray-400">Chargement des utilisateurs...</span>
                            </div>
                          </td>
                        </tr>
                      ) : filteredUsers.length > 0 ? (
                        filteredUsers.map((userItem) => (
                          <tr
                            key={userItem._id || userItem.id}
                            className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition"
                          >
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-white font-bold">
                                  {userItem.prenom?.[0]}{userItem.nom?.[0]}
                                </div>
                                <div>
                                  <div className="font-semibold text-gray-900 dark:text-white">
                                    {userItem.prenom} {userItem.nom}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-gray-700 dark:text-gray-300">{userItem.email}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className="text-gray-700 dark:text-gray-300">{userItem.telephone || '-'}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${userItem.role === 'admin'
                                ? 'bg-primary/20 text-primary border border-primary/30'
                                : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                                }`}>
                                {userItem.role === 'admin' ? 'Administrateur' : 'Client'}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-gray-600 dark:text-gray-400 text-sm">
                              {userItem.createdAt
                                ? new Date(userItem.createdAt).toLocaleDateString('fr-FR', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric'
                                })
                                : 'N/A'}
                            </td>
                            <td className="py-4 px-4">
                              <div className="flex items-center gap-2">
                                {(userItem._id || userItem.id) !== (user?._id || user?.id) && (
                                  <button
                                    onClick={() => handleDeleteUser(userItem._id || userItem.id)}
                                    className="p-2 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition"
                                    title="Supprimer l'utilisateur"
                                  >
                                    <Trash2 size={18} />
                                  </button>
                                )}
                                {(userItem._id || userItem.id) === (user?._id || user?.id) && (
                                  <span className="text-xs text-gray-500 dark:text-gray-400 italic">
                                    Vous
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="5" className="py-12 text-center text-gray-500 dark:text-gray-400">
                            <Users size={48} className="mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                            <p>Aucun utilisateur trouvé</p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'reservations' && (
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Toutes les réservations</h3>
                <div className="space-y-4">
                  {reservations.map((reservation) => (
                    <div
                      key={reservation._id}
                      className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600 hover:shadow-lg transition"
                    >
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <Calendar className="text-primary" size={20} />
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {new Date(reservation.date).toLocaleDateString('fr-FR', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 mb-2">
                            <Users className="text-gray-500 dark:text-gray-400" size={18} />
                            <span className="text-gray-700 dark:text-gray-300">
                              {reservation.name} - {reservation.guests} personne(s)
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Mail className="text-gray-500 dark:text-gray-400" size={18} />
                            <span className="text-gray-700 dark:text-gray-300">{reservation.email}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${reservation.status === 'confirmed'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : reservation.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                            {reservation.status === 'confirmed' ? 'Confirmée' :
                              reservation.status === 'pending' ? 'En attente' : 'Annulée'}
                          </span>
                          <span className="text-sm text-gray-600 dark:text-gray-400">{reservation.time}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
            }

            {
              activeTab === 'tables' && (
                <TablesManagement />
              )
            }

            {
              activeTab === 'comments' && (
                <div className="space-y-6">
                  {/* Statistiques globales */}
                  {commentStats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-green-600 dark:text-green-400 font-medium">Positifs</p>
                            <p className="text-2xl font-bold text-green-700 dark:text-green-300">{commentStats.positive}</p>
                          </div>
                          <CheckCircle size={32} className="text-green-500" />
                        </div>
                      </div>
                      <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 border border-red-200 dark:border-red-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-red-600 dark:text-red-400 font-medium">Négatifs</p>
                            <p className="text-2xl font-bold text-red-700 dark:text-red-300">{commentStats.negative}</p>
                          </div>
                          <AlertCircle size={32} className="text-red-500" />
                        </div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 border border-gray-200 dark:border-gray-600">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Neutres</p>
                            <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">{commentStats.neutral}</p>
                          </div>
                          <Star size={32} className="text-gray-500" />
                        </div>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total</p>
                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{commentStats.total}</p>
                          </div>
                          <Mail size={32} className="text-blue-500" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Diagrammes */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* Diagramme en camembert - Sentiment */}
                    {commentStats && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                          Répartition des commentaires
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <PieChart>
                            <Pie
                              data={[
                                { name: 'Positifs', value: commentStats.positive, color: '#10B981' },
                                { name: 'Négatifs', value: commentStats.negative, color: '#EF4444' },
                                { name: 'Neutres', value: commentStats.neutral, color: '#6B7280' }
                              ]}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={100}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {[
                                { name: 'Positifs', value: commentStats.positive, color: '#10B981' },
                                { name: 'Négatifs', value: commentStats.negative, color: '#EF4444' },
                                { name: 'Neutres', value: commentStats.neutral, color: '#6B7280' }
                              ].map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    )}

                    {/* Diagramme en barres - Top produits avec plaintes */}
                    {productStats && productStats.length > 0 && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                          Plats avec le plus de plaintes
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                          <BarChart data={productStats.slice(0, 5).map(p => ({
                            name: p.productName?.substring(0, 15) || 'Produit',
                            plaintes: p.negativeCount,
                            positifs: p.positiveCount
                          }))}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="plaintes" fill="#EF4444" name="Plaintes" />
                            <Bar dataKey="positifs" fill="#10B981" name="Positifs" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    )}
                  </div>

                  {/* Liste des commentaires positifs */}
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl border-2 border-green-200 dark:border-green-800 shadow-lg">
                    <div className="p-6 border-b border-green-200 dark:border-green-800 bg-gradient-to-r from-green-500/10 to-emerald-500/10">
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <div className="p-2 bg-green-500 rounded-lg">
                          <CheckCircle className="text-white" size={28} />
                        </div>
                        <span>Commentaires Positifs</span>
                        <span className="ml-auto bg-green-500 text-white px-4 py-1 rounded-full text-lg font-bold">
                          {positiveComments.length}
                        </span>
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-2 flex items-center gap-2">
                        <Star className="text-yellow-500 fill-yellow-500" size={16} />
                        Commentaires avec une note de 4 étoiles ou plus - Vos clients satisfaits
                      </p>
                    </div>
                    <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
                      {loading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
                        </div>
                      ) : positiveComments.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full mb-4">
                            <Star size={40} className="text-green-500 fill-green-500" />
                          </div>
                          <p className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Aucun commentaire positif pour le moment
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Les commentaires positifs apparaîtront ici une fois que vos clients laisseront des avis
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {positiveComments.map((comment) => (
                            <div
                              key={comment._id || comment.id}
                              className="bg-white dark:bg-gray-800 rounded-xl p-5 border-2 border-green-200 dark:border-green-700 hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                            >
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3 flex-1">
                                  {comment.product?.image ? (
                                    <div className="relative">
                                      <img
                                        src={comment.product.image}
                                        alt={comment.product.name}
                                        className="w-20 h-20 object-cover rounded-xl shadow-md"
                                      />
                                      <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">
                                        ✓
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="w-20 h-20 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                                      <ChefHat className="text-white" size={32} />
                                    </div>
                                  )}
                                  <div className="flex-1 min-w-0">
                                    <p className="font-bold text-gray-900 dark:text-white text-lg mb-1 truncate">
                                      {comment.product?.name || 'Produit supprimé'}
                                    </p>
                                    <div className="flex items-center gap-2 mb-1">
                                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                        {comment.user?.prenom?.charAt(0)?.toUpperCase() || 'U'}
                                      </div>
                                      <div>
                                        <p className="font-semibold text-gray-900 dark:text-white text-sm">
                                          {comment.user?.prenom} {comment.user?.nom || 'Utilisateur'}
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                          {new Date(comment.createdAt).toLocaleDateString('fr-FR', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric'
                                          })}
                                        </p>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end gap-1">
                                  <div className="flex items-center gap-1 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <Star
                                        key={star}
                                        size={18}
                                        className={
                                          star <= comment.rating
                                            ? 'text-yellow-500 fill-yellow-500'
                                            : 'text-gray-300 dark:text-gray-600'
                                        }
                                      />
                                    ))}
                                  </div>
                                  <span className="text-xs font-bold text-green-600 dark:text-green-400">
                                    {comment.rating}/5
                                  </span>
                                </div>
                              </div>
                              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-700">
                                <p className="text-gray-800 dark:text-gray-200 leading-relaxed italic">
                                  "{comment.content}"
                                </p>
                              </div>
                              {comment.product?.category && (
                                <div className="mt-3 flex items-center gap-2">
                                  <span className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-full">
                                    {comment.product.category}
                                  </span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Liste des plaintes */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <AlertCircle className="text-red-500" size={24} />
                        Plaintes négatives ({complaints.length})
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Commentaires avec une note de 2 étoiles ou moins
                      </p>
                    </div>
                    <div className="p-6 space-y-4 max-h-[600px] overflow-y-auto">
                      {loading ? (
                        <div className="text-center py-8">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                        </div>
                      ) : complaints.length === 0 ? (
                        <div className="text-center py-8">
                          <CheckCircle size={48} className="mx-auto text-green-500 mb-4" />
                          <p className="text-gray-500 dark:text-gray-400">Aucune plainte pour le moment !</p>
                        </div>
                      ) : (
                        complaints.map((complaint) => (
                          <div
                            key={complaint._id || complaint.id}
                            className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-xl p-4"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                {complaint.product?.image && (
                                  <img
                                    src={complaint.product.image}
                                    alt={complaint.product.name}
                                    className="w-16 h-16 object-cover rounded-lg"
                                  />
                                )}
                                <div>
                                  <p className="font-semibold text-gray-900 dark:text-white">
                                    {complaint.product?.name || 'Produit supprimé'}
                                  </p>
                                  <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {complaint.user?.prenom} {complaint.user?.nom || 'Utilisateur'}
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-500">
                                    {new Date(complaint.createdAt).toLocaleDateString('fr-FR', {
                                      day: 'numeric',
                                      month: 'long',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    })}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    size={16}
                                    className={
                                      star <= complaint.rating
                                        ? 'text-red-500 fill-red-500'
                                        : 'text-gray-300'
                                    }
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                              {complaint.content}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Statistiques par produit */}
                  {productStats && productStats.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                          Statistiques par plat
                        </h3>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead className="bg-gray-50 dark:bg-gray-700">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Plat
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Total
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Positifs
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Négatifs
                              </th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                Note moyenne
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {productStats.map((stat, index) => (
                              <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-3">
                                    {stat.productImage && (
                                      <img
                                        src={stat.productImage}
                                        alt={stat.productName}
                                        className="w-10 h-10 object-cover rounded"
                                      />
                                    )}
                                    <span className="font-medium text-gray-900 dark:text-white">
                                      {stat.productName}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-gray-700 dark:text-gray-300">
                                  {stat.totalComments}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-green-600 dark:text-green-400 font-semibold">
                                  {stat.positiveCount}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-red-600 dark:text-red-400 font-semibold">
                                  {stat.negativeCount}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center gap-1">
                                    <Star size={16} className="text-yellow-400 fill-yellow-400" />
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">
                                      {stat.avgRating.toFixed(1)}
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )
            }

            {
              activeTab === 'deliveries' && (
                <DeliveryManagement />
              )
            }

            {
              activeTab === 'companies' && (
                <CompanyManagement />
              )
            }

            {
              activeTab === 'referrals' && (
                <div className="space-y-6">
                  {/* Statistiques des parrainages */}
                  {referralStats && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total parrainages</p>
                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{referralStats.total}</p>
                          </div>
                          <Users size={32} className="text-blue-500" />
                        </div>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 border border-yellow-200 dark:border-yellow-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-yellow-600 dark:text-yellow-400 font-medium">En attente</p>
                            <p className="text-2xl font-bold text-yellow-700 dark:text-yellow-300">{referralStats.pending}</p>
                          </div>
                          <Clock size={32} className="text-yellow-500" />
                        </div>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-green-600 dark:text-green-400 font-medium">Complétés</p>
                            <p className="text-2xl font-bold text-green-700 dark:text-green-300">{referralStats.completed}</p>
                          </div>
                          <CheckCircle size={32} className="text-green-500" />
                        </div>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">Points attribués</p>
                            <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">{referralStats.totalPointsGiven}</p>
                          </div>
                          <Award size={32} className="text-purple-500" />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Liste des parrainages */}
                  <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Award className="text-primary" size={24} />
                        Liste des parrainages
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Suivi de tous les parrainages et récompenses attribuées
                      </p>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <thead className="bg-gray-50 dark:bg-gray-700">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Parrain
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Filleul
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Code
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Statut
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Points Parrain
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Points Filleul
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                              Date
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                          {loading ? (
                            <tr>
                              <td colSpan="7" className="px-6 py-8 text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                              </td>
                            </tr>
                          ) : referrals.length === 0 ? (
                            <tr>
                              <td colSpan="7" className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                                <Award size={48} className="mx-auto mb-4 text-gray-400" />
                                <p>Aucun parrainage enregistré pour le moment</p>
                              </td>
                            </tr>
                          ) : (
                            referrals.map((referral) => (
                              <tr key={referral._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                      <Users className="text-primary" size={20} />
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        {referral.referrer?.prenom} {referral.referrer?.nom}
                                      </div>
                                      <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {referral.referrer?.email}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-accent/10 flex items-center justify-center">
                                      <Users className="text-accent" size={20} />
                                    </div>
                                    <div className="ml-4">
                                      <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        {referral.referred?.prenom} {referral.referred?.nom}
                                      </div>
                                      <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {referral.referred?.email}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-primary/10 text-primary font-mono">
                                    {referral.referralCode}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {referral.status === 'pending' && (
                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400">
                                      <Clock size={12} className="mr-1" />
                                      En attente
                                    </span>
                                  )}
                                  {referral.status === 'completed' && (
                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">
                                      <CheckCircle size={12} className="mr-1" />
                                      Complété
                                    </span>
                                  )}
                                  {referral.status === 'rewarded' && (
                                    <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                                      <Award size={12} className="mr-1" />
                                      Récompensé
                                    </span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {referral.referrerReward.points > 0 ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-bold text-green-600 dark:text-green-400">
                                        +{referral.referrerReward.points}
                                      </span>
                                      <Coins className="text-yellow-500" size={16} />
                                      {referral.referrerReward.rewardedAt && (
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                          {new Date(referral.referrerReward.rewardedAt).toLocaleDateString('fr-FR')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-sm text-gray-400">-</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {referral.referredReward.points > 0 ? (
                                    <div className="flex items-center gap-2">
                                      <span className="text-sm font-bold text-green-600 dark:text-green-400">
                                        +{referral.referredReward.points}
                                      </span>
                                      <Coins className="text-yellow-500" size={16} />
                                      {referral.referredReward.rewardedAt && (
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                          {new Date(referral.referredReward.rewardedAt).toLocaleDateString('fr-FR')}
                                        </span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-sm text-gray-400">-</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                  {new Date(referral.createdAt).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                  })}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Détails des récompenses */}
                  {referralStats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-xl p-6 border-2 border-green-200 dark:border-green-800">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Award className="text-green-600 dark:text-green-400" size={24} />
                          Points Parrains
                        </h4>
                        <p className="text-3xl font-bold text-green-700 dark:text-green-300 mb-2">
                          {referralStats.totalReferrerPoints} points
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Total des points attribués aux parrains ({referralStats.completed} parrainages complétés × 500 points)
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-6 border-2 border-blue-200 dark:border-blue-800">
                        <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                          <Award className="text-blue-600 dark:text-blue-400" size={24} />
                          Points Filleuls
                        </h4>
                        <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mb-2">
                          {referralStats.totalReferredPoints} points
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Total des points attribués aux filleuls ({referralStats.completed} parrainages complétés × 300 points)
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )
            }

            {
              activeTab === 'analytics' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-6 border border-gray-200 dark:border-gray-600">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Tendances des réservations</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={monthlyData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="reservations" stroke="#FF6B35" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )
            }

            {activeTab === 'live' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold dark:text-white">Studio de Direction - Live Academy</h2>
                  <div className={`px-4 py-2 rounded-full font-bold flex items-center gap-2 ${liveStatus.isLive ? 'bg-red-500/10 text-red-500 animate-pulse' : 'bg-gray-100 text-gray-500'
                    }`}>
                    <div className={`w-3 h-3 rounded-full ${liveStatus.isLive ? 'bg-red-500' : 'bg-gray-400'}`}></div>
                    {liveStatus.isLive ? 'EN DIRECT' : 'HORS LIGNE'}
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Control Panel */}
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2 dark:text-white">
                      <Settings size={20} className="text-primary" />
                      Configuration du Live
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cours concerné *</label>
                        <select
                          value={liveStatus.targetCourseId || ''}
                          onChange={(e) => setLiveStatus({ ...liveStatus, targetCourseId: parseInt(e.target.value) })}
                          className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          disabled={liveStatus.isLive}
                        >
                          <option value="">Sélectionner un cours...</option>
                          {academyData.courses.map(course => (
                            <option key={course.id} value={course.id}>{course.title}</option>
                          ))}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">Le direct sera visible uniquement pour les élèves de ce cours.</p>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Titre de la session</label>
                        <input
                          type="text"
                          value={liveStatus.title}
                          onChange={(e) => setLiveStatus({ ...liveStatus, title: e.target.value })}
                          placeholder="Ex: Masterclass Lapin Braisé"
                          className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                          disabled={liveStatus.isLive}
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description (Optionnel)</label>
                        <textarea
                          value={liveStatus.description}
                          onChange={(e) => setLiveStatus({ ...liveStatus, description: e.target.value })}
                          placeholder="Détails sur ce que les élèves vont apprendre..."
                          className="w-full p-3 rounded-xl border dark:bg-gray-700 dark:border-gray-600 dark:text-white h-24 resize-none"
                          disabled={liveStatus.isLive}
                        />
                      </div>

                      <div className="pt-4">
                        {liveStatus.isLive && (
                          <div className="mb-4 aspect-video bg-black rounded-xl overflow-hidden shadow-inner border border-red-500">
                            <iframe
                              src={`https://meet.jit.si/${liveStatus.roomId}`}
                              allow="camera; microphone; fullscreen; display-capture; autoplay"
                              className="w-full h-full"
                              title="Broadcaster View"
                            ></iframe>
                          </div>
                        )}

                        <button
                          onClick={toggleLiveStream}
                          className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] ${liveStatus.isLive
                            ? 'bg-gray-900 text-white hover:bg-black'
                            : 'bg-red-600 text-white hover:bg-red-700 shadow-lg shadow-red-500/30'
                            }`}
                        >
                          {liveStatus.isLive ? (
                            <>
                              <Video size={24} className="text-gray-400" />
                              ARRÊTER LE DIRECT
                            </>
                          ) : (
                            <>
                              <Video size={24} />
                              LANCER LE DIRECT
                            </>
                          )}
                        </button>
                        <p className="text-center text-xs text-gray-500 mt-2">
                          {liveStatus.isLive
                            ? "Le direct est en cours. Les élèves peuvent le voir dans leur Studio."
                            : "En cliquant sur Lancer, une notification sera envoyée aux élèves."}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Preview / Instructions */}
                  <div className="bg-gray-900 text-white p-6 rounded-2xl shadow-lg relative overflow-hidden group">
                    <div className="absolute inset-0 bg-[url('/images/hero-bg.jpg')] bg-cover opacity-20 group-hover:opacity-30 transition-opacity"></div>
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2 text-red-500 font-bold tracking-widest text-sm">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                          APERÇU STUDIO
                        </div>
                        <h3 className="text-2xl font-bold mb-2">{liveStatus.title || "Titre de la session..."}</h3>
                        <p className="text-gray-300 text-sm line-clamp-3">{liveStatus.description || "Aucune description définie."}</p>
                      </div>

                      <div className="mt-8 flex gap-4">
                        <div className="flex-1 bg-white/10 backdrop-blur rounded-lg p-3 text-center">
                          <div className="text-xl font-bold">{liveStatus.viewers}</div>
                          <div className="text-xs text-gray-400">SPECTATEURS</div>
                        </div>
                        <div className="flex-1 bg-white/10 backdrop-blur rounded-lg p-3 text-center">
                          <div className="text-xl font-bold">00:00:00</div>
                          <div className="text-xs text-gray-400">DURÉE</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div >
        </div >
      </div >

      {/* Product Modal */}
      {
        showProductModal && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setShowProductModal(false)}
          >
            <div
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="bg-gradient-to-r from-primary to-accent p-6 rounded-t-3xl">
                <h2 className="text-2xl font-bold text-white">
                  {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
                </h2>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Nom du produit *
                  </label>
                  <input
                    type="text"
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                    placeholder="Nom du produit"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Description
                  </label>
                  <textarea
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none resize-none"
                    placeholder="Description du produit"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Prix (GNF) *
                    </label>
                    <input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Stock
                    </label>
                    <input
                      type="number"
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                      placeholder="100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Catégorie *
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                    >
                      <option value="plats">Plats</option>
                      <option value="lapin">Lapin</option>
                      <option value="atieke">Atiéké</option>
                      <option value="nouille">Nouille</option>
                      <option value="sandwich">Sandwich</option>
                      <option value="boissons">Boissons</option>
                      <option value="desserts">Desserts</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Temps de préparation
                    </label>
                    <input
                      type="text"
                      value={productForm.prepTime}
                      onChange={(e) => setProductForm({ ...productForm, prepTime: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                      placeholder="15 min"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    URL de l'image
                  </label>
                  <input
                    type="url"
                    value={productForm.image}
                    onChange={(e) => setProductForm({ ...productForm, image: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 focus:border-primary focus:ring-2 focus:ring-primary/20 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={productForm.featured}
                    onChange={(e) => setProductForm({ ...productForm, featured: e.target.checked })}
                    className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <label htmlFor="featured" className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Produit en vedette
                  </label>
                </div>

                <div className="flex gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={handleSaveProduct}
                    disabled={loading || !productForm.name || !productForm.price}
                    className="flex-1 bg-gradient-to-r from-primary to-accent text-white px-6 py-3 rounded-xl hover:shadow-lg transition font-semibold disabled:opacity-50"
                  >
                    {loading ? 'Enregistrement...' : editingProduct ? 'Modifier' : 'Créer'}
                  </button>
                  <button
                    onClick={() => {
                      setShowProductModal(false)
                      setEditingProduct(null)
                    }}
                    className="px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition font-semibold"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
      }
    </div >
  )
}
