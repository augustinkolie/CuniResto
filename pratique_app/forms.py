from django import forms
from django.contrib.auth.forms import UserCreationForm, AuthenticationForm
from .models import CustomUser, Comment


class CustomUserCreationForm(UserCreationForm):
    email = forms.EmailField(required=True)
    nom = forms.CharField(max_length=100, required=True)
    prenom = forms.CharField(max_length=100, required=True)
    
    class Meta:
        model = CustomUser
        fields = ('email', 'nom', 'prenom', 'password1', 'password2')


class CustomAuthenticationForm(AuthenticationForm):
    username = forms.EmailField(label="Email")


class CommentForm(forms.ModelForm):
    class Meta:
        model = Comment
        fields = ('content', 'rating')
        widgets = {
            'content': forms.Textarea(attrs={'rows': 4, 'placeholder': 'Votre commentaire...'}),
            'rating': forms.Select(choices=[(i, i) for i in range(1, 6)])
        }
