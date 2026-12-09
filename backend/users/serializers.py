import re
from django.utils import timezone
from django.contrib.auth import authenticate
from rest_framework import serializers
from .models import User, OTP
from .validators import validateStrongPassword



class RegisterSerializer(serializers.Serializer):
    fullName = serializers.CharField(max_length=120)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=15)
    password = serializers.CharField(write_only=True)
    confirmPassword = serializers.CharField(write_only=True)

    def validate_email(self, value):
        email = value.lower().strip()
        if User.objects.filter(email=email, isEmailVerified=True).exists():
            raise serializers.ValidationError("This email is already registered.")
        return email

    def validate_phone(self, value):
        phone = value.strip()
        if not re.match(r"^\d{10}$", phone):
            raise serializers.ValidationError("Please enter a valid 10-digit phone number.")
        if User.objects.filter(phone=phone, isEmailVerified=True).exists():
            raise serializers.ValidationError("This phone number is already registered.")
        return phone

    def validate_password(self, value):
        return validateStrongPassword(value)

    def validate(self, attrs):
        if attrs["password"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        return attrs

    def create(self, validatedData):
        validatedData.pop("confirmPassword")
        email = validatedData["email"]
        # Reuse unverified account if user re-registers before verifying
        User.objects.filter(email=email, isEmailVerified=False).delete()
        return User.objects.create_user(
            email=email,
            password=validatedData["password"],
            fullName=validatedData["fullName"],
            phone=validatedData["phone"],
            isEmailVerified=False,
        )


class VerifyOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otpCode = serializers.CharField(max_length=6, min_length=6)

    def validate(self, attrs):
        email = attrs["email"].lower().strip()
        otpCode = attrs["otpCode"].strip()
        otpRecord = OTP.objects.filter(
            email=email, otpCode=otpCode, purpose="register", isUsed=False
        ).order_by("-createdAt").first()

        if not otpRecord:
            raise serializers.ValidationError({"otpCode": "Invalid verification code."})
        if otpRecord.expiresAt < timezone.now():
            raise serializers.ValidationError({"otpCode": "Code has expired. Please tap Resend OTP."})

        attrs["otpRecord"] = otpRecord
        attrs["email"] = email
        return attrs


class ResendOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    purpose = serializers.ChoiceField(choices=["register", "forgot_password"])


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        email = attrs["email"].lower().strip()
        password = attrs["password"]
        user = authenticate(email=email, password=password)

        # Never reveal whether email or password was wrong
        if not user:
            raise serializers.ValidationError("Invalid email or password.")
        if not user.isEmailVerified:
            raise serializers.ValidationError("Please verify your email with OTP before logging in.")
        if user.isBlocked:
            raise serializers.ValidationError("Your account is blocked. Please contact F1 Style support.")

        attrs["user"] = user
        return attrs


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otpCode = serializers.CharField(max_length=6, min_length=6)
    newPassword = serializers.CharField(write_only=True)
    confirmPassword = serializers.CharField(write_only=True)

    def validate_newPassword(self, value):
        return validateStrongPassword(value)

    def validate(self, attrs):
        if attrs["newPassword"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})

        email = attrs["email"].lower().strip()
        otpRecord = OTP.objects.filter(
            email=email, otpCode=attrs["otpCode"], purpose="forgot_password", isUsed=False
        ).order_by("-createdAt").first()

        if not otpRecord:
            raise serializers.ValidationError({"otpCode": "Invalid reset code."})
        if otpRecord.expiresAt < timezone.now():
            raise serializers.ValidationError({"otpCode": "Reset code expired. Please request a new one."})

        attrs["otpRecord"] = otpRecord
        attrs["email"] = email
        return attrs



from .validators import validateStrongPassword, validateProfileImage
from addresses.models import Address


class ProfileViewSerializer(serializers.ModelSerializer):
    defaultAddress = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "fullName",
            "email",
            "phone",
            "profileImage",
            "preferredBranch",
            "isEmailVerified",
            "defaultAddress",
            "createdAt",
        ]

    def get_defaultAddress(self, obj):
        addr = obj.addresses.filter(isDefault=True).first()
        if not addr:
            return None
        return {
            "id": addr.id,
            "fullName": addr.fullName,
            "phone": addr.phone,
            "houseNo": addr.houseNo,
            "street": addr.street,
            "city": addr.city,
            "state": addr.state,
            "pincode": addr.pincode,
            "addressType": addr.addressType,
        }


class EditProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["fullName", "phone", "preferredBranch", "profileImage"]

    def validate_phone(self, value):
        if value:
            phone = value.strip()
            if not re.match(r"^\d{10}$", phone):
                raise serializers.ValidationError("Please enter a valid 10-digit phone number.")
            if User.objects.filter(phone=phone).exclude(pk=self.instance.pk).exists():
                raise serializers.ValidationError("This phone number is already in use.")
            return phone
        return value

    def validate_profileImage(self, value):
        if value:
            return validateProfileImage(value)
        return value


class ChangePasswordSerializer(serializers.Serializer):
    currentPassword = serializers.CharField(write_only=True)
    newPassword = serializers.CharField(write_only=True)
    confirmPassword = serializers.CharField(write_only=True)

    def validate_newPassword(self, value):
        return validateStrongPassword(value)

    def validate(self, attrs):
        user = self.context["request"].user
        if not user.check_password(attrs["currentPassword"]):
            raise serializers.ValidationError({"currentPassword": "Current password is wrong."})
        if attrs["newPassword"] != attrs["confirmPassword"]:
            raise serializers.ValidationError({"confirmPassword": "Passwords do not match."})
        return attrs


class RequestEmailChangeSerializer(serializers.Serializer):
    newEmail = serializers.EmailField()

    def validate_newEmail(self, value):
        email = value.lower().strip()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("This email is already in use.")
        return email


class VerifyEmailChangeSerializer(serializers.Serializer):
    newEmail = serializers.EmailField()
    otpCode = serializers.CharField(max_length=6, min_length=6)

    def validate(self, attrs):
        user = self.context["request"].user
        newEmail = attrs["newEmail"].lower().strip()
        otpRecord = OTP.objects.filter(
            email=user.email,
            pendingNewEmail=newEmail,
            otpCode=attrs["otpCode"],
            purpose="email_change",
            isUsed=False,
        ).order_by("-createdAt").first()

        if not otpRecord:
            raise serializers.ValidationError({"otpCode": "Invalid verification code."})
        if otpRecord.expiresAt < timezone.now():
            raise serializers.ValidationError({"otpCode": "Code expired. Please request a new one."})

        attrs["otpRecord"] = otpRecord
        attrs["newEmail"] = newEmail
        return attrs
    