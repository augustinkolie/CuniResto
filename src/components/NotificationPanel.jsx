import React, { useState, useRef, useEffect } from 'react'
import { X, Bell, ChefHat, TrendingUp, Clock, Check, Trash2 } from 'lucide-react'
import { useNotification } from '../context/NotificationContext'
import '../styles/animations.css'

export default function NotificationPanel({ isOpen, onClose }) {
  const { notifications, markAsRead, clearAllNotifications, getUnreadCount } = useNotification()
  const [mounted, setMounted] = useState(false)
  const panelRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setMounted(true)
      // Mark all as read when panel opens
      notifications.forEach(notification => {
        if (!notification.read) {
          markAsRead(notification.id)
        }
      })
    } else {
      setTimeout(() => setMounted(false), 300)
    }
  }, [isOpen, notifications, markAsRead])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose])

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'new-menu':
        return <ChefHat className="text-primary" size={20} />
      case 'promotion':
        return <TrendingUp className="text-accent" size={20} />
      default:
        return <Bell className="text-gray-500" size={20} />
    }
  }

  const getNotificationColor = (type) => {
    switch (type) {
      case 'new-menu':
        return 'bg-primary/10 text-primary'
      case 'promotion':
        return 'bg-accent/10 text-accent'
      default:
        return 'bg-gray-100 text-gray-500'
    }
  }

  const formatTime = (time) => {
    if (time === 'quelques instants') return 'À l\'instant'
    return time
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${
        mounted ? 'opacity-100' : 'opacity-0'
      }`} onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className={`absolute top-16 right-4 w-96 bg-white rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 ${
          mounted ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-4 opacity-0 scale-95'
        }`}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-primary to-secondary p-4 text-white">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                <Bell size={20} />
              </div>
              <div>
                <h3 className="font-bold text-lg">Notifications</h3>
                <p className="text-white/80 text-sm">
                  {notifications.length > 0 ? `${notifications.length} notification${notifications.length > 1 ? 's' : ''}` : 'Aucune notification'}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {notifications.length > 0 && (
                <button
                  onClick={clearAllNotifications}
                  className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
                  title="Tout effacer"
                >
                  <Trash2 size={16} />
                </button>
              )}
              <button
                onClick={onClose}
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center hover:bg-white/30 transition-colors"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Notifications List */}
        <div className="max-h-96 overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Bell className="text-gray-400" size={24} />
              </div>
              <p className="text-gray-500">Aucune notification</p>
              <p className="text-gray-400 text-sm mt-1">Vous serez notifié des nouveautés ici</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification, index) => (
                <div
                  key={notification.id}
                  className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer ${
                    !notification.read ? 'bg-blue-50/30' : ''
                  }`}
                  style={{
                    animation: mounted ? `slide-in-right 0.3s ease-out ${index * 50}ms forwards` : 'none'
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getNotificationColor(notification.type)}`}>
                      {getNotificationIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold text-gray-800 truncate">{notification.title}</h4>
                        {!notification.read && (
                          <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm mb-2 line-clamp-2">{notification.message}</p>
                      
                      {notification.image && (
                        <div className="mb-2 rounded-lg overflow-hidden">
                          <img 
                            src={notification.image} 
                            alt={notification.title}
                            className="w-full h-20 object-cover"
                          />
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-1 text-gray-500 text-xs">
                          <Clock size={12} />
                          <span>{formatTime(notification.time)}</span>
                        </div>
                        
                        {notification.actionUrl && (
                          <a
                            href={notification.actionUrl}
                            className="text-primary text-sm font-semibold hover:text-primary/80 transition-colors"
                          >
                            {notification.actionText || 'Voir'}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="border-t border-gray-200 p-3 bg-gray-50">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Les notifications plus anciennes sont automatiquement supprimées</span>
              <button
                onClick={clearAllNotifications}
                className="text-red-500 hover:text-red-600 transition-colors font-semibold"
              >
                Tout effacer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
