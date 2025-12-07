from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Product, Cart, CartItem, Comment

User = get_user_model()


class UserModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='test@example.com',
            email='test@example.com',
            password='testpass123',
            nom='Dupont',
            prenom='Jean'
        )
    
    def test_user_creation(self):
        self.assertEqual(self.user.email, 'test@example.com')
        self.assertEqual(self.user.nom, 'Dupont')


class ProductModelTest(TestCase):
    def setUp(self):
        self.product = Product.objects.create(
            name='Lapin braisé',
            price=5000,
            category='lapin'
        )
    
    def test_product_creation(self):
        self.assertEqual(self.product.name, 'Lapin braisé')
        self.assertEqual(self.product.category, 'lapin')


class CartTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='test@example.com',
            email='test@example.com',
            password='testpass123'
        )
        self.product = Product.objects.create(
            name='Lapin braisé',
            price=5000,
            category='lapin'
        )
        self.cart = Cart.objects.create(user=self.user)
    
    def test_cart_creation(self):
        self.assertEqual(self.cart.user, self.user)
    
    def test_add_item_to_cart(self):
        CartItem.objects.create(cart=self.cart, product=self.product, quantity=2)
        self.assertEqual(self.cart.items.count(), 1)
