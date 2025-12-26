import mongoose from 'mongoose'

const corporateInvoiceSchema = new mongoose.Schema({
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true
  },
  invoiceNumber: {
    type: String,
    required: true,
    unique: true
  },
  billingPeriod: {
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true }
  },
  orders: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'CorporateOrder'
  }],
  items: [{
    description: { type: String, required: true },
    quantity: { type: Number, required: true },
    unitPrice: { type: Number, required: true },
    total: { type: Number, required: true }
  }],
  subtotal: {
    type: Number,
    required: true
  },
  discount: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'paid', 'overdue', 'cancelled'],
    default: 'draft'
  },
  dueDate: {
    type: Date,
    required: true
  },
  paidDate: {
    type: Date
  },
  paymentMethod: {
    type: String,
    enum: ['invoice', 'credit_card', 'bank_transfer']
  },
  notes: {
    type: String
  }
}, {
  timestamps: true
})

// Index pour les recherches
corporateInvoiceSchema.index({ company: 1 })
corporateInvoiceSchema.index({ invoiceNumber: 1 })
corporateInvoiceSchema.index({ status: 1 })
corporateInvoiceSchema.index({ dueDate: 1 })
corporateInvoiceSchema.index({ 'billingPeriod.startDate': -1 })

// Générer un numéro de facture unique
corporateInvoiceSchema.pre('save', async function(next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('CorporateInvoice').countDocuments()
    const year = new Date().getFullYear()
    const month = String(new Date().getMonth() + 1).padStart(2, '0')
    this.invoiceNumber = `INV-${year}${month}-${String(count + 1).padStart(5, '0')}`
  }
  next()
})

export default mongoose.model('CorporateInvoice', corporateInvoiceSchema)


