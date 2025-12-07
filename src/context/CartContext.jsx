import React, { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([])

  useEffect(() => {
    // Charger le panier depuis localStorage au montage
    try {
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart)
        // Vérifier que c'est bien un tableau
        if (Array.isArray(parsedCart)) {
          setItems(parsedCart)
        }
      }
    } catch (error) {
      console.error('Erreur lors du chargement du panier:', error)
      // En cas d'erreur, on vide le localStorage et on recommence avec un panier vide
      localStorage.removeItem('cart')
    }
  }, [])

  useEffect(() => {
    // Sauvegarder le panier dans localStorage uniquement si les données sont valides
    try {
      if (Array.isArray(items)) {
        localStorage.setItem('cart', JSON.stringify(items))
      }
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du panier:', error)
    }
  }, [items])

  const addItem = (product, quantity = 1) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === product.id)
      if (existingItem) {
        return prevItems.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      // S'assurer que le produit a toutes les propriétés nécessaires
      const cartItem = {
        id: product.id,
        name: product.name || product.title || 'Produit',
        price: product.price || 0,
        image: product.image || '/placeholder.jpg',
        description: product.description || '',
        quantity: quantity,
        category: product.category || 'default'
      }
      return [...prevItems, cartItem]
    })
  }

  const removeItem = (productId) => {
    setItems(prevItems => prevItems.filter(item => item.id !== productId))
  }

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    setItems(prevItems =>
      prevItems.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    )
  }

  const clearCart = () => {
    setItems([])
  }

  const getTotalPrice = () => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const getTotalItems = () => {
    return items.reduce((total, item) => total + item.quantity, 0)
  }

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getTotalPrice,
        getTotalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
