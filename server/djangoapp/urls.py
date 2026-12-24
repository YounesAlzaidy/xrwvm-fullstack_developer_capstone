from django.urls import path

from . import views

app_name = "djangoapp"
urlpatterns = [
    path("get_cars", views.get_cars, name="getcars"),
    path("login", views.login_user, name="login"),
    path("logout", views.logout_request, name="logout"),
    path("register", views.registration, name="register"),
]
