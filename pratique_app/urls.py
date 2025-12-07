from django.urls import path
from . import views

urlpatterns = [
    # Authentification
    path('connexion/', views.connexion, name='connexion'),
    path('deconnexion/', views.deconnexion, name='deconnexion'),
    
    # Pages principales
    path('', views.pratique, name='pratique'),
    path('categorie/', views.categorie, name='categorie'),
    path('produits/', views.produits, name='produits'),
    path('reservation/', views.reservation, name='reservation'),
    
    # Catégories
    path('cat-lap/', views.cat_lap, name='cat_lap'),
    path('cat-at/', views.cat_at, name='cat_at'),
    path('cat-gn/', views.cat_gn, name='cat_gn'),
    path('cat-san/', views.cat_san, name='cat_san'),
    
    # Détails produits
    path('detail/', views.detail, name='detail'),
    path('detail/<int:product_id>/', views.detail, name='detail_with_id'),
    path('detail-at/', views.detail_at, name='detail_at'),
    path('detail-at/<int:product_id>/', views.detail_at, name='detail_at_with_id'),
    path('detail-lap/', views.detail_lap, name='detail_lap'),
    path('detail-lap/<int:product_id>/', views.detail_lap, name='detail_lap_with_id'),
    path('detail-san/', views.detail_san, name='detail_san'),
    path('detail-san/<int:product_id>/', views.detail_san, name='detail_san_with_id'),
    path('detail-nou/', views.detail_nou, name='detail_nou'),
    path('detail-nou/<int:product_id>/', views.detail_nou, name='detail_nou_with_id'),
    path('detail-products/', views.detail_products, name='detail_products'),
    
    # Panier
    path('panier/', views.panier, name='panier'),
    path('api/add-to-cart/', views.add_to_cart, name='add_to_cart'),
    path('api/remove-from-cart/<int:item_id>/', views.remove_from_cart, name='remove_from_cart'),
    path('api/update-cart-item/<int:item_id>/', views.update_cart_item, name='update_cart_item'),
    
    # Commentaires
    path('api/add-comment/', views.add_comment, name='add_comment'),
    
    # Pratique ajout
    path('pratique-ajout/', views.pratique_ajout, name='pratique_ajout'),
]
