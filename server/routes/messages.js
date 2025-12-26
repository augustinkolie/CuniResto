import express from 'express'
import { authenticate } from '../middleware/auth.js'
import Conversation from '../models/Conversation.js'
import Message from '../models/Message.js'
import User from '../models/User.js'
import { upload } from '../middleware/upload.js'
import path from 'path'

const router = express.Router()

// Obtenir toutes les conversations de l'utilisateur
router.get('/conversations', authenticate, async (req, res) => {
  try {
    const conversations = await Conversation.find({
      participants: req.user._id
    })
      .populate('participants', 'nom prenom email role profileImage telephone')
      .populate('lastMessage')
      .sort({ lastMessageAt: -1 })

    // Compter les messages non lus pour chaque conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: req.user._id },
          read: false
        })
        return {
          ...conv.toObject(),
          unreadCount
        }
      })
    )

    res.json({
      success: true,
      conversations: conversationsWithUnread
    })
  } catch (error) {
    console.error('Erreur récupération conversations:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des conversations'
    })
  }
})

// Créer ou obtenir une conversation avec un utilisateur
router.post('/conversations', authenticate, async (req, res) => {
  try {
    const { participantId } = req.body;

    if (!participantId) {
      return res.status(400).json({
        success: false,
        message: 'ID du participant requis',
      });
    }

    const currentUser = await User.findById(req.user._id);
    const otherUser = await User.findById(participantId);

    if (!otherUser) {
      return res.status(404).json({ success: false, message: 'Utilisateur non trouvé' });
    }

    if (otherUser.blockedUsers.includes(currentUser._id)) {
      return res.status(403).json({ success: false, message: 'Vous ne pouvez pas démarrer de conversation avec cet utilisateur.' });
    }

    if (currentUser.blockedUsers.includes(otherUser._id)) {
      return res.status(403).json({ success: false, message: 'Vous avez bloqué cet utilisateur. Débloquez-le pour démarrer une conversation.' });
    }

    let conversation = await Conversation.findOne({
      isGroup: false,
      participants: { $all: [req.user._id, participantId], $size: 2 },
    }).populate('participants', 'nom prenom email role profileImage telephone');

    if (!conversation) {
      conversation = new Conversation({
        participants: [req.user._id, participantId],
      });
      await conversation.save();
      await conversation.populate('participants', 'nom prenom email role profileImage telephone');
    }

    res.json({
      success: true,
      conversation,
    });
  } catch (error) {
    console.error('Erreur création conversation:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la conversation',
    });
  }
});

// Créer une conversation de groupe
router.post('/conversations/group', authenticate, async (req, res) => {
  try {
    const { name, participants } = req.body

    if (!name || !participants || !Array.isArray(participants) || participants.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Le nom du groupe et au moins un participant sont requis.'
      })
    }

    // Ajouter l'utilisateur actuel aux participants et aux admins
    const allParticipants = [...new Set([req.user._id.toString(), ...participants])]

    const conversation = new Conversation({
      name,
      participants: allParticipants,
      isGroup: true,
      admins: [req.user._id]
    })

    await conversation.save()
    await conversation.populate('participants', 'nom prenom email role profileImage telephone')

    res.status(201).json({
      success: true,
      conversation
    })
  } catch (error) {
    console.error('Erreur création groupe:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création du groupe'
    })
  }
})

// Obtenir les messages d'une conversation
router.get('/conversations/:conversationId/messages', authenticate, async (req, res) => {
  try {
    const { conversationId } = req.params
    const { page = 1, limit = 50 } = req.query

    // Vérifier que l'utilisateur fait partie de la conversation
    const conversation = await Conversation.findById(conversationId)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé à cette conversation'
      })
    }

    const messages = await Message.find({ conversation: conversationId })
      .populate('sender', 'nom prenom email role profileImage telephone')
      .populate({
        path: 'replyTo',
        populate: [
          { path: 'sender', select: 'nom prenom' },
          { path: 'caller', select: 'nom prenom' }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))

    // Marquer les messages comme lus
    await Message.updateMany(
      {
        conversation: conversationId,
        sender: { $ne: req.user._id },
        read: false
      },
      {
        read: true,
        readAt: new Date()
      }
    )

    res.json({
      success: true,
      messages: messages.reverse() // Inverser pour avoir les plus anciens en premier
    })
  } catch (error) {
    console.error('Erreur récupération messages:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des messages'
    })
  }
})

// Envoyer un message (avec support de fichiers)
router.post('/conversations/:conversationId/messages', authenticate, upload.array('attachments', 10), async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { content, replyTo, replyToModel } = req.body;

    const conversation = await Conversation.findById(conversationId).populate('participants', 'blockedUsers');

    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation non trouvée' });
    }

    if (!conversation.participants.some(p => p._id.equals(req.user._id))) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé à cette conversation' });
    }

    if (!conversation.isGroup) {
      const otherParticipant = conversation.participants.find(p => !p._id.equals(req.user._id));
      if (otherParticipant && otherParticipant.blockedUsers.includes(req.user._id)) {
        return res.status(403).json({ success: false, message: 'Vous ne pouvez pas envoyer de message à cet utilisateur.' });
      }
    }

    const attachments = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        let fileType = 'file';
        if (file.mimetype.startsWith('image/')) {
          fileType = 'image';
        } else if (file.mimetype.startsWith('video/')) {
          fileType = 'video';
        } else if (file.mimetype.startsWith('audio/')) {
          fileType = 'audio';
        }
        attachments.push({
          type: fileType,
          url: `/uploads/${fileType === 'audio' ? 'audios' : fileType + 's'}/${file.filename}`,
          filename: file.originalname,
          size: file.size,
          mimeType: file.mimetype,
        });
      });
    }

    const message = new Message({
      conversation: conversationId,
      sender: req.user._id,
      content: content || '',
      attachments,
      replyTo: replyTo || undefined,
      replyToModel: replyToModel || 'Message'
    });

    await message.save();
    await message.populate([
      { path: 'sender', select: 'nom prenom email role profileImage telephone' },
      {
        path: 'replyTo', populate: [
          { path: 'sender', select: 'nom prenom' },
          { path: 'caller', select: 'nom prenom' }
        ]
      }
    ]);

    conversation.lastMessage = message._id;
    conversation.lastMessageAt = new Date();
    await conversation.save();

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    console.error('Erreur envoi message:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi du message',
    });
  }
});

// Obtenir la liste des utilisateurs pour démarrer une conversation (tous les utilisateurs peuvent voir tous les autres)
router.get('/users', authenticate, async (req, res) => {
  try {
    // Exclure seulement l'utilisateur actuel - tous les autres utilisateurs sont visibles
    const users = await User.find({
      _id: { $ne: req.user._id }
    }).select('_id nom prenom email role profileImage telephone')

    res.json({
      success: true,
      users
    })
  } catch (error) {
    console.error('Erreur récupération utilisateurs:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des utilisateurs'
    })
  }
})

// Marquer un message comme lu
router.put('/messages/:messageId/read', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params

    const message = await Message.findById(messageId)
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      })
    }

    // Vérifier que l'utilisateur fait partie de la conversation
    const conversation = await Conversation.findById(message.conversation)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      })
    }

    message.read = true
    message.readAt = new Date()
    await message.save()

    res.json({
      success: true,
      message
    })
  } catch (error) {
    console.error('Erreur marquage message lu:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors du marquage du message'
    })
  }
})

// Supprimer un message (seulement l'expéditeur peut supprimer)
router.delete('/messages/:messageId', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params

    const message = await Message.findById(messageId)
    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message non trouvé'
      })
    }

    // Vérifier que l'utilisateur est l'expéditeur du message
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Vous ne pouvez supprimer que vos propres messages'
      })
    }

    // Supprimer le message
    await Message.findByIdAndDelete(messageId)

    // Si c'était le dernier message de la conversation, mettre à jour la conversation
    const conversation = await Conversation.findById(message.conversation)
    if (conversation && conversation.lastMessage && conversation.lastMessage.toString() === messageId) {
      // Trouver le nouveau dernier message
      const lastMessage = await Message.findOne({ conversation: message.conversation })
        .sort({ createdAt: -1 })

      if (lastMessage) {
        conversation.lastMessage = lastMessage._id
        conversation.lastMessageAt = lastMessage.createdAt
      } else {
        conversation.lastMessage = null
        conversation.lastMessageAt = null
      }
      await conversation.save()
    }

    res.json({
      success: true,
      message: 'Message supprimé avec succès'
    })
  } catch (error) {
    console.error('Erreur suppression message:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du message'
    })
  }
})

// Supprimer une conversation
router.delete('/conversations/:conversationId', authenticate, async (req, res) => {
  try {
    const { conversationId } = req.params

    const conversation = await Conversation.findById(conversationId)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'Accès non autorisé'
      })
    }

    // Supprimer tous les messages de la conversation
    await Message.deleteMany({ conversation: conversationId })

    // Supprimer la conversation elle-même
    await Conversation.findByIdAndDelete(conversationId)

    res.json({
      success: true,
      message: 'Conversation supprimée avec succès'
    })
  } catch (error) {
    console.error('Erreur suppression conversation:', error)
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la conversation'
    })
  }
})

// Star / Unstar un message
router.put('/messages/:messageId/star', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params

    const message = await Message.findById(messageId)
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message non trouvé' })
    }

    // Vérifier l'accès
    const conversation = await Conversation.findById(message.conversation)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé' })
    }

    message.isStarred = !message.isStarred
    await message.save()

    res.json({
      success: true,
      message: message.isStarred ? 'Message marqué comme important' : 'Message retiré des importants',
      isStarred: message.isStarred
    })
  } catch (error) {
    console.error('Erreur star message:', error)
    res.status(500).json({ success: false, message: 'Erreur serveur' })
  }
})

// Obtenir tous les médias/fichiers d'une conversation
router.get('/conversations/:conversationId/media', authenticate, async (req, res) => {
  try {
    const { conversationId } = req.params

    // Vérifier l'accès
    const conversation = await Conversation.findById(conversationId)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé' })
    }

    const messagesWithAttachments = await Message.find({
      conversation: conversationId,
      'attachments.0': { $exists: true }
    }).select('attachments createdAt sender').populate('sender', 'nom prenom')

    // Aplatir les attachements
    const allAttachments = messagesWithAttachments.reduce((acc, msg) => {
      const attachments = msg.attachments.map(att => ({
        ...att.toObject(),
        createdAt: msg.createdAt,
        sender: msg.sender
      }))
      return [...acc, ...attachments]
    }, [])

    res.json({
      success: true,
      media: allAttachments
    })
  } catch (error) {
    console.error('Erreur récupération médias:', error)
    res.status(500).json({ success: false, message: 'Erreur serveur' })
  }
})

// Mettre à jour les paramètres de la conversation (Messages éphémères, Mute)
router.put('/conversations/:conversationId/settings', authenticate, async (req, res) => {
  try {
    const { conversationId } = req.params
    const { disappearingDuration, isMuted } = req.body

    const conversation = await Conversation.findById(conversationId)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé' })
    }

    if (disappearingDuration !== undefined) {
      conversation.disappearingDuration = disappearingDuration
    }

    if (isMuted !== undefined) {
      if (isMuted) {
        if (!conversation.mutedBy.includes(req.user._id)) {
          conversation.mutedBy.push(req.user._id)
        }
      } else {
        conversation.mutedBy = conversation.mutedBy.filter(id => !id.equals(req.user._id))
      }
    }

    await conversation.save()

    res.json({
      success: true,
      message: 'Paramètres mis à jour',
      conversation
    })
  } catch (error) {
    console.error('Erreur mise à jour paramètres conv:', error)
    res.status(500).json({ success: false, message: 'Erreur serveur' })
  }
})

// Réagir à un message
router.put('/messages/:messageId/react', authenticate, async (req, res) => {
  try {
    const { messageId } = req.params
    const { emoji } = req.body

    const message = await Message.findById(messageId)
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message non trouvé' })
    }

    // Vérifier l'accès
    const conversation = await Conversation.findById(message.conversation)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé' })
    }

    const existingReactionIndex = message.reactions.findIndex(r => r.user.toString() === req.user._id.toString())

    if (existingReactionIndex > -1) {
      if (message.reactions[existingReactionIndex].emoji === emoji) {
        // Enlever la réaction si c'est le même emoji
        message.reactions.splice(existingReactionIndex, 1)
      } else {
        // Modifier l'emoji
        message.reactions[existingReactionIndex].emoji = emoji
      }
    } else {
      // Ajouter une nouvelle réaction
      message.reactions.push({ user: req.user._id, emoji })
    }

    await message.save()
    res.json({ success: true, reactions: message.reactions })
  } catch (error) {
    console.error('Erreur réaction message:', error)
    res.status(500).json({ success: false, message: 'Erreur serveur' })
  }
})

// Épingler / Désépinler un message
router.put('/conversations/:conversationId/messages/:messageId/pin', authenticate, async (req, res) => {
  try {
    const { conversationId, messageId } = req.params

    const conversation = await Conversation.findById(conversationId)
    if (!conversation || !conversation.participants.includes(req.user._id)) {
      return res.status(403).json({ success: false, message: 'Accès non autorisé' })
    }

    const pinnedIndex = conversation.pinnedMessages.indexOf(messageId)
    if (pinnedIndex > -1) {
      conversation.pinnedMessages.splice(pinnedIndex, 1)
      await conversation.save()
      res.json({ success: true, message: 'Message désépinglé', isPinned: false })
    } else {
      conversation.pinnedMessages.push(messageId)
      await conversation.save()
      res.json({ success: true, message: 'Message épinglé', isPinned: true })
    }
  } catch (error) {
    console.error('Erreur pin message:', error)
    res.status(500).json({ success: false, message: 'Erreur serveur' })
  }
})

export default router


