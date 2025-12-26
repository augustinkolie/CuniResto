import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email requis'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  password: {
    type: String,
    required: function () {
      // Le mot de passe n'est requis que si l'utilisateur n'utilise pas d'auth sociale
      return !this.googleId && !this.facebookId
    },
    minlength: [8, 'Le mot de passe doit contenir au moins 8 caractères']
  },
  googleId: {
    type: String,
    default: null,
    sparse: true
  },
  facebookId: {
    type: String,
    default: null,
    sparse: true
  },
  nom: {
    type: String,
    required: [true, 'Nom requis'],
    trim: true
  },
  prenom: {
    type: String,
    required: [true, 'Prénom requis'],
    trim: true
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },
  profileImage: {
    type: String,
    default: null
  },
  telephone: {
    type: String,
    default: ''
  },
  adresse: {
    type: String,
    default: ''
  },
  dateNaissance: {
    type: String,
    default: ''
  },
  avis: {
    type: String,
    default: ''
  },
  resetPasswordToken: {
    type: String,
    default: null
  },
  resetPasswordExpires: {
    type: Date,
    default: null
  },
  referralCode: {
    type: String,
    unique: true,
    sparse: true
  },
  orangeMoneyNumber: {
    type: String,
    default: ''
  },
  blockedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  favoriteContacts: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
})

// Fonction pour générer un code de parrainage unique
const generateReferralCode = async (prenom) => {
  const generateCode = () => {
    const prefix = prenom?.charAt(0).toUpperCase() || 'U'
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    return `${prefix}${random}`
  }

  let code = generateCode()
  let exists = true
  let attempts = 0

  // Vérifier l'unicité du code
  while (exists && attempts < 20) {
    const existing = await mongoose.model('User').findOne({ referralCode: code })
    if (!existing) {
      exists = false
    } else {
      code = generateCode()
      attempts++
    }
  }

  return code
}

// Générer un code de parrainage unique avant sauvegarde
userSchema.pre('save', async function (next) {
  // Générer un code de parrainage si l'utilisateur n'en a pas
  if (!this.referralCode) {
    try {
      this.referralCode = await generateReferralCode(this.prenom)
    } catch (error) {
      console.error('Erreur génération code parrainage:', error)
      // En cas d'erreur, générer un code simple
      this.referralCode = `${this.prenom?.charAt(0).toUpperCase() || 'U'}${Date.now().toString(36).toUpperCase().slice(-6)}`
    }
  }
  next()
})

// Exporter la fonction pour utilisation ailleurs
userSchema.statics.generateReferralCode = generateReferralCode

// Hash du mot de passe avant sauvegarde
userSchema.pre('save', async function (next) {
  // Ne hasher le mot de passe que s'il existe et a été modifié
  if (!this.isModified('password') || !this.password) return next()

  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Méthode pour comparer les mots de passe
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

// Méthode pour retourner les données utilisateur sans le mot de passe
userSchema.methods.toJSON = function () {
  const user = this.toObject()
  delete user.password
  return user
}

export default mongoose.model('User', userSchema)


