from rest_framework.test import APITestCase

from .models import User


class AccountTests(APITestCase):
    def test_register_and_login(self):
        data = {"username": "anna", "email": "anna@example.com", "password": "Str0ngPhrase99"}

        response = self.client.post("/api/v1/register/", data)
        self.assertEqual(response.status_code, 201)

        response = self.client.post("/api/v1/login/", data)
        self.assertEqual(response.status_code, 200)
        self.assertIn("access", response.data)

    def test_weak_passwords(self):
        for password in ["weak", "alllowercase1", "ALLUPPERCASE1", "NoNumbersHere"]:
            data = {"username": "anna", "email": "anna@example.com", "password": password}
            response = self.client.post("/api/v1/register/", data)

            self.assertEqual(response.status_code, 400)

        self.assertEqual(User.objects.count(), 0)

    def test_used_email(self):
        User.objects.create_user("anna", "anna@example.com", "Str0ngPhrase99")

        data = {"username": "other", "email": "anna@example.com", "password": "Str0ngPhrase99"}
        response = self.client.post("/api/v1/register/", data)

        self.assertEqual(response.status_code, 400)
        self.assertIn("email", response.data)

    def test_wrong_login(self):
        User.objects.create_user("anna", "anna@example.com", "Str0ngPhrase99")

        for email in ["anna@example.com", "unknown@example.com"]:
            response = self.client.post("/api/v1/login/", {"email": email, "password": "wrong"})
            self.assertEqual(response.status_code, 400)
