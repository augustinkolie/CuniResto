import mongoose from 'mongoose'

const tableOrderSchema = new mongoose.Schema({
  table: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Table',
    required: true
  },
  tableNumber: {
    type: Number,
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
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
    image: String,
    notes: {
      type: String,
      maxlength: 200
    }
  }],
  total: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'served', 'completed', 'cancelled'],
    default: 'pending'
  },
  customerName: {
    type: String,
    trim: true
  },
  customerPhone: {
    type: String,
    trim: true
  },
  specialRequests: {
    type: String,
    maxlength: 500
  },
  waiterCall: {
    type: Boolean,
    default: false
  },
  waiterCallTime: {
    type: Date
  },
  servedAt: {
    type: Date
  },
  completedAt: {
    type: Date
  }
}, {
  timestamps: true
})

// Index pour les recherches
tableOrderSchema.index({ table: 1, status: 1 })
tableOrderSchema.index({ tableNumber: 1 })
tableOrderSchema.index({ createdAt: -1 })
tableOrderSchema.index({ waiterCall: 1, waiterCallTime: 1 })

// Méthode pour calculer le total
tableOrderSchema.methods.calculateTotal = function() {
  this.total = this.items.reduce((sum, item) => {
    return sum + (item.price * item.quantity)
  }, 0)
  return this.total
}

// Middleware pour calculer le total avant sauvegarde
tableOrderSchema.pre('save', function(next) {
  if (this.isModified('items')) {
    this.calculateTotal()
  }
  next()
})

export default mongoose.model('TableOrder', tableOrderSchema)


