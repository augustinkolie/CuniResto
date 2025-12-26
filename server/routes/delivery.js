import express from 'express'
import Delivery from '../models/Delivery.js'
import Order from '../models/Order.js'
import { authenticate } from '../middleware/auth.js'
import { sendSMS, sendWhatsApp } from '../utils/notifications.js'

const router = express.Router()

// Calculer le temps estimé de livraison
const calculateEstimatedTime = (deliveryMode, distance = null) => {
  const baseTimes = {
    express: 15, // 15 minutes
    standard: 30, // 30 minutes
    click_collect: 20 // 20 minutes
  }

  let estimatedTime = baseTimes[deliveryMode] || 30

  // Ajuster selon la distance si disponible (1 minute par km supplémentaire)
  if (distance && distance > 5) {
    const extraMinutes = Math.ceil((distance - 5) * 1)
    estimatedTime += extraMinutes
  }

  return estimatedTime
}

// Calculer les frais de livraison
const calculateDeliveryFee = (deliveryMode, distance = null) => {
  const baseFees = {
    express: 5000, // 5000 GNF
    standard: 3000, // 3000 GNF
    click_collect: 0 // Gratuit
  }

  let fee = baseFees[deliveryMode] || 3000

  // Ajuster selon la distance si disponible
  if (distance && distance > 10) {
    const extraFee = Math.ceil((distance - 10) * 500) // 500 GNF par km supplémentaire
    fee += extraFee
  }

  return fee
}

// GET - Obtenir toutes les livraisons (admin) ou les livraisons de l'utilisateur
router.get('/', authenticate, async (req, res) => {
  try {
    let query = {}

    // Si ce n'est pas un admin, ne montrer que les livraisons de l'utilisateur
    if (req.user.role !== 'admin') {
      query.user = req.user._id
    }

    const { status, deliveryMode } = req.query
    if (status) query.status = status
    if (deliveryMode) query.deliveryMode = deliveryMode

    const deliveries = await Delivery.find(query)
      .populate('order', 'items total status deliveryStatus')
      .populate('user', 'nom prenom email telephone')
      .populate('deliveryPerson', 'nom prenom email telephone')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      deliveries
    })
  } catch (error) {
    console.error('Erreur récupération livraisons:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des livraisons'
    })
  }
})

// GET - Obtenir une livraison spécifique
router.get('/:id', authenticate, async (req, res) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('order', 'items total status')
      .populate('user', 'nom prenom email telephone')
      .populate('deliveryPerson', 'nom prenom email telephone')

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée'
      })
    }

    // Vérifier que l'utilisateur peut voir cette livraison
    if (req.user.role !== 'admin' && delivery.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }

    res.json({
      success: true,
      delivery
    })
  } catch (error) {
    console.error('Erreur récupération livraison:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la livraison'
    })
  }
})

// POST - Créer une livraison (lors de la commande)
router.post('/', authenticate, async (req, res) => {
  try {
    const {
      orderId,
      deliveryMode,
      deliveryAddress,
      scheduledTime,
      distance
    } = req.body

    // Vérifier que la commande existe
    const order = await Order.findById(orderId)
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Commande non trouvée'
      })
    }

    // Vérifier que la commande appartient à l'utilisateur
    if (order.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }

    // Calculer le temps estimé et les frais
    const estimatedTime = calculateEstimatedTime(deliveryMode, distance)
    const deliveryFee = calculateDeliveryFee(deliveryMode, distance)

    const delivery = new Delivery({
      order: orderId,
      user: order.user,
      deliveryMode: deliveryMode || 'standard',
      estimatedTime,
      deliveryFee,
      deliveryAddress,
      scheduledTime: scheduledTime ? new Date(scheduledTime) : null,
      status: 'pending',
      trackingHistory: [{
        status: 'pending',
        timestamp: new Date(),
        message: 'Commande créée, en attente de préparation'
      }]
    })

    await delivery.save()
    await delivery.populate('order', 'items total status')
    await delivery.populate('user', 'nom prenom email telephone')

    // Envoyer notification initiale
    try {
      if (req.user.telephone) {
        await sendSMS(
          req.user.telephone,
          `Votre commande #${orderId.slice(-8)} a été créée. Temps estimé: ${estimatedTime} min. Mode: ${deliveryMode}`
        )
        delivery.notifications.sms.sent = true
        delivery.notifications.sms.sentAt = new Date()
        delivery.notifications.sms.phoneNumber = req.user.telephone
        await delivery.save()
      }
    } catch (notifError) {
      console.error('Erreur envoi SMS:', notifError)
      // Ne pas faire échouer la création de la livraison
    }

    res.status(201).json({
      success: true,
      message: 'Livraison créée avec succès',
      delivery
    })
  } catch (error) {
    console.error('Erreur création livraison:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la livraison'
    })
  }
})

// PUT - Mettre à jour le statut d'une livraison
router.put('/:id/status', authenticate, async (req, res) => {
  try {
    const { status, location, message } = req.body

    const delivery = await Delivery.findById(req.params.id)
      .populate('user', 'nom prenom email telephone')

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée'
      })
    }

    // Vérifier les permissions (admin ou livreur assigné)
    if (req.user.role !== 'admin' &&
      (!delivery.deliveryPerson || delivery.deliveryPerson.toString() !== req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }

    // Ajouter un point de suivi
    await delivery.addTrackingPoint(status, location, message)

    // Mettre à jour les timestamps selon le statut
    if (status === 'picked_up') {
      delivery.pickedUpAt = new Date()
    } else if (status === 'delivered') {
      delivery.deliveredAt = new Date()
      await delivery.calculateActualTime()
    }

    await delivery.save()
    await delivery.populate('order', 'items total status')
    await delivery.populate('user', 'nom prenom email telephone')

    // Envoyer notifications selon le statut
    if (delivery.user.telephone) {
      const statusMessages = {
        preparing: 'Votre commande est en préparation',
        ready: 'Votre commande est prête',
        assigned: 'Un livreur a été assigné à votre commande',
        picked_up: 'Votre commande a été récupérée par le livreur',
        in_transit: 'Votre commande est en route',
        arrived: 'Votre livreur est arrivé',
        delivered: 'Votre commande a été livrée avec succès !'
      }

      const notificationMessage = statusMessages[status] || `Statut de votre commande: ${status}`

      try {
        // SMS
        await sendSMS(delivery.user.telephone, notificationMessage)
        delivery.notifications.sms.sent = true
        delivery.notifications.sms.sentAt = new Date()
        delivery.notifications.sms.phoneNumber = delivery.user.telephone

        // WhatsApp (si disponible)
        await sendWhatsApp(delivery.user.telephone, notificationMessage)
        delivery.notifications.whatsapp.sent = true
        delivery.notifications.whatsapp.sentAt = new Date()
        delivery.notifications.whatsapp.phoneNumber = delivery.user.telephone

        await delivery.save()
      } catch (notifError) {
        console.error('Erreur envoi notifications:', notifError)
        // Ne pas faire échouer la mise à jour
      }
    }

    res.json({
      success: true,
      message: 'Statut mis à jour avec succès',
      delivery
    })
  } catch (error) {
    console.error('Erreur mise à jour statut:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour du statut'
    })
  }
})

// PUT - Assigner un livreur
router.put('/:id/assign', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }

    // On accepte soit un ID de livreur (interne), soit des détails manuels
    const { deliveryPersonId, deliveryPersonDetails } = req.body

    const delivery = await Delivery.findById(req.params.id)
      .populate('user', 'nom prenom email telephone')

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée'
      })
    }

    // Cas 1: Assignation d'un livreur interne (User ID)
    if (deliveryPersonId) {
      delivery.deliveryPerson = deliveryPersonId
      // On met à jour aussi la commande liée pour l'affichage tracking
      // Note: Il faudrait récupérer les infos du user pour mettre à jour l'ordre, 
      // mais le tracking modal gère déjà le fallback si deliveryStatus.driver est vide 
      // en allant chercher delivery.deliveryPerson via populate (à implémenter si besoin).
      // Pour l'instant on se concentre sur le cas manuel demandé.
    }

    // Cas 2: Assignation manuelle (Nom, Tél, Véhicule)
    if (deliveryPersonDetails) {
      // Mettre à jour le statut de livraison dans la COMMANDE pour le tracking client
      await Order.findByIdAndUpdate(delivery.order, {
        $set: {
          'deliveryStatus.driver': {
            name: deliveryPersonDetails.name,
            phone: deliveryPersonDetails.phone,
            vehicle: deliveryPersonDetails.vehicle,
            avatar: deliveryPersonDetails.avatar || null // Sauvegarder l'avatar s'il existe
          }
        }
      })
    }

    delivery.status = 'assigned'
    await delivery.addTrackingPoint('assigned', null, 'Livreur assigné')

    await delivery.save()

    // Tenter de peupler si ID, sinon renvoyer tel quel
    if (delivery.deliveryPerson) {
      await delivery.populate('deliveryPerson', 'nom prenom email telephone')
    }

    // Envoyer notification au client
    if (delivery.user && delivery.user.telephone) {
      const driverName = deliveryPersonDetails ? deliveryPersonDetails.name : 'Un livreur'
      const msg = `Un livreur (${driverName}) a été assigné à votre commande.`
      sendSMS(delivery.user.telephone, msg).catch(console.error)
    }

    res.json({
      success: true,
      message: 'Livreur assigné avec succès',
      delivery
    })
  } catch (error) {
    console.error('Erreur assignation livreur:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'assignation du livreur'
    })
  }
})

// POST - Mettre à jour la position du livreur (pour le suivi en temps réel)
router.post('/:id/tracking', authenticate, async (req, res) => {
  try {
    const { lat, lng, address } = req.body

    const delivery = await Delivery.findById(req.params.id)

    if (!delivery) {
      return res.status(404).json({
        success: false,
        message: 'Livraison non trouvée'
      })
    }

    // Vérifier que c'est le livreur assigné ou un admin
    if (req.user.role !== 'admin' &&
      (!delivery.deliveryPerson || delivery.deliveryPerson.toString() !== req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }

    // Ajouter un point de suivi avec la position
    await delivery.addTrackingPoint(
      delivery.status === 'in_transit' ? 'in_transit' : delivery.status,
      { lat, lng, address },
      'Position mise à jour'
    )

    res.json({
      success: true,
      message: 'Position mise à jour',
      delivery
    })
  } catch (error) {
    console.error('Erreur mise à jour position:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la position'
    })
  }
})

// GET - Obtenir les livraisons en cours (pour le livreur)
router.get('/delivery-person/active', authenticate, async (req, res) => {
  try {
    const deliveries = await Delivery.find({
      deliveryPerson: req.user._id,
      status: { $in: ['assigned', 'picked_up', 'in_transit', 'arrived'] }
    })
      .populate('order', 'items total')
      .populate('user', 'nom prenom telephone deliveryAddress')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      deliveries
    })
  } catch (error) {
    console.error('Erreur récupération livraisons actives:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des livraisons actives'
    })
  }
})

// POST - Estimer le temps et les frais de livraison
router.post('/estimate', authenticate, async (req, res) => {
  try {
    const { deliveryMode, distance, address } = req.body

    const estimatedTime = calculateEstimatedTime(deliveryMode || 'standard', distance)
    const deliveryFee = calculateDeliveryFee(deliveryMode || 'standard', distance)

    res.json({
      success: true,
      estimate: {
        estimatedTime,
        deliveryFee,
        deliveryMode: deliveryMode || 'standard'
      }
    })
  } catch (error) {
    console.error('Erreur estimation:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'estimation'
    })
  }
})

export default router


