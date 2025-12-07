from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import EmailValidator


class CustomUser(AbstractUser):
    """Modèle utilisateur personnalisé"""
    email = models.EmailField(unique=True, validators=[EmailValidator()])
    nom = models.CharField(max_length=100)
    prenom = models.CharField(max_length=100)
    
    class Meta:
        db_table = 'users'
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'
    
    def __str__(self):
        return f"{self.prenom} {self.nom}"


class Product(models.Model):
    """Modèle pour les produits/plats"""
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(
        max_length=50,
        choices=[
            ('lapin', 'Lapin braisé'),
            ('atieke', 'Atiéké'),
            ('nouille', 'Nouille'),
            ('sandwich', 'Sandwich'),
        ]
    )
    image = models.ImageField(upload_to='products/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'products'
        verbose_name = 'Produit'
        verbose_name_plural = 'Produits'
    
    def __str__(self):
        return self.name


class Cart(models.Model):
    """Modèle pour le panier"""
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE, related_name='cart')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'carts'
        verbose_name = 'Panier'
        verbose_name_plural = 'Paniers'
    
    def __str__(self):
        return f"Panier de {self.user}"


class CartItem(models.Model):
    """Modèle pour les articles du panier"""
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'cart_items'
        verbose_name = 'Article du panier'
        verbose_name_plural = 'Articles du panier'
    
    def __str__(self):
        return f"{self.product.name} x {self.quantity}"


class Comment(models.Model):
    """Modèle pour les commentaires"""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)], default=5)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'comments'
        verbose_name = 'Commentaire'
        verbose_name_plural = 'Commentaires'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Commentaire de {self.user} sur {self.product}"


class PageView(models.Model):
    """Modèle pour compter les vues"""
    page_name = models.CharField(max_length=255, unique=True)
    view_count = models.IntegerField(default=0)
    
    class Meta:
        db_table = 'page_views'
        verbose_name = 'Vue de page'
        verbose_name_plural = 'Vues de pages'
    
    def __str__(self):
        return f"{self.page_name}: {self.view_count} vues"
