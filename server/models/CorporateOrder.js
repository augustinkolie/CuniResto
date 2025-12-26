import mongoose from 'mongoose'

const corporateOrderSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String }
  }],
  total: {
    type: Number,
    required: true
  },
  deliveryInfo: {
    address: { type: String },
    phone: { type: String },
    city: { type: String },
    instructions: { type: String }
  },
  recurrence: {
    enabled: { type: Boolean, default: false },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly'],
      default: 'daily'
    },
    daysOfWeek: [{
      type: Number,
      min: 0,
      max: 6 // 0 = Dimanche, 6 = Samedi
    }],
    time: { type: String }, // Format HH:MM
    nextDeliveryDate: { type: Date },
    endDate: { type: Date }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
    default: 'pending'
  },
  orderDate: {
    type: Date,
    default: Date.now
  },
  deliveryDate: {
    type: Date
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
})

// Index pour les recherches
corporateOrderSchema.index({ company: 1 })
corporateOrderSchema.index({ employee: 1 })
corporateOrderSchema.index({ status: 1 })
corporateOrderSchema.index({ 'recurrence.nextDeliveryDate': 1 })
corporateOrderSchema.index({ orderDate: -1 })

export default mongoose.model('CorporateOrder', corporateOrderSchema)


