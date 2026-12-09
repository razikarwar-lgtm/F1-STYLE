import re
from rest_framework import serializers
from .models import Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "fullName",
            "phone",
            "houseNo",
            "street",
            "city",
            "state",
            "pincode",
            "addressType",
            "isDefault",
            "createdAt",
        ]

    def validate_phone(self, value):
        if not re.match(r"^\d{10}$", value.strip()):
            raise serializers.ValidationError("Please enter a valid 10-digit phone number.")
        return value.strip()

    def validate_pincode(self, value):
        if not re.match(r"^\d{6}$", value.strip()):
            raise serializers.ValidationError("Please enter a valid 6-digit pincode.")
        return value.strip()