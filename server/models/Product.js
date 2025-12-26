import mongoose from 'mongoose'

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Nom du produit requis'],
    trim: true
  },
  description: {
    type: String,
    trim: true,
    default: ''
  },
  price: {
    type: Number,
    required: [true, 'Prix requis'],
    min: [0, 'Le prix doit être positif']
  },
  category: {
    type: String,
    required: [true, 'Catégorie requise'],
    enum: ['lapin', 'atieke', 'nouille', 'sandwich', 'boissons', 'desserts', 'plats'],
    lowercase: true
  },
  image: {
    type: String,
    default: '/images/placeholder.jpg'
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviews: {
    type: Number,
    default: 0
  },
  prepTime: {
    type: String,
    default: '15 min'
  },
  featured: {
    type: Boolean,
    default: false
  },
  stock: {
    type: Number,
    default: 100,
    min: 0
  }
}, {
  timestamps: true
})

// Index pour la recherche
productSchema.index({ name: 'text', description: 'text' })
productSchema.index({ category: 1 })

export default mongoose.model('Product', productSchema)




