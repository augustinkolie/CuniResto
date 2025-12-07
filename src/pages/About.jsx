import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { 
  ChefHat, 
  Clock, 
  MapPin, 
  Award, 
  Heart, 
  Users, 
  Star,
  Sparkles,
  Utensils,
  Coffee,
  Cake,
  TrendingUp,
  Shield,
  Globe,
  Zap,
  Target,
  Rocket,
  Crown,
  Diamond,
  Flame,
  Lightbulb,
  Trophy,
  Medal,
  Gem
} from 'lucide-react'
import '../styles/animations.css'

export default function About() {
  const [mounted, setMounted] = useState(false)
  const [activeTab, setActiveTab] = useState('mission')
  const [counters, setCounters] = useState({
    clients: 0,
    experience: 0,
    rating: 0,
    awards: 0
  })

  useEffect(() => {
    setMounted(true)
    
    // Animation des compteurs
    const timer = setTimeout(() => {
      const interval = setInterval(() => {
        setCounters(prev => ({
          clients: Math.min(prev.clients + 150, 10000),
          experience: Math.min(prev.experience + 1, 15),
          rating: Math.min(prev.rating + 0.1, 4.9),
          awards: Math.min(prev.awards + 1, 25)
        }))
      }, 50)
      
      return () => clearInterval(interval)
    }, 500)
    
    return () => clearTimeout(timer)
  }, [])

  const stats = [
    { 
      icon: <Users size={32} className="premium-rotate" />, 
      value: counters.clients.toLocaleString() + '+', 
      label: 'Clients Satisfaits',
      color: 'from-blue-500 to-purple-600'
    },
    { 
      icon: <ChefHat size={32} className="premium-bounce" />, 
      value: counters.experience + '+', 
      label: 'Ans d\'Expérience',
      color: 'from-orange-500 to-red-600'
    },
    { 
      icon: <Star size={32} className="premium-pulse" />, 
      value: counters.rating.toFixed(1), 
      label: 'Note Moyenne',
      color: 'from-yellow-500 to-orange-600'
    },
    { 
      icon: <Trophy size={32} className="premium-float" />, 
      value: counters.awards + '+', 
      label: 'Prix Gagnés',
      color: 'from-green-500 to-teal-600'
    }
  ]

  const values = [
    {
      icon: <Heart size={28} className="premium-glow" />,
      title: 'Passion',
      description: 'Nous mettons notre cœur dans chaque plat que nous préparons',
      gradient: 'from-pink-500 to-red-600'
    },
    {
      icon: <Shield size={28} className="premium-glow" />,
      title: 'Qualité',
      description: 'Des ingrédients frais et locaux pour des saveurs authentiques',
      gradient: 'from-blue-500 to-indigo-600'
    },
    {
      icon: <Users size={28} className="premium-glow" />,
      title: 'Service',
      description: 'Une expérience client exceptionnelle du début à la fin',
      gradient: 'from-purple-500 to-pink-600'
    },
    {
      icon: <Lightbulb size={28} className="premium-glow" />,
      title: 'Innovation',
      description: 'Créativité culinaire qui repousse les limites traditionnelles',
      gradient: 'from-yellow-500 to-orange-600'
    }
  ]

  const timeline = [
    {
      year: '2009',
      title: 'Naissance de CuniResto',
      description: 'Ouverture de notre premier restaurant avec une vision unique',
      icon: <Rocket size={24} />
    },
    {
      year: '2015',
      title: 'Première Reconnaissance',
      description: 'Récompense du meilleur restaurant traditionnel',
      icon: <Trophy size={24} />
    },
    {
      year: '2020',
      title: 'Expansion Digitale',
      description: 'Lancement de notre plateforme en ligne',
      icon: <Zap size={24} />
    },
    {
      year: '2024',
      title: 'Excellence Culinaire',
      description: '15 ans d\'innovation et de passion',
      icon: <Crown size={24} />
    },
    {
      year: '2025',
      title: 'Futur Brillant',
      description: 'Nouveaux défis et ambitions pour l\'avenir',
      icon: <Gem size={24} />
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white overflow-hidden">
      {/* Background animé */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-full blur-3xl premium-float"></div>
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-gradient-to-r from-accent/20 to-primary/20 rounded-full blur-3xl premium-float delay-1000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-gradient-to-r from-secondary/20 to-accent/20 rounded-full blur-3xl premium-float delay-2000"></div>
        
        {/* Particules flottantes */}
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-primary/50 rounded-full premium-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          />
        ))}
      </div>

      {/* Hero Section Premium */}
      <div className="relative min-h-[40vh] flex items-center justify-center">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1920&h=1080&fit=crop"
            alt="CuniResto Background"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/90"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <div className={`transform transition-all duration-2000 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            {/* Badge premium */}
            <div className="inline-flex items-center space-x-2 bg-gradient-to-r from-primary to-accent px-6 py-3 rounded-full mb-8 premium-shimmer">
              <Crown size={20} />
              <span className="font-semibold">Excellence Culinaire Depuis 2009</span>
            </div>
            
            {/* Titre premium avec effet */}
            <h1 className="text-3xl md:text-5xl font-bold mb-6">
              <span className="premium-text-gradient">CuniResto</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/90 mb-12 max-w-4xl mx-auto leading-relaxed premium-slide">
              Plus qu'un restaurant, une <span className="text-primary font-bold">expérience culinaire</span> qui raconte une histoire 
              de <span className="text-accent font-bold">passion</span>, d'<span className="text-primary font-bold">innovation</span> et d'<span className="text-accent font-bold">excellence</span>
            </p>

            {/* Stats animées */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className={`premium-glass rounded-xl p-4 transform transition-all duration-1000 hover:scale-105 ${
                    mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
                  }`}
                  style={{ transitionDelay: `${index * 200}ms` }}
                >
                  <div className={`bg-gradient-to-r ${stat.color} w-12 h-12 rounded-xl flex items-center justify-center mb-3 mx-auto premium-glow`}>
                    <div className="text-white">{stat.icon}</div>
                  </div>
                  <div className="text-2xl md:text-3xl font-bold mb-1 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                    {stat.value}
                  </div>
                  <div className="text-white/80 text-xs">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section Mission/Vision Premium */}
      <div className="relative py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-12 transform transition-all duration-1500 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary to-accent rounded-full mb-6 premium-rotate">
              <Sparkles className="text-white" size={32} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              <span className="premium-text-gradient">Notre Vision</span>
            </h2>
            <p className="text-lg text-white/80 max-w-3xl mx-auto">
              Découvrez ce qui motive notre engagement envers l'excellence culinaire
            </p>
          </div>

          {/* Tabs premium */}
          <div className="flex flex-wrap justify-center gap-4 mb-8">
            {['mission', 'vision', 'philosophie'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-full font-semibold text-base transition-all duration-500 transform hover:scale-105 premium-glass ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-primary to-accent text-white premium-glow'
                    : 'text-white/80 hover:text-white border border-white/20'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          {/* Tab Content premium */}
          <div className={`max-w-4xl mx-auto text-center transform transition-all duration-700 ${
            mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            <div className="premium-glass rounded-2xl p-8 premium-glow">
              {activeTab === 'mission' && (
                <div className="animate-fade-in">
                  <Target className="w-12 h-12 text-primary mx-auto mb-4 premium-bounce" />
                  <h3 className="text-2xl font-bold mb-4 text-primary">Notre Mission</h3>
                  <p className="text-lg text-white/90 leading-relaxed">
                    Offrir une expérience culinaire exceptionnelle en combinant traditions et innovation, 
                    tout en soutenant les producteurs locaux et en préservant l'environnement.
                  </p>
                </div>
              )}
              {activeTab === 'vision' && (
                <div className="animate-fade-in">
                  <Globe className="w-12 h-12 text-accent mx-auto mb-4 premium-bounce" />
                  <h3 className="text-2xl font-bold mb-4 text-accent">Notre Vision</h3>
                  <p className="text-lg text-white/90 leading-relaxed">
                    Devenir la référence culinaire de la région, reconnue pour notre créativité, 
                    notre qualité et notre engagement envers une gastronomie durable.
                  </p>
                </div>
              )}
              {activeTab === 'philosophie' && (
                <div className="animate-fade-in">
                  <Diamond className="w-12 h-12 text-primary mx-auto mb-4 premium-bounce" />
                  <h3 className="text-2xl font-bold mb-4 text-primary">Notre Philosophie</h3>
                  <p className="text-lg text-white/90 leading-relaxed">
                    La cuisine est un art qui évolue avec le temps. Nous respectons les traditions 
                    tout en osant innover pour créer des expériences mémorables.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Section Valeurs Premium */}
      <div className="relative py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-12 transform transition-all duration-1500 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-accent to-primary rounded-full mb-6 premium-rotate">
              <Medal className="text-white" size={32} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              <span className="premium-text-gradient">Nos Valeurs</span>
            </h2>
            <p className="text-lg text-white/80">Les principes qui guident notre action quotidienne</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <div
                key={index}
                className={`premium-glass rounded-xl p-6 transform transition-all duration-700 hover:scale-105 hover:rotate-1 premium-glow ${
                  mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
                }`}
                style={{ transitionDelay: `${index * 200}ms` }}
              >
                <div className={`w-16 h-16 bg-gradient-to-r ${value.gradient} rounded-xl flex items-center justify-center mb-4 mx-auto premium-glow`}>
                  <div className="text-white">{value.icon}</div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-center">{value.title}</h3>
                <p className="text-white/80 text-center text-sm">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Premium */}
      <div className="relative py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-12 transform transition-all duration-1500 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full mb-6 premium-rotate">
              <Flame className="text-white" size={32} />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              <span className="premium-text-gradient">Notre Histoire</span>
            </h2>
            <p className="text-lg text-white/80">15 ans d'évolution et d'excellence</p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-primary to-accent"></div>
            {timeline.map((item, index) => (
              <div
                key={index}
                className={`flex items-center mb-8 transform transition-all duration-700 ${
                  mounted ? 'translate-x-0 opacity-100' : index % 2 === 0 ? '-translate-x-20' : 'translate-x-20 opacity-0'
                }`}
                style={{ transitionDelay: `${index * 300}ms` }}
              >
                <div className={`flex-1 ${index % 2 === 0 ? 'text-right pr-8' : 'text-left pl-8 order-2'}`}>
                  <div className="premium-glass rounded-xl p-4 inline-block premium-glow">
                    <div className="text-2xl font-bold text-primary mb-2">{item.year}</div>
                    <h3 className="text-lg font-bold mb-2">{item.title}</h3>
                    <p className="text-white/80 text-sm">{item.description}</p>
                  </div>
                </div>
                <div className="w-10 h-10 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center mx-4 z-10 premium-glow">
                  <div className="text-white">{item.icon}</div>
                </div>
                <div className={`flex-1 ${index % 2 === 0 ? 'pl-8 order-3' : 'pr-8'}`}></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Premium */}
      <div className="relative py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className={`transform transition-all duration-1500 ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="premium-glass rounded-2xl p-8 premium-glow">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                <span className="premium-text-gradient">Rejoignez Notre Aventure</span>
              </h2>
              <p className="text-lg mb-6 text-white/90 max-w-3xl mx-auto">
                Découvrez pourquoi des milliers de clients nous font confiance chaque jour
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/menu"
                  className="group bg-gradient-to-r from-primary to-accent text-white px-6 py-3 rounded-xl font-bold text-base transform transition-all duration-500 hover:scale-105 hover:shadow-2xl premium-glow"
                >
                  <span className="flex items-center space-x-2">
                    <Utensils size={20} />
                    <span>Explorer Notre Menu</span>
                  </span>
                </Link>
                <Link
                  to="/reservation"
                  className="group premium-glass text-white px-6 py-3 rounded-xl font-bold text-base transform transition-all duration-500 hover:scale-105 hover:bg-white/10 border-2 border-white/30"
                >
                  <span className="flex items-center space-x-2">
                    <Clock size={20} />
                    <span>Réserver une Table</span>
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
