import mongoose from 'mongoose'

const conversationSchema = new mongoose.Schema({
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  name: {
    type: String,
    trim: true
  },
  isGroup: {
    type: Boolean,
    default: false
  },
  admins: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  unreadCount: {
    type: Map,
    of: Number,
    default: new Map()
  },
  disappearingDuration: {
    type: Number,
    default: 0 // 0 = désactivé
  },
  mutedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  pinnedMessages: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  }]
}, {
  timestamps: true
})

// Index pour rechercher les conversations d'un utilisateur
conversationSchema.index({ participants: 1, lastMessageAt: -1 })

// Méthode pour obtenir l'autre participant
conversationSchema.methods.getOtherParticipant = function (userId) {
  return this.participants.find(p => p.toString() !== userId.toString())
}

export default mongoose.model('Conversation', conversationSchema)





