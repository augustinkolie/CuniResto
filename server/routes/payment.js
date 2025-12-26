import express from 'express'
import Order from '../models/Order.js'

const router = express.Router()

/**
 * Endpoint for Orange Money Web Payment notification (notif_url)
 */
router.post('/om-notification', async (req, res) => {
    try {
        const { status, notif_token, txnid } = req.body

        console.log('💳 OM Notification Received:', { status, notif_token, txnid })

        // Trouver la commande par notif_token
        const order = await Order.findOne({ 'paymentInfo.orangeMoney.notifToken': notif_token })

        if (!order) {
            console.warn('⚠️ Aucun commande trouvée pour le token:', notif_token)
            return res.status(404).send('Order not found')
        }

        // Mettre à jour le statut
        if (status === 'SUCCESS') {
            order.status = 'confirmed'
            order.paymentInfo.orangeMoney.orangeMoneyStatus = 'SUCCESS'
        } else if (status === 'FAILED') {
            order.status = 'cancelled'
            order.paymentInfo.orangeMoney.orangeMoneyStatus = 'FAILED'
        } else if (status === 'EXPIRED') {
            order.status = 'cancelled'
            order.paymentInfo.orangeMoney.orangeMoneyStatus = 'EXPIRED'
        }

        await order.save()
        console.log(`✅ Commande ${order._id} mise à jour: ${order.status}`)

        // Orange attend un 200 OK
        res.status(200).send('OK')
    } catch (error) {
        console.error('OM Notification handling error:', error)
        res.status(500).send('Internal Server Error')
    }
})

export default router
