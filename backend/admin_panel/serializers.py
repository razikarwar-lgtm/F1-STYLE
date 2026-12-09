from django.contrib.auth import authenticate
from rest_framework import serializers
from users.models import User


class AdminLoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].lower().strip()
        user = authenticate(email=email, password=attrs["password"])

        # Generic error — never reveal whether email or password was wrong
        if not user or not user.is_staff:
            raise serializers.ValidationError("Invalid email or password.")
        if user.isBlocked:
            raise serializers.ValidationError("This admin account is blocked.")

        attrs["user"] = user
        return attrs


class AdminUserListSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "fullName",
            "email",
            "phone",
            "preferredBranch",
            "isEmailVerified",
            "isBlocked",
            "createdAt",
        ]