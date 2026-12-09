from django.shortcuts import render

# Create your views here.
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken
from .models import User
from .serializers import (
    RegisterSerializer,
    VerifyOtpSerializer,
    ResendOtpSerializer,
    LoginSerializer,
    ForgotPasswordSerializer,
    ResetPasswordSerializer,
)
from .throttles import RegisterRateThrottle, OtpRateThrottle, LoginRateThrottle
from .utils import createAndSendOtp


def getTokensForUser(user):
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


class RegisterView(APIView):
    throttle_classes = [RegisterRateThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        createAndSendOtp(user.email, "register", expirySeconds=120)
        return Response(
            {
                "success": True,
                "message": f"OTP sent to {user.email}.",
                "data": {"email": user.email, "otpExpiresInSeconds": 120},
            },
            status=status.HTTP_201_CREATED,
        )


class VerifyRegisterOtpView(APIView):
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = VerifyOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        otpRecord = serializer.validated_data["otpRecord"]
        otpRecord.isUsed = True
        otpRecord.save()

        user = User.objects.get(email=serializer.validated_data["email"])
        user.isEmailVerified = True
        user.save()

        return Response(
            {
                "success": True,
                "message": "Email verified! Your F1 Style account is ready.",
                "data": {
                    "tokens": getTokensForUser(user),
                    "user": {
                        "id": user.id,
                        "fullName": user.fullName,
                        "email": user.email,
                        "isStaff": user.is_staff,
                    },
                },
            },
            status=status.HTTP_200_OK,
        )


class ResendOtpView(APIView):
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = ResendOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower().strip()
        purpose = serializer.validated_data["purpose"]
        createAndSendOtp(email, purpose, expirySeconds=120)
        return Response(
            {
                "success": True,
                "message": "A new 6-digit OTP has been sent to your email.",
                "data": {"otpExpiresInSeconds": 120},
            },
            status=status.HTTP_200_OK,
        )


class LoginView(APIView):
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return Response(
            {
                "success": True,
                "message": "Logged in successfully.",
                "data": {
                    "tokens": getTokensForUser(user),
                    "user": {
                        "id": user.id,
                        "fullName": user.fullName,
                        "email": user.email,
                        "isStaff": user.is_staff,
                    },
                },
            },
            status=status.HTTP_200_OK,
        )


class ForgotPasswordView(APIView):
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower().strip()
        if User.objects.filter(email=email, isEmailVerified=True).exists():
            createAndSendOtp(email, "forgot_password", expirySeconds=300)
        return Response(
            {
                "success": True,
                "message": "If this email is registered, a reset code has been sent.",
                "data": {"otpExpiresInSeconds": 300},
            },
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(APIView):
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        otpRecord = serializer.validated_data["otpRecord"]
        otpRecord.isUsed = True
        otpRecord.save()

        user = User.objects.get(email=serializer.validated_data["email"])
        user.set_password(serializer.validated_data["newPassword"])
        user.save()
        return Response(
            {
                "success": True,
                "message": "Password updated! You can now log in.",
            },
            status=status.HTTP_200_OK,
        )



from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from .permissions import IsActiveCustomer
from .serializers import (
    ProfileViewSerializer,
    EditProfileSerializer,
    ChangePasswordSerializer,
    RequestEmailChangeSerializer,
    VerifyEmailChangeSerializer,
)


class ProfileView(APIView):
    permission_classes = [IsActiveCustomer]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        serializer = ProfileViewSerializer(request.user, context={"request": request})
        return Response(
            {"success": True, "message": "Profile loaded.", "data": serializer.data}
        )

    def put(self, request):
        serializer = EditProfileSerializer(
            request.user, data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        updated = ProfileViewSerializer(request.user, context={"request": request})
        return Response(
            {
                "success": True,
                "message": "Profile updated successfully.",
                "data": updated.data,
            }
        )


class ChangePasswordView(APIView):
    permission_classes = [IsActiveCustomer]

    def put(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data["newPassword"])
        request.user.save()
        return Response(
            {"success": True, "message": "Password changed successfully."}
        )


class RequestEmailChangeView(APIView):
    permission_classes = [IsActiveCustomer]
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = RequestEmailChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        newEmail = serializer.validated_data["newEmail"]
        createAndSendOtp(
            request.user.email, "email_change", pendingNewEmail=newEmail, expirySeconds=120
        )
        return Response(
            {
                "success": True,
                "message": f"Verification code sent to {newEmail}.",
                "data": {"otpExpiresInSeconds": 120},
            }
        )


class VerifyEmailChangeView(APIView):
    permission_classes = [IsActiveCustomer]
    throttle_classes = [OtpRateThrottle]

    def post(self, request):
        serializer = VerifyEmailChangeSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        otpRecord = serializer.validated_data["otpRecord"]
        otpRecord.isUsed = True
        otpRecord.save()

        request.user.email = serializer.validated_data["newEmail"]
        request.user.save()
        return Response(
            {
                "success": True,
                "message": "Your email has been updated successfully.",
                "data": {"email": request.user.email},
            }
        )

    