import express from 'express'
import Cart from '../models/Cart.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import Delivery from '../models/Delivery.js'
import { authenticate } from '../middleware/auth.js'
import { awardPointsForOrder } from './loyalty.js'
import { initiatePayment, initiateDirectPayment } from '../utils/orangeMoney.js'

const router = express.Router()

// Toutes les routes nécessitent une authentification
router.use(authenticate)

// Obtenir le panier de l'utilisateur
router.get('/', async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id })
      .populate('items.product')

    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] })
      await cart.save()
    }

    const total = await cart.getTotal()
    const itemCount = cart.getItemCount()

    res.json({
      success: true,
      cart: {
        items: cart.items,
        total,
        itemCount
      }
    })
  } catch (error) {
    console.error('Erreur récupération panier:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du panier'
    })
  }
})

// Ajouter un produit au panier
router.post('/items', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'ID produit requis'
      })
    }

    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)

    if (!isValidObjectId) {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide. Le produit doit être enregistré dans la base de données.'
      })
    }

    // Vérifier que le produit existe
    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      })
    }

    // Trouver ou créer le panier
    let cart = await Cart.findOne({ user: req.user._id })
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] })
    }

    // Vérifier si le produit est déjà dans le panier
    const existingItem = cart.items.find(
      item => item.product.toString() === productId
    )

    if (existingItem) {
      existingItem.quantity += parseInt(quantity)
    } else {
      cart.items.push({
        product: productId,
        quantity: parseInt(quantity)
      })
    }

    await cart.save()
    await cart.populate('items.product')

    const total = await cart.getTotal()
    const itemCount = cart.getItemCount()

    res.json({
      success: true,
      message: 'Produit ajouté au panier',
      cart: {
        items: cart.items,
        total,
        itemCount
      }
    })
  } catch (error) {
    console.error('Erreur ajout au panier:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'ajout au panier'
    })
  }
})

// Mettre à jour la quantité d'un article
router.put('/items/:itemId', async (req, res) => {
  try {
    const { quantity } = req.body
    const cart = await Cart.findOne({ user: req.user._id })

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Panier non trouvé'
      })
    }

    const item = cart.items.id(req.params.itemId)
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé dans le panier'
      })
    }

    if (quantity <= 0) {
      item.remove()
    } else {
      item.quantity = quantity
    }

    await cart.save()
    await cart.populate('items.product')

    const total = await cart.getTotal()
    const itemCount = cart.getItemCount()

    res.json({
      success: true,
      message: 'Panier mis à jour',
      cart: {
        items: cart.items,
        total,
        itemCount
      }
    })
  } catch (error) {
    console.error('Erreur mise à jour panier:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du panier'
    })
  }
})

// Supprimer un article du panier
router.delete('/items/:itemId', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Panier non trouvé'
      })
    }

    const item = cart.items.id(req.params.itemId)
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé dans le panier'
      })
    }

    item.remove()
    await cart.save()
    await cart.populate('items.product')

    const total = await cart.getTotal()
    const itemCount = cart.getItemCount()

    res.json({
      success: true,
      message: 'Article supprimé du panier',
      cart: {
        items: cart.items,
        total,
        itemCount
      }
    })
  } catch (error) {
    console.error('Erreur suppression article:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'article'
    })
  }
})

// Vider le panier
router.delete('/', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id })

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Panier non trouvé'
      })
    }

    cart.items = []
    await cart.save()

    res.json({
      success: true,
      message: 'Panier vidé'
    })
  } catch (error) {
    console.error('Erreur vidage panier:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du vidage du panier'
    })
  }
})

// Checkout - Créer une commande depuis le panier
router.post('/checkout', async (req, res) => {
  try {
    const { deliveryInfo, paymentMethod, paymentInfo } = req.body

    // Validation des données
    if (!deliveryInfo || !deliveryInfo.address || !deliveryInfo.phone) {
      return res.status(400).json({
        success: false,
        message: 'Les informations de livraison sont requises'
      })
    }

    if (!paymentMethod || !['orange', 'carte', 'paypal'].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: 'Méthode de paiement invalide'
      })
    }

    // Validation des informations de paiement selon la méthode
    if (paymentMethod === 'orange' && (!paymentInfo?.orangeMoney?.phoneNumber || paymentInfo.orangeMoney.phoneNumber.trim().length < 9)) {
      return res.status(400).json({
        success: false,
        message: 'Numéro Orange Money requis'
      })
    }

    if (paymentMethod === 'carte') {
      const cardNumber = paymentInfo?.carte?.cardNumber?.replace(/\s/g, '')
      if (!cardNumber || cardNumber.length !== 16) {
        return res.status(400).json({
          success: false,
          message: 'Numéro de carte invalide'
        })
      }
      if (!paymentInfo?.carte?.expiryDate || paymentInfo.carte.expiryDate.length !== 5) {
        return res.status(400).json({
          success: false,
          message: 'Date d\'expiration invalide'
        })
      }
      if (!paymentInfo?.carte?.cvv || paymentInfo.carte.cvv.length !== 3) {
        return res.status(400).json({
          success: false,
          message: 'CVV invalide'
        })
      }
      if (!paymentInfo?.carte?.cardName || paymentInfo.carte.cardName.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Nom sur la carte requis'
        })
      }
    }

    if (paymentMethod === 'paypal' && (!paymentInfo?.paypal?.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(paymentInfo.paypal.email))) {
      return res.status(400).json({
        success: false,
        message: 'Email PayPal invalide'
      })
    }

    // Récupérer les items depuis le body (panier local) ou depuis MongoDB
    let orderItems = []
    const { items: cartItems } = req.body

    if (cartItems && Array.isArray(cartItems) && cartItems.length > 0) {
      // Utiliser les items envoyés depuis le frontend (panier local)
      console.log('📦 Utilisation des items du panier local:', cartItems.length)

      for (const item of cartItems) {
        const productId = item.productId || item.id || item._id

        if (!productId) {
          return res.status(400).json({
            success: false,
            message: 'ID produit manquant dans un article du panier'
          })
        }

        // Vérifier si c'est un ObjectId valide
        const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)

        if (isValidObjectId) {
          // Chercher le produit dans MongoDB
          const product = await Product.findById(productId)

          if (!product) {
            return res.status(400).json({
              success: false,
              message: `Produit ${productId} non trouvé dans la base de données`
            })
          }

          if (product.stock < item.quantity) {
            return res.status(400).json({
              success: false,
              message: `Stock insuffisant pour ${product.name}. Stock disponible: ${product.stock}`
            })
          }

          orderItems.push({
            product: product._id,
            name: product.name,
            price: product.price,
            quantity: item.quantity,
            image: product.image
          })
        } else {
          // Si ce n'est pas un ObjectId valide (produit mock), utiliser les données fournies
          // Pour les produits mock, ne pas inclure le champ product (sera undefined, ce qui est accepté car required: false)
          orderItems.push({
            // product: non inclus pour les produits mock (optionnel dans le modèle Order)
            name: item.name || 'Produit',
            price: item.price || 0,
            quantity: item.quantity || 1,
            image: item.image || '/placeholder.jpg'
          })
        }
      }
    } else {
      // Essayer de récupérer depuis MongoDB
      const cart = await Cart.findOne({ user: req.user._id }).populate('items.product')

      if (!cart || cart.items.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Le panier est vide. Veuillez ajouter des produits au panier.'
        })
      }

      // Vérifier les stocks et préparer les items de commande
      for (const item of cart.items) {
        const product = item.product

        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Produit ${item.product} non trouvé`
          })
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Stock insuffisant pour ${product.name}. Stock disponible: ${product.stock}`
          })
        }

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          image: product.image
        })
      }
    }

    if (orderItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucun article valide dans le panier'
      })
    }

    // Calculer le total
    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

    // Préparer les informations de paiement sécurisées
    const securePaymentInfo = {}
    if (paymentMethod === 'orange') {
      securePaymentInfo.orangeMoney = {
        phoneNumber: paymentInfo.orangeMoney.phoneNumber
      }
    } else if (paymentMethod === 'carte') {
      // Ne stocker que les 4 derniers chiffres pour la sécurité
      const cardNumber = paymentInfo.carte.cardNumber.replace(/\s/g, '')
      securePaymentInfo.carte = {
        cardNumber: `****${cardNumber.slice(-4)}`, // Seulement les 4 derniers chiffres
        expiryDate: paymentInfo.carte.expiryDate,
        cardName: paymentInfo.carte.cardName
      }
    } else if (paymentMethod === 'paypal') {
      securePaymentInfo.paypal = {
        email: paymentInfo.paypal.email
      }
    }

    // Créer la commande
    const order = new Order({
      user: req.user._id,
      items: orderItems,
      total,
      deliveryInfo: {
        address: deliveryInfo.address,
        phone: deliveryInfo.phone,
        city: deliveryInfo.city || '',
        instructions: deliveryInfo.instructions || '',
        tastePreferences: deliveryInfo.tastePreferences || ''
      },
      paymentMethod,
      paymentInfo: securePaymentInfo,
      status: 'pending'
    })

    await order.save()

    // Mettre à jour les stocks (seulement pour les produits MongoDB)
    for (const item of orderItems) {
      if (item.product) {
        // Seulement mettre à jour le stock si c'est un produit MongoDB
        try {
          await Product.findByIdAndUpdate(item.product, {
            $inc: { stock: -item.quantity }
          })
        } catch (stockError) {
          console.error('Erreur mise à jour stock:', stockError)
          // Ne pas faire échouer la commande si la mise à jour du stock échoue
        }
      }
    }

    // Attribuer des points de fidélité
    try {
      await awardPointsForOrder(req.user._id, total, order._id)
    } catch (pointsError) {
      console.error('Erreur attribution points:', pointsError)
      // Ne pas faire échouer la commande si l'attribution de points échoue
    }

    // Vider le panier MongoDB si il existe
    try {
      const cart = await Cart.findOne({ user: req.user._id })
      if (cart) {
        cart.items = []
        await cart.save()
      }
    } catch (cartError) {
      console.error('Erreur vidage panier MongoDB:', cartError)
      // Ne pas faire échouer la commande si le vidage du panier échoue
    }

    await order.populate('user', 'nom prenom email telephone')
    await order.populate('items.product', 'name image category')

    // Créer automatiquement la livraison
    let delivery = null
    try {
      const deliveryMode = deliveryInfo.deliveryMode || 'standard'
      const estimatedTime = deliveryInfo.estimatedTime || (deliveryMode === 'express' ? 15 : deliveryMode === 'click_collect' ? 20 : 30)
      const deliveryFee = deliveryInfo.deliveryFee || 0

      delivery = new Delivery({
        order: order._id,
        user: req.user._id,
        deliveryMode,
        estimatedTime,
        deliveryFee,
        deliveryAddress: {
          street: deliveryInfo.address,
          city: deliveryInfo.city || '',
          postalCode: '',
          instructions: deliveryInfo.instructions || ''
        },
        status: 'pending',
        trackingHistory: [{
          status: 'pending',
          timestamp: new Date(),
          message: 'Commande créée, en attente de préparation'
        }]
      })

      await delivery.save()
      await delivery.populate('user', 'nom prenom email telephone')

      console.log(`✅ Livraison créée automatiquement pour la commande ${order._id}`)
    } catch (deliveryError) {
      console.error('Erreur création livraison automatique:', deliveryError)
      // Ne pas faire échouer la commande si la création de la livraison échoue
    }

    // --- INTEGRATION ORANGE MONEY ---
    if (paymentMethod === 'orange') {
      try {
        const orangeMoneyPhone = paymentInfo.orangeMoney.phoneNumber
        console.log(`💳 Tentative de paiement Direct Push pour: ${orangeMoneyPhone}`)

        // On tente d'abord le paiement direct (Push USSD)
        let omResponse = await initiateDirectPayment(order._id, total, orangeMoneyPhone)

        // Si le paiement direct échoue ou n'est pas supporté, on tente le WebPayment (Redirect)
        if (!omResponse.success) {
          console.log('⚠️ Échec Direct Push, repli vers WebPayment...')
          omResponse = await initiatePayment(order._id, total)
        }

        if (omResponse.success) {
          // Mettre à jour la commande avec les tokens OM
          order.paymentInfo.orangeMoney.payToken = omResponse.pay_token
          order.paymentInfo.orangeMoney.notifToken = omResponse.notif_token
          order.paymentInfo.orangeMoney.orangeMoneyStatus = 'PENDING'
          await order.save()

          return res.status(201).json({
            success: true,
            message: omResponse.payment_url ? 'Paiement Orange Money initié' : 'Message de confirmation envoyé sur votre téléphone',
            order,
            payment_url: omResponse.payment_url,
            delivery: delivery ? {
              _id: delivery._id,
              estimatedTime: delivery.estimatedTime,
              deliveryMode: delivery.deliveryMode,
              status: delivery.status
            } : null
          })
        } else {
          // Si les deux échouent, on annule la commande
          order.status = 'cancelled'
          await order.save()
          return res.status(400).json({
            success: false,
            message: omResponse.message || 'Échec de l\'initiation du paiement Orange Money'
          })
        }
      } catch (omError) {
        console.error('Erreur OM Checkout:', omError)
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de la préparation du paiement Orange Money'
        })
      }
    }
    // --------------------------------

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès',
      order,
      delivery: delivery ? {
        _id: delivery._id,
        estimatedTime: delivery.estimatedTime,
        deliveryMode: delivery.deliveryMode,
        status: delivery.status
      } : null
    })
  } catch (error) {
    console.error('Erreur checkout:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la commande'
    })
  }
})

// Obtenir les commandes de l'utilisateur
router.get('/orders', authenticate, async (req, res) => {
  try {
    console.log('📦 GET /cart/orders - User ID:', req.user._id)
    console.log('📦 User email:', req.user.email)

    const orders = await Order.find({ user: req.user._id })
      .populate('items.product', 'name image category')
      .sort({ createdAt: -1 })

    console.log(`✅ ${orders.length} commande(s) trouvée(s) pour ${req.user.email}`)
    if (orders.length > 0) {
      console.log('🔍 Sample Order DeliveryStatus:', JSON.stringify(orders[0].deliveryStatus, null, 2))
    }

    res.json({
      success: true,
      orders: orders.map(order => ({
        _id: order._id,
        items: order.items,
        total: order.total,
        deliveryInfo: order.deliveryInfo,
        paymentMethod: order.paymentMethod,
        paymentInfo: order.paymentInfo,
        status: order.status,
        deliveryStatus: order.deliveryStatus,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt
      }))
    })
  } catch (error) {
    console.error('❌ Erreur récupération commandes:', error)
    console.error('Stack:', error.stack)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    })
  }
})

export default router




