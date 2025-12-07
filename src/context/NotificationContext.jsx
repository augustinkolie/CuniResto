import React, { createContext, useContext, useState, useEffect } from 'react'

const NotificationContext = createContext()

export const useNotification = () => {
  const context = useContext(NotificationContext)
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider')
  }
  return context
}

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([])
  const [currentNotification, setCurrentNotification] = useState(null)
  const [isVisible, setIsVisible] = useState(false)

  // Check for new menu notifications on component mount and periodically
  useEffect(() => {
    checkForNewMenus()
    
    // Check every 30 seconds for new updates
    const interval = setInterval(checkForNewMenus, 30000)
    
    return () => clearInterval(interval)
  }, [])

  const checkForNewMenus = () => {
    // In a real app, this would be an API call
    // For demo, we'll simulate new menu notifications
    const lastCheck = localStorage.getItem('lastMenuCheck')
    const now = Date.now()
    
    // Simulate a new menu notification if it's been more than 5 minutes
    if (!lastCheck || now - parseInt(lastCheck) > 300000) {
      simulateNewMenuNotification()
      localStorage.setItem('lastMenuCheck', now.toString())
    }
  }

  const simulateNewMenuNotification = () => {
    const newMenus = [
      {
        id: Date.now(),
        type: 'new-menu',
        title: 'Nouveau Plat Disponible!',
        message: 'Découvrez notre spécialité du jour: "Lapin Braisé aux Herbes" - une explosion de saveurs!',
        time: 'quelques instants',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=200&fit=crop',
        actionUrl: '/menu',
        actionText: 'Voir le menu',
        priority: 'high'
      },
      {
        id: Date.now() + 1,
        type: 'promotion',
        title: 'Offre Spéciale!',
        message: '-20% sur tous nos boissons aujourd\'hui. Profitez-en pour vous rafraîchir!',
        time: 'quelques instants',
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=400&h=200&fit=crop',
        actionUrl: '/menu',
        actionText: 'Voir l\'offre',
        priority: 'medium'
      }
    ]

    // Randomly select one notification to show
    const randomNotification = newMenus[Math.floor(Math.random() * newMenus.length)]
    addNotification(randomNotification)
  }

  const addNotification = (notification) => {
    // Add to notifications history
    setNotifications(prev => [notification, ...prev.slice(0, 9)]) // Keep last 10
    
    // Show current notification
    setCurrentNotification(notification)
    setIsVisible(true)
  }

  const showNotification = (notification) => {
    addNotification(notification)
  }

  const closeNotification = () => {
    setIsVisible(false)
    setTimeout(() => {
      setCurrentNotification(null)
    }, 500)
  }

  const clearAllNotifications = () => {
    setNotifications([])
    setCurrentNotification(null)
    setIsVisible(false)
  }

  const markAsRead = (notificationId) => {
    setNotifications(prev => 
      prev.map(notif => 
        notif.id === notificationId 
          ? { ...notif, read: true }
          : notif
      )
    )
  }

  const getUnreadCount = () => {
    return notifications.filter(n => !n.read).length
  }

  return (
    <NotificationContext.Provider value={{
      notifications,
      currentNotification,
      isVisible,
      showNotification,
      closeNotification,
      clearAllNotifications,
      markAsRead,
      getUnreadCount,
      checkForNewMenus
    }}>
      {children}
    </NotificationContext.Provider>
  )
}
