import json

from django.contrib.auth import authenticate, get_user_model, login, logout
from django.contrib.auth.password_validation import validate_password
from django.contrib.auth.validators import UnicodeUsernameValidator
from django.core.exceptions import ValidationError
from django.core.validators import validate_email
from django.db import IntegrityError, transaction
from django.http import JsonResponse
from django.shortcuts import redirect
from django.views.decorators.http import require_GET, require_POST

from .models import CarModel


def read_payload(request):
    """Return the JSON object sent by the client, if valid."""
    try:
        payload = json.loads(request.body)
    except (ValueError, UnicodeDecodeError):
        return None
    return payload if isinstance(payload, dict) else None


def read_credentials(payload):
    """Check credential shape before authentication or validation."""
    if payload is None:
        return None
    username = payload.get("userName")
    password = payload.get("password")
    if not isinstance(username, str) or not isinstance(password, str):
        return None
    username = username.strip()
    if not username or len(username) > 150 or not password or len(password) > 1024:
        return None
    return username, password


def auth_error(message, status, error="Invalid request"):
    return JsonResponse({"status": False, "error": error, "message": message}, status=status)


def signed_in(request, user, status=200):
    login(request, user)
    return JsonResponse({
        "userName": user.get_username(),
        "firstName": user.first_name,
        "lastName": user.last_name,
        "status": "Authenticated",
    }, status=status)


@require_POST
def login_user(request):
    credentials = read_credentials(read_payload(request))
    if credentials is None:
        return auth_error("Enter a username and password.", 400)
    username, password = credentials
    user = authenticate(request, username=username, password=password)
    if user is None:
        return auth_error("The username or password is incorrect.", 401)
    return signed_in(request, user)


@require_POST
def logout_request(request):
    logout(request)
    if request.content_type == "application/x-www-form-urlencoded":
        return redirect("home")
    return JsonResponse({"userName": ""})


@require_POST
def registration(request):
    payload = read_payload(request)
    credentials = read_credentials(payload)
    if credentials is None:
        return auth_error("Enter a username and password.", 400)
    username, password = credentials
    fields = [payload.get(name) for name in ("firstName", "lastName", "email")]
    if any(not isinstance(value, str) or not value.strip() for value in fields):
        return auth_error("Enter your first name, last name, and email address.", 400)
    first_name, last_name, email = (value.strip() for value in fields)
    if max(len(first_name), len(last_name)) > 150 or len(email) > 254:
        return auth_error("One or more profile fields are too long.", 400)

    users = get_user_model().objects
    duplicate = "That username is already registered."
    if users.filter(username=username).exists():
        return auth_error(duplicate, 409, "Already Registered")

    profile = {"username": username, "first_name": first_name, "last_name": last_name, "email": email}
    try:
        UnicodeUsernameValidator()(username)
        validate_email(email)
        validate_password(password, get_user_model()(**profile))
    except ValidationError as exc:
        return auth_error(" ".join(exc.messages), 400)

    try:
        with transaction.atomic():
            user = users.create_user(password=password, **profile)
    except IntegrityError:
        if not users.filter(username=username).exists():
            raise
        return auth_error(duplicate, 409, "Already Registered")
    return signed_in(request, user, status=201)

@require_GET
def get_cars(request):
    models = CarModel.objects.select_related("car_make").order_by("car_make__name", "name")
    return JsonResponse({
        "CarModels": [{"CarModel": car.name, "CarMake": car.car_make.name} for car in models],
    })
