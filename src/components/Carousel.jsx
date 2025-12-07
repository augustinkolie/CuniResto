import React, { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ArrowRight, ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Carousel() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [autoPlay, setAutoPlay] = useState(true)

  // Images du carousel
  const slides = [
    {
      id: 1,
      image: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=1920&h=1080&fit=crop',
      title: 'Bienvenue à CuniResto',
      description: 'Découvrez nos délicieux plats préparés avec passion par nos meilleurs chefs',
      buttonText: 'Commencer',
    },
    {
      id: 2,
      image: 'https://images.unsplash.com/photo-1432139555190-58524dae6a55?w=1920&h=1080&fit=crop',
      title: 'Lapins Braisés',
      description: 'Nos lapins braisés sont préparés selon une recette traditionnelle',
      buttonText: 'Découvrir',
    },
    {
      id: 3,
      image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1920&h=1080&fit=crop',
      title: 'Atiéké Savoureux',
      description: 'L\'atiéké, un plat traditionnel préparé avec soin',
      buttonText: 'Goûter',
    },
    {
      id: 4,
      image: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=1920&h=1080&fit=crop',
      title: 'Nouilles Délicieuses',
      description: 'Nos nouilles fraîches cuisinées à la perfection',
      buttonText: 'Explorer',
    },
    {
      id: 5,
      image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1920&h=1080&fit=crop',
      title: 'Sandwichs Gourmands',
      description: 'Des sandwichs savoureux pour tous les goûts',
      buttonText: 'Savourer',
    },
  ]

  // Auto-play
  useEffect(() => {
    if (!autoPlay) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000) // Change slide toutes les 5 secondes

    return () => clearInterval(interval)
  }, [autoPlay, slides.length])

  // Navigation
  const goToSlide = (index) => {
    setCurrentSlide(index)
    setAutoPlay(false)
    // Reprendre l'auto-play après 10 secondes
    setTimeout(() => setAutoPlay(true), 10000)
  }

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
    setAutoPlay(false)
    setTimeout(() => setAutoPlay(true), 10000)
  }

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
    setAutoPlay(false)
    setTimeout(() => setAutoPlay(true), 10000)
  }

  const getButtonLink = (buttonText) => {
    const links = {
      'Commencer': '/menu',
      'Découvrir': '/products',
      'Goûter': '/products',
      'Explorer': '/products',
      'Savourer': '/products'
    }
    return links[buttonText] || '/menu'
  }

  return (
    <div className="relative w-full h-[100vh] -mt-16 overflow-hidden bg-gray-900">
      {/* Slides */}
      <div className="relative w-full h-full">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Image de fond */}
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
            />

            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60"></div>

            {/* Contenu */}
            <div className="absolute inset-0 flex items-center justify-center px-8 md:px-16 pt-16">
              <div className="max-w-3xl text-center">
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-none whitespace-nowrap">
                  {slide.title}
                </h1>
                <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
                  {slide.description}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                  <Link 
                    to={getButtonLink(slide.buttonText)} 
                    className="border-2 border-white text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 hover:bg-white hover:text-black transform hover:scale-105 backdrop-blur-sm inline-flex items-center"
                  >
                    {slide.buttonText}
                    <ArrowRight size={18} className="ml-2" />
                  </Link>
                  <Link 
                    to="/reservation" 
                    className="bg-primary text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 hover:bg-orange-600 transform hover:scale-105 inline-flex items-center"
                  >
                    Réservation
                    <ArrowRight size={18} className="ml-2" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Flèche Gauche */}
      <button
        onClick={prevSlide}
        className="absolute left-8 md:left-16 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition backdrop-blur-sm"
        aria-label="Slide précédent"
      >
        <ChevronLeft size={36} />
      </button>

      {/* Flèche Droite */}
      <button
        onClick={nextSlide}
        className="absolute right-8 md:right-16 top-1/2 transform -translate-y-1/2 z-20 bg-white/20 hover:bg-white/40 text-white p-3 rounded-full transition backdrop-blur-sm"
        aria-label="Slide suivant"
      >
        <ChevronRight size={36} />
      </button>

      {/* Points de Navigation */}
      <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-20 flex gap-3">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`transition-all duration-300 rounded-full ${
              index === currentSlide
                ? 'bg-white w-8 h-2.5'
                : 'bg-white/60 hover:bg-white/80 w-2.5 h-2.5'
            }`}
            aria-label={`Aller au slide ${index + 1}`}
          ></button>
        ))}
      </div>

      {/* Flèche animée vers le bas */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 animate-bounce" style={{ animationDuration: '1s' }}>
        <ChevronDown size={32} className="text-white" />
      </div>

    </div>
  )
}
