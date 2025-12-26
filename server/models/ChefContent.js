import mongoose from 'mongoose'

const chefContentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Le titre est requis'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },
  description: {
    type: String,
    required: [true, 'La description est requise'],
    trim: true,
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères']
  },
  type: {
    type: String,
    enum: ['tutorial', 'live', 'video'],
    required: true,
    default: 'video'
  },
  chef: {
    type: String,
    required: [true, 'Le nom du chef est requis'],
    trim: true
  },
  chefImage: {
    type: String,
    default: null
  },
  thumbnail: {
    type: String,
    required: [true, 'La miniature est requise']
  },
  videoUrl: {
    type: String,
    required: [true, 'L\'URL de la vidéo est requise']
  },
  streamUrl: {
    type: String,
    default: null // URL pour les streams en direct (RTMP, HLS, etc.)
  },
  isLive: {
    type: Boolean,
    default: false
  },
  liveStartTime: {
    type: Date,
    default: null
  },
  liveEndTime: {
    type: Date,
    default: null
  },
  duration: {
    type: Number, // en secondes
    default: null
  },
  category: {
    type: String,
    enum: ['preparation', 'cooking', 'plating', 'technique', 'recipe', 'other'],
    default: 'preparation'
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    default: null // Lien optionnel vers un produit
  },
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  featured: {
    type: Boolean,
    default: false
  },
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
})

// Index pour les recherches
chefContentSchema.index({ type: 1, status: 1, featured: 1 })
chefContentSchema.index({ isLive: 1, liveStartTime: 1 })
chefContentSchema.index({ createdAt: -1 })
chefContentSchema.index({ views: -1 })

// Méthode pour incrémenter les vues
chefContentSchema.methods.incrementViews = function() {
  this.views += 1
  return this.save()
}

// Méthode pour vérifier si le live est actif
chefContentSchema.methods.isLiveActive = function() {
  if (!this.isLive) return false
  if (!this.liveStartTime) return false
  if (this.liveEndTime && new Date() > this.liveEndTime) return false
  return new Date() >= this.liveStartTime
}

export default mongoose.model('ChefContent', chefContentSchema)


