import React, { useState, useRef, useEffect } from 'react'
import { User, Mail, Phone, MapPin, Calendar, Camera, Edit2, Save, X, ShoppingBag, Heart, Clock, Settings, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useFavorite } from '../context/FavoriteContext'
import '../styles/animations.css'

export default function Profile() {
  const { user, updateUser } = useAuth()
  const { getTotalItems } = useCart()
  const { getFavoriteCount } = useFavorite()
  const fileInputRef = useRef(null)
  
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('dashboard')
  const [profileImage, setProfileImage] = useState(user?.profileImage || null)
  const [formData, setFormData] = useState({
    nom: user?.nom || '',
    prenom: user?.prenom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    adresse: user?.adresse || '',
    dateNaissance: user?.dateNaissance || ''
  })

  useEffect(() => {
    setFormData({
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      adresse: user?.adresse || '',
      dateNaissance: user?.dateNaissance || ''
    })
    setProfileImage(user?.profileImage || null)
  }, [user])

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setProfileImage(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSave = () => {
    const updatedUser = {
      ...user,
      ...formData,
      profileImage
    }
    updateUser(updatedUser)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setFormData({
      nom: user?.nom || '',
      prenom: user?.prenom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      adresse: user?.adresse || '',
      dateNaissance: user?.dateNaissance || ''
    })
    setProfileImage(user?.profileImage || null)
    setIsEditing(false)
  }

  const stats = [
    {
      label: 'Commandes',
      value: '12',
      icon: <ShoppingBag size={24} />,
      color: 'bg-blue-500'
    },
    {
      label: 'Favoris',
      value: getFavoriteCount(),
      icon: <Heart size={24} />,
      color: 'bg-red-500'
    },
    {
      label: 'Articles au panier',
      value: getTotalItems(),
      icon: <ShoppingBag size={24} />,
      color: 'bg-green-500'
    },
    {
      label: 'Membre depuis',
      value: user?.dateInscription ? new Date(user.dateInscription).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' }) : 'Jan 2024',
      icon: <Calendar size={24} />,
      color: 'bg-purple-500'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Tableau de bord vertical */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Tableau de bord</h3>
              <div className="space-y-4">
                {stats.map((stat, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div className={`w-10 h-10 ${stat.color} rounded-full flex items-center justify-center text-white flex-shrink-0`}>
                      {stat.icon}
                    </div>
                    <div className="flex-1">
                      <div className="text-lg font-bold text-gray-800">{stat.value}</div>
                      <div className="text-sm text-gray-600">{stat.label}</div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Logout Button */}
              <button
                onClick={() => {
                  // Handle logout
                  window.location.href = '/'
                }}
                className="w-full mt-6 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition flex items-center justify-center space-x-2"
              >
                <LogOut size={20} />
                <span>Se déconnecter</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Header with Profile Image */}
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
              <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
                {/* Profile Image - Right side center */}
                <div className="relative order-2 md:order-1">
                  <div className="w-40 h-40 rounded-full overflow-hidden bg-gray-200 mx-auto">
                    {profileImage ? (
                      <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary text-white">
                        <User size={64} />
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 bg-primary text-white p-3 rounded-full hover:bg-orange-600 transition shadow-lg"
                  >
                    <Camera size={20} />
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {/* User Info */}
                <div className="flex-1 text-center md:text-left order-1 md:order-2">
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">
                    {user?.prenom} {user?.nom}
                  </h1>
                  <p className="text-gray-600 mb-4">{user?.email}</p>
                  <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-semibold">
                      Client VIP
                    </span>
                    <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                      Actif
                    </span>
                  </div>
                </div>

                {/* Edit Button */}
                <div className="order-3">
                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition flex items-center space-x-2"
                  >
                    {isEditing ? <X size={20} /> : <Edit2 size={20} />}
                    <span>{isEditing ? 'Annuler' : 'Modifier'}</span>
                  </button>
                </div>
              </div>
            </div>

        {/* Tabs */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex flex-wrap gap-4 mb-6">
                {[
                  { id: 'info', label: 'Informations', icon: <User size={20} /> },
                  { id: 'orders', label: 'Commandes', icon: <ShoppingBag size={20} /> },
                  { id: 'favorites', label: 'Favoris', icon: <Heart size={20} /> }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${
                      activeTab === tab.id
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>

              {/* Tab Content */}

          {activeTab === 'info' && (
            <div className="max-w-2xl">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Informations personnelles</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                  <input
                    type="text"
                    name="prenom"
                    value={formData.prenom}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                  <input
                    type="text"
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                  <input
                    type="date"
                    name="dateNaissance"
                    value={formData.dateNaissance}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      isEditing ? 'border-gray-300 focus:border-primary' : 'border-gray-200 bg-gray-50'
                    } focus:outline-none focus:ring-2 focus:ring-primary/20`}
                  />
                </div>
              </div>

              {isEditing && (
                <div className="flex gap-4 mt-6">
                  <button
                    onClick={handleSave}
                    className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition flex items-center space-x-2"
                  >
                    <Save size={20} />
                    <span>Enregistrer</span>
                  </button>
                  <button
                    onClick={handleCancel}
                    className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition flex items-center space-x-2"
                  >
                    <X size={20} />
                    <span>Annuler</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-6">Historique des commandes</h3>
              <div className="text-center py-12 text-gray-500">
                <ShoppingBag size={48} className="mx-auto mb-4 text-gray-300" />
                <p>Aucune commande pour le moment</p>
              </div>
            </div>
          )}

          {activeTab === 'favorites' && (
            <div>
              <h3 className="text-xl font-bold text-gray-800 mb-6">Mes favoris</h3>
              <div className="text-center py-12 text-gray-500">
                <Heart size={48} className="mx-auto mb-4 text-gray-300" />
                <p>Aucun favori pour le moment</p>
              </div>
            </div>
          )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
