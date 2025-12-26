import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Product from '../models/Product.js'
import Cart from '../models/Cart.js'
import Comment from '../models/Comment.js'
import Reservation from '../models/Reservation.js'
import Conversation from '../models/Conversation.js'
import Message from '../models/Message.js'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resto-app'

async function initDatabase() {
  try {
    console.log('🔄 Connexion à MongoDB...')
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('✅ Connecté à MongoDB')

    // Vérifier si la base de données existe déjà
    const db = mongoose.connection.db
    const collections = await db.listCollections().toArray()
    
    if (collections.length > 0) {
      console.log('ℹ️  La base de données existe déjà avec les collections suivantes:')
      collections.forEach(col => console.log(`   - ${col.name}`))
    } else {
      console.log('ℹ️  Nouvelle base de données créée')
    }

    // Créer les index pour les modèles
    console.log('📊 Création des index...')
    
    try {
      // Index pour User
      await User.collection.createIndex({ email: 1 }, { unique: true, background: true })
      console.log('   ✅ Index créé pour User.email')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index User.email existe déjà')
    }
    
    try {
      // Index pour Product
      await Product.collection.createIndex({ name: 'text', description: 'text' }, { background: true })
      await Product.collection.createIndex({ category: 1 }, { background: true })
      console.log('   ✅ Index créés pour Product')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Product existent déjà')
    }
    
    try {
      // Index pour Cart
      await Cart.collection.createIndex({ user: 1 }, { background: true })
      console.log('   ✅ Index créé pour Cart.user')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Cart.user existe déjà')
    }
    
    try {
      // Index pour Comment
      await Comment.collection.createIndex({ product: 1 }, { background: true })
      await Comment.collection.createIndex({ user: 1 }, { background: true })
      console.log('   ✅ Index créés pour Comment')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Comment existent déjà')
    }
    
    try {
      // Index pour Reservation
      await Reservation.collection.createIndex({ user: 1 }, { background: true })
      await Reservation.collection.createIndex({ date: 1 }, { background: true })
      console.log('   ✅ Index créés pour Reservation')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Reservation existent déjà')
    }
    
    try {
      // Index pour Conversation
      await Conversation.collection.createIndex({ participants: 1, lastMessageAt: -1 }, { background: true })
      console.log('   ✅ Index créé pour Conversation')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Conversation existe déjà')
    }
    
    try {
      // Index pour Message
      await Message.collection.createIndex({ conversation: 1, createdAt: -1 }, { background: true })
      await Message.collection.createIndex({ sender: 1 }, { background: true })
      console.log('   ✅ Index créés pour Message')
    } catch (error) {
      if (error.code !== 86) console.log('   ℹ️  Index Message existent déjà')
    }

    // Vérifier si un admin existe
    const adminExists = await User.findOne({ role: 'admin' })
    if (!adminExists) {
      console.log('👤 Création d\'un utilisateur administrateur par défaut...')
      const admin = new User({
        email: 'admin@cuniresto.com',
        password: 'admin123456',
        nom: 'Admin',
        prenom: 'CuniResto',
        role: 'admin'
      })
      await admin.save()
      console.log('   ✅ Admin créé: admin@cuniresto.com / admin123456')
    } else {
      console.log('ℹ️  Un administrateur existe déjà')
    }

    // Vérifier si un utilisateur test existe
    const userExists = await User.findOne({ role: 'user' })
    if (!userExists) {
      console.log('👤 Création d\'un utilisateur test...')
      const testUser = new User({
        email: 'client@test.com',
        password: 'client123',
        nom: 'Test',
        prenom: 'Client',
        role: 'user'
      })
      await testUser.save()
      console.log('   ✅ Utilisateur test créé: client@test.com / client123')
    }

    console.log('\n🎉 Base de données initialisée avec succès!')
    console.log('\n📋 Collections disponibles:')
    const allCollections = await db.listCollections().toArray()
    allCollections.forEach(col => {
      console.log(`   - ${col.name}`)
    })

    process.exit(0)
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error)
    process.exit(1)
  }
}

initDatabase()

