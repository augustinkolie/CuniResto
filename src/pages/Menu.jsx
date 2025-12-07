import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Star, ShoppingCart, Filter, ChefHat, Utensils, Coffee, Cake, Sparkles, Heart } from 'lucide-react'
import { mockProducts } from '../data/mockData'
import { useCart } from '../context/CartContext'
import { useFavorite } from '../context/FavoriteContext'
import '../styles/animations.css'

export default function Menu() {
  const { addItem } = useCart()
  const { toggleFavorite, isFavorite } = useFavorite()
  const [selectedCategory, setSelectedCategory] = useState('tous')
  const [notification, setNotification] = useState('')
  const [mounted, setMounted] = useState(false)
  const [animatingProducts, setAnimatingProducts] = useState(false)
  const [imageErrors, setImageErrors] = useState({})
  
  const categories = ['tous', 'plats', 'sandwichs', 'boissons', 'desserts']
  
  const filteredProducts = selectedCategory === 'tous' 
    ? mockProducts 
    : mockProducts.filter(product => product.category === selectedCategory)

  const categoryIcons = {
    tous: <Utensils size={20} />,
    plats: <ChefHat size={20} />,
    sandwichs: <Utensils size={20} />,
    boissons: <Coffee size={20} />,
    desserts: <Cake size={20} />
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleCategoryChange = (category) => {
    setAnimatingProducts(true)
    setTimeout(() => {
      setSelectedCategory(category)
      setAnimatingProducts(false)
    }, 300)
  }

  const handleAddToCart = (product) => {
    addItem(product)
    setNotification(`${product.name} ajouté au panier!`)
    setTimeout(() => setNotification(''), 3000)
  }

  const handleImageError = (productId) => {
    setImageErrors(prev => ({ ...prev, [productId]: true }))
  }

  const getFallbackImage = (category) => {
    const fallbacks = {
      plats: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=300&fit=crop',
      sandwichs: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=400&h=300&fit=crop',
      boissons: 'https://images.unsplash.com/photo-1600271886742-f049be45f9aa?w=400&h=300&fit=crop',
      desserts: 'https://images.unsplash.com/photo-1574296637938-59a04845b826?w=400&h=300&fit=crop'
    }
    return fallbacks[category] || fallbacks.plats
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300">
          {notification}
        </div>
      )}
      {/* Header */}
      <div className="relative bg-primary text-white py-16">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&h=600&fit=crop"
            alt="Restaurant Menu Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/70"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">Notre Menu</h1>
            <p className="text-xl text-orange-100 max-w-2xl mx-auto">
              Découvrez notre sélection de plats préparés avec passion et savoir-faire
            </p>
          </div>
        </div>
      </div>

      {/* Animated Filters */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`text-center mb-12 transform transition-all duration-1000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-full mb-4 animate-float">
            <Filter className="text-primary" size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Filtrer par catégorie</h2>
          <p className="text-gray-600">Choisissez parmi nos spécialités</p>
        </div>

        <div className="flex flex-wrap justify-center gap-4 mb-8">
          {categories.map((category, index) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`group relative px-6 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 ${
                selectedCategory === category
                  ? 'bg-primary text-white shadow-lg'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300 shadow-md hover:shadow-lg'
              }`}
              style={{ 
                animationDelay: `${index * 100}ms`,
                animation: mounted ? `fade-in-up 0.6s ease-out ${index * 100}ms forwards` : 'none'
              }}
            >
              <div className="flex items-center space-x-2">
                <span className={`transition-transform duration-300 ${
                  selectedCategory === category ? 'scale-110' : 'group-hover:scale-110'
                }`}>
                  {categoryIcons[category]}
                </span>
                <span>{category.charAt(0).toUpperCase() + category.slice(1)}</span>
              </div>
              
              {/* Animated underline for selected category */}
              {selectedCategory === category && (
                <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-secondary opacity-20 animate-pulse"></div>
              )}
              
              {/* Sparkle effect on hover */}
              <div className={`absolute -top-1 -right-1 transition-opacity duration-300 ${
                selectedCategory === category ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
              }`}>
                <Sparkles className="text-accent" size={16} />
              </div>
            </button>
          ))}
        </div>

        {/* Category info */}
        <div className={`text-center mb-8 transform transition-all duration-500 ${
          mounted ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
        }`}>
          <p className="text-gray-600">
            {selectedCategory === 'tous' 
              ? `Affichage de tous les ${filteredProducts.length} produits`
              : `${filteredProducts.length} produit${filteredProducts.length > 1 ? 's' : ''} dans cette catégorie`
            }
          </p>
        </div>
      </div>

      {/* Animated Menu Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-all duration-500 ${
          animatingProducts ? 'scale-95 opacity-0' : 'scale-100 opacity-100'
        }`}>
          {filteredProducts.map((product, index) => (
            <div 
              key={product.id} 
              className={`bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:scale-105 group ${
                !animatingProducts ? 'animate-fade-in-up' : ''
              }`}
              style={{ 
                animationDelay: !animatingProducts ? `${index * 100}ms` : '0ms'
              }}
            >
              {/* Image */}
              <div className="h-56 bg-gray-200 relative overflow-hidden rounded-t-xl group">
                <img 
                  src={imageErrors[product.id] ? getFallbackImage(product.category) : product.image} 
                  alt={product.name}
                  className="w-full h-full object-cover transition-all duration-500 group-hover:scale-110"
                  onError={() => handleImageError(product.id)}
                  loading="lazy"
                />
                
                {/* Overlay with actions */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-500 flex flex-col justify-between p-4">
                  {/* Top actions */}
                  <div className="flex justify-between items-start">
                    {/* Featured badge */}
                    {product.featured && (
                      <div className="bg-accent text-gray-900 px-3 py-1 rounded-full text-sm font-bold flex items-center space-x-1">
                        <Sparkles size={12} />
                        <span>Populaire</span>
                      </div>
                    )}
                    
                    {/* Quick actions */}
                    <div className="flex space-x-2">
                      <button
                        onClick={() => toggleFavorite(product)}
                        className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                          isFavorite(product.id) 
                            ? 'bg-red-500 text-white' 
                            : 'bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white'
                        }`}
                      >
                        <Heart size={16} className={isFavorite(product.id) ? 'fill-current' : ''} />
                      </button>
                    </div>
                  </div>
                  
                  {/* Bottom detail button */}
                  <div className="flex justify-center">
                    <Link
                      to={`/product/${product.id}`}
                      className="bg-white text-gray-900 px-6 py-3 rounded-full font-semibold flex items-center space-x-2 transform translate-y-2 group-hover:translate-y-0 transition-all duration-500 hover:bg-gray-100 shadow-lg"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      <span>Voir Détails</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-2">
                  {product.name}
                </h3>
                
                <p className="text-gray-600 mb-4 text-sm">
                  {product.description}
                </p>
                
                {/* Price and Actions */}
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold text-primary">{product.price.toLocaleString()} GNF</span>
                  
                  <button
                      onClick={() => handleAddToCart(product)}
                      className="bg-primary text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors flex items-center space-x-2"
                    >
                      <ShoppingCart size={18} />
                      <span className="text-sm font-medium">Ajouter au panier</span>
                    </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">Aucun produit trouvé dans cette catégorie</p>
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Envie de quelque chose de spécifique?</h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Contactez-nous pour des commandes personnalisées ou des événements spéciaux
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/reservation"
              className="inline-flex items-center justify-center space-x-2 bg-primary text-white px-8 py-3 rounded-lg font-bold hover:bg-orange-600 transition"
            >
              <span>Réserver une table</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center space-x-2 border border-white text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-gray-900 transition"
            >
              <span>Nous contacter</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
