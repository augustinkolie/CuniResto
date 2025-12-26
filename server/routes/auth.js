import express from 'express'
import jwt from 'jsonwebtoken'
import axios from 'axios'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import User from '../models/User.js'
import { upload } from '../middleware/upload.js'
import { authenticate } from '../middleware/auth.js'

const router = express.Router()

// Générer un token JWT
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your-secret-key-change-in-production',
    { expiresIn: '7d' }
  )
}

// Fonction helper pour générer un code de parrainage unique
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

// Fonction helper pour s'assurer qu'un utilisateur a un code de parrainage
const ensureReferralCode = async (user) => {
  if (!user.referralCode) {
    user.referralCode = await generateReferralCode(user.prenom)
    await user.save()
    console.log(`✅ Code de parrainage généré pour ${user.email}: ${user.referralCode}`)
  }
  return user
}

// Inscription
router.post('/register', async (req, res) => {
  try {
    const { email, password, nom, prenom } = req.body

    // Validation
    if (!email || !password || !nom || !prenom) {
      return res.status(400).json({
        success: false,
        message: 'Tous les champs sont requis'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 8 caractères'
      })
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Cet email est déjà utilisé'
      })
    }

    // Créer l'utilisateur
    const user = new User({
      email,
      password,
      nom,
      prenom
    })

    await user.save()

    // S'assurer que le code de parrainage est généré
    await ensureReferralCode(user)

    // Générer le token
    const token = generateToken(user._id)

    res.status(201).json({
      success: true,
      message: 'Inscription réussie',
      token,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        referralCode: user.referralCode,
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur inscription:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'inscription'
    })
  }
})

// Connexion
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email et mot de passe requis'
      })
    }

    // Trouver l'utilisateur
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      })
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email ou mot de passe incorrect'
      })
    }

    // S'assurer que le code de parrainage est généré
    await ensureReferralCode(user)

    // Générer le token
    const token = generateToken(user._id)

    res.json({
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur connexion:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la connexion'
    })
  }
})

// Obtenir l'utilisateur actuel
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1] || req.headers.authorization

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token requis'
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production')
    const user = await User.findById(decoded.userId).select('-password')

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }

    res.json({
      success: true,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Token invalide'
    })
  }
})

// Upload de l'image de profil
router.post('/profile/upload-image', authenticate, (req, res, next) => {
  // Middleware pour gérer les erreurs de multer
  upload.single('profileImage')(req, res, (err) => {
    if (err) {
      console.error('Erreur multer:', err)
      return res.status(400).json({
        success: false,
        message: err.message || 'Erreur lors de l\'upload du fichier'
      })
    }
    next()
  })
}, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Aucun fichier fourni. Veuillez sélectionner une image.'
      })
    }

    console.log('Fichier reçu:', req.file.originalname, 'Taille:', req.file.size, 'Type:', req.file.mimetype)

    const user = await User.findById(req.user._id)
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }

    // Supprimer l'ancienne image si elle existe et n'est pas une URL externe
    if (user.profileImage && !user.profileImage.startsWith('http')) {
      try {
        const oldImagePath = path.join(process.cwd(), user.profileImage)
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath)
          console.log('Ancienne image supprimée:', oldImagePath)
        }
      } catch (deleteError) {
        console.warn('Impossible de supprimer l\'ancienne image:', deleteError.message)
        // On continue même si la suppression échoue
      }
    }

    // Sauvegarder le chemin de la nouvelle image
    const imagePath = `/uploads/images/${req.file.filename}`
    user.profileImage = imagePath
    await user.save()

    console.log('Image sauvegardée avec succès:', imagePath)

    res.json({
      success: true,
      message: 'Image de profil uploadée avec succès',
      profileImage: imagePath,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur upload image profil:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'upload de l\'image'
    })
  }
})

// Mettre à jour le profil utilisateur
router.put('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      })
    }

    // Mettre à jour les champs autorisés
    const { nom, prenom, email, telephone, adresse, dateNaissance, avis, profileImage } = req.body

    console.log('📝 Mise à jour du profil reçue:', req.body)
    console.log('👤 Utilisateur actuel (avant):', { _id: user._id, telephone: user.telephone })

    if (nom) user.nom = nom
    if (prenom) user.prenom = prenom
    if (email && email !== user.email) {
      // Vérifier si le nouvel email est déjà utilisé
      const existingUser = await User.findOne({ email })
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Cet email est déjà utilisé'
        })
      }
      user.email = email
    }
    if (telephone !== undefined) {
      console.log('📱 Mise à jour du téléphone:', telephone)
      user.telephone = telephone
    }
    if (adresse !== undefined) user.adresse = adresse
    if (dateNaissance !== undefined) user.dateNaissance = dateNaissance
    if (avis !== undefined) user.avis = avis
    // Ne pas mettre à jour profileImage ici si c'est une URL (Google, etc.)
    // L'image doit être uploadée via la route /profile/upload-image
    if (profileImage !== undefined && !profileImage.startsWith('http')) {
      user.profileImage = profileImage
    }

    await user.save()
    console.log('✅ Profil sauvegardé. Nouveau téléphone:', user.telephone)

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur mise à jour profil:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de la mise à jour du profil'
    })
  }
})

// Vérifier si Google OAuth est configuré
router.get('/google/status', (req, res) => {
  const isConfigured = !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
  res.json({
    configured: isConfigured,
    message: isConfigured ? 'Google OAuth est configuré' : 'Google OAuth n\'est pas configuré'
  })
})

// Redirection vers Google OAuth
router.get('/google/redirect', async (req, res) => {
  try {
    console.log('🔵 Route /google/redirect appelée')
    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'
    const redirectUri = `${backendUrl}/api/auth/google/callback`
    const scope = 'email profile'

    console.log('📋 Configuration:', {
      clientId: clientId ? 'Configuré' : 'Non configuré',
      clientSecret: clientSecret ? 'Configuré' : 'Non configuré',
      redirectUri,
      frontendUrl
    })

    // Si pas de Client ID ou Client Secret, utiliser une méthode alternative
    if (!clientId || !clientSecret) {
      console.warn('⚠️ Google OAuth non configuré. Utilisation de la méthode alternative.')
      // Rediriger vers le frontend avec instruction d'utiliser la méthode alternative
      return res.redirect(`${frontendUrl}/login?error=google_not_configured`)
    }

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`

    console.log('🔗 Redirection vers Google OAuth')
    res.redirect(authUrl)
  } catch (error) {
    console.error('❌ Erreur redirection Google:', error)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    res.redirect(`${frontendUrl}/login?error=google_error`)
  }
})

// Callback Google OAuth
router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=no_code`)
    }

    const clientId = process.env.GOOGLE_CLIENT_ID
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:8000'
    const redirectUri = `${backendUrl}/api/auth/google/callback`

    if (!clientId || !clientSecret) {
      console.error('❌ GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET non configuré')
      return res.redirect(`${frontendUrl}/login?error=google_not_configured`)
    }

    try {
      // Échanger le code contre un token
      const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })

      const accessToken = tokenResponse.data.access_token

      // Obtenir les informations utilisateur
      const userInfoResponse = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` }
      })

      const googleUser = userInfoResponse.data

      // Créer ou trouver l'utilisateur
      let user = await User.findOne({
        $or: [
          { email: googleUser.email },
          { googleId: googleUser.sub }
        ]
      })

      if (user) {
        if (!user.googleId) {
          user.googleId = googleUser.sub
          if (googleUser.picture && !user.profileImage) {
            user.profileImage = googleUser.picture
          }
          await user.save()
        }
      } else {
        const nameParts = (googleUser.name || '').split(' ')
        const prenom = nameParts[0] || 'Utilisateur'
        const nom = nameParts.slice(1).join(' ') || 'Google'

        user = new User({
          email: googleUser.email,
          nom: nom,
          prenom: prenom,
          googleId: googleUser.sub,
          profileImage: googleUser.picture || null,
          password: null
        })

        await user.save()
      }

      // S'assurer que le code de parrainage est généré
      await ensureReferralCode(user)

      const token = generateToken(user._id)

      // Rediriger vers le frontend avec le token
      res.redirect(`${frontendUrl}/auth/google/success?token=${token}&user=${encodeURIComponent(JSON.stringify({
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }))}`)
    } catch (tokenError) {
      console.error('Erreur échange token Google:', tokenError.response?.data || tokenError.message)
      return res.redirect(`${frontendUrl}/login?error=token_exchange_failed`)
    }
  } catch (error) {
    console.error('Erreur callback Google:', error)
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?error=google_callback_error`)
  }
})

// Authentification Google (méthode alternative avec token direct)
router.post('/google', async (req, res) => {
  try {
    const { token } = req.body

    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token Google requis'
      })
    }

    // Vérifier le token avec Google
    try {
      const googleResponse = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${token}`)
      const googleUser = googleResponse.data

      if (!googleUser.email) {
        return res.status(400).json({
          success: false,
          message: 'Impossible de récupérer les informations Google'
        })
      }

      // Chercher l'utilisateur par email ou googleId
      let user = await User.findOne({
        $or: [
          { email: googleUser.email },
          { googleId: googleUser.sub }
        ]
      })

      if (user) {
        // Mettre à jour googleId si nécessaire
        if (!user.googleId) {
          user.googleId = googleUser.sub
          if (googleUser.picture && !user.profileImage) {
            user.profileImage = googleUser.picture
          }
          await user.save()
        }
      } else {
        // Créer un nouvel utilisateur
        // Extraire le nom et prénom depuis le nom complet
        const nameParts = (googleUser.name || '').split(' ')
        const prenom = nameParts[0] || 'Utilisateur'
        const nom = nameParts.slice(1).join(' ') || 'Google'

        user = new User({
          email: googleUser.email,
          nom: nom,
          prenom: prenom,
          googleId: googleUser.sub,
          profileImage: googleUser.picture || null,
          password: null // Pas de mot de passe pour les utilisateurs Google
        })

        await user.save()
      }

      // S'assurer que le code de parrainage est généré
      await ensureReferralCode(user)

      // Générer le token JWT
      const jwtToken = generateToken(user._id)

      res.json({
        success: true,
        message: 'Connexion Google réussie',
        token: jwtToken,
        user: {
          _id: user._id,
          id: user._id,
          email: user.email,
          nom: user.nom,
          prenom: user.prenom,
          role: user.role,
          profileImage: user.profileImage || null,
          telephone: user.telephone || '',
          adresse: user.adresse || '',
          dateNaissance: user.dateNaissance || '',
          avis: user.avis || '',
          createdAt: user.createdAt
        }
      })
    } catch (googleError) {
      console.error('Erreur vérification token Google:', googleError)
      return res.status(401).json({
        success: false,
        message: 'Token Google invalide'
      })
    }
  } catch (error) {
    console.error('Erreur authentification Google:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'authentification Google'
    })
  }
})

// Authentification Google avec Firebase
router.post('/google/firebase', async (req, res) => {
  try {
    const { firebaseToken, uid, email, displayName, photoURL, nom, prenom } = req.body

    if (!email || !uid) {
      return res.status(400).json({
        success: false,
        message: 'Email et UID Firebase requis'
      })
    }

    // Chercher l'utilisateur par email ou googleId (uid Firebase)
    let user = await User.findOne({
      $or: [
        { email: email },
        { googleId: uid }
      ]
    })

    if (user) {
      // Mettre à jour googleId si nécessaire
      if (!user.googleId) {
        user.googleId = uid
      }
      // Mettre à jour la photo de profil si disponible
      if (photoURL && !user.profileImage) {
        user.profileImage = photoURL
      }
      // Mettre à jour le nom si manquant
      if (!user.nom && nom) {
        user.nom = nom
      }
      if (!user.prenom && prenom) {
        user.prenom = prenom
      }
      await user.save()
    } else {
      // Créer un nouvel utilisateur avec les données Firebase
      user = new User({
        email: email,
        nom: nom || 'Google',
        prenom: prenom || 'Utilisateur',
        googleId: uid,
        profileImage: photoURL || null,
        password: null // Pas de mot de passe pour les utilisateurs Google
      })

      await user.save()
    }

    // S'assurer que le code de parrainage est généré
    await ensureReferralCode(user)

    // Générer le token JWT
    const jwtToken = generateToken(user._id)

    res.json({
      success: true,
      message: 'Connexion Google réussie',
      token: jwtToken,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur authentification Firebase Google:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'authentification Firebase Google'
    })
  }
})

// Authentification Facebook avec Firebase
router.post('/facebook/firebase', async (req, res) => {
  try {
    const { firebaseToken, uid, email, displayName, photoURL, nom, prenom } = req.body

    // Si l'email est manquant (Facebook ne le donne pas toujours sans autorisation)
    // On utilise l'UID pour créer un email unique si nécessaire
    const userEmail = email || `${uid}@facebook.user`

    if (!uid) {
      return res.status(400).json({
        success: false,
        message: 'UID Firebase requis'
      })
    }

    // Chercher l'utilisateur par facebookId (uid Firebase) ou email
    let user = await User.findOne({
      $or: [
        { facebookId: uid },
        { email: userEmail }
      ]
    })

    if (user) {
      // Mettre à jour facebookId si nécessaire
      if (!user.facebookId) {
        user.facebookId = uid
      }
      // Mettre à jour la photo de profil si disponible et pas déjà personnalisée
      if (photoURL && !user.profileImage) {
        user.profileImage = photoURL
      }
      // Mettre à jour le nom si manquant
      if (!user.nom && nom) {
        user.nom = nom
      }
      if (!user.prenom && prenom) {
        user.prenom = prenom
      }
      await user.save()
    } else {
      // Créer un nouvel utilisateur avec les données Facebook
      user = new User({
        email: userEmail,
        nom: nom || 'Facebook',
        prenom: prenom || 'Utilisateur',
        facebookId: uid,
        profileImage: photoURL || null,
        password: null // Pas de mot de passe pour les utilisateurs Facebook
      })

      await user.save()
    }

    // S'assurer que le code de parrainage est généré
    await ensureReferralCode(user)

    // Générer le token JWT
    const jwtToken = generateToken(user._id)

    res.json({
      success: true,
      message: 'Connexion Facebook réussie',
      token: jwtToken,
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        nom: user.nom,
        prenom: user.prenom,
        role: user.role,
        profileImage: user.profileImage || null,
        telephone: user.telephone || '',
        adresse: user.adresse || '',
        dateNaissance: user.dateNaissance || '',
        avis: user.avis || '',
        createdAt: user.createdAt
      }
    })
  } catch (error) {
    console.error('Erreur authentification Firebase Facebook:', error)
    res.status(500).json({
      success: false,
      message: error.message || 'Erreur lors de l\'authentification Firebase Facebook'
    })
  }
})

// Demander la réinitialisation du mot de passe
router.post('/forgot-password', async (req, res) => {
  try {
    console.log('🔵 Route /forgot-password appelée')
    const { email } = req.body
    console.log('📧 Email reçu:', email)

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email requis'
      })
    }

    // Trouver l'utilisateur
    const user = await User.findOne({ email })

    // Pour la sécurité, on ne révèle pas si l'email existe ou non
    if (!user) {
      return res.json({
        success: true,
        message: 'Si cet email existe, un lien de réinitialisation a été envoyé.'
      })
    }

    // Vérifier que l'utilisateur n'utilise pas Google OAuth
    if (user.googleId) {
      return res.status(400).json({
        success: false,
        message: 'Cet compte utilise Google pour se connecter. Utilisez la connexion Google.'
      })
    }

    // Générer un token de réinitialisation
    const resetToken = crypto.randomBytes(32).toString('hex')
    const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex')

    // Sauvegarder le token hashé et la date d'expiration (1 heure)
    user.resetPasswordToken = resetTokenHash
    user.resetPasswordExpires = Date.now() + 3600000 // 1 heure
    await user.save()

    // Générer l'URL de réinitialisation
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000'
    const resetUrl = `${frontendUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(user.email)}`

    // En production, vous devriez envoyer un email ici
    // Pour le développement, on log l'URL
    console.log('🔐 Lien de réinitialisation du mot de passe:')
    console.log(resetUrl)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    // En production, utilisez nodemailer ou un service d'email
    // await sendResetPasswordEmail(user.email, resetUrl)

    res.json({
      success: true,
      message: 'Si cet email existe, un lien de réinitialisation a été envoyé.',
      // En développement seulement, retirer en production
      ...(process.env.NODE_ENV === 'development' && { resetUrl })
    })
  } catch (error) {
    console.error('Erreur forgot-password:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la demande de réinitialisation'
    })
  }
})

// Réinitialiser le mot de passe
router.post('/reset-password', async (req, res) => {
  try {
    const { token, email, password } = req.body

    if (!token || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Token, email et nouveau mot de passe requis'
      })
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Le mot de passe doit contenir au moins 8 caractères'
      })
    }

    // Hasher le token pour le comparer
    const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex')

    // Trouver l'utilisateur avec le token valide et non expiré
    const user = await User.findOne({
      email,
      resetPasswordToken: resetTokenHash,
      resetPasswordExpires: { $gt: Date.now() }
    })

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Token invalide ou expiré'
      })
    }

    // Mettre à jour le mot de passe
    user.password = password
    user.resetPasswordToken = null
    user.resetPasswordExpires = null
    await user.save()

    res.json({
      success: true,
      message: 'Mot de passe réinitialisé avec succès'
    })
  } catch (error) {
    console.error('Erreur reset-password:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la réinitialisation du mot de passe'
    })
  }
})

export default router

