import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: false // Optionnel pour permettre les produits mock
    },
    name: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    image: String
  }],
  total: {
    type: Number,
    required: true,
    min: 0
  },
  deliveryInfo: {
    address: {
      type: String,
      required: true,
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      trim: true
    },
    instructions: {
      type: String,
      maxlength: 500
    },
    tastePreferences: {
      type: String,
      maxlength: 500
    }
  },
  paymentMethod: {
    type: String,
    enum: ['orange', 'carte', 'paypal'],
    required: true
  },
  paymentInfo: {
    orangeMoney: {
      phoneNumber: String,
      payToken: String,
      notifToken: String,
      orangeMoneyStatus: {
        type: String,
        enum: ['INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'EXPIRED'],
        default: 'INITIATED'
      }
    },
    carte: {
      cardNumber: String, // Stocké de manière sécurisée (derniers 4 chiffres seulement)
      expiryDate: String,
      cardName: String
    },
    paypal: {
      email: String
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'pending'
  },
  deliveredAt: {
    type: Date
  },
  cancelledAt: {
    type: Date
  },
  deliveryStatus: {
    driver: {
      name: String,
      phone: String,
      vehicle: String,
      avatar: String
    },
    currentLocation: {
      lat: Number,
      lng: Number,
      address: String
    },
    estimatedArrival: Date,
    trackingUrl: String
  }
}, {
  timestamps: true
})

// Index pour les recherches
orderSchema.index({ user: 1, status: 1 })
orderSchema.index({ status: 1 })
orderSchema.index({ createdAt: -1 })

export default mongoose.model('Order', orderSchema)

