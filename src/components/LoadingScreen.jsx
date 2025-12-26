import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true)
  const location = useLocation()

  useEffect(() => {
    // Afficher le loading uniquement sur la page d'accueil
    if (location.pathname === '/') {
      setIsLoading(true)

      // Simuler un temps de chargement minimum pour une meilleure UX
      const timer = setTimeout(() => {
        setIsLoading(false)
      }, 2500) // 2.5 secondes de chargement

      return () => clearTimeout(timer)
    } else {
      // Sur les autres pages, ne pas afficher de loading
      setIsLoading(false)
    }
  }, [location.pathname])

  // Afficher uniquement sur la page d'accueil
  if (location.pathname !== '/' || !isLoading) {
    return null
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 z-[9999] flex items-center justify-center">
      <div className="text-center">
        {/* Logo animé */}
        <div className="mb-8 animate-bounce">
          <div className="text-8xl md:text-9xl font-bold drop-shadow-2xl">
            🍽️
          </div>
        </div>

        {/* Nom du restaurant */}
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-orange-500 to-accent bg-clip-text text-transparent mb-4 drop-shadow-lg animate-pulse">
          CuniResto
        </h1>

        {/* Barre de chargement */}
        <div className="w-64 md:w-80 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mx-auto shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-primary via-orange-500 to-accent rounded-full animate-progress shadow-lg"
            style={{
              animation: 'progress 2.5s ease-in-out infinite'
            }}
          ></div>
        </div>

        {/* Texte de chargement */}
        <p className="text-gray-600 dark:text-gray-300 mt-6 text-lg animate-pulse font-medium">
          Chargement...
        </p>
      </div>

      <style>{`
        @keyframes progress {
          0% {
            width: 0%;
            transform: translateX(0);
          }
          50% {
            width: 60%;
            transform: translateX(0);
          }
          100% {
            width: 100%;
            transform: translateX(0);
          }
        }
      `}</style>
    </div>
  )
}

