import mongoose from 'mongoose'

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  }
}, {
  timestamps: true
})

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  items: [cartItemSchema]
}, {
  timestamps: true
})

// Méthode pour calculer le total
cartSchema.methods.getTotal = async function() {
  await this.populate('items.product')
  return this.items.reduce((total, item) => {
    return total + (item.product.price * item.quantity)
  }, 0)
}

// Méthode pour obtenir le nombre d'articles
cartSchema.methods.getItemCount = function() {
  return this.items.reduce((count, item) => count + item.quantity, 0)
}

export default mongoose.model('Cart', cartSchema)





