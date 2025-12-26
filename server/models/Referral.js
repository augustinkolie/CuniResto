import mongoose from 'mongoose'

const referralSchema = new mongoose.Schema({
  referrer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  referred: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  referralCode: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'rewarded'],
    default: 'pending'
  },
  referrerReward: {
    points: {
      type: Number,
      default: 0
    },
    cashback: {
      type: Number,
      default: 0
    },
    rewardedAt: {
      type: Date
    }
  },
  referredReward: {
    points: {
      type: Number,
      default: 0
    },
    cashback: {
      type: Number,
      default: 0
    },
    rewardedAt: {
      type: Date
    }
  },
  firstOrderCompleted: {
    type: Boolean,
    default: false
  },
  firstOrderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TableOrder'
  }
}, {
  timestamps: true
})

// Index pour les recherches
referralSchema.index({ referrer: 1 })
referralSchema.index({ referred: 1 })
referralSchema.index({ referralCode: 1 })
referralSchema.index({ status: 1 })

export default mongoose.model('Referral', referralSchema)


