import express from 'express'
import mongoose from 'mongoose'
import LoyaltyPoints from '../models/LoyaltyPoints.js'
import Referral from '../models/Referral.js'
import Reward from '../models/Reward.js'
import User from '../models/User.js'
import TableOrder from '../models/TableOrder.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Middleware pour vérifier le rôle admin
const isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Accès refusé. Admin uniquement.'
    })
  }
  next()
}

// Configuration des points (peut être dans .env)
const POINTS_PER_ORDER = 10 // Points par commande
const POINTS_PER_1000_FCFA = 1 // 1 point pour 1000 FCFA
const REFERRER_POINTS = 500 // Points pour le parrain
const REFERRED_POINTS = 300 // Points pour le filleul
const CASHBACK_PERCENTAGE = 5 // 5% de cashback

// Obtenir les points de fidélité de l'utilisateur
router.get('/points', authenticate, async (req, res) => {
  try {
    let loyalty = await LoyaltyPoints.findOne({ user: req.user._id })
    
    if (!loyalty) {
      // Créer un nouveau compte de fidélité
      loyalty = new LoyaltyPoints({
        user: req.user._id,
        totalPoints: 0,
        availablePoints: 0,
        usedPoints: 0
      })
      await loyalty.save()
    }
    
    await loyalty.populate('user', 'nom prenom email referralCode')
    
    res.json({
      success: true,
      loyalty
    })
  } catch (error) {
    console.error('Erreur récupération points:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des points'
    })
  }
})

// Obtenir l'historique des transactions
router.get('/transactions', authenticate, async (req, res) => {
  try {
    const loyalty = await LoyaltyPoints.findOne({ user: req.user._id })
    
    if (!loyalty) {
      return res.json({
        success: true,
        transactions: []
      })
    }
    
    const transactions = loyalty.transactions
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 50) // Dernières 50 transactions
    
    res.json({
      success: true,
      transactions
    })
  } catch (error) {
    console.error('Erreur récupération transactions:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des transactions'
    })
  }
})

// Obtenir les récompenses disponibles
router.get('/rewards', authenticate, async (req, res) => {
  try {
    const loyalty = await LoyaltyPoints.findOne({ user: req.user._id })
    const userLevel = loyalty?.level || 'bronze'
    
    const levelOrder = { bronze: 0, silver: 1, gold: 2, platinum: 3 }
    const userLevelOrder = levelOrder[userLevel]
    
    const rewards = await Reward.find({
      active: true,
      $or: [
        { expiryDate: { $gte: new Date() } },
        { expiryDate: null }
      ]
    })
      .sort({ pointsCost: 1 })
    
    // Filtrer par niveau
    const availableRewards = rewards.filter(reward => {
      const rewardLevelOrder = levelOrder[reward.minLevel] || 0
      return userLevelOrder >= rewardLevelOrder
    })
    
    res.json({
      success: true,
      rewards: availableRewards,
      userLevel
    })
  } catch (error) {
    console.error('Erreur récupération récompenses:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des récompenses'
    })
  }
})

// Échanger des points contre une récompense
router.post('/rewards/:rewardId/redeem', authenticate, async (req, res) => {
  try {
    const { rewardId } = req.params
    
    const reward = await Reward.findById(rewardId)
    if (!reward || !reward.active) {
      return res.status(404).json({
        success: false,
        message: 'Récompense non trouvée ou inactive'
      })
    }
    
    // Vérifier le stock
    if (reward.stock !== -1 && reward.used >= reward.stock) {
      return res.status(400).json({
        success: false,
        message: 'Récompense épuisée'
      })
    }
    
    let loyalty = await LoyaltyPoints.findOne({ user: req.user._id })
    if (!loyalty) {
      loyalty = new LoyaltyPoints({ user: req.user._id })
      await loyalty.save()
    }
    
    // Vérifier le niveau
    const levelOrder = { bronze: 0, silver: 1, gold: 2, platinum: 3 }
    if (levelOrder[loyalty.level] < levelOrder[reward.minLevel]) {
      return res.status(400).json({
        success: false,
        message: `Niveau ${reward.minLevel} requis. Votre niveau actuel: ${loyalty.level}`
      })
    }
    
    // Vérifier les points disponibles
    if (loyalty.availablePoints < reward.pointsCost) {
      return res.status(400).json({
        success: false,
        message: 'Points insuffisants'
      })
    }
    
    // Utiliser les points
    loyalty.usePoints(reward.pointsCost, `Échange: ${reward.name}`)
    loyalty.rewards.push({
      rewardId: reward._id,
      redeemedAt: new Date()
    })
    await loyalty.save()
    
    // Mettre à jour le stock
    if (reward.stock !== -1) {
      reward.used += 1
      await reward.save()
    }
    
    res.json({
      success: true,
      message: 'Récompense échangée avec succès',
      loyalty,
      reward
    })
  } catch (error) {
    console.error('Erreur échange récompense:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'échange de la récompense'
    })
  }
})

// Enregistrer un code de parrainage
// Route: POST /api/loyalty/referral/use
router.post('/referral/use', authenticate, async (req, res) => {
  try {
    console.log('🔍 POST /referral/use - User ID:', req.user._id)
    console.log('📥 Body:', req.body)
    
    const { referralCode } = req.body
    
    if (!referralCode || !referralCode.trim()) {
      console.log('❌ Code manquant')
      return res.status(400).json({
        success: false,
        message: 'Code de parrainage requis'
      })
    }
    
    const codeToUse = referralCode.trim().toUpperCase()
    console.log('🔍 Recherche du code:', codeToUse)
    
    // Vérifier que l'utilisateur n'a pas déjà utilisé un code
    const existingReferral = await Referral.findOne({ referred: req.user._id })
    if (existingReferral) {
      console.log('❌ Utilisateur a déjà utilisé un code')
      return res.status(400).json({
        success: false,
        message: 'Vous avez déjà utilisé un code de parrainage'
      })
    }
    
    // Trouver le parrain
    const referrer = await User.findOne({ referralCode: codeToUse })
    console.log('🔍 Parrain trouvé:', referrer ? referrer.email : 'AUCUN')
    
    if (!referrer) {
      console.log('❌ Code invalide:', codeToUse)
      return res.status(404).json({
        success: false,
        message: 'Code de parrainage invalide ou introuvable'
      })
    }
    
    // Vérifier qu'on ne parraine pas soi-même
    if (referrer._id.toString() === req.user._id.toString()) {
      console.log('❌ Tentative d\'utiliser son propre code')
      return res.status(400).json({
        success: false,
        message: 'Vous ne pouvez pas utiliser votre propre code de parrainage. Veuillez utiliser le code d\'un autre utilisateur pour bénéficier des points de parrainage.'
      })
    }
    
    // Créer le parrainage
    try {
      // Vérifier à nouveau qu'il n'y a pas déjà un parrainage pour cet utilisateur
      const duplicateCheck = await Referral.findOne({ 
        $or: [
          { referred: req.user._id },
          { referralCode: codeToUse, referred: req.user._id }
        ]
      })
      
      if (duplicateCheck) {
        console.log('❌ Parrainage déjà existant pour cet utilisateur')
        return res.status(400).json({
          success: false,
          message: 'Vous avez déjà utilisé un code de parrainage'
        })
      }
      
      const referral = new Referral({
        referrer: referrer._id,
        referred: req.user._id,
        referralCode: codeToUse,
        status: 'pending'
      })
      await referral.save()
      console.log('✅ Parrainage créé avec succès:', referral._id)
      
      res.json({
        success: true,
        message: 'Code de parrainage enregistré avec succès ! Vous gagnerez 300 points après votre première commande.',
        referral
      })
    } catch (saveError) {
      console.error('❌ Erreur sauvegarde parrainage:', saveError)
      console.error('Détails:', saveError.message)
      console.error('Code:', saveError.code)
      console.error('Name:', saveError.name)
      
      // Vérifier si c'est une erreur de duplication
      if (saveError.code === 11000 || saveError.name === 'MongoServerError') {
        // Vérifier quel champ cause la duplication
        if (saveError.keyPattern?.referred) {
          return res.status(400).json({
            success: false,
            message: 'Vous avez déjà utilisé un code de parrainage'
          })
        } else if (saveError.keyPattern?.referralCode) {
          return res.status(400).json({
            success: false,
            message: 'Ce code de parrainage a déjà été utilisé par un autre utilisateur'
          })
        }
        
        return res.status(400).json({
          success: false,
          message: 'Ce code de parrainage a déjà été utilisé'
        })
      }
      
      // Erreur de validation
      if (saveError.name === 'ValidationError') {
        const validationErrors = Object.values(saveError.errors || {}).map(e => e.message).join(', ')
        return res.status(400).json({
          success: false,
          message: `Données invalides: ${validationErrors}`
        })
      }
      
      throw saveError
    }
  } catch (error) {
    console.error('❌ Erreur enregistrement parrainage:', error)
    console.error('Stack:', error.stack)
    
    // Messages d'erreur spécifiques
    let errorMessage = 'Erreur lors de l\'enregistrement du code de parrainage'
    
    if (error.name === 'ValidationError') {
      errorMessage = 'Données invalides. Veuillez réessayer.'
    } else if (error.name === 'CastError') {
      errorMessage = 'Format de code invalide'
    } else if (error.message) {
      errorMessage = error.message
    }
    
    res.status(500).json({
      success: false,
      message: errorMessage
    })
  }
})

// Obtenir les informations de parrainage
router.get('/referral', authenticate, async (req, res) => {
  try {
    console.log('🔍 GET /referral - User ID:', req.user._id)
    console.log('🔍 User object:', JSON.stringify(req.user, null, 2))
    
    // Récupérer l'utilisateur complet depuis la base
    let user = await User.findById(req.user._id)
    
    if (!user) {
      console.error('❌ Utilisateur non trouvé dans la base:', req.user._id)
      // Générer un code basé sur l'ID même si l'utilisateur n'existe pas
      const fallbackCode = `U${req.user._id.toString().slice(-8).toUpperCase()}`
      return res.json({
        success: true,
        referralCode: fallbackCode,
        referralsAsReferrer: [],
        referralAsReferred: null,
        totalReferrals: 0,
        completedReferrals: 0
      })
    }
    
    console.log('👤 Utilisateur trouvé:', user.email)
    console.log('   Prénom:', user.prenom)
    console.log('   Code actuel:', user.referralCode || 'AUCUN')
    console.log('   Type code:', typeof user.referralCode)
    
    // FORCER la génération du code TOUJOURS (même s'il existe déjà, on le régénère pour être sûr)
    let finalReferralCode = null
    
    // Fonction pour générer un code
    const generateUniqueCode = async () => {
      const prefix = (user.prenom && user.prenom.length > 0) ? user.prenom.charAt(0).toUpperCase() : 'U'
      let attempts = 0
      let code = null
      
      while (!code && attempts < 100) {
        const random = Math.random().toString(36).substring(2, 8).toUpperCase()
        const candidateCode = `${prefix}${random}`
        
        // Vérifier si le code existe déjà
        const existing = await User.findOne({ 
          referralCode: candidateCode,
          _id: { $ne: user._id } // Exclure l'utilisateur actuel
        })
        
        if (!existing) {
          code = candidateCode
        }
        attempts++
      }
      
      // Si après 100 tentatives on n'a pas trouvé, utiliser un code basé sur l'ID
      if (!code) {
        code = `${prefix}${user._id.toString().slice(-7).toUpperCase()}`
      }
      
      return code
    }
    
    // Générer un nouveau code
    finalReferralCode = await generateUniqueCode()
    console.log('✅ Code généré:', finalReferralCode)
    
    // Sauvegarder le code dans la base
    try {
      const updateResult = await User.updateOne(
        { _id: user._id },
        { $set: { referralCode: finalReferralCode } }
      )
      console.log('✅ Code sauvegardé. Résultat update:', updateResult)
      
      // Recharger pour confirmer
      user = await User.findById(req.user._id)
      console.log('✅ Code après rechargement:', user.referralCode)
      
      // Utiliser le code de la base si disponible, sinon celui généré
      finalReferralCode = user.referralCode || finalReferralCode
    } catch (saveError) {
      console.error('❌ Erreur sauvegarde:', saveError)
      // Continuer avec le code généré même si la sauvegarde échoue
    }
    
    // S'assurer qu'on a toujours un code
    if (!finalReferralCode || finalReferralCode.trim() === '') {
      finalReferralCode = `U${user._id.toString().slice(-8).toUpperCase()}`
    }
    
    console.log('✅ Code final garanti:', finalReferralCode)
    
    // Parrainages où l'utilisateur est le parrain
    const referralsAsReferrer = await Referral.find({ referrer: req.user._id })
      .populate('referred', 'nom prenom email createdAt')
      .sort({ createdAt: -1 })
    
    // Parrainage où l'utilisateur est le filleul
    const referralAsReferred = await Referral.findOne({ referred: req.user._id })
      .populate('referrer', 'nom prenom email')
    
    const response = {
      success: true,
      referralCode: finalReferralCode,
      referralsAsReferrer: referralsAsReferrer || [],
      referralAsReferred: referralAsReferred || null,
      totalReferrals: referralsAsReferrer.length,
      completedReferrals: referralsAsReferrer.filter(r => r.status === 'completed').length
    }
    
    console.log('📤 Réponse finale:', JSON.stringify(response, null, 2))
    
    res.json(response)
  } catch (error) {
    console.error('❌ Erreur récupération parrainage:', error)
    console.error('Stack:', error.stack)
    
    // Même en cas d'erreur, retourner un code basé sur l'ID
    const fallbackCode = `U${req.user?._id?.toString().slice(-8).toUpperCase() || 'ERROR'}`
    
    res.json({
      success: true,
      referralCode: fallbackCode,
      referralsAsReferrer: [],
      referralAsReferred: null,
      totalReferrals: 0,
      completedReferrals: 0
    })
  }
})

// Générer un code de parrainage pour un utilisateur existant
router.post('/referral/generate', authenticate, async (req, res) => {
  try {
    let user = await User.findById(req.user._id)
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }
    
    // Générer un nouveau code (même si l'utilisateur en a déjà un, pour forcer la régénération)
    const generateCode = async () => {
      const prefix = user.prenom?.charAt(0).toUpperCase() || 'U'
      let code = `${prefix}${Math.random().toString(36).substring(2, 8).toUpperCase()}`
      let exists = true
      let attempts = 0
      
      while (exists && attempts < 30) {
        const existing = await User.findOne({ referralCode: code })
        if (!existing) {
          exists = false
        } else {
          code = `${prefix}${Math.random().toString(36).substring(2, 8).toUpperCase()}`
          attempts++
        }
      }
      
      return code
    }
    
    try {
      user.referralCode = await generateCode()
      await user.save()
      console.log(`✅ Code de parrainage généré pour ${user.email}: ${user.referralCode}`)
      
      res.json({
        success: true,
        message: 'Code de parrainage généré avec succès',
        referralCode: user.referralCode
      })
    } catch (saveError) {
      console.error('❌ Erreur sauvegarde code:', saveError)
      // Code de secours basé sur l'ID
      user.referralCode = `U${user._id.toString().slice(-6).toUpperCase()}`
      await user.save()
      
      res.json({
        success: true,
        message: 'Code de parrainage généré avec succès (code de secours)',
        referralCode: user.referralCode
      })
    }
  } catch (error) {
    console.error('Erreur génération code parrainage:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la génération du code de parrainage'
    })
  }
})

// Demander un cashback Orange Money
router.post('/cashback/request', authenticate, async (req, res) => {
  try {
    const { amount, orangeMoneyNumber } = req.body
    
    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Montant invalide'
      })
    }
    
    if (!orangeMoneyNumber) {
      return res.status(400).json({
        success: false,
        message: 'Numéro Orange Money requis'
      })
    }
    
    let loyalty = await LoyaltyPoints.findOne({ user: req.user._id })
    if (!loyalty) {
      loyalty = new LoyaltyPoints({ user: req.user._id })
      await loyalty.save()
    }
    
    // Vérifier que l'utilisateur a assez de points
    // 1 point = 10 FCFA de cashback
    const pointsNeeded = Math.ceil(amount / 10)
    
    if (loyalty.availablePoints < pointsNeeded) {
      return res.status(400).json({
        success: false,
        message: `Points insuffisants. Nécessaire: ${pointsNeeded} points`
      })
    }
    
    // Utiliser les points
    loyalty.usePoints(pointsNeeded, `Cashback Orange Money: ${amount} FCFA`)
    await loyalty.save()
    
    // Mettre à jour le numéro Orange Money de l'utilisateur
    await User.findByIdAndUpdate(req.user._id, {
      orangeMoneyNumber: orangeMoneyNumber
    })
    
    // En production, ici on ferait l'appel à l'API Orange Money
    // Pour l'instant, on simule juste
    
    res.json({
      success: true,
      message: `Demande de cashback de ${amount} FCFA envoyée au ${orangeMoneyNumber}`,
      cashback: {
        amount,
        orangeMoneyNumber,
        pointsUsed: pointsNeeded,
        status: 'pending'
      }
    })
  } catch (error) {
    console.error('Erreur demande cashback:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la demande de cashback'
    })
  }
})

// Calculer et attribuer des points après une commande (appelé depuis la route tables)
export const awardPointsForOrder = async (userId, orderTotal, orderId) => {
  try {
    let loyalty = await LoyaltyPoints.findOne({ user: userId })
    if (!loyalty) {
      loyalty = new LoyaltyPoints({ user: userId })
      await loyalty.save()
    }
    
    // Calculer les points
    const basePoints = POINTS_PER_ORDER
    const amountPoints = Math.floor(orderTotal / 1000) * POINTS_PER_1000_FCFA
    const totalPoints = basePoints + amountPoints
    
    // Ajouter les points
    loyalty.addPoints(
      totalPoints,
      'order',
      `Points gagnés pour commande de ${orderTotal.toLocaleString('fr-FR')} FCFA`,
      orderId
    )
    
    await loyalty.save()
    
    // Vérifier le parrainage
    const referral = await Referral.findOne({ 
      referred: userId,
      status: 'pending'
    })
    
    if (referral && !referral.firstOrderCompleted) {
      // Première commande du filleul
      referral.firstOrderCompleted = true
      referral.firstOrderId = orderId
      referral.status = 'completed'
      
      // Récompenser le parrain
      let referrerLoyalty = await LoyaltyPoints.findOne({ user: referral.referrer })
      if (!referrerLoyalty) {
        referrerLoyalty = new LoyaltyPoints({ user: referral.referrer })
        await referrerLoyalty.save()
      }
      
      referrerLoyalty.addPoints(
        REFERRER_POINTS,
        'referral',
        `Parrainage: ${referral.referred} a effectué sa première commande`
      )
      referral.referrerReward.points = REFERRER_POINTS
      referral.referrerReward.rewardedAt = new Date()
      await referrerLoyalty.save()
      
      // Récompenser le filleul
      loyalty.addPoints(
        REFERRED_POINTS,
        'referral',
        'Bonus parrainage: première commande'
      )
      referral.referredReward.points = REFERRED_POINTS
      referral.referredReward.rewardedAt = new Date()
      await loyalty.save()
      
      await referral.save()
    }
    
    return { points: totalPoints, loyalty }
  } catch (error) {
    console.error('Erreur attribution points:', error)
    return null
  }
}

// Calculer le cashback pour une commande
export const calculateCashback = (orderTotal) => {
  return Math.floor((orderTotal * CASHBACK_PERCENTAGE) / 100)
}

// Obtenir les statistiques de fidélité (Admin)
router.get('/admin/statistics', authenticate, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments()
    const totalLoyaltyAccounts = await LoyaltyPoints.countDocuments()
    const totalPointsIssued = await LoyaltyPoints.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: '$totalPoints' }
        }
      }
    ])
    
    const totalReferrals = await Referral.countDocuments()
    const completedReferrals = await Referral.countDocuments({ status: 'completed' })
    
    const levelDistribution = await LoyaltyPoints.aggregate([
      {
        $group: {
          _id: '$level',
          count: { $sum: 1 }
        }
      }
    ])
    
    res.json({
      success: true,
      statistics: {
        totalUsers,
        totalLoyaltyAccounts,
        totalPointsIssued: totalPointsIssued[0]?.total || 0,
        totalReferrals,
        completedReferrals,
        levelDistribution
      }
    })
  } catch (error) {
    console.error('Erreur statistiques fidélité:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des statistiques'
    })
  }
})

// Créer une récompense (Admin)
router.post('/admin/rewards', authenticate, isAdmin, async (req, res) => {
  try {
    const { name, description, pointsCost, type, value, valueType, category, minLevel, stock, expiryDate } = req.body
    
    if (!name || !pointsCost || !type || !value) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs requis doivent être remplis'
      })
    }
    
    const reward = new Reward({
      name,
      description,
      pointsCost,
      type,
      value,
      valueType: valueType || 'fixed',
      category: category || 'discount',
      minLevel: minLevel || 'bronze',
      stock: stock || -1,
      expiryDate: expiryDate ? new Date(expiryDate) : null,
      active: true
    })
    
    await reward.save()
    
    res.status(201).json({
      success: true,
      message: 'Récompense créée avec succès',
      reward
    })
  } catch (error) {
    console.error('Erreur création récompense:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la récompense'
    })
  }
})

// Obtenir toutes les récompenses (Admin)
router.get('/admin/rewards', authenticate, isAdmin, async (req, res) => {
  try {
    const rewards = await Reward.find({})
      .sort({ createdAt: -1 })
    
    res.json({
      success: true,
      rewards
    })
  } catch (error) {
    console.error('Erreur récupération récompenses:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des récompenses'
    })
  }
})

// Obtenir tous les parrainages avec détails (Admin)
router.get('/admin/referrals', authenticate, isAdmin, async (req, res) => {
  try {
    const referrals = await Referral.find({})
      .populate('referrer', 'nom prenom email referralCode')
      .populate('referred', 'nom prenom email')
      .populate('firstOrderId', 'total status createdAt')
      .sort({ createdAt: -1 })
    
    // Statistiques
    const stats = {
      total: referrals.length,
      pending: referrals.filter(r => r.status === 'pending').length,
      completed: referrals.filter(r => r.status === 'completed').length,
      rewarded: referrals.filter(r => r.status === 'rewarded').length,
      totalPointsGiven: referrals.reduce((sum, r) => 
        sum + (r.referrerReward.points || 0) + (r.referredReward.points || 0), 0
      ),
      totalReferrerPoints: referrals.reduce((sum, r) => sum + (r.referrerReward.points || 0), 0),
      totalReferredPoints: referrals.reduce((sum, r) => sum + (r.referredReward.points || 0), 0)
    }
    
    res.json({
      success: true,
      referrals,
      stats
    })
  } catch (error) {
    console.error('Erreur récupération parrainages:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des parrainages'
    })
  }
})

export default router

