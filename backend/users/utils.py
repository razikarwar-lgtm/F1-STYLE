import random
from datetime import timedelta
from django.utils import timezone
from django.core.mail import send_mail
from django.conf import settings
from .models import OTP


def generateOtpCode():
    return str(random.randint(100000, 999999))


def createAndSendOtp(email, purpose, pendingNewEmail=None, expirySeconds=120):
    # Mark old unused OTPs for same email & purpose as used
    OTP.objects.filter(email=email, purpose=purpose, isUsed=False).update(isUsed=True)

    otpCode = generateOtpCode()
    expiresAt = timezone.now() + timedelta(seconds=expirySeconds)

    OTP.objects.create(
        email=email,
        pendingNewEmail=pendingNewEmail,
        otpCode=otpCode,
        purpose=purpose,
        expiresAt=expiresAt,
    )

    targetEmail = pendingNewEmail or email
    print(f"[F1 STYLE DEV OTP] {purpose} -> {targetEmail}: {otpCode}")

    if settings.EMAIL_HOST_USER and settings.EMAIL_HOST_USER != "yourgmail@gmail.com":
        try:
            send_mail(
                subject="F1 Style - Your Verification Code",
                message=f"Your 6-digit code is: {otpCode}. It expires in {expirySeconds // 60} minutes.",
                from_email=settings.DEFAULT_FROM_EMAIL or settings.EMAIL_HOST_USER,
                recipient_list=[targetEmail],
                fail_silently=False,
            )
            print(f"[F1 STYLE EMAIL SENT] -> {targetEmail}")
        except Exception as err:
            print(f"[F1 STYLE EMAIL ERROR] Could not send email: {err}")
    else:
        print("[F1 STYLE EMAIL SKIPPED] Set your real Gmail & App Password in backend/.env")

    return expiresAt