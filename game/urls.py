from django.urls import path
from . import views

app_name = 'game'

urlpatterns = [
    path('', views.home, name='home'),
    path('game/', views.game_view, name='game'),
    path('validate-word/', views.validate_word, name='validate_word'),
]