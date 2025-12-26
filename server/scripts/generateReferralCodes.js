import mongoose from 'mongoose'
import User from '../models/User.js'
import dotenv from 'dotenv'

dotenv.config()

// Fonction pour générer un code de parrainage unique
const generateReferralCode = async (prenom) => {
  const prefix = prenom?.charAt(0).toUpperCase() || 'U'
  let code = `${prefix}${Math.random().toString(36).substring(2, 8).toUpperCase()}`
  let exists = true
  let attempts = 0
  
  while (exists && attempts < 20) {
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

// Script pour générer des codes pour tous les utilisateurs existants
const generateCodesForAllUsers = async () => {
  try {
    // Connexion à MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/blague2'
    await mongoose.connect(mongoUri)
    console.log('✅ Connecté à MongoDB')

    // Trouver tous les utilisateurs sans code de parrainage
    const usersWithoutCode = await User.find({ 
      $or: [
        { referralCode: { $exists: false } },
        { referralCode: null },
        { referralCode: '' }
      ]
    })

    console.log(`📊 ${usersWithoutCode.length} utilisateur(s) sans code de parrainage trouvé(s)`)

    if (usersWithoutCode.length === 0) {
      console.log('✅ Tous les utilisateurs ont déjà un code de parrainage!')
      await mongoose.disconnect()
      return
    }

    // Générer un code pour chaque utilisateur
    let successCount = 0
    let errorCount = 0

    for (const user of usersWithoutCode) {
      try {
        const code = await generateReferralCode(user.prenom)
        user.referralCode = code
        await user.save()
        console.log(`✅ Code généré pour ${user.email}: ${code}`)
        successCount++
      } catch (error) {
        console.error(`❌ Erreur pour ${user.email}:`, error.message)
        errorCount++
      }
    }

    console.log(`\n📊 Résumé:`)
    console.log(`✅ ${successCount} code(s) généré(s) avec succès`)
    if (errorCount > 0) {
      console.log(`❌ ${errorCount} erreur(s)`)
    }

    await mongoose.disconnect()
    console.log('✅ Déconnecté de MongoDB')
  } catch (error) {
    console.error('❌ Erreur script:', error)
    process.exit(1)
  }
}

// Exécuter le script
generateCodesForAllUsers()


