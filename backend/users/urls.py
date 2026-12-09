from django.urls import path
from .views import (
    RegisterView,
    VerifyRegisterOtpView,
    ResendOtpView,
    LoginView,
    ForgotPasswordView,
    ResetPasswordView,
    ProfileView,
    ChangePasswordView,
    RequestEmailChangeView,
    VerifyEmailChangeView,
)

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="register"),
    path("auth/verify-otp/", VerifyRegisterOtpView.as_view(), name="verify-otp"),
    path("auth/resend-otp/", ResendOtpView.as_view(), name="resend-otp"),
    path("auth/login/", LoginView.as_view(), name="login"),
    path("auth/forgot-password/", ForgotPasswordView.as_view(), name="forgot-password"),
    path("auth/reset-password/", ResetPasswordView.as_view(), name="reset-password"),
    path("users/profile/", ProfileView.as_view(), name="user-profile"),
    path("users/change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("users/email-change/request/", RequestEmailChangeView.as_view(), name="email-change-request"),
    path("users/email-change/verify/", VerifyEmailChangeView.as_view(), name="email-change-verify"),
]