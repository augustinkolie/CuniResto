import mongoose from 'mongoose'
import dotenv from 'dotenv'
import User from '../models/User.js'
import Product from '../models/Product.js'

dotenv.config()

// Connexion à MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/resto-app'

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})

const products = [
  {
    name: 'Lapin Braisé Savoureux',
    category: 'lapin',
    price: 15000,
    image: '/images/lapin/lap1.jpg',
    description: 'Lapin braisé à la sauce tomate avec légumes frais et épices traditionnelles',
    rating: 4.5,
    reviews: 24,
    prepTime: '25 min',
    featured: true,
    stock: 50
  },
  {
    name: 'Atiéké Traditionnel',
    category: 'atieke',
    price: 8000,
    image: '/images/atieke/at1.jpg',
    description: 'Atiéké frais préparé avec sauce d\'accompagnement délicieuse',
    rating: 4.8,
    reviews: 18,
    prepTime: '20 min',
    featured: true,
    stock: 100
  },
  {
    name: 'Nouilles Spéciales',
    category: 'nouille',
    price: 10000,
    image: '/images/spaghetti/sp1.jpg',
    description: 'Nouilles sautées avec légumes et sauce maison',
    rating: 4.6,
    reviews: 32,
    prepTime: '15 min',
    stock: 75
  },
  {
    name: 'Sandwich Gourmand',
    category: 'sandwich',
    price: 7000,
    image: '/images/sandwiches/san1.jpg',
    description: 'Sandwich frais avec viande grillée et légumes croquants',
    rating: 4.4,
    reviews: 15,
    prepTime: '10 min',
    stock: 60
  },
  {
    name: 'Lapin aux Herbes',
    category: 'lapin',
    price: 16000,
    image: '/images/lapin/lap2.jpg',
    description: 'Lapin braisé aux herbes aromatiques et vin blanc',
    rating: 4.7,
    reviews: 28,
    prepTime: '30 min',
    featured: true,
    stock: 40
  },
  {
    name: 'Atiéké Garni',
    category: 'atieke',
    price: 9000,
    image: '/images/atieke/at2.jpg',
    description: 'Atiéké accompagné de poisson frais et sauce piquante',
    rating: 4.5,
    reviews: 22,
    prepTime: '22 min',
    stock: 80
  },
  {
    name: 'Jus d\'Orange Frais',
    category: 'boissons',
    price: 2500,
    image: '/images/drinks/orange.jpg',
    description: 'Jus d\'orange pressé fraîchement, 100% naturel',
    rating: 4.8,
    reviews: 45,
    prepTime: '5 min',
    featured: true,
    stock: 200
  },
  {
    name: 'Café Expresso',
    category: 'boissons',
    price: 1500,
    image: '/images/drinks/coffee.jpg',
    description: 'Café expresso italien, corsé et aromatique',
    rating: 4.6,
    reviews: 32,
    prepTime: '3 min',
    stock: 150
  },
  {
    name: 'Tiramisu Maison',
    category: 'desserts',
    price: 4500,
    image: '/images/desserts/tiramisu.jpg',
    description: 'Tiramisu italien préparé maison avec café et mascarpone',
    rating: 4.9,
    reviews: 42,
    prepTime: '5 min',
    featured: true,
    stock: 30
  },
  {
    name: 'Mousse au Chocolat',
    category: 'desserts',
    price: 3500,
    image: '/images/desserts/mousse.jpg',
    description: 'Mousse au chocolat noir belge, aérien et fondant',
    rating: 4.7,
    reviews: 28,
    prepTime: '3 min',
    stock: 35
  }
]

async function seed() {
  try {
    console.log('🌱 Début du seed...')
    
    // Vider les collections
    await User.deleteMany({})
    await Product.deleteMany({})
    console.log('✅ Collections vidées')
    
    // Créer un utilisateur admin
    const admin = new User({
      email: 'admin@resto.com',
      password: 'admin123',
      nom: 'Admin',
      prenom: 'Resto',
      role: 'admin'
    })
    await admin.save()
    console.log('✅ Utilisateur admin créé (admin@resto.com / admin123)')
    
    // Créer un utilisateur test
    const user = new User({
      email: 'test@example.com',
      password: 'password123',
      nom: 'Test',
      prenom: 'User'
    })
    await user.save()
    console.log('✅ Utilisateur test créé (test@example.com / password123)')
    
    // Créer les produits
    const createdProducts = await Product.insertMany(products)
    console.log(`✅ ${createdProducts.length} produits créés`)
    
    console.log('🎉 Seed terminé avec succès!')
    process.exit(0)
  } catch (error) {
    console.error('❌ Erreur lors du seed:', error)
    process.exit(1)
  }
}

seed()

