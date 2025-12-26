import express from 'express'
import mongoose from 'mongoose'
import Comment from '../models/Comment.js'
import Product from '../models/Product.js'
import Notification from '../models/Notification.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Obtenir les commentaires d'un produit
router.get('/product/:productId', async (req, res) => {
  try {
    const productId = req.params.productId

    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)

    if (!isValidObjectId) {
      // Si ce n'est pas un ObjectId valide, chercher le produit par nom si on a le nom dans la query
      // Sinon retourner une liste vide
      const productName = req.query.productName

      if (productName) {
        // Chercher le produit par nom
        const product = await Product.findOne({
          name: { $regex: new RegExp(productName, 'i') }
        })

        if (product) {
          // Récupérer les commentaires pour ce produit
          const comments = await Comment.find({ product: product._id })
            .populate('user', 'nom prenom email profileImage')
            .populate('likes', 'nom prenom email')
            .populate('replies.user', 'nom prenom email profileImage')
            .sort({ createdAt: -1 })

          return res.json({
            success: true,
            comments
          })
        }
      }

      // Si pas de nom ou produit non trouvé, retourner une liste vide
      return res.json({
        success: true,
        comments: []
      })
    }

    // Si c'est un ObjectId valide, chercher directement
    const comments = await Comment.find({ product: productId })
      .populate('user', 'nom prenom email profileImage')
      .populate('likes', 'nom prenom email')
      .populate('replies.user', 'nom prenom email profileImage')
      .sort({ createdAt: -1 })

    res.json({
      success: true,
      comments
    })
  } catch (error) {
    console.error('Erreur récupération commentaires:', error)

    // Gérer spécifiquement l'erreur de conversion ObjectId
    if (error.name === 'CastError' && (error.path === 'product' || error.path === '_id')) {
      return res.json({
        success: true,
        comments: []
      })
    }

    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commentaires'
    })
  }
})

// Ajouter un commentaire (nécessite authentification)
router.post('/product/:productId', authenticate, async (req, res) => {
  try {
    const { content, rating } = req.body

    if (!content || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Contenu et note sont requis'
      })
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'La note doit être entre 1 et 5'
      })
    }

    // Vérifier que le produit existe
    let product = null
    const productId = req.params.productId

    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)

    if (isValidObjectId) {
      // Chercher par ObjectId
      product = await Product.findById(productId)
    } else {
      // Si ce n'est pas un ObjectId valide, c'est probablement un ID numérique (mock)
      // Chercher le produit par nom ou créer un nouveau produit
      try {
        const productName = req.body.productName || null
        const productData = req.body.productData || null

        // D'abord, chercher si un produit avec ce nom existe déjà
        if (productName) {
          product = await Product.findOne({
            name: { $regex: new RegExp(productName, 'i') }
          })
        }

        // Si le produit n'existe toujours pas, créer un nouveau produit
        if (!product) {
          // Utiliser les données du produit si disponibles, sinon créer un produit générique
          let newProductData = {}

          if (productData && typeof productData === 'object' && productData !== null) {
            // Mapper les catégories pour correspondre aux valeurs attendues
            const categoryMap = {
              'spaghetti': 'nouille',
              'sandwichs': 'sandwich',
              'sandwich': 'sandwich',
              'lapin': 'lapin',
              'atieke': 'atieke',
              'nouille': 'nouille',
              'boissons': 'boissons',
              'desserts': 'desserts',
              'plats': 'plats'
            }

            const mappedCategory = categoryMap[productData.category?.toLowerCase()] || 'plats'

            // Utiliser les données fournies
            newProductData = {
              name: productData.name || productName || `Produit #${productId}`,
              description: productData.description || 'Produit créé automatiquement pour permettre les commentaires',
              price: productData.price || 0,
              category: mappedCategory,
              image: productData.image || '/images/placeholder.jpg',
              prepTime: productData.prepTime || '15 min',
              featured: productData.featured || false,
              stock: productData.stock || 100
            }
          } else {
            // Créer un produit générique
            newProductData = {
              name: productName || `Produit #${productId}`,
              description: 'Produit créé automatiquement pour permettre les commentaires',
              price: 0,
              category: 'plats',
              image: '/images/placeholder.jpg',
              prepTime: '15 min',
              featured: false,
              stock: 100
            }
          }

          product = new Product(newProductData)
          await product.save()
          console.log(`✅ Produit créé automatiquement: ${product.name} (ID: ${product._id})`)
        }
      } catch (createError) {
        console.error('Erreur création produit automatique:', createError)
        return res.status(500).json({
          success: false,
          message: 'Erreur lors de la création automatique du produit: ' + (createError.message || 'Erreur inconnue')
        })
      }
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé dans la base de données'
      })
    }

    // S'assurer que product._id est bien un ObjectId valide
    if (!product || !product._id) {
      return res.status(500).json({
        success: false,
        message: 'Erreur: Le produit n\'a pas d\'ID valide'
      })
    }

    // Vérifier que product._id est un ObjectId valide
    let productObjectId = null
    try {
      // Si c'est déjà un ObjectId mongoose, l'utiliser directement
      if (product._id instanceof mongoose.Types.ObjectId) {
        productObjectId = product._id
      } else if (mongoose.Types.ObjectId.isValid(product._id)) {
        // Convertir en ObjectId si c'est une string valide
        productObjectId = new mongoose.Types.ObjectId(product._id)
      } else {
        return res.status(500).json({
          success: false,
          message: 'Erreur: L\'ID du produit n\'est pas valide'
        })
      }
    } catch (castError) {
      return res.status(500).json({
        success: false,
        message: 'Erreur: Impossible de convertir l\'ID du produit en ObjectId'
      })
    }

    try {
      const comment = new Comment({
        user: req.user._id,
        product: productObjectId, // Utiliser l'ObjectId validé
        content,
        rating
      })

      await comment.save()
      await comment.populate('user', 'nom prenom email')
      await comment.populate('product', 'name category image')

      res.status(201).json({
        success: true,
        message: 'Commentaire ajouté avec succès',
        comment,
        product: {
          _id: product._id.toString(),
          name: product.name,
          category: product.category,
          image: product.image
        }
      })
    } catch (saveError) {
      console.error('Erreur sauvegarde commentaire:', saveError)

      // Gérer spécifiquement l'erreur de conversion ObjectId
      if (saveError.name === 'CastError') {
        return res.status(400).json({
          success: false,
          message: 'Erreur de format de données. Veuillez réessayer.'
        })
      }

      throw saveError // Re-lancer pour être capturé par le catch externe
    }
  } catch (error) {
    console.error('Erreur ajout commentaire:', error)

    // Gérer spécifiquement l'erreur de conversion ObjectId
    if (error.name === 'CastError' && (error.path === '_id' || error.path === 'product')) {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide. Le produit doit être enregistré dans la base de données pour recevoir des commentaires.'
      })
    }

    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'ajout du commentaire'
    })
  }
})

// Mettre à jour un commentaire (propriétaire uniquement)
router.put('/:id', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      })
    }

    if (comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez modifier que vos propres commentaires'
      })
    }

    const { content, rating } = req.body
    if (content) comment.content = content
    if (rating) comment.rating = rating

    await comment.save()
    await comment.populate('user', 'nom prenom email')

    res.json({
      success: true,
      message: 'Commentaire mis à jour',
      comment
    })
  } catch (error) {
    console.error('Erreur mise à jour commentaire:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du commentaire'
    })
  }
})

// Supprimer un commentaire (propriétaire ou admin)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      })
    }

    if (comment.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez supprimer que vos propres commentaires'
      })
    }

    await comment.remove()

    res.json({
      success: true,
      message: 'Commentaire supprimé'
    })
  } catch (error) {
    console.error('Erreur suppression commentaire:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du commentaire'
    })
  }
})

// Obtenir les statistiques de commentaires (admin uniquement)
router.get('/admin/statistics', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }

    // Statistiques globales
    const totalComments = await Comment.countDocuments()
    const positiveCommentsCount = await Comment.countDocuments({ sentiment: 'positive' })
    const negativeComments = await Comment.countDocuments({ sentiment: 'negative' })
    const neutralComments = await Comment.countDocuments({ sentiment: 'neutral' })

    // Produits avec plaintes (ratings <= 2)
    const complaints = await Comment.find({ rating: { $lte: 2 } })
      .populate('product', 'name category image')
      .populate('user', 'nom prenom email')
      .sort({ createdAt: -1 })

    // Commentaires positifs (ratings >= 4)
    const positiveCommentsList = await Comment.find({
      sentiment: 'positive',
      rating: { $gte: 4 }
    })
      .populate('product', 'name category image')
      .populate('user', 'nom prenom email')
      .sort({ createdAt: -1 })
      .limit(50) // Limiter à 50 pour les performances

    // Statistiques par produit
    const productStats = await Comment.aggregate([
      {
        $group: {
          _id: '$product',
          totalComments: { $sum: 1 },
          positiveCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'positive'] }, 1, 0] } },
          negativeCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'negative'] }, 1, 0] } },
          neutralCount: { $sum: { $cond: [{ $eq: ['$sentiment', 'neutral'] }, 1, 0] } },
          avgRating: { $avg: '$rating' }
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
          productCategory: '$product.category',
          productImage: '$product.image',
          totalComments: 1,
          positiveCount: 1,
          negativeCount: 1,
          neutralCount: 1,
          avgRating: { $round: ['$avgRating', 1] }
        }
      },
      {
        $sort: { negativeCount: -1, avgRating: 1 }
      }
    ])

    res.json({
      success: true,
      statistics: {
        total: totalComments,
        positive: positiveCommentsCount,
        negative: negativeComments,
        neutral: neutralComments
      },
      complaints,
      positiveComments: positiveCommentsList,
      productStats
    })
  } catch (error) {
    console.error('Erreur récupération statistiques:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    })
  }
})

// Liker/Unliker un commentaire
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      })
    }

    const userId = req.user._id
    const isLiked = comment.likes.some(likeId => likeId.toString() === userId.toString())

    if (isLiked) {
      // Retirer le like
      comment.likes = comment.likes.filter(likeId => likeId.toString() !== userId.toString())
    } else {
      // Ajouter le like
      comment.likes.push(userId)
    }

    await comment.save()
    await comment.populate('likes', 'nom prenom email')

    res.json({
      success: true,
      message: isLiked ? 'Like retiré' : 'Commentaire aimé',
      comment: {
        _id: comment._id,
        likes: comment.likes,
        likesCount: comment.likes.length
      }
    })
  } catch (error) {
    console.error('Erreur like commentaire:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du like du commentaire'
    })
  }
})

// Liker/Unliker une réponse
router.post('/:id/replies/:replyId/like', authenticate, async (req, res) => {
  try {
    const { id, replyId } = req.params;
    console.log(`👍 Tentative de like réponse. CommentId: ${id}, ReplyId: ${replyId}`)

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(replyId)) {
      console.log('❌ ID invalide')
      return res.status(400).json({
        success: false,
        message: 'ID de commentaire ou de réponse invalide'
      })
    }

    const comment = await Comment.findById(id)

    if (!comment) {
      console.log('❌ Commentaire non trouvé')
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      })
    }

    const reply = comment.replies.id(req.params.replyId)

    if (!reply) {
      console.log('❌ Réponse non trouvée dans le commentaire')
      return res.status(404).json({
        success: false,
        message: 'Réponse non trouvée'
      })
    }

    const userId = req.user._id
    console.log(`👤 User ID: ${userId}`)

    // Initialiser le tableau likes s'il n'existe pas (pour les anciens documents)
    if (!reply.likes) {
      reply.likes = []
    }

    const isLiked = reply.likes.some(likeId => likeId.toString() === userId.toString())
    console.log(`Current like status: ${isLiked}`)

    if (isLiked) {
      // Retirer le like
      reply.likes = reply.likes.filter(likeId => likeId.toString() !== userId.toString())
    } else {
      // Ajouter le like
      reply.likes.push(userId)
    }

    await comment.save()
    console.log('✅ Like mis à jour avec succès')

    res.json({
      success: true,
      message: isLiked ? 'Like retiré' : 'Réponse aimée',
      likes: reply.likes,
      likesCount: reply.likes.length
    })
  } catch (error) {
    console.error('❌ Erreur CRITIQUE like réponse:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du like de la réponse: ' + error.message
    })
  }
})

// Répondre à un commentaire
router.post('/:id/reply', authenticate, async (req, res) => {
  try {
    const { content } = req.body

    if (!content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Le contenu de la réponse est requis'
      })
    }

    const comment = await Comment.findById(req.params.id)

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Commentaire non trouvé'
      })
    }

    // Ajouter la réponse
    comment.replies.push({
      user: req.user._id,
      content: content.trim()
    })

    await comment.save()
    await comment.populate('replies.user', 'nom prenom email profileImage')

    // Récupérer la dernière réponse ajoutée
    const newReply = comment.replies[comment.replies.length - 1]

    // Créer une notification pour l'auteur du commentaire (si ce n'est pas lui-même qui répond)
    if (comment.user.toString() !== req.user._id.toString()) {
      try {
        const notification = new Notification({
          recipient: comment.user,
          sender: req.user._id,
          type: 'reply',
          relatedId: comment._id,
          content: `${req.user.prenom || 'Un utilisateur'} a répondu à votre commentaire`,
          link: `/product/${comment.product}` // Lien vers le produit
        })
        await notification.save()
        console.log('🔔 Notification créée pour', comment.user, 'par', req.user._id)
      } catch (notifError) {
        console.error('Erreur création notification:', notifError)
        // Ne pas bloquer la réponse en cas d'erreur de notif
      }
    }

    res.status(201).json({
      success: true,
      message: 'Réponse ajoutée avec succès',
      reply: newReply
    })
  } catch (error) {
    console.error('Erreur ajout réponse:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout de la réponse'
    })
  }
})

export default router




