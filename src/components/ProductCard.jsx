import React from 'react'
import { Link } from 'react-router-dom'
import { ShoppingCart, Star } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function ProductCard({ product }) {
  const { addItem } = useCart()

  const handleAddToCart = (e) => {
    e.preventDefault()
    addItem(product, 1)
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition overflow-hidden group">
      {/* Image */}
      <Link to={`/product/${product.id}`}>
        <div className="relative overflow-hidden bg-gray-200 h-48">
          <img
            src={product.image || '/placeholder.jpg'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
          />
          <div className="absolute top-2 right-2 bg-primary text-white px-3 py-1 rounded-full text-sm font-semibold">
            {product.category}
          </div>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-bold text-lg text-gray-800 hover:text-primary transition mb-2">
            {product.name}
          </h3>
        </Link>

        {/* Rating */}
        <div className="flex items-center space-x-1 mb-2">
          {[...Array(5)].map((_, i) => (
            <Star
              key={i}
              size={16}
              className={i < 4 ? 'fill-accent text-accent' : 'text-gray-300'}
            />
          ))}
          <span className="text-sm text-gray-600 ml-2">(24)</span>
        </div>

        {/* Price */}
        <p className="text-2xl font-bold text-primary mb-4">
          {product.price.toLocaleString('fr-GN')} GNF
        </p>

        {/* Actions */}
        <div className="flex gap-2">
          <Link
            to={`/product/${product.id}`}
            className="flex-1 bg-secondary text-white py-2 rounded-lg hover:bg-blue-700 transition text-center font-semibold"
          >
            Détails
          </Link>
          <button
            onClick={handleAddToCart}
            className="flex-1 bg-primary text-white py-2 rounded-lg hover:bg-orange-600 transition flex items-center justify-center space-x-2"
          >
            <ShoppingCart size={18} />
            <span>Ajouter</span>
          </button>
        </div>
      </div>
    </div>
  )
}
