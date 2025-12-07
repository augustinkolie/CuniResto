from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_http_methods
from django.http import JsonResponse
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.db.models import Q
import json

from .models import CustomUser, Product, Cart, CartItem, Comment, PageView


# ==================== AUTHENTIFICATION ====================

@require_http_methods(["GET", "POST"])
def connexion(request):
    """Page de connexion et inscription"""
    if request.user.is_authenticated:
        return redirect('pratique')
    
    errors = []
    
    if request.method == 'POST':
        action = request.POST.get('action', '')
        
        if action == 'login':
            email = request.POST.get('emailconnex', '').strip()
            password = request.POST.get('passwordconnex', '').strip()
            
            if not email or not password:
                errors.append("Renseigner tous les champs")
            else:
                try:
                    validate_email(email)
                except ValidationError:
                    errors.append("Email et/ou mot de passe incorrect")
                
                if not errors:
                    try:
                        user = CustomUser.objects.get(email=email)
                        if user.check_password(password):
                            login(request, user)
                            return redirect('pratique')
                        else:
                            errors.append("Email et/ou mot de passe incorrect")
                    except CustomUser.DoesNotExist:
                        errors.append("Aucun utilisateur trouvé")
        
        elif action == 'register':
            nom = request.POST.get('nominscri', '').strip()
            prenom = request.POST.get('prenominscri', '').strip()
            email = request.POST.get('emailinscri', '').strip()
            password = request.POST.get('passwordinscri', '').strip()
            password_confirm = request.POST.get('passwordinscriConfirm', '').strip()
            
            if not all([nom, prenom, email, password, password_confirm]):
                errors.append("Renseigner tous les champs")
            else:
                try:
                    validate_email(email)
                except ValidationError:
                    errors.append("Email invalide")
                
                if password != password_confirm:
                    errors.append("Les deux mots de passe ne concordent pas")
                
                if len(password) <= 7:
                    errors.append("Le mot de passe doit faire au moins 8 caractères")
                
                if CustomUser.objects.filter(email=email).exists():
                    errors.append("Email déjà utilisé")
                
                if not errors:
                    user = CustomUser.objects.create_user(
                        username=email,
                        email=email,
                        password=password,
                        nom=nom,
                        prenom=prenom
                    )
                    login(request, user)
                    return redirect('pratique')
    
    return render(request, 'pratique/connexion.html', {'errors': errors})


@login_required(login_url='connexion')
def deconnexion(request):
    """Déconnexion"""
    logout(request)
    return redirect('pratique')


# ==================== PAGES PRINCIPALES ====================

def pratique(request):
    """Page d'accueil"""
    # Incrémenter le compteur de vues
    page_view, created = PageView.objects.get_or_create(page_name='pratique')
    page_view.view_count += 1
    page_view.save()
    
    # Récupérer quelques produits pour l'affichage
    products = Product.objects.all()[:6]
    
    context = {
        'products': products,
        'view_count': page_view.view_count,
    }
    return render(request, 'pratique/pratique.html', context)


def categorie(request):
    """Page des catégories"""
    return render(request, 'pratique/categorie.html')


# ==================== CATÉGORIES ====================

def cat_lap(request):
    """Catégorie Lapin braisé"""
    products = Product.objects.filter(category='lapin')
    return render(request, 'pratique/cat-lap.html', {'products': products, 'category': 'Lapin braisé'})


def cat_at(request):
    """Catégorie Atiéké"""
    products = Product.objects.filter(category='atieke')
    return render(request, 'pratique/cat-at.html', {'products': products, 'category': 'Atiéké'})


def cat_gn(request):
    """Catégorie Nouille"""
    products = Product.objects.filter(category='nouille')
    return render(request, 'pratique/cat-gn.html', {'products': products, 'category': 'Nouille'})


def cat_san(request):
    """Catégorie Sandwich"""
    products = Product.objects.filter(category='sandwich')
    return render(request, 'pratique/cat-san.html', {'products': products, 'category': 'Sandwich'})


# ==================== DÉTAILS PRODUITS ====================

def detail(request, product_id=None):
    """Détail d'un produit"""
    if product_id:
        product = get_object_or_404(Product, id=product_id)
    else:
        product = Product.objects.first()
    
    comments = product.comments.all()
    
    context = {
        'product': product,
        'comments': comments,
    }
    return render(request, 'pratique/detail.html', context)


def detail_at(request, product_id=None):
    """Détail Atiéké"""
    if product_id:
        product = get_object_or_404(Product, id=product_id, category='atieke')
    else:
        product = Product.objects.filter(category='atieke').first()
    
    if not product:
        return redirect('categorie')
    
    comments = product.comments.all()
    return render(request, 'pratique/detail-at.html', {'product': product, 'comments': comments})


def detail_lap(request, product_id=None):
    """Détail Lapin braisé"""
    if product_id:
        product = get_object_or_404(Product, id=product_id, category='lapin')
    else:
        product = Product.objects.filter(category='lapin').first()
    
    if not product:
        return redirect('categorie')
    
    comments = product.comments.all()
    return render(request, 'pratique/detail-lap.html', {'product': product, 'comments': comments})


def detail_san(request, product_id=None):
    """Détail Sandwich"""
    if product_id:
        product = get_object_or_404(Product, id=product_id, category='sandwich')
    else:
        product = Product.objects.filter(category='sandwich').first()
    
    if not product:
        return redirect('categorie')
    
    comments = product.comments.all()
    return render(request, 'pratique/detail-san.html', {'product': product, 'comments': comments})


def detail_nou(request, product_id=None):
    """Détail Nouille"""
    if product_id:
        product = get_object_or_404(Product, id=product_id, category='nouille')
    else:
        product = Product.objects.filter(category='nouille').first()
    
    if not product:
        return redirect('categorie')
    
    comments = product.comments.all()
    return render(request, 'pratique/detail-nou.html', {'product': product, 'comments': comments})


def detail_products(request):
    """Détail générique des produits"""
    product_id = request.GET.get('id')
    if product_id:
        product = get_object_or_404(Product, id=product_id)
    else:
        product = Product.objects.first()
    
    if not product:
        return redirect('categorie')
    
    comments = product.comments.all()
    return render(request, 'pratique/detail-products.html', {'product': product, 'comments': comments})


# ==================== PANIER ====================

@login_required(login_url='connexion')
def panier(request):
    """Page du panier"""
    cart, created = Cart.objects.get_or_create(user=request.user)
    items = cart.items.all()
    
    context = {
        'cart': cart,
        'items': items,
    }
    return render(request, 'pratique/panier.html', context)


@login_required(login_url='connexion')
@require_http_methods(["POST"])
def add_to_cart(request):
    """Ajouter un produit au panier (AJAX)"""
    try:
        data = json.loads(request.body)
        product_id = data.get('product_id')
        quantity = int(data.get('quantity', 1))
        
        product = get_object_or_404(Product, id=product_id)
        cart, created = Cart.objects.get_or_create(user=request.user)
        
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        return JsonResponse({
            'success': True,
            'message': 'Produit ajouté au panier',
            'cart_count': cart.items.count()
        })
    except Exception as e:
        return JsonResponse({'success': False, 'error': str(e)}, status=400)


@login_required(login_url='connexion')
@require_http_methods(["POST"])
def remove_from_cart(request, item_id):
    """Supprimer un article du panier"""
    cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
    cart = cart_item.cart
    cart_item.delete()
    
    return redirect('panier')


@login_required(login_url='connexion')
@require_http_methods(["POST"])
def update_cart_item(request, item_id):
    """Mettre à jour la quantité d'un article"""
    try:
        data = json.loads(request.body)
        quantity = int(data.get('quantity', 1))
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart__user=request.user)
        
        if quantity <= 0:
            cart_item.delete()
        else:
            cart_item.quantity = quantity
            cart_item.save()
        
        return JsonResponse({'success': True})
    except Exception as e:
        return JsonResponse({'success': False, 'error': str(e)}, status=400)


# ==================== COMMENTAIRES ====================

@login_required(login_url='connexion')
@require_http_methods(["POST"])
def add_comment(request):
    """Ajouter un commentaire"""
    try:
        product_id = request.POST.get('product_id')
        content = request.POST.get('content', '').strip()
        rating = int(request.POST.get('rating', 5))
        
        if not content:
            return JsonResponse({'success': False, 'error': 'Commentaire vide'}, status=400)
        
        product = get_object_or_404(Product, id=product_id)
        
        comment = Comment.objects.create(
            user=request.user,
            product=product,
            content=content,
            rating=rating
        )
        
        return JsonResponse({
            'success': True,
            'message': 'Commentaire ajouté',
            'comment': {
                'user': str(request.user),
                'content': content,
                'rating': rating,
                'created_at': comment.created_at.strftime('%d/%m/%Y %H:%M')
            }
        })
    except Exception as e:
        return JsonResponse({'success': False, 'error': str(e)}, status=400)


# ==================== PRODUITS ====================

def produits(request):
    """Liste de tous les produits"""
    products = Product.objects.all()
    
    # Filtrage par catégorie si demandé
    category = request.GET.get('category')
    if category:
        products = products.filter(category=category)
    
    # Recherche
    search = request.GET.get('search')
    if search:
        products = products.filter(
            Q(name__icontains=search) | Q(description__icontains=search)
        )
    
    context = {
        'products': products,
    }
    return render(request, 'pratique/produits.html', context)


# ==================== PRATIQUE AJOUT ====================

@login_required(login_url='connexion')
def pratique_ajout(request):
    """Page pour ajouter un produit (admin)"""
    if not request.user.is_staff:
        return redirect('pratique')
    
    if request.method == 'POST':
        name = request.POST.get('name', '').strip()
        description = request.POST.get('description', '').strip()
        price = request.POST.get('price', 0)
        category = request.POST.get('category', '')
        
        if name and price and category:
            Product.objects.create(
                name=name,
                description=description,
                price=float(price),
                category=category
            )
            return redirect('pratique')
    
    categories = [
        ('lapin', 'Lapin braisé'),
        ('atieke', 'Atiéké'),
        ('nouille', 'Nouille'),
        ('sandwich', 'Sandwich'),
    ]
    
    return render(request, 'pratique/pratique-ajout.html', {'categories': categories})


# ==================== RÉSERVATION ====================

def reservation(request):
    """Page de réservation"""
    if request.method == 'POST':
        # Traiter la réservation
        pass
    
    return render(request, 'pratique/reservation.html')
