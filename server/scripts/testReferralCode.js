import mongoose from 'mongoose'
import User from '../models/User.js'
import dotenv from 'dotenv'

dotenv.config()

const testReferralCode = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/blague2'
    await mongoose.connect(mongoUri)
    console.log('✅ Connecté à MongoDB')

    // Trouver tous les utilisateurs
    const users = await User.find({})
    console.log(`\n📊 Total utilisateurs: ${users.length}`)

    for (const user of users) {
      console.log(`\n👤 Utilisateur: ${user.email}`)
      console.log(`   ID: ${user._id}`)
      console.log(`   Prénom: ${user.prenom || 'N/A'}`)
      console.log(`   Code actuel: ${user.referralCode || 'AUCUN'}`)
      console.log(`   Type: ${typeof user.referralCode}`)
      
      // Générer un code si absent
      if (!user.referralCode || user.referralCode.trim() === '') {
        console.log('   ⚠️ Génération d\'un code...')
        const prefix = (user.prenom && user.prenom.length > 0) ? user.prenom.charAt(0).toUpperCase() : 'U'
        const random = Math.random().toString(36).substring(2, 8).toUpperCase()
        const newCode = `${prefix}${random}`
        
        // Vérifier l'unicité
        const existing = await User.findOne({ referralCode: newCode })
        if (!existing) {
          user.referralCode = newCode
          await user.save()
          console.log(`   ✅ Code généré: ${newCode}`)
        } else {
          // Code de secours
          const fallbackCode = `U${user._id.toString().slice(-8).toUpperCase()}`
          user.referralCode = fallbackCode
          await user.save()
          console.log(`   ✅ Code de secours généré: ${fallbackCode}`)
        }
      } else {
        console.log(`   ✅ Code existe déjà`)
      }
    }

    // Vérifier à nouveau
    console.log('\n📋 Vérification finale:')
    const updatedUsers = await User.find({})
    for (const user of updatedUsers) {
      console.log(`   ${user.email}: ${user.referralCode || 'AUCUN'}`)
    }

    await mongoose.disconnect()
    console.log('\n✅ Déconnecté de MongoDB')
  } catch (error) {
    console.error('❌ Erreur:', error)
    process.exit(1)
  }
}

testReferralCode()


