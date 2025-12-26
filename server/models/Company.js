import mongoose from 'mongoose'

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: true
  },
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    postalCode: { type: String },
    country: { type: String, default: 'Guinée' }
  },
  contactPerson: {
    name: { type: String, required: true },
    position: { type: String },
    email: { type: String, required: true },
    phone: { type: String, required: true }
  },
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  employees: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    employeeId: { type: String },
    department: { type: String },
    position: { type: String },
    addedAt: { type: Date, default: Date.now }
  }],
  corporatePricing: {
    enabled: { type: Boolean, default: true },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
    customPrices: [{
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product'
      },
      price: { type: Number, required: true }
    }]
  },
  billing: {
    billingCycle: {
      type: String,
      enum: ['monthly', 'quarterly', 'yearly'],
      default: 'monthly'
    },
    billingEmail: { type: String },
    billingAddress: {
      street: { type: String },
      city: { type: String },
      postalCode: { type: String },
      country: { type: String }
    },
    paymentMethod: {
      type: String,
      enum: ['invoice', 'credit_card', 'bank_transfer'],
      default: 'invoice'
    },
    creditLimit: { type: Number, default: 0 },
    currentBalance: { type: Number, default: 0 }
  },
  recurringOrders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CorporateOrder'
  }],
  status: {
    type: String,
    enum: ['active', 'suspended', 'inactive'],
    default: 'active'
  },
  subscriptionStartDate: {
    type: Date,
    default: Date.now
  },
  subscriptionEndDate: {
    type: Date
  }
}, {
  timestamps: true
})

// Index pour les recherches
companySchema.index({ email: 1 })
companySchema.index({ admin: 1 })
companySchema.index({ status: 1 })
companySchema.index({ 'contactPerson.email': 1 })

export default mongoose.model('Company', companySchema)


