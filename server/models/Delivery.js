import mongoose from 'mongoose'

const deliverySchema = new mongoose.Schema({
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Order',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  deliveryMode: {
    type: String,
    enum: ['express', 'standard', 'click_collect'],
    required: true,
    default: 'standard'
  },
  estimatedTime: {
    type: Number, // en minutes
    required: true
  },
  actualTime: {
    type: Number, // en minutes (calculé après livraison)
    default: null
  },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'assigned', 'picked_up', 'in_transit', 'arrived', 'delivered', 'cancelled'],
    default: 'pending'
  },
  deliveryAddress: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    },
    instructions: { type: String }
  },
  deliveryPerson: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  trackingHistory: [{
    status: {
      type: String,
      required: true
    },
    location: {
      lat: { type: Number },
      lng: { type: Number },
      address: { type: String }
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    message: { type: String }
  }],
  notifications: {
    sms: {
      sent: { type: Boolean, default: false },
      sentAt: { type: Date },
      phoneNumber: { type: String }
    },
    whatsapp: {
      sent: { type: Boolean, default: false },
      sentAt: { type: Date },
      phoneNumber: { type: String }
    }
  },
  deliveryFee: {
    type: Number,
    required: true,
    default: 0
  },
  scheduledTime: {
    type: Date,
    default: null
  },
  pickedUpAt: {
    type: Date,
    default: null
  },
  deliveredAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
})

// Index pour les recherches
deliverySchema.index({ order: 1 })
deliverySchema.index({ user: 1 })
deliverySchema.index({ status: 1 })
deliverySchema.index({ deliveryPerson: 1 })
deliverySchema.index({ createdAt: -1 })

// Méthode pour ajouter un point de suivi
deliverySchema.methods.addTrackingPoint = function(status, location, message) {
  this.trackingHistory.push({
    status,
    location: location || null,
    message: message || null,
    timestamp: new Date()
  })
  this.status = status
  return this.save()
}

// Méthode pour calculer le temps réel de livraison
deliverySchema.methods.calculateActualTime = function() {
  if (this.deliveredAt && this.createdAt) {
    const diff = this.deliveredAt - this.createdAt
    this.actualTime = Math.round(diff / 60000) // en minutes
    return this.save()
  }
  return Promise.resolve(this)
}

// Pré-calculer le temps estimé basé sur le mode de livraison
deliverySchema.pre('save', function(next) {
  if (this.isNew && !this.estimatedTime) {
    // Temps estimé par défaut selon le mode
    const estimatedTimes = {
      express: 15, // 15 minutes
      standard: 30, // 30 minutes
      click_collect: 20 // 20 minutes
    }
    this.estimatedTime = estimatedTimes[this.deliveryMode] || 30
  }
  next()
})

export default mongoose.model('Delivery', deliverySchema)


