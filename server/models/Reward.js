import mongoose from 'mongoose'

const rewardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  pointsCost: {
    type: Number,
    required: true,
    min: 0
  },
  type: {
    type: String,
    enum: ['discount', 'free_item', 'cashback', 'voucher'],
    required: true
  },
  value: {
    type: Number,
    required: true
  },
  valueType: {
    type: String,
    enum: ['percentage', 'fixed', 'points'],
    default: 'fixed'
  },
  image: {
    type: String
  },
  category: {
    type: String,
    enum: ['food', 'drink', 'discount', 'cashback', 'special'],
    default: 'discount'
  },
  minLevel: {
    type: String,
    enum: ['bronze', 'silver', 'gold', 'platinum'],
    default: 'bronze'
  },
  stock: {
    type: Number,
    default: -1 // -1 = illimité
  },
  used: {
    type: Number,
    default: 0
  },
  active: {
    type: Boolean,
    default: true
  },
  expiryDate: {
    type: Date
  }
}, {
  timestamps: true
})

// Index pour les recherches
rewardSchema.index({ active: 1, minLevel: 1 })
rewardSchema.index({ pointsCost: 1 })
rewardSchema.index({ category: 1 })

export default mongoose.model('Reward', rewardSchema)


