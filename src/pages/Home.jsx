import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, MessageCircle, Send, X, Bot, User, Clock, CreditCard, Calendar, Shield, Star, Truck, Users, Award } from 'lucide-react'
import Carousel from '../components/Carousel'
import ProductCard from '../components/ProductCard'
import ThemeTest from '../components/ThemeTest'
import { mockProducts } from '../data/mockData'
import { useScrollReveal } from '../hooks/useScrollReveal'

export default function Home() {
  const [products, setProducts] = useState([])
  const [isChatOpen, setIsChatOpen] = useState(false)
  
  // Hooks pour scroll reveal
  const [sectionRef, sectionVisible] = useScrollReveal(0.1)
  const [headerRef, headerVisible] = useScrollReveal(0.1)
  const [feature1Ref, feature1Visible] = useScrollReveal(0.15)
  const [feature2Ref, feature2Visible] = useScrollReveal(0.2)
  const [feature3Ref, feature3Visible] = useScrollReveal(0.25)
  
  // Hooks pour les nouvelles sections
  const [servicesRef, servicesVisible] = useScrollReveal(0.1)
  const [servicesHeaderRef, servicesHeaderVisible] = useScrollReveal(0.1)
  const [service1Ref, service1Visible] = useScrollReveal(0.15)
  const [service2Ref, service2Visible] = useScrollReveal(0.2)
  const [service3Ref, service3Visible] = useScrollReveal(0.25)
  const [service4Ref, service4Visible] = useScrollReveal(0.3)
  
  const [reviewsRef, reviewsVisible] = useScrollReveal(0.1)
  const [reviewsHeaderRef, reviewsHeaderVisible] = useScrollReveal(0.1)
  const [review1Ref, review1Visible] = useScrollReveal(0.15)
  const [review2Ref, review2Visible] = useScrollReveal(0.2)
  const [review3Ref, review3Visible] = useScrollReveal(0.25)
  const [review4Ref, review4Visible] = useScrollReveal(0.3)
  const [messages, setMessages] = useState([
    { 
      id: 1, 
      text: "Bonjour! Je suis votre assistant culinaire IA. Je peux vous aider à choisir le plat parfait! Quels sont vos préférences?", 
      sender: 'bot',
      suggestions: ['Plats épicés', 'Plats doux', 'Végétarien', 'Rapide à préparer']
    }
  ])
  const [inputMessage, setInputMessage] = useState('')

  useEffect(() => {
    // Simuler le chargement des produits
    setProducts(mockProducts.slice(0, 6))
  }, [])

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      const newMessage = {
        id: messages.length + 1,
        text: inputMessage,
        sender: 'user'
      }
      setMessages([...messages, newMessage])
      
      // Simuler une réponse du bot
      setTimeout(() => {
        const botResponse = generateBotResponse(inputMessage)
        setMessages(prev => [...prev, botResponse])
      }, 1000)
      
      setInputMessage('')
    }
  }

  const generateBotResponse = (userMessage) => {
    const responses = [
      {
        text: "Excellent choix! Pour les plats épicés, je vous recommande notre Poulet Yassa et nos Brochettes épicées. Voulez-vous voir les détails?",
        suggestions: ['Voir le Poulet Yassa', 'Voir les Brochettes', 'Autres plats épicés']
      },
      {
        text: "Pour les amateurs de saveurs douces, notre Thieboudiene et notre Mafé sont parfaits. Lequel vous intéresse le plus?",
        suggestions: ['Thieboudienne', 'Mafé', 'Desserts']
      },
      {
        text: "Nos options végétariennes incluent des salades fraîches et des accompagnements délicieux. Souhaitez-vous les découvrir?",
        suggestions: ['Salades', 'Accompagnements', 'Menu végétarien complet']
      },
      {
        text: "Si vous avez peu de temps, nos sandwichs et nos plats rapides sont prêts en 15 minutes maximum!",
        suggestions: ['Sandwichs', 'Plats rapides', 'Menu express']
      }
    ]
    
    const randomResponse = responses[Math.floor(Math.random() * responses.length)]
    return {
      id: messages.length + 2,
      text: randomResponse.text,
      sender: 'bot',
      suggestions: randomResponse.suggestions
    }
  }

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion)
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${isChatOpen ? 'overflow-hidden' : ''}`}>
      {/* Carousel Section */}
      <div className={`transition-all duration-300 ${isChatOpen ? 'blur-sm' : ''}`}>
        <Carousel />
      </div>

      {/* Pourquoi CuniResto Section */}
      <section 
        ref={sectionRef}
        className={`py-12 bg-white transition-all duration-300 ${isChatOpen ? 'blur-sm' : ''} ${
          sectionVisible ? 'scroll-reveal-fadeUp visible' : 'scroll-reveal-fadeUp'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div 
            ref={headerRef}
            className={`text-center mb-12 ${
              headerVisible ? 'scroll-reveal-fadeUp visible scroll-delay-200' : 'scroll-reveal-fadeUp'
            }`}
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Pourquoi <span className="text-primary">CuniResto ?</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Découvrez ce qui nous rend unique et pourquoi nos clients nous font confiance depuis plus de 15 ans
            </p>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div 
              ref={feature1Ref}
              className={`text-center group ${
                feature1Visible ? 'scroll-reveal-fadeLeft visible scroll-delay-300' : 'scroll-reveal-fadeLeft'
              }`}
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Recettes Authentiques</h3>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                Nos plats sont préparés selon des recettes traditionnelles transmises de génération en génération, 
                garantissant des saveurs authentiques et inoubliables.
              </p>
            </div>

            {/* Feature 2 */}
            <div 
              ref={feature2Ref}
              className={`text-center group ${
                feature2Visible ? 'scroll-reveal-fadeUp visible scroll-delay-400' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Ingrédients Frais</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Nous sélectionnons uniquement les ingrédients les plus frais et de la plus haute qualité, 
                provenant de producteurs locaux pour garantir une expérience culinaire exceptionnelle.
              </p>
            </div>

            {/* Feature 3 */}
            <div 
              ref={feature3Ref}
              className={`text-center group ${
                feature3Visible ? 'scroll-reveal-fadeRight visible scroll-delay-500' : 'scroll-reveal-fadeRight'
              }`}
            >
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Service Rapide</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Notre service de livraison rapide vous assure de recevoir vos plats chauds et délicieux 
                en moins de 30 minutes, où que vous soyez dans la ville.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="text-center group">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Fait avec Amour</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Chaque plat est préparé avec passion et dévouement par nos chefs expérimentés, 
                qui mettent leur cœur dans chaque assiette pour votre plus grand plaisir.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="text-center group">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Prix Compétitifs</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Nous offrons des prix abordables sans compromettre la qualité, 
                vous permettant de profiter de plats délicieux sans vous ruiner.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="text-center group">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-primary transition-all duration-300">
                <svg className="w-8 h-8 text-primary group-hover:text-white transition-all duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Client Satisfait</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Notre priorité est votre satisfaction. Nous nous assurons que chaque expérience 
                chez CuniResto soit mémorable et dépasse vos attentes.
              </p>
            </div>
          </div>

          {/* CTA Section */}
          <div className="text-center mt-12">
            <Link
              to="/menu"
              className="inline-flex items-center bg-primary text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-all duration-300 transform hover:scale-105 font-bold text-base"
            >
              Découvrir Notre Menu
              <ChevronRight size={18} className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section Services Proposés */}
      <section 
        ref={servicesRef}
        className={`py-16 bg-gray-50 transition-all duration-300 ${isChatOpen ? 'blur-sm' : ''} ${
          servicesVisible ? 'scroll-reveal-fadeUp visible' : 'scroll-reveal-fadeUp'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div 
            ref={servicesHeaderRef}
            className={`text-center mb-12 ${
              servicesHeaderVisible ? 'scroll-reveal-fadeUp visible scroll-delay-200' : 'scroll-reveal-fadeUp'
            }`}
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Nos <span className="text-primary">Services</span>
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Des solutions complètes pour répondre à tous vos besoins culinaires
            </p>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Service 1 - Livraison rapide */}
            <div 
              ref={service1Ref}
              className={`bg-white rounded-2xl p-10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group ${
                service1Visible ? 'scroll-reveal-fadeUp visible scroll-delay-300' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Truck className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Livraison Rapide</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Recevez vos plats chauds en 30-45 minutes partout dans la ville
              </p>
              <div className="mt-4 text-orange-600 font-semibold text-sm">
                30-45 min
              </div>
            </div>

            {/* Service 2 - Paiement */}
            <div 
              ref={service2Ref}
              className={`bg-white rounded-2xl p-10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group ${
                service2Visible ? 'scroll-reveal-fadeUp visible scroll-delay-400' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <CreditCard className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Paiement Sécurisé</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Orange Money, Carte bancaire, PayPal disponibles
              </p>
              <div className="mt-4 flex space-x-2">
                <span className="text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">Orange</span>
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">Visa</span>
                <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">PayPal</span>
              </div>
            </div>

            {/* Service 3 - Événements */}
            <div 
              ref={service3Ref}
              className={`bg-white rounded-2xl p-10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group ${
                service3Visible ? 'scroll-reveal-fadeUp visible scroll-delay-500' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Calendar className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Événements</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Privatisations, anniversaires, événements d'entreprise
              </p>
              <div className="mt-4 text-purple-600 font-semibold text-sm">
                Sur demande
              </div>
            </div>

            {/* Service 4 - Hygiène */}
            <div 
              ref={service4Ref}
              className={`bg-white rounded-2xl p-10 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 group ${
                service4Visible ? 'scroll-reveal-fadeUp visible scroll-delay-600' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-green-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Hygiène & Qualité</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Normes HACCP respectées, qualité garantie
              </p>
              <div className="mt-4 text-green-600 font-semibold text-sm">
                Certifié
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Avis Clients */}
      <section 
        ref={reviewsRef}
        className={`py-16 bg-white transition-all duration-300 ${isChatOpen ? 'blur-sm' : ''} ${
          reviewsVisible ? 'scroll-reveal-fadeUp visible' : 'scroll-reveal-fadeUp'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div 
            ref={reviewsHeaderRef}
            className={`text-center mb-12 ${
              reviewsHeaderVisible ? 'scroll-reveal-fadeUp visible scroll-delay-200' : 'scroll-reveal-fadeUp'
            }`}
          >
            <h2 className="text-3xl font-bold text-gray-800 mb-4">
              Ce que nos <span className="text-primary">clients</span> disent
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Découvrez les témoignages de nos clients satisfaits
            </p>
          </div>

          {/* Reviews Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Review 1 */}
            <div 
              ref={review1Ref}
              className={`bg-gray-50 rounded-2xl p-10 hover:shadow-lg transition-all duration-300 ${
                review1Visible ? 'scroll-reveal-fadeUp visible scroll-delay-300' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="flex items-center mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1494790108755-2616b612b786?w=60&h=60&fit=crop&crop=face"
                  alt="Marie Diop"
                  className="w-12 h-12 rounded-full object-cover mr-3"
                />
                <div>
                  <h4 className="font-bold text-gray-800">Marie Diop</h4>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                "Excellent service de livraison! Les plats sont toujours chauds et délicieux. Je commande chaque semaine."
              </p>
            </div>

            {/* Review 2 */}
            <div 
              ref={review2Ref}
              className={`bg-gray-50 rounded-2xl p-10 hover:shadow-lg transition-all duration-300 ${
                review2Visible ? 'scroll-reveal-fadeUp visible scroll-delay-400' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="flex items-center mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&h=60&fit=crop&crop=face"
                  alt="Ibrahim Bah"
                  className="w-12 h-12 rounded-full object-cover mr-3"
                />
                <div>
                  <h4 className="font-bold text-gray-800">Ibrahim Bah</h4>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                "La qualité exceptionnelle des ingrédients se ressent dans chaque plat. Le meilleur restaurant de la ville!"
              </p>
            </div>

            {/* Review 3 */}
            <div 
              ref={review3Ref}
              className={`bg-gray-50 rounded-2xl p-10 hover:shadow-lg transition-all duration-300 ${
                review3Visible ? 'scroll-reveal-fadeUp visible scroll-delay-500' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="flex items-center mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face"
                  alt="Aminata Touré"
                  className="w-12 h-12 rounded-full object-cover mr-3"
                />
                <div>
                  <h4 className="font-bold text-gray-800">Aminata Touré</h4>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                "Service client impeccable et livraison toujours à l'heure. Je recommande vivement CuniResto!"
              </p>
            </div>

            {/* Review 4 */}
            <div 
              ref={review4Ref}
              className={`bg-gray-50 rounded-2xl p-10 hover:shadow-lg transition-all duration-300 ${
                review4Visible ? 'scroll-reveal-fadeUp visible scroll-delay-600' : 'scroll-reveal-fadeUp'
              }`}
            >
              <div className="flex items-center mb-4">
                <img 
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=60&h=60&fit=crop&crop=face"
                  alt="Moussa Koné"
                  className="w-12 h-12 rounded-full object-cover mr-3"
                />
                <div>
                  <h4 className="font-bold text-gray-800">Moussa Koné</h4>
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm leading-relaxed">
                "Les saveurs authkraft traditionnelles sont parfaitement respectées. Un vrai régal pour les papilles!"
              </p>
            </div>
          </div>

          {/* CTA Reviews */}
          <div className="text-center mt-12">
            <Link
              to="/contact"
              className="inline-flex items-center bg bg-primary text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-all duration-300 transform hover:scale-105 font-bold"
            >
              Laissez votre avis
              <ChevronRight size={18} className="ml-2" />
            </Link>
          </div>
        </div>
      </section>

      
      {/* Chatbot IA */}
      <div className="fixed bottom-6 right-6 z-50">
        {/* Chat Button */}
        {!isChatOpen && (
          <button
            onClick={() => setIsChatOpen(true)}
            className="bg-primary text-white p-4 rounded-full shadow-lg hover:bg-orange-600 transition-all duration-300 hover:scale-110"
          >
            <MessageCircle size={24} />
          </button>
        )}

        {/* Overlay with blur effect */}
        {isChatOpen && (
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-all duration-300"
            onClick={() => setIsChatOpen(false)}
          ></div>
        )}

        {/* Chat Window */}
        {isChatOpen && (
          <div className="bg-white rounded-2xl shadow-2xl w-96 h-[500px] flex flex-col relative z-50">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-secondary text-white p-4 rounded-t-2xl flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div>
                  <h3 className="font-bold">Assistant Culinaire IA</h3>
                  <p className="text-xs text-white/80">En ligne pour vous aider</p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white/80 hover:text-white transition"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl ${
                      message.sender === 'user'
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    <div className="flex items-start space-x-2">
                      {message.sender === 'bot' && <Bot size={16} className="mt-1" />}
                      {message.sender === 'user' && <User size={16} className="mt-1" />}
                      <div>
                        <p className="text-sm">{message.text}</p>
                        {message.suggestions && (
                          <div className="mt-2 space-y-1">
                            {message.suggestions.map((suggestion, index) => (
                              <button
                                key={index}
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="block w-full text-left text-xs bg-white/20 hover:bg-white/30 rounded px-2 py-1 transition"
                              >
                                {suggestion}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Tapez votre message..."
                  className="flex-1 px-4 py-2 border border-gray-300 bg-white text-gray-800 rounded-full focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-primary text-white p-2 rounded-full hover:bg-orange-600 transition"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
