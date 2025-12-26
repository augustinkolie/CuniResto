import express from 'express'
import Call from '../models/Call.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Toutes les routes nécessitent l'authentification
router.use(authenticate)

// Initier un appel
router.post('/initiate', async (req, res) => {
    try {
        const { conversationId, receiverId, callType } = req.body

        if (!conversationId || !receiverId || !callType) {
            return res.status(400).json({
                success: false,
                message: 'Conversation ID, receiver ID et type d\'appel requis'
            })
        }

        if (!['video', 'phone'].includes(callType)) {
            return res.status(400).json({
                success: false,
                message: 'Type d\'appel invalide'
            })
        }

        const call = new Call({
            caller: req.user.id,
            receiver: receiverId,
            conversation: conversationId,
            callType,
            status: 'missed' // Par défaut, considéré comme manqué jusqu'à réponse
        })

        await call.save()

        res.json({
            success: true,
            call
        })
    } catch (error) {
        console.error('Erreur création appel:', error)
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la création de l\'appel'
        })
    }
})

// Mettre à jour le statut d'un appel
router.patch('/:id/status', async (req, res) => {
    try {
        const { id } = req.params
        const { status, duration } = req.body

        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Statut requis'
            })
        }

        if (!['missed', 'answered', 'rejected', 'cancelled'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Statut invalide'
            })
        }

        const call = await Call.findById(id)

        if (!call) {
            return res.status(404).json({
                success: false,
                message: 'Appel non trouvé'
            })
        }

        // Vérifier que l'utilisateur est participant à l'appel
        if (call.caller.toString() !== req.user.id && call.receiver.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Non autorisé'
            })
        }

        call.status = status
        if (duration !== undefined) {
            call.duration = duration
        }

        await call.save()

        res.json({
            success: true,
            call
        })
    } catch (error) {
        console.error('Erreur mise à jour appel:', error)
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la mise à jour de l\'appel'
        })
    }
})

// Récupérer l'historique des appels d'une conversation
router.get('/conversation/:conversationId', async (req, res) => {
    try {
        const { conversationId } = req.params

        const calls = await Call.find({ conversation: conversationId })
            .populate('caller', 'nom prenom email profileImage')
            .populate('receiver', 'nom prenom email profileImage')
            .sort({ createdAt: -1 })

        res.json({
            success: true,
            calls
        })
    } catch (error) {
        console.error('Erreur récupération historique appels:', error)
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération de l\'historique'
        })
    }
})

// Supprimer un enregistrement d'appel
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params

        const call = await Call.findById(id)

        if (!call) {
            return res.status(404).json({
                success: false,
                message: 'Appel non trouvé'
            })
        }

        // Vérifier que l'utilisateur est participant à l'appel
        if (call.caller.toString() !== req.user.id && call.receiver.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: 'Non autorisé'
            })
        }

        await Call.findByIdAndDelete(id)

        res.json({
            success: true,
            message: 'Enregistrement d\'appel supprimé'
        })
    } catch (error) {
        console.error('Erreur suppression appel:', error)
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression de l\'appel'
        })
    }
})

export default router
