import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    validate: {
      validator: function (v) {
        // Valider que c'est un ObjectId valide
        return mongoose.Types.ObjectId.isValid(v)
      },
      message: 'Le champ product doit être un ObjectId valide'
    }
  },
  content: {
    type: String,
    required: [true, 'Le commentaire ne peut pas être vide'],
    trim: true,
    maxlength: [500, 'Le commentaire ne peut pas dépasser 500 caractères']
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  sentiment: {
    type: String,
    enum: ['positive', 'negative', 'neutral'],
    default: 'neutral'
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  }]
}, {
  timestamps: true
})

// Index pour améliorer les performances
commentSchema.index({ product: 1, createdAt: -1 })
commentSchema.index({ user: 1 })
commentSchema.index({ sentiment: 1 })

// Middleware pour déterminer automatiquement le sentiment avant la sauvegarde
commentSchema.pre('save', function (next) {
  // Vérifier que product est un ObjectId valide avant de continuer
  if (this.product && !mongoose.Types.ObjectId.isValid(this.product)) {
    return next(new Error('Le champ product doit être un ObjectId valide'))
  }

  // Déterminer automatiquement le sentiment basé sur le rating
  if (this.rating >= 4) {
    this.sentiment = 'positive'
  } else if (this.rating <= 2) {
    this.sentiment = 'negative'
  } else {
    this.sentiment = 'neutral'
  }
  next()
})

// Middleware pour mettre à jour la note moyenne du produit
commentSchema.post('save', async function () {
  // Utiliser setImmediate pour s'assurer que la sauvegarde est complète
  setImmediate(async () => {
    try {
      // Vérifier si this.product existe et est valide
      if (!this.product) {
        return // Pas de log pour éviter le spam
      }

      // Vérifier si this.product est déjà un ObjectId mongoose
      let productId = null
      let isValidObjectId = false

      try {
        // Si c'est un ObjectId mongoose, il a une méthode toString
        if (mongoose.Types.ObjectId.isValid(this.product)) {
          // Vérifier la longueur de la string
          const productIdString = this.product.toString()
          isValidObjectId = productIdString.length === 24 && /^[0-9a-fA-F]{24}$/.test(productIdString)

          if (isValidObjectId) {
            productId = this.product
          }
        }
      } catch (e) {
        // Si la conversion échoue, ce n'est pas un ObjectId valide
        return
      }

      // Si ce n'est pas un ObjectId valide, ne pas continuer
      if (!isValidObjectId || !productId) {
        return
      }

      // Utiliser mongoose.Types.ObjectId pour s'assurer que c'est un ObjectId valide
      const Product = mongoose.model('Product')
      let product = null

      try {
        // Utiliser directement l'ObjectId sans conversion supplémentaire
        product = await Product.findById(productId)
      } catch (findError) {
        // Si la recherche échoue, ne pas continuer
        if (findError.name !== 'CastError') {
          console.error('Error finding product by ID:', findError.message)
        }
        return
      }

      if (product) {
        try {
          const CommentModel = mongoose.model('Comment')
          const comments = await CommentModel.find({ product: product._id })
          if (comments.length > 0) {
            const avgRating = comments.reduce((sum, c) => sum + c.rating, 0) / comments.length

            product.rating = Math.round(avgRating * 10) / 10
            product.reviews = comments.length
            await product.save()
          }
        } catch (updateError) {
          // Ne pas faire échouer si la mise à jour échoue
          console.error('Error updating product rating:', updateError.message || updateError)
        }
      }
    } catch (error) {
      // Ne pas faire échouer la sauvegarde du commentaire si la mise à jour du produit échoue
      // Ne logger que les erreurs non-CastError pour éviter le spam
      if (error.name !== 'CastError') {
        console.error('Erreur mise à jour note produit:', error.message || error)
      }
    }
  })
})

export default mongoose.model('Comment', commentSchema)




