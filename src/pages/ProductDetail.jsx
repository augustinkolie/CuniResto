import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, Clock, ChefHat, Sparkles, ArrowLeft, Plus, Minus, Check } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { mockProducts } from '../data/mockData'

export default function ProductDetail() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [isFavorite, setIsFavorite] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [notification, setNotification] = useState('')
  const { addItem } = useCart()

  useEffect(() => {
    setMounted(true)
    const foundProduct = mockProducts.find(p => p.id === parseInt(id))
    setProduct(foundProduct)
    window.scrollTo(0, 0)
  }, [id])

  const handleAddToCart = () => {
    if (product) {
      addItem(product, quantity)
      setNotification(`${product.name} ajouté au panier!`)
      setTimeout(() => setNotification(''), 3000)
      setQuantity(1)
    }
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <p className="text-gray-600 text-lg">Produit non trouvé</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Notification */}
      {notification && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg transform transition-all duration-300 animate-slide-in-right">
          <div className="flex items-center space-x-2">
            <Check size={20} />
            <span>{notification}</span>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Link 
          to="/menu" 
          className="inline-flex items-center text-gray-600 hover:text-primary transition-colors duration-300"
        >
          <ArrowLeft size={20} className="mr-2" />
          Retour au menu
        </Link>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          
          {/* Image Section */}
          <div className={`transform transition-all duration-1000 ${mounted ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'} h-full`}>
            {/* Main Image */}
            <div className="relative overflow-hidden rounded-xl shadow-xl group h-full">
              <div className="h-full bg-gray-100">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                />
              </div>
              
              {/* Featured Badge */}
              {product.featured && (
                <div className="absolute top-4 left-4 bg-accent text-gray-900 px-3 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1 animate-pulse">
                  <Sparkles size={12} />
                  <span>Populaire</span>
                </div>
              )}

              {/* Overlay Pattern */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>

            </div>

          {/* Info Section */}
          <div className={`space-y-8 transform transition-all duration-1000 delay-300 ${mounted ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
            
            {/* Header */}
            <div className="space-y-3">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">
                {product.name}
              </h1>
              
              {/* Rating */}
              <div className="flex items-center space-x-3">
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={20}
                      className={`${i < Math.floor(product.rating) ? 'fill-accent text-accent' : 'text-gray-300'} transition-colors duration-300`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  {product.rating} ({product.reviews} avis)
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="prose">
              <p className="text-gray-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Product Features */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2 bg-primary/10 p-3 rounded-lg">
                <Clock className="text-primary" size={20} />
                <div>
                  <p className="text-xs text-gray-600">Temps de préparation</p>
                  <p className="font-semibold text-gray-900">{product.prepTime}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 bg-accent/10 p-3 rounded-lg">
                <ChefHat className="text-accent" size={20} />
                <div>
                  <p className="text-xs text-gray-600">Catégorie</p>
                  <p className="font-semibold text-gray-900 capitalize">{product.category}</p>
                </div>
              </div>
            </div>

            {/* Price */}
            <div className="bg-gradient-to-r from-primary/5 to-accent/5 p-4 rounded-xl border border-primary/20">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-bold text-primary">
                  {product.price.toLocaleString()} GNF
                </span>
                <span className="text-sm text-gray-600">TTC</span>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="space-y-2">
              <label className="font-semibold text-gray-900">Quantité</label>
              <div className="flex items-center space-x-4">
                <div className="flex items-center border-2 border-gray-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 text-gray-600 hover:bg-gray-100 transition-colors duration-200"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="px-4 py-2 font-semibold text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 text-gray-600 hover:bg-gray-100 transition-colors duration-200"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-primary text-white py-3 px-4 rounded-lg font-semibold hover:bg-orange-600 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg"
              >
                <ShoppingCart size={20} />
                <span>Ajouter au panier</span>
              </button>
              <button
                onClick={() => setIsFavorite(!isFavorite)}
                className={`px-4 py-3 rounded-lg font-semibold transform hover:scale-105 transition-all duration-300 flex items-center justify-center ${
                  isFavorite
                    ? 'bg-red-500 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <Heart size={20} fill={isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products Section */}
      <div className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-8 transform transition-all duration-1000 delay-500 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">
              Vous pourriez aussi aimer
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Découvrez d'autres plats qui pourraient vous plaire
            </p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {mockProducts
              .filter(p => p.id !== product.id)
              .slice(0, 4)
              .map((similarProduct, index) => (
              <div 
                key={similarProduct.id} 
                className={`bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:scale-105 group ${
                  mounted ? 'animate-fade-in-up' : ''
                }`}
                style={{ 
                  animationDelay: mounted ? `${600 + index * 100}ms` : '0ms'
                }}
              >
                {/* Image */}
                <div className="h-40 bg-gray-100 relative overflow-hidden">
                  <img 
                    src={similarProduct.image} 
                    alt={similarProduct.name}
                    className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                  />
                  
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Featured Badge */}
                  {similarProduct.featured && (
                    <div className="absolute top-3 left-3 bg-accent text-gray-900 px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1">
                      <Sparkles size={10} />
                      <span>Populaire</span>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <Link
                      to={`/product/${similarProduct.id}`}
                      className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center transform translate-x-2 group-hover:translate-x-0 transition-transform duration-300"
                    >
                      <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </Link>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="font-bold text-gray-900 mb-2 text-lg group-hover:text-primary transition-colors duration-300">
                    {similarProduct.name}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{similarProduct.description}</p>
                  
                  {/* Rating */}
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="flex space-x-1">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={i < Math.floor(similarProduct.rating) ? 'fill-accent text-accent' : 'text-gray-300'}
                        />
                      ))}
                    </div>
                    <span className="text-sm text-gray-600">{similarProduct.rating}</span>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xl font-bold text-primary">{similarProduct.price.toLocaleString()} GNF</span>
                    <div className="flex items-center space-x-1 text-gray-500 text-sm">
                      <Clock size={14} />
                      <span>{similarProduct.prepTime}</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => addItem(similarProduct)}
                    className="w-full bg-primary text-white py-3 rounded-xl font-semibold hover:bg-orange-600 transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <ShoppingCart size={18} />
                    <span>Ajouter au panier</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {mockProducts.filter(p => p.id !== product.id).length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">Aucun produit similaire trouvé</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
