import React, { useState } from 'react'
import { MapPin, Phone, Mail, Clock, Send, Facebook, Instagram, Twitter, Youtube, MessageCircle, Globe, Flag } from 'lucide-react'

export default function Contact() {
  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    sujet: '',
    message: ''
  })
  const [submitted, setSubmitted] = useState(false)

  // Style pour cacher le footer
  const hideFooterStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'auto',
    zIndex: 40
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // Simuler l'envoi
    setSubmitted(true)
    setTimeout(() => {
      setSubmitted(false)
      setFormData({
        nom: '',
        email: '',
        sujet: '',
        message: ''
      })
    }, 3000)
  }

  return (
    <div className="min-h-screen bg-gray-50" style={hideFooterStyle}>
      {/* Header Section */}
      <div className="relative bg-gradient-to-br from-primary to-secondary text-white py-20">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1920&h=600&fit=crop"
            alt="Contact Restaurant Guinée"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-black/80 via-black/60 to-black/90"></div>
        </div>
        
        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center animate-pulse">
              <Flag className="text-white" size={40} />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold mb-6 animate-fade-in">Contactez CuniResto Guinée</h1>
          <p className="text-xl text-white/95 max-w-3xl mx-auto leading-relaxed">
            Au cœur de la cuisine guinéenne, nous sommes à votre écoute. Contactez-nous pour découvrir nos saveurs authentiques.
          </p>
          <div className="mt-8 flex justify-center space-x-4">
            <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full flex items-center space-x-2">
              <Phone size={20} />
              <span>+224 622 123 456</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-6 py-3 rounded-full flex items-center space-x-2">
              <Mail size={20} />
              <span>contact@CuniResto-gn.com</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Left Section - Image and Contact Info */}
          <div className="space-y-8">
            {/* Restaurant Image */}
            <div className="relative rounded-2xl overflow-hidden shadow-xl group">
              <img 
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop"
                alt="CuniResto Guinée - Restaurant Élégant"
                className="w-full h-80 object-cover transition-all duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent"></div>
              <div className="absolute bottom-6 left-6 text-white">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-3 h-3 bg-accent rounded-full animate-pulse"></div>
                  <h3 className="text-2xl font-bold">CuniResto Guinée</h3>
                </div>
                <p className="text-white/90 text-lg">L'excellence de la cuisine guinéenne</p>
              </div>
              
              {/* Overlay Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </div>

            {/* Contact Information Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <MapPin className="text-primary" size={20} />
                  </div>
                  <h4 className="font-bold text-gray-800">Adresse</h4>
                </div>
                <p className="text-sm text-gray-600">
                  Avenue du 28 Septembre<br />
                  Kaloum, Conakry
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Phone className="text-primary" size={20} />
                  </div>
                  <h4 className="font-bold text-gray-800">Téléphone</h4>
                </div>
                <p className="text-sm text-gray-600">
                  +224 622 123 456<br />
                  +224 664 789 012
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Mail className="text-primary" size={20} />
                  </div>
                  <h4 className="font-bold text-gray-800">Email</h4>
                </div>
                <p className="text-sm text-gray-600">
                  contact@CuniResto-gn.com
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-4">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                    <Clock className="text-primary" size={20} />
                  </div>
                  <h4 className="font-bold text-gray-800">Horaires</h4>
                </div>
                <p className="text-sm text-gray-600">
                  12:00 - 23:30<br />
                  Tous les jours
                </p>
              </div>
            </div>
          </div>

          {/* Right Section - Contact Form */}
          <div>
            {submitted && (
              <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl">
                <p className="font-bold text-lg">Message envoyé!</p>
                <p>Nous vous répondrons dans les plus brefs délais.</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center mr-3">
                  <Mail className="text-primary" size={18} />
                </div>
                Envoyez-nous un message
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Nom complet
                  </label>
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="Votre nom"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="votre@email.com"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-medium mb-2">
                  Sujet
                </label>
                <select
                  name="sujet"
                  value={formData.sujet}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
                >
                  <option value="">Sélectionnez un sujet</option>
                  <option value="reservation">Réservation</option>
                  <option value="information">Demande d'information</option>
                  <option value="reclamation">Réclamation</option>
                  <option value="partenariat">Partenariat</option>
                  <option value="autre">Autre</option>
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  placeholder="Tapez votre message ici..."
                  rows="6"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-primary to-secondary text-white py-4 rounded-xl hover:shadow-lg transition font-bold text-lg flex items-center justify-center space-x-2"
              >
                <Send size={20} />
                <span>Envoyer le message</span>
              </button>
            </form>

            {/* Social Media and Guinea Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {/* Social Media */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="font-bold text-gray-800 mb-4">Suivez-nous</h3>
                <div className="flex space-x-3">
                  <a href="#" className="w-10 h-10 bg-green-500/10 rounded-full flex items-center justify-center hover:bg-green-500 transition">
                    <MessageCircle className="text-green-600" size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary transition">
                    <Facebook className="text-primary" size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary transition">
                    <Instagram className="text-primary" size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary transition">
                    <Twitter className="text-primary" size={20} />
                  </a>
                  <a href="#" className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center hover:bg-primary transition">
                    <Youtube className="text-primary" size={20} />
                  </a>
                </div>
              </div>

              {/* Guinea Specialties */}
              <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl shadow-lg p-6 border border-orange-200">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                  <div className="w-8 h-8 bg-orange-500/20 rounded-full flex items-center justify-center mr-3">
                    <Flag className="text-orange-600" size={16} />
                  </div>
                  Spécialités Guinéennes
                </h3>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    Poulet DG
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    Thieboudienne guinéen
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    Mafé bœuf
                  </li>
                  <li className="flex items-center">
                    <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
                    Soukous sauce d'arachide
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
