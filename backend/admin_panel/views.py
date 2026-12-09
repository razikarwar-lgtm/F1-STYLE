from django.shortcuts import render

# Create your views here.

from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from users.models import User
from users.permissions import IsAdminUserOnly
from users.throttles import LoginRateThrottle
from users.views import getTokensForUser
from .serializers import AdminLoginSerializer, AdminUserListSerializer
from .pagination import AdminUserPagination


class AdminLoginView(APIView):
    throttle_classes = [LoginRateThrottle]

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        return Response(
            {
                "success": True,
                "message": "Admin signed in successfully.",
                "data": {
                    "tokens": getTokensForUser(user),
                    "admin": {
                        "id": user.id,
                        "fullName": user.fullName,
                        "email": user.email,
                        "isStaff": user.is_staff,
                    },
                },
            },
            status=status.HTTP_200_OK,
        )


class AdminUserListView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        queryset = User.objects.filter(is_staff=False)

        # Search by name, email, or phone
        searchQuery = request.query_params.get("search", "").strip()
        if searchQuery:
            queryset = queryset.filter(
                Q(fullName__icontains=searchQuery)
                | Q(email__icontains=searchQuery)
                | Q(phone__icontains=searchQuery)
            )

        # Filter by status: all | active | blocked
        statusFilter = request.query_params.get("status", "all").lower()
        if statusFilter == "active":
            queryset = queryset.filter(isBlocked=False)
        elif statusFilter == "blocked":
            queryset = queryset.filter(isBlocked=True)

        # Sort: default latest registered first (-createdAt)
        sortBy = request.query_params.get("sort", "latest").lower()
        if sortBy == "oldest":
            queryset = queryset.order_by("createdAt")
        elif sortBy == "name":
            queryset = queryset.order_by("fullName")
        else:
            queryset = queryset.order_by("-createdAt")

        paginator = AdminUserPagination()
        paginatedUsers = paginator.paginate_queryset(queryset, request)
        serializer = AdminUserListSerializer(paginatedUsers, many=True)
        return paginator.get_paginated_response(serializer.data)


class AdminToggleBlockUserView(APIView):
    permission_classes = [IsAdminUserOnly]

    def patch(self, request, userId):
        targetUser = get_object_or_404(User, pk=userId, is_staff=False)
        targetUser.isBlocked = not targetUser.isBlocked
        targetUser.save()

        actionWord = "blocked" if targetUser.isBlocked else "unblocked"
        return Response(
            {
                "success": True,
                "message": f"User {targetUser.fullName} has been {actionWord}.",
                "data": AdminUserListSerializer(targetUser).data,
            },
            status=status.HTTP_200_OK,
        )