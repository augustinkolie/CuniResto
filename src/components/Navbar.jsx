import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Menu, X, ShoppingCart, User, LogOut, Heart, Bell, Moon, Sun } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useNotification } from '../context/NotificationContext'
import { useFavorite } from '../context/FavoriteContext'
import { useTheme } from '../context/ThemeContext'
import NotificationPanel from './NotificationPanel'
import FavoritePanel from './FavoritePanel'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [notificationPanelOpen, setNotificationPanelOpen] = useState(false)
  const [favoritePanelOpen, setFavoritePanelOpen] = useState(false)
  const { user, logout } = useAuth()
  const { getTotalItems } = useCart()
  const { getUnreadCount } = useNotification()
  const { getFavoriteCount } = useFavorite()
  const { darkMode, toggleDarkMode } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const isHome = location.pathname === '/'
  const unreadNotifications = getUnreadCount()
  const favoriteCount = getFavoriteCount()

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 25) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  const toggleNotificationPanel = () => {
    setNotificationPanelOpen(!notificationPanelOpen)
  }

  const toggleFavoritePanel = () => {
    setFavoritePanelOpen(!favoritePanelOpen)
  }

  return (
    <nav className={`${isHome && !scrolled ? 'bg-transparent backdrop-blur-sm' : 'bg-white shadow-md'} sticky top-0 z-50 transition-all duration-300 ease-in-out`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="text-2xl font-bold text-primary">🍽️</div>
            <span className={`text-xl font-bold ${isHome && !scrolled ? 'text-white' : 'text-gray-800'}`}>CuniResto</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}>
              Accueil
            </Link>
            <Link to="/menu" className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}>
              Menu
            </Link>
            <Link to="/products" className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}>
              Produits
            </Link>
            <Link to="/about" className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}>
              À propos
            </Link>
            <Link to="/contact" className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}>
              Contact
            </Link>
                      </div>

          {/* Right Icons */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
            >
              {darkMode ? <Sun size={24} /> : <Moon size={24} />}
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              className={`relative ${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
            >
              <ShoppingCart size={24} />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getTotalItems()}
                </span>
              )}
            </Link>

            {/* Notifications */}
            <button
              onClick={toggleNotificationPanel}
              className={`relative ${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
            >
              <Bell size={24} />
              {unreadNotifications > 0 && (
                <span className="absolute -top-2 -right-2 bg-accent text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-notification-pulse">
                  {unreadNotifications}
                </span>
              )}
            </button>

            {/* User Menu */}
            {user ? (
              <div className="hidden md:flex items-center space-x-4">
                <Link
                  to="/profile"
                  className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}
                >
                  <User size={24} />
                </Link>
                <button
                  onClick={toggleFavoritePanel}
                  className={`relative ${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'} transition`}
                >
                  <Heart size={24} />
                  {favoriteCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-notification-pulse">
                      {favoriteCount}
                    </span>
                  )}
                </button>
                <button
                  onClick={handleLogout}
                  className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
                >
                  <LogOut size={24} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center space-x-4">
                <button
                  className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
                >
                  <Heart size={24} />
                </button>
                <Link
                  to="/login"
                  className={`${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 hover:text-primary'} transition`}
                >
                  <User size={24} />
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={toggleMenu}
              className={`md:hidden ${isHome && !scrolled ? 'text-white hover:text-primary' : 'text-gray-700 dark:text-gray-300 hover:text-primary'}`}
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className={`md:hidden pb-4 space-y-2 ${isHome && !scrolled ? 'bg-black/50 backdrop-blur' : 'bg-white dark:bg-gray-800'}`}>
            <Link
              to="/"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              Accueil
            </Link>
            <Link
              to="/menu"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              Menu
            </Link>
            <Link
              to="/products"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              Produits
            </Link>
            <Link
              to="/reservation"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              Réservation
            </Link>
            <Link
              to="/about"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              À propos
            </Link>
            <Link
              to="/contact"
              className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              onClick={() => setIsOpen(false)}
            >
              Contact
            </Link>
            <button
              className={`flex items-center space-x-2 px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
            >
              <Heart size={20} />
              <span>Favoris</span>
            </button>
            {user ? (
              <button
                onClick={handleLogout}
                className={`w-full text-left px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              >
                Déconnexion
              </button>
            ) : (
              <Link
                to="/login"
                className={`block px-4 py-2 ${isHome && !scrolled ? 'text-white hover:text-accent' : 'text-gray-700 hover:bg-gray-100'} rounded`}
              >
                <User size={24} />
              </Link>
            )}
          </div>
        )}

        {/* Notification Panel */}
        <NotificationPanel 
          isOpen={notificationPanelOpen} 
          onClose={() => setNotificationPanelOpen(false)} 
        />
        
        {/* Favorite Panel */}
        <FavoritePanel 
          isOpen={favoritePanelOpen} 
          onClose={() => setFavoritePanelOpen(false)} 
        />
      </div>
    </nav>
  )
}
