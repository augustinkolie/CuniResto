import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'

dotenv.config()

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resto-app'

async function createAdmin() {
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    console.log('✅ Connecté à MongoDB')

    // Vérifier si un admin existe déjà
    const existingAdmin = await User.findOne({ role: 'admin' })
    if (existingAdmin) {
      console.log('ℹ️  Un administrateur existe déjà:', existingAdmin.email)
      console.log('   Vous pouvez utiliser cet email pour vous connecter.')
      process.exit(0)
    }

    // Créer un utilisateur admin par défaut
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@cuniresto.com'
    const adminPassword = process.env.ADMIN_PASSWORD || 'admin123456'
    const adminNom = process.env.ADMIN_NOM || 'Admin'
    const adminPrenom = process.env.ADMIN_PRENOM || 'CuniResto'

    // Vérifier si l'email existe déjà
    const existingUser = await User.findOne({ email: adminEmail })
    if (existingUser) {
      // Mettre à jour le rôle existant
      existingUser.role = 'admin'
      await existingUser.save()
      console.log('✅ Utilisateur existant promu administrateur:', adminEmail)
    } else {
      // Créer un nouvel admin
      const admin = new User({
        email: adminEmail,
        password: adminPassword,
        nom: adminNom,
        prenom: adminPrenom,
        role: 'admin'
      })
      await admin.save()
      console.log('✅ Administrateur créé avec succès!')
      console.log('📧 Email:', adminEmail)
      console.log('🔑 Mot de passe:', adminPassword)
      console.log('⚠️  Changez le mot de passe après la première connexion!')
    }

    process.exit(0)
  } catch (error) {
    console.error('❌ Erreur:', error)
    process.exit(1)
  }
}

createAdmin()





