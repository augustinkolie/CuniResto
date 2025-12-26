import express from 'express'
import mongoose from 'mongoose'
import Table from '../models/Table.js'
import TableOrder from '../models/TableOrder.js'
import Product from '../models/Product.js'
import { authenticate } from '../middleware/auth.js'
import { awardPointsForOrder, calculateCashback } from './loyalty.js'

const router = express.Router()

// Middleware pour vérifier le rôle admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Admin uniquement.'
    })
  }
  next()
}

// Générer un code QR unique pour une table
const generateQRCode = (tableNumber) => {
  return `T${tableNumber}-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

// Obtenir toutes les tables (Admin uniquement)
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const tables = await Table.find({})
      .populate('currentOrder')
      .sort({ tableNumber: 1 })
    
    res.json({
      success: true,
      tables
    })
  } catch (error) {
    console.error('Erreur récupération tables:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des tables'
    })
  }
})

// Créer une nouvelle table (Admin uniquement)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { tableNumber, capacity, location } = req.body
    
    if (!tableNumber) {
      return res.status(400).json({
        success: false,
        message: 'Numéro de table requis'
      })
    }

    // Vérifier si la table existe déjà
    const existingTable = await Table.findOne({ tableNumber })
    if (existingTable) {
      return res.status(400).json({
        success: false,
        message: 'Cette table existe déjà'
      })
    }

    const qrCode = generateQRCode(tableNumber)
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const qrCodeUrl = `${baseUrl}/table/${qrCode}`

    const table = new Table({
      tableNumber,
      qrCode,
      qrCodeUrl,
      capacity: capacity || 4,
      location: location || 'indoor'
    })

    await table.save()

    res.status(201).json({
      success: true,
      message: 'Table créée avec succès',
      table
    })
  } catch (error) {
    console.error('Erreur création table:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la table'
    })
  }
})

// Générer/Regénérer QR Code pour une table (Admin uniquement)
router.post('/:id/qrcode', authenticate, isAdmin, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    const qrCode = generateQRCode(table.tableNumber)
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const qrCodeUrl = `${baseUrl}/table/${qrCode}`

    table.qrCode = qrCode
    table.qrCodeUrl = qrCodeUrl
    await table.save()

    res.json({
      success: true,
      message: 'QR Code généré avec succès',
      qrCode,
      qrCodeUrl
    })
  } catch (error) {
    console.error('Erreur génération QR Code:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération du QR Code'
    })
  }
})

// Obtenir une table par QR Code (Public)
router.get('/qrcode/:qrCode', async (req, res) => {
  try {
    const table = await Table.findOne({ qrCode: req.params.qrCode })
      .populate('currentOrder')
    
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    res.json({
      success: true,
      table: {
        _id: table._id,
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        location: table.location,
        status: table.status
      }
    })
  } catch (error) {
    console.error('Erreur récupération table:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la table'
    })
  }
})

// Créer une commande depuis une table (Public)
router.post('/:qrCode/order', async (req, res) => {
  try {
    const { items, customerName, customerPhone, specialRequests } = req.body
    
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Au moins un article est requis'
      })
    }

    const table = await Table.findOne({ qrCode: req.params.qrCode })
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    // Vérifier et récupérer les produits
    const orderItems = []
    for (const item of items) {
      const product = await Product.findById(item.productId)
      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Produit ${item.productId} non trouvé`
        })
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stock insuffisant pour ${product.name}`
        })
      }

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        image: product.image,
        notes: item.notes || ''
      })
    }

    // Calculer le total
    const total = orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0)

    // Créer la commande
    const order = new TableOrder({
      table: table._id,
      tableNumber: table.tableNumber,
      items: orderItems,
      total,
      customerName: customerName || '',
      customerPhone: customerPhone || '',
      specialRequests: specialRequests || '',
      status: 'pending'
    })

    await order.save()

    // Mettre à jour la table
    table.currentOrder = order._id
    table.status = 'occupied'
    await table.save()

    // Mettre à jour les stocks
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      })
    }

    await order.populate('table', 'tableNumber location')
    await order.populate('items.product', 'name image category')

    // Attribuer des points de fidélité si l'utilisateur est connecté
    // Note: Pour les commandes depuis table, on pourrait utiliser customerPhone pour identifier l'utilisateur
    // Pour l'instant, on attribue les points si customerPhone correspond à un utilisateur
    if (customerPhone) {
      try {
        const user = await mongoose.model('User').findOne({ telephone: customerPhone })
        if (user) {
          await awardPointsForOrder(user._id, total, order._id)
        }
      } catch (pointsError) {
        console.error('Erreur attribution points:', pointsError)
        // Ne pas faire échouer la commande si l'attribution de points échoue
      }
    }

    res.status(201).json({
      success: true,
      message: 'Commande créée avec succès',
      order
    })
  } catch (error) {
    console.error('Erreur création commande table:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la commande'
    })
  }
})

// Appeler un serveur (Public)
router.post('/:qrCode/call-waiter', async (req, res) => {
  try {
    const table = await Table.findOne({ qrCode: req.params.qrCode })
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    // Mettre à jour la commande actuelle si elle existe
    if (table.currentOrder) {
      const order = await TableOrder.findById(table.currentOrder)
      if (order) {
        order.waiterCall = true
        order.waiterCallTime = new Date()
        await order.save()
      }
    }

    res.json({
      success: true,
      message: 'Appel serveur enregistré',
      tableNumber: table.tableNumber
    })
  } catch (error) {
    console.error('Erreur appel serveur:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'appel serveur'
    })
  }
})

// Obtenir les commandes d'une table (Admin uniquement)
router.get('/:id/orders', authenticate, isAdmin, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    const orders = await TableOrder.find({ table: table._id })
      .populate('items.product', 'name image category')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      orders
    })
  } catch (error) {
    console.error('Erreur récupération commandes:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes'
    })
  }
})

// Mettre à jour le statut d'une commande (Admin uniquement)
router.put('/orders/:orderId/status', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled']
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      })
    }

    const order = await TableOrder.findById(req.params.orderId)
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      })
    }

    order.status = status
    
    if (status === 'served') {
      order.servedAt = new Date()
    }
    
    if (status === 'completed') {
      order.completedAt = new Date()
      // Libérer la table
      const table = await Table.findById(order.table)
      if (table) {
        table.status = 'available'
        table.currentOrder = null
        await table.save()
      }
    }

    await order.save()
    await order.populate('table', 'tableNumber')
    await order.populate('items.product', 'name image')

    res.json({
      success: true,
      message: 'Statut de la commande mis à jour',
      order
    })
  } catch (error) {
    console.error('Erreur mise à jour statut:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut'
    })
  }
})

// Obtenir toutes les commandes avec appel serveur (Admin uniquement)
router.get('/waiter/calls', authenticate, isAdmin, async (req, res) => {
  try {
    const calls = await TableOrder.find({
      waiterCall: true,
      waiterCallTime: { $gte: new Date(Date.now() - 30 * 60 * 1000) } // Dernières 30 minutes
    })
      .populate('table', 'tableNumber location')
      .sort({ waiterCallTime: -1 })

    res.json({
      success: true,
      calls
    })
  } catch (error) {
    console.error('Erreur récupération appels:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des appels'
    })
  }
})

// Marquer un appel comme traité (Admin uniquement)
router.put('/waiter/calls/:orderId/acknowledge', authenticate, isAdmin, async (req, res) => {
  try {
    const order = await TableOrder.findById(req.params.orderId)
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      })
    }

    order.waiterCall = false
    await order.save()

    res.json({
      success: true,
      message: 'Appel traité'
    })
  } catch (error) {
    console.error('Erreur traitement appel:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du traitement de l\'appel'
    })
  }
})

// Mettre à jour le statut d'une table (Admin uniquement)
router.put('/:id/status', authenticate, isAdmin, async (req, res) => {
  try {
    const { status } = req.body
    const validStatuses = ['available', 'occupied', 'reserved', 'cleaning']
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Statut invalide'
      })
    }

    const table = await Table.findById(req.params.id)
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    table.status = status
    await table.save()

    res.json({
      success: true,
      message: 'Statut de la table mis à jour',
      table
    })
  } catch (error) {
    console.error('Erreur mise à jour statut table:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut'
    })
  }
})

// Supprimer une table (Admin uniquement)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const table = await Table.findById(req.params.id)
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table non trouvée'
      })
    }

    // Vérifier s'il y a une commande en cours
    if (table.currentOrder) {
      return res.status(400).json({
        success: false,
        message: 'Impossible de supprimer une table avec une commande en cours'
      })
    }

    await Table.deleteOne({ _id: table._id })

    res.json({
      success: true,
      message: 'Table supprimée avec succès'
    })
  } catch (error) {
    console.error('Erreur suppression table:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la table'
    })
  }
})

export default router

