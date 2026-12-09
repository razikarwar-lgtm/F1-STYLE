from rest_framework.permissions import BasePermission


class IsActiveCustomer(BasePermission):
    message = "Your account is blocked. Please contact F1 Style support."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.isBlocked:
            return False
        return True


class IsAdminUserOnly(BasePermission):
    message = "Admin access required."

    def has_permission(self, request, view):
        user = request.user
        return bool(user and user.is_authenticated and user.is_staff and not user.isBlocked)