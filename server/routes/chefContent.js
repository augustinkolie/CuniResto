import express from 'express'
import ChefContent from '../models/ChefContent.js'
import { authenticate } from '../middleware/auth.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs'

const router = express.Router()

// Configuration Multer pour les uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = 'uploads/chef-content/'
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true })
    }
    cb(null, uploadPath)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({
  storage: storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Seules les images sont autorisées'))
    }
  }
})

// GET - Obtenir tous les contenus (public)
router.get('/', async (req, res) => {
  try {
    const { type, status, featured, isLive, limit = 20, page = 1 } = req.query
    
    const query = {}
    
    // Si ce n'est pas un admin, ne montrer que les contenus publiés
    if (req.user?.role !== 'admin') {
      query.status = 'published'
    } else if (status) {
      query.status = status
    }
    
    if (type) query.type = type
    if (featured === 'true') query.featured = true
    if (isLive === 'true') query.isLive = true
    
    const skip = (parseInt(page) - 1) * parseInt(limit)
    
    const contents = await ChefContent.find(query)
      .populate('product', 'name image')
      .populate('publishedBy', 'nom prenom email')
      .sort({ featured: -1, createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip)
    
    const total = await ChefContent.countDocuments(query)
    
    res.json({
      success: true,
      contents,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('Erreur récupération contenus:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des contenus'
    })
  }
})

// GET - Obtenir un contenu spécifique
router.get('/:id', async (req, res) => {
  try {
    const content = await ChefContent.findById(req.params.id)
      .populate('product', 'name image description')
      .populate('publishedBy', 'nom prenom email')
      .populate('likes', 'nom prenom email')
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      })
    }
    
    // Vérifier si le contenu est publié (sauf admin)
    if (content.status !== 'published' && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Contenu non disponible'
      })
    }
    
    // Incrémenter les vues
    await content.incrementViews()
    
    res.json({
      success: true,
      content
    })
  } catch (error) {
    console.error('Erreur récupération contenu:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du contenu'
    })
  }
})

// POST - Créer un nouveau contenu (admin uniquement)
router.post('/', authenticate, upload.single('thumbnail'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }
    
    const {
      title,
      description,
      type,
      chef,
      chefImage,
      videoUrl,
      streamUrl,
      isLive,
      liveStartTime,
      liveEndTime,
      duration,
      category,
      product,
      status,
      featured
    } = req.body
    
    // Gérer la miniature uploadée
    let thumbnail = req.body.thumbnail
    if (req.file) {
      thumbnail = `/uploads/chef-content/${req.file.filename}`
    }
    
    if (!thumbnail) {
      return res.status(400).json({
        success: false,
        message: 'La miniature est requise'
      })
    }
    
    const content = new ChefContent({
      title,
      description,
      type: type || 'video',
      chef,
      chefImage: chefImage || null,
      thumbnail,
      videoUrl,
      streamUrl: streamUrl || null,
      isLive: isLive === 'true' || isLive === true,
      liveStartTime: liveStartTime ? new Date(liveStartTime) : null,
      liveEndTime: liveEndTime ? new Date(liveEndTime) : null,
      duration: duration ? parseInt(duration) : null,
      category: category || 'preparation',
      product: product || null,
      status: status || 'draft',
      featured: featured === 'true' || featured === true,
      publishedBy: req.user._id
    })
    
    await content.save()
    await content.populate('publishedBy', 'nom prenom email')
    
    res.status(201).json({
      success: true,
      message: 'Contenu créé avec succès',
      content
    })
  } catch (error) {
    console.error('Erreur création contenu:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création du contenu'
    })
  }
})

// PUT - Mettre à jour un contenu (admin uniquement)
router.put('/:id', authenticate, upload.single('thumbnail'), async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }
    
    const content = await ChefContent.findById(req.params.id)
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      })
    }
    
    // Gérer la nouvelle miniature si uploadée
    if (req.file) {
      // Supprimer l'ancienne image si elle existe
      if (content.thumbnail && content.thumbnail.startsWith('/uploads/')) {
        const oldPath = content.thumbnail.replace(/^\//, '')
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath)
        }
      }
      req.body.thumbnail = `/uploads/chef-content/${req.file.filename}`
    }
    
    // Mettre à jour les champs
    Object.keys(req.body).forEach(key => {
      if (key !== 'thumbnail' || req.file) {
        if (key === 'isLive' || key === 'featured') {
          content[key] = req.body[key] === 'true' || req.body[key] === true
        } else if (key === 'liveStartTime' || key === 'liveEndTime') {
          content[key] = req.body[key] ? new Date(req.body[key]) : null
        } else if (key === 'duration') {
          content[key] = req.body[key] ? parseInt(req.body[key]) : null
        } else if (key !== 'thumbnail' || req.file) {
          content[key] = req.body[key]
        }
      }
    })
    
    await content.save()
    await content.populate('publishedBy', 'nom prenom email')
    await content.populate('product', 'name image')
    
    res.json({
      success: true,
      message: 'Contenu mis à jour avec succès',
      content
    })
  } catch (error) {
    console.error('Erreur mise à jour contenu:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour du contenu'
    })
  }
})

// DELETE - Supprimer un contenu (admin uniquement)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }
    
    const content = await ChefContent.findById(req.params.id)
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      })
    }
    
    // Supprimer l'image associée
    if (content.thumbnail && content.thumbnail.startsWith('/uploads/')) {
      const imagePath = content.thumbnail.replace(/^\//, '')
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath)
      }
    }
    
    await content.deleteOne()
    
    res.json({
      success: true,
      message: 'Contenu supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur suppression contenu:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du contenu'
    })
  }
})

// POST - Liker un contenu
router.post('/:id/like', authenticate, async (req, res) => {
  try {
    const content = await ChefContent.findById(req.params.id)
    
    if (!content) {
      return res.status(404).json({
        success: false,
        message: 'Contenu non trouvé'
      })
    }
    
    const userId = req.user._id
    const isLiked = content.likes.some(likeId => likeId.toString() === userId.toString())
    
    if (isLiked) {
      content.likes = content.likes.filter(likeId => likeId.toString() !== userId.toString())
    } else {
      content.likes.push(userId)
    }
    
    await content.save()
    
    res.json({
      success: true,
      message: isLiked ? 'Like retiré' : 'Contenu aimé',
      likesCount: content.likes.length
    })
  } catch (error) {
    console.error('Erreur like contenu:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du like du contenu'
    })
  }
})

// GET - Obtenir les contenus en direct
router.get('/live/active', async (req, res) => {
  try {
    const liveContents = await ChefContent.find({
      isLive: true,
      status: 'published',
      liveStartTime: { $lte: new Date() },
      $or: [
        { liveEndTime: null },
        { liveEndTime: { $gte: new Date() } }
      ]
    })
      .populate('product', 'name image')
      .populate('publishedBy', 'nom prenom email')
      .sort({ liveStartTime: -1 })
    
    res.json({
      success: true,
      contents: liveContents
    })
  } catch (error) {
    console.error('Erreur récupération lives:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des lives'
    })
  }
})

export default router


