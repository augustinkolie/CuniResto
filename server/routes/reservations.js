import express from 'express'
import jwt from 'jsonwebtoken'
import Reservation from '../models/Reservation.js'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Créer une réservation (authentification optionnelle)
router.post('/', async (req, res) => {
  try {
    // Essayer d'authentifier l'utilisateur si un token est fourni
    let userId = null
    if (req.headers.authorization) {
      try {
        const token = req.headers.authorization.split(' ')[1] || req.headers.authorization
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production')
        const user = await User.findById(decoded.userId).select('-password')
        if (user) {
          userId = user._id
          console.log('✅ Utilisateur authentifié pour réservation:', user.email)
        }
      } catch (authError) {
        // Si l'authentification échoue, continuer sans utilisateur (réservation anonyme)
        console.log('ℹ️  Authentification optionnelle échouée, réservation anonyme')
      }
    }

    // Log pour déboguer - voir exactement ce qui est reçu
    console.log('📥 Données reçues (brutes):', JSON.stringify(req.body, null, 2))
    
    const { nom, prenom, email, telephone, date, time, guests, message } = req.body
    
    // Fonction helper pour vérifier si une valeur est vide
    const isEmpty = (value) => {
      if (value === null || value === undefined) return true
      if (typeof value === 'string') {
        const trimmed = value.trim()
        return trimmed === '' || trimmed === 'undefined' || trimmed === 'null'
      }
      return false
    }
    
    // Validation des champs requis avec vérification stricte
    const missingFields = []
    const receivedValues = {}
    
    // Vérifier chaque champ individuellement
    if (isEmpty(nom)) {
      missingFields.push('nom')
      receivedValues.nom = nom
    } else {
      receivedValues.nom = `"${nom}" (${typeof nom})`
    }
    
    if (isEmpty(prenom)) {
      missingFields.push('prenom')
      receivedValues.prenom = prenom
    } else {
      receivedValues.prenom = `"${prenom}" (${typeof prenom})`
    }
    
    if (isEmpty(email)) {
      missingFields.push('email')
      receivedValues.email = email
    } else {
      receivedValues.email = `"${email}" (${typeof email})`
    }
    
    if (isEmpty(telephone)) {
      missingFields.push('telephone')
      receivedValues.telephone = telephone
    } else {
      receivedValues.telephone = `"${telephone}" (${typeof telephone})`
    }
    
    if (isEmpty(date)) {
      missingFields.push('date')
      receivedValues.date = date
    } else {
      receivedValues.date = `"${date}" (${typeof date})`
    }
    
    if (isEmpty(time)) {
      missingFields.push('time')
      receivedValues.time = time
    } else {
      receivedValues.time = `"${time}" (${typeof time})`
    }
    
    // Pour guests, accepter les nombres et les chaînes numériques
    if (guests === null || guests === undefined || guests === '') {
      missingFields.push('guests')
      receivedValues.guests = guests
    } else if (typeof guests === 'string' && guests.trim() === '') {
      missingFields.push('guests')
      receivedValues.guests = guests
    } else {
      receivedValues.guests = `"${guests}" (${typeof guests})`
    }
    
    if (missingFields.length > 0) {
      console.log('❌ Champs manquants:', missingFields)
      console.log('📋 Valeurs reçues:', receivedValues)
      console.log('📦 Body complet:', JSON.stringify(req.body, null, 2))
      return res.status(400).json({
        success: false,
        message: `Les champs suivants sont requis: ${missingFields.join(', ')}`,
        missingFields,
        received: receivedValues
      })
    }
    
    // Nettoyer les valeurs
    const cleanNom = nom.trim()
    const cleanPrenom = prenom.trim()
    const cleanEmail = email.trim().toLowerCase()
    const cleanTelephone = telephone.trim()
    const cleanDate = date.trim()
    const cleanTime = time.trim()
    
    // Validation de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Format d\'email invalide',
        received: cleanEmail
      })
    }
    
    // Validation du nombre de personnes
    const numGuests = typeof guests === 'number' ? guests : parseInt(String(guests).trim())
    if (isNaN(numGuests) || numGuests < 1 || numGuests > 20) {
      return res.status(400).json({
        success: false,
        message: 'Le nombre de personnes doit être entre 1 et 20',
        received: guests,
        parsed: numGuests
      })
    }
    
    // Validation de la date
    const reservationDate = new Date(cleanDate)
    if (isNaN(reservationDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Date invalide',
        received: cleanDate
      })
    }
    
    // Vérifier que la date est dans le futur
    const now = new Date()
    now.setHours(0, 0, 0, 0)
    reservationDate.setHours(0, 0, 0, 0)
    
    if (reservationDate < now) {
      return res.status(400).json({
        success: false,
        message: 'La date de réservation doit être dans le futur'
      })
    }
    
    // Validation de l'heure
    const timeRegex = /^([0-1][0-9]|2[0-3]):[0-5][0-9]$/
    if (!timeRegex.test(cleanTime)) {
      return res.status(400).json({
        success: false,
        message: 'Format d\'heure invalide (HH:MM)',
        received: cleanTime
      })
    }
    
    // Vérifier que l'heure est dans les horaires d'ouverture (11h - 23h)
    const [hours] = cleanTime.split(':').map(Number)
    if (hours < 11 || hours >= 23) {
      return res.status(400).json({
        success: false,
        message: 'Les réservations sont disponibles de 11h à 23h'
      })
    }
    
    // Vérifier que la date/heure n'est pas dans le passé
    const fullDateTime = new Date(cleanDate)
    const [h, m] = cleanTime.split(':').map(Number)
    fullDateTime.setHours(h, m, 0, 0)
    
    if (fullDateTime < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'La date et l\'heure ne peuvent pas être dans le passé'
      })
    }
    
    // Vérifier s'il n'y a pas déjà trop de réservations à cette heure
    const existingReservations = await Reservation.countDocuments({
      date: {
        $gte: new Date(fullDateTime.getTime() - 30 * 60000), // 30 minutes avant
        $lte: new Date(fullDateTime.getTime() + 30 * 60000)  // 30 minutes après
      },
      status: { $in: ['pending', 'confirmed'] }
    })
    
    if (existingReservations >= 10) {
      return res.status(400).json({
        success: false,
        message: 'Désolé, cette heure est déjà complète. Veuillez choisir une autre heure.'
      })
    }
    
    // Créer la réservation
    const reservation = new Reservation({
      user: userId,
      nom: cleanNom,
      prenom: cleanPrenom,
      email: cleanEmail,
      telephone: cleanTelephone,
      date: fullDateTime,
      time: cleanTime,
      guests: numGuests,
      message: message && message.trim() !== '' ? message.trim() : undefined,
      status: 'pending'
    })
    
    await reservation.save()
    
    console.log('✅ Réservation créée:', {
      id: reservation._id,
      nom: reservation.nom,
      prenom: reservation.prenom,
      email: reservation.email,
      date: reservation.date,
      time: reservation.time,
      guests: reservation.guests
    })
    
    res.status(201).json({
      success: true,
      message: 'Réservation créée avec succès',
      reservation: {
        _id: reservation._id,
        nom: reservation.nom,
        prenom: reservation.prenom,
        email: reservation.email,
        telephone: reservation.telephone,
        date: reservation.date,
        time: reservation.time,
        guests: reservation.guests,
        message: reservation.message,
        status: reservation.status,
        createdAt: reservation.createdAt
      }
    })
  } catch (error) {
    console.error('❌ Erreur création réservation:', error)
    
    // Gestion des erreurs de validation Mongoose
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return res.status(400).json({
        success: false,
        message: 'Erreur de validation',
        errors
      })
    }
    
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la réservation'
    })
  }
})

// Obtenir les réservations de l'utilisateur (nécessite authentification)
router.get('/my-reservations', authenticate, async (req, res) => {
  try {
    console.log('🔍 Récupération des réservations pour:', req.user.email)
    
    const reservations = await Reservation.find({ user: req.user._id })
      .sort({ date: -1, time: -1 })
      .select('-__v')
    
    console.log(`✅ ${reservations.length} réservation(s) trouvée(s)`)
    
    res.json({
      success: true,
      reservations: reservations.map(r => ({
        _id: r._id,
        nom: r.nom,
        prenom: r.prenom,
        email: r.email,
        telephone: r.telephone,
        date: r.date,
        time: r.time,
        guests: r.guests,
        message: r.message,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt
      }))
    })
  } catch (error) {
    console.error('❌ Erreur récupération réservations:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des réservations'
    })
  }
})

// Obtenir toutes les réservations (Admin uniquement)
router.get('/', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin requis.'
      })
    }
    
    console.log('🔍 Récupération de toutes les réservations (Admin)')
    
    const { status, date, page = 1, limit = 50 } = req.query
    const query = {}
    
    if (status) {
      query.status = status
    }
    
    if (date) {
      const startDate = new Date(date)
      startDate.setHours(0, 0, 0, 0)
      const endDate = new Date(date)
      endDate.setHours(23, 59, 59, 999)
      query.date = { $gte: startDate, $lte: endDate }
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit)
    
    const [reservations, total] = await Promise.all([
      Reservation.find(query)
        .populate('user', 'nom prenom email')
        .sort({ date: -1, time: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-__v'),
      Reservation.countDocuments(query)
    ])
    
    console.log(`✅ ${reservations.length} réservation(s) trouvée(s) sur ${total}`)
    
    res.json({
      success: true,
      reservations: reservations.map(r => ({
        _id: r._id,
        user: r.user,
        nom: r.nom,
        prenom: r.prenom,
        email: r.email,
        telephone: r.telephone,
        date: r.date,
        time: r.time,
        guests: r.guests,
        message: r.message,
        status: r.status,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt
      })),
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    })
  } catch (error) {
    console.error('❌ Erreur récupération réservations:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des réservations'
    })
  }
})

// Mettre à jour le statut d'une réservation (Admin uniquement)
router.put('/:id/status', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin requis.'
      })
    }
    
    const { status } = req.body
    
    // Validation du statut
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed']
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Statuts valides: ${validStatuses.join(', ')}`
      })
    }
    
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).select('-__v')
    
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      })
    }
    
    console.log('✅ Statut réservation mis à jour:', {
      id: reservation._id,
      ancienStatut: reservation.status,
      nouveauStatut: status
    })
    
    res.json({
      success: true,
      message: 'Statut de la réservation mis à jour',
      reservation: {
        _id: reservation._id,
        nom: reservation.nom,
        prenom: reservation.prenom,
        email: reservation.email,
        telephone: reservation.telephone,
        date: reservation.date,
        time: reservation.time,
        guests: reservation.guests,
        message: reservation.message,
        status: reservation.status,
        createdAt: reservation.createdAt,
        updatedAt: reservation.updatedAt
      }
    })
  } catch (error) {
    console.error('❌ Erreur mise à jour réservation:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la réservation'
    })
  }
})

// Supprimer une réservation (Admin uniquement)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin requis.'
      })
    }
    
    const reservation = await Reservation.findByIdAndDelete(req.params.id)
    
    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Réservation non trouvée'
      })
    }
    
    console.log('✅ Réservation supprimée:', reservation._id)
    
    res.json({
      success: true,
      message: 'Réservation supprimée avec succès'
    })
  } catch (error) {
    console.error('❌ Erreur suppression réservation:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la réservation'
    })
  }
})

export default router

