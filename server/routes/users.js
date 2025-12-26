import express from 'express'
import User from '../models/User.js'
import { authenticate, isAdmin } from '../middleware/auth.js'

const router = express.Router()

// Obtenir tous les utilisateurs (Admin uniquement)
router.get('/', authenticate, isAdmin, async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 })
    res.json({ success: true, users })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs',
      error: error.message
    })
  }
})

// Obtenir un utilisateur par ID (Admin uniquement)
router.get('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password')
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' })
    }
    res.json({ success: true, user })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la récupération de l\'utilisateur' })
  }
})

// Supprimer un utilisateur (Admin uniquement)
router.delete('/:id', authenticate, isAdmin, async (req, res) => {
  try {
    const userId = req.params.id
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Vous ne pouvez pas supprimer votre propre compte' })
    }
    const user = await User.findByIdAndDelete(userId)
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' })
    }
    res.json({ success: true, message: 'Utilisateur supprimé avec succès' })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la suppression de l\'utilisateur' })
  }
})

// Mettre à jour le rôle d'un utilisateur (Admin uniquement)
router.put('/:id/role', authenticate, isAdmin, async (req, res) => {
  try {
    const { role } = req.body
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Rôle invalide' })
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Vous ne pouvez pas modifier votre propre rôle' })
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true }).select('-password')
    if (!user) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' })
    }
    res.json({ success: true, message: 'Rôle mis à jour avec succès', user })
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur lors de la mise à jour du rôle' })
  }
})

// Bloquer un utilisateur
router.post('/block/:userId', authenticate, async (req, res) => {
  try {
    const userToBlock = await User.findById(req.params.userId);
    if (!userToBlock) {
      return res.status(404).json({ success: false, message: 'Utilisateur à bloquer non trouvé' });
    }
    const currentUser = await User.findById(req.user._id);
    if (!currentUser.blockedUsers.includes(userToBlock._id)) {
      currentUser.blockedUsers.push(userToBlock._id);
      await currentUser.save();
    }
    res.json({ success: true, message: 'Utilisateur bloqué' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Débloquer un utilisateur
router.post('/unblock/:userId', authenticate, async (req, res) => {
  try {
    const userToUnblock = await User.findById(req.params.userId);
    if (!userToUnblock) {
      return res.status(404).json({ success: false, message: 'Utilisateur à débloquer non trouvé' });
    }
    const currentUser = await User.findById(req.user._id);
    currentUser.blockedUsers = currentUser.blockedUsers.filter(id => !id.equals(userToUnblock._id));
    await currentUser.save();
    res.json({ success: true, message: 'Utilisateur débloqué' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Obtenir la liste des utilisateurs bloqués
router.get('/blocked', authenticate, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id).populate('blockedUsers', 'nom prenom email');
    res.json({ success: true, blockedUsers: currentUser.blockedUsers });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Basculer un utilisateur en favori
router.post('/favorites/toggle/:userId', authenticate, async (req, res) => {
  try {
    const userToFav = await User.findById(req.params.userId);
    if (!userToFav) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }
    const currentUser = await User.findById(req.user._id);
    const isFav = currentUser.favoriteContacts.includes(userToFav._id);

    if (isFav) {
      currentUser.favoriteContacts = currentUser.favoriteContacts.filter(id => !id.equals(userToFav._id));
    } else {
      currentUser.favoriteContacts.push(userToFav._id);
    }

    await currentUser.save();
    res.json({
      success: true,
      isFavorite: !isFav,
      message: isFav ? 'Retiré des favoris' : 'Ajouté aux favoris'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

// Obtenir la liste des favoris
router.get('/favorites', authenticate, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id).populate('favoriteContacts', 'nom prenom email profileImage');
    res.json({ success: true, favorites: currentUser.favoriteContacts });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Erreur serveur' });
  }
});

export default router;
