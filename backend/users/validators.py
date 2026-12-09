import os
import re
from rest_framework import serializers


def validateStrongPassword(password):
    if len(password) < 8:
        raise serializers.ValidationError("Password must be at least 8 characters long.")
    if not re.search(r"[A-Z]", password):
        raise serializers.ValidationError("Password must include at least one uppercase letter.")
    if not re.search(r"[a-z]", password):
        raise serializers.ValidationError("Password must include at least one lowercase letter.")
    if not re.search(r"\d", password):
        raise serializers.ValidationError("Password must include at least one number.")
    if not re.search(r"[!@#$%^&*(),.?\":{}|<>]", password):
        raise serializers.ValidationError("Password must include at least one special character.")
    return password


def validateProfileImage(imageFile):
    allowedExtensions = {".jpg", ".jpeg", ".png", ".webp"}
    ext = os.path.splitext(imageFile.name)[1].lower()
    if ext not in allowedExtensions:
        raise serializers.ValidationError("Only JPG, JPEG, PNG, or WEBP images are allowed.")

    maxSizeBytes = 2 * 1024 * 1024  # 2 MB
    if imageFile.size > maxSizeBytes:
        raise serializers.ValidationError("Image size must be 2 MB or less.")

    return imageFile