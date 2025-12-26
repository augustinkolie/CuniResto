import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    type: {
        type: String,
        enum: ['reply', 'like', 'system'],
        default: 'reply'
    },
    relatedId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },
    link: {
        type: String,
        required: true
    },
    content: {
        type: String,
        default: ''
    },
    read: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true
})

// Index pour récupérer rapidement les notifs d'un utilisateur
notificationSchema.index({ recipient: 1, createdAt: -1 })

export default mongoose.model('Notification', notificationSchema)
