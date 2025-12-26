import express from 'express'
import mongoose from 'mongoose'
import Reservation from '../models/Reservation.js'
import Product from '../models/Product.js'
import Comment from '../models/Comment.js'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Toutes les routes nécessitent une authentification admin
router.use(authenticate)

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

// Statistiques de performance globales
router.get('/performance', isAdmin, async (req, res) => {
  try {
    const { period = '30' } = req.query // 7, 30, 90, 365 jours
    const days = parseInt(period)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Statistiques de réservations
    const totalReservations = await Reservation.countDocuments({
      createdAt: { $gte: startDate }
    })
    
    const confirmedReservations = await Reservation.countDocuments({
      status: 'confirmed',
      createdAt: { $gte: startDate }
    })
    
    const cancelledReservations = await Reservation.countDocuments({
      status: 'cancelled',
      createdAt: { $gte: startDate }
    })

    // Taux de confirmation
    const confirmationRate = totalReservations > 0 
      ? ((confirmedReservations / totalReservations) * 100).toFixed(1)
      : 0

    // Statistiques de produits
    const totalProducts = await Product.countDocuments()
    const featuredProducts = await Product.countDocuments({ featured: true })
    const lowStockProducts = await Product.countDocuments({ stock: { $lt: 10 } })

    // Statistiques de commentaires
    const totalComments = await Comment.countDocuments({
      createdAt: { $gte: startDate }
    })
    const positiveComments = await Comment.countDocuments({
      sentiment: 'positive',
      createdAt: { $gte: startDate }
    })
    const negativeComments = await Comment.countDocuments({
      sentiment: 'negative',
      createdAt: { $gte: startDate }
    })

    // Taux de satisfaction
    const satisfactionRate = totalComments > 0
      ? ((positiveComments / totalComments) * 100).toFixed(1)
      : 0

    // Statistiques d'utilisateurs
    const totalUsers = await User.countDocuments({
      createdAt: { $gte: startDate }
    })
    const activeUsers = await User.countDocuments({
      lastLogin: { $gte: startDate }
    })

    res.json({
      success: true,
      period: days,
      statistics: {
        reservations: {
          total: totalReservations,
          confirmed: confirmedReservations,
          cancelled: cancelledReservations,
          confirmationRate: parseFloat(confirmationRate)
        },
        products: {
          total: totalProducts,
          featured: featuredProducts,
          lowStock: lowStockProducts
        },
        comments: {
          total: totalComments,
          positive: positiveComments,
          negative: negativeComments,
          satisfactionRate: parseFloat(satisfactionRate)
        },
        users: {
          total: totalUsers,
          active: activeUsers
        }
      }
    })
  } catch (error) {
    console.error('Erreur récupération statistiques performance:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    })
  }
})

// Suivi des ventes (basé sur les réservations)
router.get('/sales', isAdmin, async (req, res) => {
  try {
    const { period = '30' } = req.query
    const days = parseInt(period)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Réservations par jour
    const reservationsByDay = await Reservation.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 },
          totalGuests: { $sum: '$guests' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ])

    // Réservations par catégorie (si on a des données de produits dans les réservations)
    const reservationsByCategory = await Reservation.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$date',
          count: { $sum: 1 }
        }
      }
    ])

    // Tendance des réservations
    const trend = reservationsByDay.length > 1
      ? ((reservationsByDay[reservationsByDay.length - 1].count - reservationsByDay[0].count) / reservationsByDay[0].count * 100).toFixed(1)
      : 0

    res.json({
      success: true,
      period: days,
      sales: {
        byDay: reservationsByDay,
        trend: parseFloat(trend),
        totalReservations: reservationsByDay.reduce((sum, day) => sum + day.count, 0),
        totalGuests: reservationsByDay.reduce((sum, day) => sum + day.totalGuests, 0)
      }
    })
  } catch (error) {
    console.error('Erreur récupération ventes:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des ventes'
    })
  }
})

// Popularité des plats
router.get('/popularity', isAdmin, async (req, res) => {
  try {
    // Top produits par commentaires
    const popularByComments = await Comment.aggregate([
      {
        $group: {
          _id: '$product',
          totalComments: { $sum: 1 },
          avgRating: { $avg: '$rating' },
          positiveComments: { $sum: { $cond: [{ $eq: ['$sentiment', 'positive'] }, 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $project: {
          productName: '$product.name',
          productImage: '$product.image',
          productCategory: '$product.category',
          totalComments: 1,
          avgRating: { $round: ['$avgRating', 1] },
          positiveComments: 1,
          popularityScore: {
            $add: [
              { $multiply: ['$totalComments', 0.4] },
              { $multiply: ['$avgRating', 10] },
              { $multiply: ['$positiveComments', 0.6] }
            ]
          }
        }
      },
      {
        $sort: { popularityScore: -1 }
      },
      {
        $limit: 10
      }
    ])

    // Top produits par stock (les plus vendus)
    const popularByStock = await Product.find({})
      .sort({ stock: 1, rating: -1 })
      .limit(10)
      .select('name image category rating reviews stock')

    // Produits les mieux notés
    const topRated = await Product.find({ reviews: { $gt: 0 } })
      .sort({ rating: -1, reviews: -1 })
      .limit(10)
      .select('name image category rating reviews')

    res.json({
      success: true,
      popularity: {
        byComments: popularByComments,
        byStock: popularByStock,
        topRated: topRated
      }
    })
  } catch (error) {
    console.error('Erreur récupération popularité:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de la popularité'
    })
  }
})

// Heures de forte affluence
router.get('/peak-hours', isAdmin, async (req, res) => {
  try {
    const { period = '30' } = req.query
    const days = parseInt(period)
    const startDate = new Date()
    startDate.setDate(startDate.getDate() - days)

    // Réservations par heure
    const reservationsByHour = await Reservation.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            hour: { $hour: '$time' },
            dayOfWeek: { $dayOfWeek: '$date' }
          },
          count: { $sum: 1 },
          totalGuests: { $sum: '$guests' }
        }
      },
      {
        $group: {
          _id: '$_id.hour',
          totalReservations: { $sum: '$count' },
          totalGuests: { $sum: '$totalGuests' },
          avgGuests: { $avg: '$totalGuests' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ])

    // Réservations par jour de la semaine
    const reservationsByDayOfWeek = await Reservation.aggregate([
      {
        $match: {
          status: 'confirmed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: '$date' },
          count: { $sum: 1 },
          totalGuests: { $sum: '$guests' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ])

    // Trouver les heures de pointe
    const peakHours = reservationsByHour
      .sort((a, b) => b.totalReservations - a.totalReservations)
      .slice(0, 3)
      .map(h => ({
        hour: h._id,
        reservations: h.totalReservations,
        guests: h.totalGuests
      }))

    res.json({
      success: true,
      period: days,
      peakHours: {
        byHour: reservationsByHour,
        byDayOfWeek: reservationsByDayOfWeek,
        topPeakHours: peakHours
      }
    })
  } catch (error) {
    console.error('Erreur récupération heures de pointe:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des heures de pointe'
    })
  }
})

// Analyse automatique pour optimiser le menu
router.get('/menu-optimization', isAdmin, async (req, res) => {
  try {
    // Produits avec peu de commentaires mais bon rating
    const underratedProducts = await Product.aggregate([
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'product',
          as: 'comments'
        }
      },
      {
        $project: {
          name: 1,
          category: 1,
          image: 1,
          rating: 1,
          reviews: 1,
          stock: 1,
          commentCount: { $size: '$comments' },
          avgCommentRating: { $avg: '$comments.rating' }
        }
      },
      {
        $match: {
          rating: { $gte: 4 },
          reviews: { $lt: 5 }
        }
      },
      {
        $sort: { rating: -1 }
      },
      {
        $limit: 5
      }
    ])

    // Produits avec beaucoup de commentaires négatifs
    const problematicProducts = await Comment.aggregate([
      {
        $group: {
          _id: '$product',
          negativeCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'negative'] }, 1, 0] } },
          totalComments: { $sum: 1 },
          avgRating: { $avg: '$rating' }
        }
      },
      {
        $match: {
          negativeCount: { $gte: 3 },
          avgRating: { $lt: 3 }
        }
      },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      {
        $unwind: '$product'
      },
      {
        $project: {
          productName: '$product.name',
          productImage: '$product.image',
          productCategory: '$product.category',
          negativeCount: 1,
          totalComments: 1,
          avgRating: { $round: ['$avgRating', 1] }
        }
      },
      {
        $sort: { negativeCount: -1 }
      }
    ])

    // Produits en rupture de stock fréquente
    const lowStockProducts = await Product.find({
      stock: { $lt: 10 }
    })
      .sort({ stock: 1 })
      .limit(10)
      .select('name category image stock rating')

    // Recommandations
    const recommendations = []

    if (underratedProducts.length > 0) {
      recommendations.push({
        type: 'promote',
        title: 'Produits sous-estimés',
        message: `${underratedProducts.length} produit(s) avec un bon rating mais peu de visibilité`,
        products: underratedProducts,
        action: 'Mettre en avant ces produits pour augmenter leur visibilité'
      })
    }

    if (problematicProducts.length > 0) {
      recommendations.push({
        type: 'review',
        title: 'Produits à améliorer',
        message: `${problematicProducts.length} produit(s) avec plusieurs commentaires négatifs`,
        products: problematicProducts,
        action: 'Réviser la qualité ou la préparation de ces plats'
      })
    }

    if (lowStockProducts.length > 0) {
      recommendations.push({
        type: 'restock',
        title: 'Stock faible',
        message: `${lowStockProducts.length} produit(s) avec un stock inférieur à 10`,
        products: lowStockProducts,
        action: 'Réapprovisionner ces produits rapidement'
      })
    }

    res.json({
      success: true,
      optimization: {
        underratedProducts,
        problematicProducts,
        lowStockProducts,
        recommendations
      }
    })
  } catch (error) {
    console.error('Erreur analyse optimisation menu:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'analyse d\'optimisation'
    })
  }
})

export default router


