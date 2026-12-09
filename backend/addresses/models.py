from django.db import models

# Create your models here.

from django.db import models
from django.conf import settings


class Address(models.Model):
    ADDRESS_TYPE_CHOICES = [
        ("Home", "Home"),
        ("Office", "Office"),
        ("Other", "Other"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="addresses",
    )
    fullName = models.CharField(max_length=120)
    phone = models.CharField(max_length=15)
    houseNo = models.CharField(max_length=100)
    street = models.CharField(max_length=200)
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    pincode = models.CharField(max_length=6)
    addressType = models.CharField(
        max_length=20, choices=ADDRESS_TYPE_CHOICES, default="Home"
    )
    isDefault = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-isDefault", "-createdAt"]

    def save(self, *args, **kwargs):
        if self.isDefault:
            Address.objects.filter(user=self.user, isDefault=True).exclude(
                pk=self.pk
            ).update(isDefault=False)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.fullName} - {self.city} ({self.pincode})"