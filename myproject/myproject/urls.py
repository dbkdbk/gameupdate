from django.urls import path
from myapp import views

urlpatterns = [
    path('', views.home, name='home'), 
    path('wordle-answer/', views.get_wordle_answer, name='get_wordle_answer'),  
]
