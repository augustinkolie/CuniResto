import express from 'express'
import Company from '../models/Company.js'
import CorporateOrder from '../models/CorporateOrder.js'
import CorporateInvoice from '../models/CorporateInvoice.js'
import User from '../models/User.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// GET - Obtenir toutes les entreprises (admin) ou l'entreprise de l'utilisateur
router.get('/', authenticate, async (req, res) => {
  try {
    let query = {}
    
    // Si ce n'est pas un admin, ne montrer que l'entreprise de l'utilisateur
    if (req.user.role !== 'admin') {
      query.$or = [
        { admin: req.user._id },
        { 'employees.user': req.user._id }
      ]
    }
    
    const companies = await Company.find(query)
      .populate('admin', 'nom prenom email')
      .populate('employees.user', 'nom prenom email')
      .sort({ createdAt: -1 })
    
    res.json({
      success: true,
      companies
    })
  } catch (error) {
    console.error('Erreur récupération entreprises:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des entreprises'
    })
  }
})

// GET - Obtenir une entreprise spécifique
router.get('/:id', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('admin', 'nom prenom email')
      .populate('employees.user', 'nom prenom email')
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier que l'utilisateur peut voir cette entreprise
    if (req.user.role !== 'admin' && 
        company.admin._id.toString() !== req.user._id.toString() &&
        !company.employees.some(emp => emp.user._id.toString() === req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    res.json({
      success: true,
      company
    })
  } catch (error) {
    console.error('Erreur récupération entreprise:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération de l\'entreprise'
    })
  }
})

// POST - Créer une nouvelle entreprise
router.post('/', authenticate, async (req, res) => {
  try {
    // Seuls les admins peuvent créer des entreprises
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }
    
    const {
      name,
      email,
      phone,
      address,
      contactPerson,
      adminId,
      corporatePricing,
      billing
    } = req.body
    
    // Vérifier que l'admin existe
    const admin = await User.findById(adminId)
    if (!admin) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur admin non trouvé'
      })
    }
    
    const company = new Company({
      name,
      email,
      phone,
      address,
      contactPerson,
      admin: adminId,
      corporatePricing: corporatePricing || { enabled: true, discountPercentage: 0 },
      billing: billing || { billingCycle: 'monthly', paymentMethod: 'invoice' }
    })
    
    await company.save()
    await company.populate('admin', 'nom prenom email')
    
    res.status(201).json({
      success: true,
      message: 'Entreprise créée avec succès',
      company
    })
  } catch (error) {
    console.error('Erreur création entreprise:', error)
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Une entreprise avec cet email existe déjà'
      })
    }
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de l\'entreprise'
    })
  }
})

// PUT - Mettre à jour une entreprise
router.put('/:id', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier les permissions (admin ou admin de l'entreprise)
    if (req.user.role !== 'admin' && company.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    const {
      name,
      email,
      phone,
      address,
      contactPerson,
      corporatePricing,
      billing,
      status
    } = req.body
    
    if (name) company.name = name
    if (email) company.email = email
    if (phone) company.phone = phone
    if (address) company.address = address
    if (contactPerson) company.contactPerson = contactPerson
    if (corporatePricing) company.corporatePricing = { ...company.corporatePricing, ...corporatePricing }
    if (billing) company.billing = { ...company.billing, ...billing }
    if (status) company.status = status
    
    await company.save()
    await company.populate('admin', 'nom prenom email')
    await company.populate('employees.user', 'nom prenom email')
    
    res.json({
      success: true,
      message: 'Entreprise mise à jour avec succès',
      company
    })
  } catch (error) {
    console.error('Erreur mise à jour entreprise:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour de l\'entreprise'
    })
  }
})

// POST - Ajouter un employé
router.post('/:id/employees', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier les permissions
    if (req.user.role !== 'admin' && company.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    const { userId, employeeId, department, position } = req.body
    
    // Vérifier que l'utilisateur existe
    const user = await User.findById(userId)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }
    
    // Vérifier que l'employé n'est pas déjà ajouté
    if (company.employees.some(emp => emp.user.toString() === userId)) {
      return res.status(400).json({
        success: false,
        message: 'Cet employé est déjà ajouté à l\'entreprise'
      })
    }
    
    company.employees.push({
      user: userId,
      employeeId,
      department,
      position
    })
    
    await company.save()
    await company.populate('employees.user', 'nom prenom email')
    
    res.json({
      success: true,
      message: 'Employé ajouté avec succès',
      company
    })
  } catch (error) {
    console.error('Erreur ajout employé:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout de l\'employé'
    })
  }
})

// DELETE - Retirer un employé
router.delete('/:id/employees/:employeeId', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier les permissions
    if (req.user.role !== 'admin' && company.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    company.employees = company.employees.filter(
      emp => emp._id.toString() !== req.params.employeeId
    )
    
    await company.save()
    
    res.json({
      success: true,
      message: 'Employé retiré avec succès',
      company
    })
  } catch (error) {
    console.error('Erreur retrait employé:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du retrait de l\'employé'
    })
  }
})

// GET - Obtenir les commandes d'une entreprise
router.get('/:id/orders', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier les permissions
    if (req.user.role !== 'admin' && 
        company.admin.toString() !== req.user._id.toString() &&
        !company.employees.some(emp => emp.user.toString() === req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    const { status, startDate, endDate } = req.query
    let query = { company: req.params.id }
    
    if (status) query.status = status
    if (startDate || endDate) {
      query.orderDate = {}
      if (startDate) query.orderDate.$gte = new Date(startDate)
      if (endDate) query.orderDate.$lte = new Date(endDate)
    }
    
    const orders = await CorporateOrder.find(query)
      .populate('employee', 'nom prenom email')
      .populate('items.product', 'name image')
      .sort({ orderDate: -1 })
    
    res.json({
      success: true,
      orders
    })
  } catch (error) {
    console.error('Erreur récupération commandes:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des commandes'
    })
  }
})

// GET - Obtenir les factures d'une entreprise
router.get('/:id/invoices', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier les permissions
    if (req.user.role !== 'admin' && company.admin.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé'
      })
    }
    
    const { status, startDate, endDate } = req.query
    let query = { company: req.params.id }
    
    if (status) query.status = status
    if (startDate || endDate) {
      query['billingPeriod.startDate'] = {}
      if (startDate) query['billingPeriod.startDate'].$gte = new Date(startDate)
      if (endDate) query['billingPeriod.endDate'].$lte = new Date(endDate)
    }
    
    const invoices = await CorporateInvoice.find(query)
      .populate('orders')
      .sort({ 'billingPeriod.startDate': -1 })
    
    res.json({
      success: true,
      invoices
    })
  } catch (error) {
    console.error('Erreur récupération factures:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des factures'
    })
  }
})

// POST - Créer une commande corporate
router.post('/:id/orders', authenticate, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('corporatePricing.customPrices.product')
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    // Vérifier que l'utilisateur est un employé de l'entreprise
    if (req.user.role !== 'admin' && 
        company.admin.toString() !== req.user._id.toString() &&
        !company.employees.some(emp => emp.user.toString() === req.user._id.toString())) {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Vous devez être un employé de cette entreprise.'
      })
    }
    
    const { items, deliveryInfo, recurrence, notes } = req.body
    
    // Calculer le total avec les tarifs corporate
    let total = 0
    const processedItems = await Promise.all(items.map(async (item) => {
      let price = item.price
      
      // Vérifier s'il y a un prix personnalisé
      if (item.productId && company.corporatePricing.customPrices) {
        const customPrice = company.corporatePricing.customPrices.find(
          cp => cp.product.toString() === item.productId
        )
        if (customPrice) {
          price = customPrice.price
        } else if (company.corporatePricing.enabled && company.corporatePricing.discountPercentage > 0) {
          // Appliquer le pourcentage de réduction
          price = item.price * (1 - company.corporatePricing.discountPercentage / 100)
        }
      } else if (company.corporatePricing.enabled && company.corporatePricing.discountPercentage > 0) {
        price = item.price * (1 - company.corporatePricing.discountPercentage / 100)
      }
      
      const itemTotal = price * item.quantity
      total += itemTotal
      
      return {
        product: item.productId || null,
        name: item.name,
        price: price,
        quantity: item.quantity,
        image: item.image
      }
    }))
    
    const order = new CorporateOrder({
      company: req.params.id,
      employee: req.user._id,
      items: processedItems,
      total,
      deliveryInfo: deliveryInfo || {},
      recurrence: recurrence || { enabled: false },
      notes
    })
    
    // Calculer la prochaine date de livraison si récurrent
    if (recurrence && recurrence.enabled) {
      order.recurrence.nextDeliveryDate = calculateNextDeliveryDate(recurrence)
    }
    
    await order.save()
    await order.populate('employee', 'nom prenom email')
    await order.populate('items.product', 'name image')
    
    // Ajouter la commande à l'entreprise
    company.recurringOrders.push(order._id)
    await company.save()
    
    res.status(201).json({
      success: true,
      message: 'Commande corporate créée avec succès',
      order
    })
  } catch (error) {
    console.error('Erreur création commande corporate:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la création de la commande'
    })
  }
})

// Fonction pour calculer la prochaine date de livraison
function calculateNextDeliveryDate(recurrence) {
  const now = new Date()
  const nextDate = new Date(now)
  
  if (recurrence.frequency === 'daily') {
    nextDate.setDate(nextDate.getDate() + 1)
  } else if (recurrence.frequency === 'weekly') {
    // Trouver le prochain jour de la semaine spécifié
    if (recurrence.daysOfWeek && recurrence.daysOfWeek.length > 0) {
      const currentDay = now.getDay()
      const nextDay = recurrence.daysOfWeek.find(day => day > currentDay) || recurrence.daysOfWeek[0]
      const daysUntilNext = nextDay > currentDay ? nextDay - currentDay : (7 - currentDay) + nextDay
      nextDate.setDate(nextDate.getDate() + daysUntilNext)
    } else {
      nextDate.setDate(nextDate.getDate() + 7)
    }
  } else if (recurrence.frequency === 'monthly') {
    nextDate.setMonth(nextDate.getMonth() + 1)
  }
  
  return nextDate
}

// POST - Générer une facture mensuelle
router.post('/:id/invoices/generate', authenticate, async (req, res) => {
  try {
    // Seuls les admins peuvent générer des factures
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Accès refusé. Admin uniquement.'
      })
    }
    
    const company = await Company.findById(req.params.id)
    
    if (!company) {
      return res.status(404).json({
        success: false,
        message: 'Entreprise non trouvée'
      })
    }
    
    const { startDate, endDate } = req.body
    
    // Récupérer toutes les commandes de la période
    const orders = await CorporateOrder.find({
      company: req.params.id,
      orderDate: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      },
      status: { $ne: 'cancelled' }
    }).populate('items.product', 'name')
    
    if (orders.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucune commande trouvée pour cette période'
      })
    }
    
    // Calculer le total
    const subtotal = orders.reduce((sum, order) => sum + order.total, 0)
    const discount = company.corporatePricing.discountPercentage > 0
      ? subtotal * (company.corporatePricing.discountPercentage / 100)
      : 0
    const tax = (subtotal - discount) * 0.18 // 18% de TVA
    const total = subtotal - discount + tax
    
    // Créer les items de facture
    const invoiceItems = []
    orders.forEach(order => {
      order.items.forEach(item => {
        invoiceItems.push({
          description: item.name,
          quantity: item.quantity,
          unitPrice: item.price,
          total: item.price * item.quantity
        })
      })
    })
    
    // Calculer la date d'échéance (30 jours après la fin de la période)
    const dueDate = new Date(endDate)
    dueDate.setDate(dueDate.getDate() + 30)
    
    const invoice = new CorporateInvoice({
      company: req.params.id,
      billingPeriod: {
        startDate: new Date(startDate),
        endDate: new Date(endDate)
      },
      orders: orders.map(o => o._id),
      items: invoiceItems,
      subtotal,
      discount,
      tax,
      total,
      dueDate,
      paymentMethod: company.billing.paymentMethod,
      status: 'sent'
    })
    
    await invoice.save()
    
    // Mettre à jour le solde de l'entreprise
    company.billing.currentBalance += total
    await company.save()
    
    await invoice.populate('orders')
    
    res.status(201).json({
      success: true,
      message: 'Facture générée avec succès',
      invoice
    })
  } catch (error) {
    console.error('Erreur génération facture:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la génération de la facture'
    })
  }
})

export default router


