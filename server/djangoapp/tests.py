import json

from django.contrib.auth import get_user_model
from django.test import Client, TestCase
from django.urls import reverse


class AccountFlowTests(TestCase):
    password = "Test-only password 42!"

    def setUp(self):
        self.client = Client(enforce_csrf_checks=True)
        self.client.get(reverse("admin:login"))
        self.payload = {
            "userName": "road-test",
            "password": self.password,
            "firstName": "Demo",
            "lastName": "Driver",
            "email": "driver@example.com",
        }

    def post(self, route, payload):
        return self.client.post(
            reverse("djangoapp:" + route),
            json.dumps(payload),
            content_type="application/json",
            headers={"X-CSRFToken": self.client.cookies["csrftoken"].value},
        )

    def test_register_logout_and_log_back_in(self):
        response = self.post("register", self.payload)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["userName"], "road-test")
        self.assertIn("_auth_user_id", self.client.session)
        user = get_user_model().objects.get(username="road-test")
        self.assertEqual(user.email, "driver@example.com")
        self.assertTrue(user.check_password(self.password))

        response = self.post("logout", {})
        self.assertEqual(response.json(), {"userName": ""})
        self.assertNotIn("_auth_user_id", self.client.session)

        response = self.post(
            "login", {
                "userName": user.username, "password": self.password})
        self.assertEqual(response.json()["status"], "Authenticated")
        self.assertIn("_auth_user_id", self.client.session)

    def test_duplicate_and_invalid_registration(self):
        self.assertEqual(self.post("register", self.payload).status_code, 201)
        duplicate = self.post("register", self.payload)
        self.assertEqual(duplicate.status_code, 409)
        self.assertEqual(duplicate.json()["error"], "Already Registered")
        self.assertEqual(
            self.post(
                "register", {
                    **self.payload, "userName": "other", "password": "123",
                }).status_code, 400)
        self.assertEqual(get_user_model().objects.count(), 1)

    def test_rejects_wrong_credentials_and_malformed_payload(self):
        self.assertEqual(
            self.post(
                "login", {
                    "userName": "nobody", "password": self.password,
                }).status_code, 401)
        self.assertEqual(self.post("login", []).status_code, 400)
        self.assertNotIn("_auth_user_id", self.client.session)

    def test_requires_csrf_and_post_for_account_changes(self):
        for route in ("login", "register", "logout"):
            self.assertEqual(
                self.client.get(
                    reverse(
                        "djangoapp:" +
                        route)).status_code,
                405)
            response = self.client.post(
                reverse(
                    "djangoapp:" + route),
                "{}",
                content_type="application/json")
            self.assertEqual(response.status_code, 403)
