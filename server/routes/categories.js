import express from 'express'
import Product from '../models/Product.js'

const router = express.Router()

// Obtenir toutes les catégories avec le nombre de produits
router.get('/', async (req, res) => {
  try {
    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ])
    
    const categoriesWithNames = categories.map(cat => ({
      slug: cat._id,
      name: getCategoryName(cat._id),
      productCount: cat.count
    }))
    
    res.json({
      success: true,
      categories: categoriesWithNames
    })
  } catch (error) {
    console.error('Erreur récupération catégories:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories'
    })
  }
})

// Fonction helper pour obtenir le nom de la catégorie
function getCategoryName(slug) {
  const categoryNames = {
    'lapin': 'Lapin braisé',
    'atieke': 'Atiéké',
    'nouille': 'Nouille',
    'sandwich': 'Sandwich',
    'boissons': 'Boissons',
    'desserts': 'Desserts',
    'plats': 'Plats'
  }
  return categoryNames[slug] || slug
}

export default router





