import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Plus, Minus, ShoppingCart, X, CreditCard, Smartphone, Wallet } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

export default function Cart() {
  const { items, removeItem, updateQuantity, getTotalPrice, clearCart } = useCart()
  const { user } = useAuth()
  const [showCheckoutPanel, setShowCheckoutPanel] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState('')
  const [deliveryInfo, setDeliveryInfo] = useState({
    address: '',
    phone: '',
    city: '',
    instructions: '',
    tastePreferences: ''
  })

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <ShoppingCart size={64} className="mx-auto text-gray-400 mb-4" />
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          Votre panier est vide
        </h1>
        <p className="text-gray-600 mb-8">
          Commencez vos achats en explorant nos catégories
        </p>
        <Link
          to="/menu"
          className="inline-block bg-primary text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition font-bold"
        >
          Continuer les achats
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-3xl font-bold text-gray-800 mb-12">Votre Panier</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {items.map((item, index) => (
              <div
                key={item.id}
                className={`flex items-center gap-4 p-6 border-b last:border-b-0 hover:bg-gray-50 transition ${
                  index === 0 ? 'mt-8 mb-6' : 'mt-10 mb-6'
                }`}
              >
                {/* Image */}
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-lg"
                />

                {/* Details */}
                <div className="flex-1">
                  <h3 className="font-bold text-lg text-gray-800">
                    {item.name}
                  </h3>
                  <p className="text-primary font-semibold">
                    {item.price.toLocaleString('fr-GN')} GNF
                  </p>
                </div>

                {/* Quantity */}
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Minus size={18} />
                  </button>
                  <span className="px-4 py-2 font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="px-3 py-2 text-gray-600 hover:bg-gray-100"
                  >
                    <Plus size={18} />
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right">
                  <p className="font-bold text-lg text-gray-800">
                    {(item.price * item.quantity).toLocaleString('fr-GN')} GNF
                  </p>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeItem(item.id)}
                  className="text-red-600 hover:text-red-800 transition"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <button
              onClick={clearCart}
              className="text-red-600 hover:text-red-800 font-semibold transition"
            >
              Vider le panier
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-20">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              Résumé
            </h2>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-gray-600">
                <span>Sous-total</span>
                <span>{getTotalPrice().toLocaleString('fr-GN')} GNF</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Livraison</span>
                <span>Gratuite</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Taxes</span>
                <span>Incluses</span>
              </div>
            </div>

            <div className="border-t pt-4 mb-6">
              <div className="flex justify-between text-2xl font-bold text-gray-800">
                <span>Total</span>
                <span className="text-primary">
                  {getTotalPrice().toLocaleString('fr-GN')} GNF
                </span>
              </div>
            </div>

            <button
              onClick={() => setShowCheckoutPanel(true)}
              className="w-full bg-primary text-white py-3 rounded-lg hover:bg-orange-600 transition font-bold mb-3"
            >
              Passer la commande
            </button>

            <Link
              to="/menu"
              className="block w-full bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition font-bold text-center"
            >
              Continuer les achats
            </Link>
          </div>
        </div>
      </div>

      {/* Checkout Panel */}
      {showCheckoutPanel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800">Finaliser la commande</h2>
              <button
                onClick={() => setShowCheckoutPanel(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* Delivery Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Informations de livraison</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adresse complète</label>
                    <textarea
                      value={deliveryInfo.address}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, address: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      rows={3}
                      placeholder="Entrez votre adresse complète"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                      <input
                        type="tel"
                        value={deliveryInfo.phone}
                        onChange={(e) => setDeliveryInfo({...deliveryInfo, phone: e.target.value})}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="+224 XXX XXX XXX"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Ville</label>
                      <input
                        type="text"
                        value={deliveryInfo.city}
                        onChange={(e) => setDeliveryInfo({...deliveryInfo, city: e.target.value})}
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Conakry"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Instructions de livraison (optionnel)</label>
                    <textarea
                      value={deliveryInfo.instructions}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, instructions: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      rows={2}
                      placeholder="Ex: Appeler à la porte, code d'accès, etc."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Préférences de goût (optionnel)</label>
                    <textarea
                      value={deliveryInfo.tastePreferences}
                      onChange={(e) => setDeliveryInfo({...deliveryInfo, tastePreferences: e.target.value})}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                      rows={2}
                      placeholder="Ex: Moins d'épices, plus piment, sans oignons, etc."
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Méthode de paiement</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <button
                    onClick={() => setSelectedPayment('orange')}
                    className={`p-4 border-2 rounded-lg transition ${
                      selectedPayment === 'orange'
                        ? 'border-primary bg-orange-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-8 h-8 flex items-center justify-center">
                        {/* Orange Money SVG Icon */}
                        <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                          <rect width="64" height="64" rx="12" fill="#FF6600"/>
                          <path d="M16 20C16 18.8955 16.8954 18 18 18H46C47.1046 18 48 18.8955 48 20V44C48 45.1045 47.1046 46 46 46H18C16.8954 46 16 45.1045 16 44V20Z" fill="white"/>
                          <path d="M20 24H44V28H20V24Z" fill="#FF6600"/>
                          <path d="M20 32H30V36H20V32Z" fill="#FF6600"/>
                          <path d="M34 32H44V36H34V32Z" fill="#FF6600"/>
                          <path d="M20 40H28V42H20V40Z" fill="#FF6600"/>
                          <path d="M32 40H44V42H32V40Z" fill="#FF6600"/>
                          <circle cx="24" cy="26" r="2" fill="white"/>
                          <circle cx="40" cy="26" r="2" fill="white"/>
                        </svg>
                      </div>
                      <span className="font-medium">Orange Money</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedPayment('carte')}
                    className={`p-4 border-2 rounded-lg transition ${
                      selectedPayment === 'carte'
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-8 h-8 flex items-center justify-center">
                        {/* Carte Bancaire SVG Icon */}
                        <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                          <rect width="64" height="64" rx="12" fill="#1E40AF"/>
                          <rect x="8" y="18" width="48" height="28" rx="4" fill="white"/>
                          <rect x="8" y="30" width="48" height="2" fill="#1E40AF"/>
                          <rect x="12" y="36" width="16" height="4" fill="#FBBF24"/>
                          <rect x="36" y="36" width="16" height="4" fill="#FBBF24"/>
                          <circle cx="16" cy="24" r="2" fill="#1E40AF"/>
                          <circle cx="24" cy="24" r="2" fill="#1E40AF"/>
                          <circle cx="32" cy="24" r="2" fill="#1E40AF"/>
                          <circle cx="40" cy="24" r="2" fill="#1E40AF"/>
                          <circle cx="48" cy="24" r="2" fill="#1E40AF"/>
                        </svg>
                      </div>
                      <span className="font-medium">Carte bancaire</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setSelectedPayment('paypal')}
                    className={`p-4 border-2 rounded-lg transition ${
                      selectedPayment === 'paypal'
                        ? 'border-primary bg-blue-50'
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <div className="w-8 h-8 flex items-center justify-center">
                        {/* PayPal SVG Icon */}
                        <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                          <rect width="64" height="64" rx="12" fill="#003087"/>
                          <path d="M16 20H24C28 20 32 22 32 26C32 30 30 32 26 32H20L18 40H14L16 20Z" fill="white"/>
                          <path d="M20 24H24C26 24 28 25 28 27C28 29 27 30 25 30H22L20 24Z" fill="#003087"/>
                          <path d="M28 28H36C40 28 44 30 44 34C44 38 42 40 38 40H32L30 48H26L28 28Z" fill="white"/>
                          <path d="M32 32H36C38 32 40 33 40 35C40 37 39 38 37 38H34L32 32Z" fill="#003087"/>
                          <circle cx="48" cy="32" r="8" fill="#009CDE"/>
                          <path d="M45 30H51V34H45V30Z" fill="white"/>
                        </svg>
                      </div>
                      <span className="font-medium">PayPal</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Récapitulatif</h3>
                <div className="space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Sous-total</span>
                    <span>{getTotalPrice().toLocaleString('fr-GN')} GNF</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Livraison</span>
                    <span>Gratuite</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between text-xl font-bold text-gray-800">
                    <span>Total</span>
                    <span className="text-primary">{getTotalPrice().toLocaleString('fr-GN')} GNF</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <button
                  onClick={() => setShowCheckoutPanel(false)}
                  className="flex-1 bg-gray-200 text-gray-800 py-3 rounded-lg hover:bg-gray-300 transition font-bold"
                >
                  Annuler
                </button>
                <button
                  onClick={() => {
                    // Handle order submission
                    alert('Commande confirmée! Redirection vers le paiement...')
                    setShowCheckoutPanel(false)
                    clearCart()
                  }}
                  className="flex-1 bg-primary text-white py-3 rounded-lg hover:bg-orange-600 transition font-bold"
                  disabled={!selectedPayment || !deliveryInfo.address || !deliveryInfo.phone}
                >
                  Confirmer la commande
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
