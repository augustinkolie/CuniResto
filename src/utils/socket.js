import { io } from 'socket.io-client'

const getSocketUrl = () => {
    const url = import.meta.env.VITE_API_URL || 'http://localhost:8000'
    return url.replace(/\/api$/, '') // Retirer le /api final s'il existe
}

const SOCKET_URL = getSocketUrl()

// Créer une instance Socket.IO
const socket = io(SOCKET_URL, {
    autoConnect: false, // On se connecte manuellement
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000
})

// Événements de connexion/déconnexion
socket.on('connect', () => {
    console.log('✅ Connecté au serveur WebSocket')
})

socket.on('disconnect', () => {
    console.log('❌ Déconnecté du serveur WebSocket')
})

socket.on('connect_error', (error) => {
    console.error('❌ Erreur de connexion WebSocket:', error)
})

export default socket
