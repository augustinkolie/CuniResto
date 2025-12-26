import mongoose from 'mongoose'

const reservationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null
  },
  nom: {
    type: String,
    required: [true, 'Nom requis'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Prénom requis'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email requis'],
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  telephone: {
    type: String,
    required: [true, 'Téléphone requis'],
    trim: true
  },
  date: {
    type: Date,
    required: [true, 'Date requise']
  },
  time: {
    type: String,
    required: [true, 'Heure requise']
  },
  guests: {
    type: Number,
    required: [true, 'Nombre de convives requis'],
    min: 1,
    max: 20
  },
  message: {
    type: String,
    trim: true,
    maxlength: [500, 'Le message ne peut pas dépasser 500 caractères']
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  }
}, {
  timestamps: true
})

// Index pour les requêtes
reservationSchema.index({ date: 1, time: 1 })
reservationSchema.index({ user: 1 })
reservationSchema.index({ status: 1 })

export default mongoose.model('Reservation', reservationSchema)

