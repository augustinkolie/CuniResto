import mongoose from 'mongoose'

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: [true, 'Numéro de table requis'],
    unique: true,
    min: 1
  },
  qrCode: {
    type: String,
    unique: true,
    sparse: true
  },
  qrCodeUrl: {
    type: String
  },
  capacity: {
    type: Number,
    required: [true, 'Capacité requise'],
    min: 1,
    max: 20,
    default: 4
  },
  status: {
    type: String,
    enum: ['available', 'occupied', 'reserved', 'cleaning'],
    default: 'available'
  },
  currentOrder: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'TableOrder',
    default: null
  },
  location: {
    type: String,
    enum: ['indoor', 'outdoor', 'vip'],
    default: 'indoor'
  },
  active: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
})

// Index pour les recherches
tableSchema.index({ tableNumber: 1 })
tableSchema.index({ status: 1 })
tableSchema.index({ qrCode: 1 })

// Méthode pour générer l'URL du QR code
tableSchema.methods.generateQRCodeUrl = function() {
  const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
  return `${baseUrl}/table/${this.qrCode}`
}

export default mongoose.model('Table', tableSchema)


