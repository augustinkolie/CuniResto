import express from 'express'
import Product from '../models/Product.js'
import { authenticate, isAdmin } from '../middleware/auth.js'

const router = express.Router()

// Obtenir tous les produits
router.get('/', async (req, res) => {
  try {
    const { category, search, featured, limit, page } = req.query
    
    const query = {}
    
    if (category) {
      query.category = category
    }
    
    if (featured === 'true') {
      query.featured = true
    }
    
    if (search) {
      query.$text = { $search: search }
    }
    
    const pageNum = parseInt(page) || 1
    const limitNum = parseInt(limit) || 20
    const skip = (pageNum - 1) * limitNum
    
    const products = await Product.find(query)
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .limit(limitNum)
      .skip(skip)
    
    const total = await Product.countDocuments(query)
    
    res.json({
      success: true,
      products,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    })
  } catch (error) {
    console.error('Erreur récupération produits:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits'
    })
  }
})

// Obtenir un produit par ID
router.get('/:id', async (req, res) => {
  try {
    const productId = req.params.id
    
    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)
    
    if (!isValidObjectId) {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    const product = await Product.findById(productId)
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      })
    }
    
    res.json({
      success: true,
      product
    })
  } catch (error) {
    console.error('Erreur récupération produit:', error)
    
    // Gérer spécifiquement l'erreur de conversion ObjectId
    if (error.name === 'CastError' && error.path === '_id') {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit'
    })
  }
})

// Obtenir les produits par catégorie
router.get('/category/:category', async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category })
      .sort({ createdAt: -1 })
    
    res.json({
      success: true,
      products
    })
  } catch (error) {
    console.error('Erreur récupération produits par catégorie:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits'
    })
  }
})

// Créer un produit (Admin uniquement)
router.post('/', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, description, price, category, image, prepTime, featured, stock } = req.body
    
    if (!name || !price || !category) {
      return res.status(400).json({
        success: false,
        message: 'Nom, prix et catégorie sont requis'
      })
    }
    
    const product = new Product({
      name,
      description,
      price,
      category,
      image,
      prepTime,
      featured,
      stock
    })
    
    await product.save()
    
    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      product
    })
  } catch (error) {
    console.error('Erreur création produit:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création du produit'
    })
  }
})

// Mettre à jour un produit (Admin uniquement)
router.put('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const productId = req.params.id
    
    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)
    
    if (!isValidObjectId) {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    const product = await Product.findByIdAndUpdate(
      productId,
      req.body,
      { new: true, runValidators: true }
    )
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      })
    }
    
    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      product
    })
  } catch (error) {
    console.error('Erreur mise à jour produit:', error)
    
    // Gérer spécifiquement l'erreur de conversion ObjectId
    if (error.name === 'CastError' && error.path === '_id') {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour du produit'
    })
  }
})

// Supprimer un produit (Admin uniquement)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const productId = req.params.id
    
    // Vérifier si c'est un ObjectId valide
    const isValidObjectId = /^[0-9a-fA-F]{24}$/.test(productId)
    
    if (!isValidObjectId) {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    const product = await Product.findByIdAndDelete(productId)
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      })
    }
    
    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur suppression produit:', error)
    
    // Gérer spécifiquement l'erreur de conversion ObjectId
    if (error.name === 'CastError' && error.path === '_id') {
      return res.status(400).json({
        success: false,
        message: 'ID de produit invalide'
      })
    }
    
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit'
    })
  }
})

export default router




