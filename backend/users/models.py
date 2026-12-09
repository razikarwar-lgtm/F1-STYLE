from django.db import models

# Create your models here.
import os
import uuid
from django.db import models
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager


def generateUniqueProfileImagePath(instance, filename):
    ext = os.path.splitext(filename)[1].lower()
    return f"profiles/{uuid.uuid4().hex}{ext}"


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extraFields):
        if not email:
            raise ValueError("Please enter a valid email address.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extraFields)
        user.set_password(password)  # Hashes & salts using bcrypt
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extraFields):
        extraFields.setdefault("is_staff", True)
        extraFields.setdefault("is_superuser", True)
        extraFields.setdefault("isEmailVerified", True)
        extraFields.setdefault("is_active", True)

        if extraFields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extraFields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extraFields)


class User(AbstractBaseUser, PermissionsMixin):
    BRANCH_CHOICES = [
        ("Mumbai", "Mumbai"),
        ("Pune", "Pune"),
        ("Delhi", "Delhi"),
        ("Bangalore", "Bangalore"),
        ("Chennai", "Chennai"),
    ]

    email = models.EmailField(unique=True)
    fullName = models.CharField(max_length=120)
    phone = models.CharField(max_length=15, unique=True, null=True, blank=True)
    profileImage = models.ImageField(
        upload_to=generateUniqueProfileImagePath, null=True, blank=True
    )
    preferredBranch = models.CharField(
        max_length=30, choices=BRANCH_CHOICES, default="Mumbai"
    )
    isEmailVerified = models.BooleanField(default=False)
    isBlocked = models.BooleanField(default=False)

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["fullName"]

    class Meta:
        ordering = ["-createdAt"]

    def __str__(self):
        return self.email


class OTP(models.Model):
    PURPOSE_CHOICES = [
        ("register", "Register"),
        ("forgot_password", "Forgot Password"),
        ("email_change", "Email Change"),
    ]

    email = models.EmailField()
    pendingNewEmail = models.EmailField(null=True, blank=True)
    otpCode = models.CharField(max_length=6)
    purpose = models.CharField(max_length=20, choices=PURPOSE_CHOICES)
    expiresAt = models.DateTimeField()
    isUsed = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.email} ({self.purpose})"