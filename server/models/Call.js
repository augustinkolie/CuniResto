import mongoose from 'mongoose'

const callSchema = new mongoose.Schema({
    caller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    receiver: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    conversation: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true
    },
    callType: {
        type: String,
        enum: ['video', 'phone'],
        required: true
    },
    status: {
        type: String,
        enum: ['missed', 'answered', 'rejected', 'cancelled'],
        default: 'missed'
    },
    duration: {
        type: Number, // Durée en secondes
        default: 0
    }
}, {
    timestamps: true
})

// Index pour optimiser les requêtes
callSchema.index({ conversation: 1, createdAt: -1 })
callSchema.index({ caller: 1 })
callSchema.index({ receiver: 1 })

const Call = mongoose.model('Call', callSchema)

export default Call
