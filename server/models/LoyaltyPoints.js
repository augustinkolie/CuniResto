import mongoose from 'mongoose'

const loyaltyPointsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  totalPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  availablePoints: {
    type: Number,
    default: 0,
    min: 0
  },
  usedPoints: {
    type: Number,
    default: 0,
    min: 0
  },
  transactions: [{
    type: {
      type: String,
      enum: ['earned', 'used', 'expired', 'bonus'],
      required: true
    },
    points: {
      type: Number,
      required: true
    },
    source: {
      type: String,
      enum: ['order', 'referral', 'bonus', 'redemption', 'cashback'],
      required: true
    },
    description: {
      type: String
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TableOrder'
    },
    expiresAt: {
      type: Date
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  level: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  },
  nextLevelPoints: {
    type: Number,
    default: 100 // Points nécessaires pour le niveau suivant
  },
  rewards: [{
    rewardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Reward'
    },
    redeemedAt: {
      type: Date,
      default: Date.now
    },
    used: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true
})

// Index pour les recherches
loyaltyPointsSchema.index({ user: 1 })
loyaltyPointsSchema.index({ totalPoints: -1 })
loyaltyPointsSchema.index({ level: 1 })

// Méthode pour calculer le niveau
loyaltyPointsSchema.methods.calculateLevel = function() {
  if (this.totalPoints >= 10000) {
    this.level = 'platinum'
    this.nextLevelPoints = null
  } else if (this.totalPoints >= 5000) {
    this.level = 'gold'
    this.nextLevelPoints = 10000
  } else if (this.totalPoints >= 1000) {
    this.level = 'silver'
    this.nextLevelPoints = 5000
  } else {
    this.level = 'bronze'
    this.nextLevelPoints = 1000
  }
}

// Méthode pour ajouter des points
loyaltyPointsSchema.methods.addPoints = function(points, source, description, orderId = null) {
  this.totalPoints += points
  this.availablePoints += points
  
  // Points expirent après 1 an
  const expiresAt = new Date()
  expiresAt.setFullYear(expiresAt.getFullYear() + 1)
  
  this.transactions.push({
    type: 'earned',
    points,
    source,
    description,
    orderId,
    expiresAt
  })
  
  this.calculateLevel()
}

// Méthode pour utiliser des points
loyaltyPointsSchema.methods.usePoints = function(points, description) {
  if (this.availablePoints < points) {
    throw new Error('Points insuffisants')
  }
  
  this.availablePoints -= points
  this.usedPoints += points
  
  this.transactions.push({
    type: 'used',
    points: -points,
    source: 'redemption',
    description
  })
}

// Middleware pour calculer le niveau avant sauvegarde
loyaltyPointsSchema.pre('save', function(next) {
  this.calculateLevel()
  next()
})

export default mongoose.model('LoyaltyPoints', loyaltyPointsSchema)


