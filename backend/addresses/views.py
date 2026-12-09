from django.shortcuts import render

# Create your views here.
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from users.permissions import IsActiveCustomer
from .models import Address
from .serializers import AddressSerializer


class AddressListCreateView(APIView):
    permission_classes = [IsActiveCustomer]

    def get(self, request):
        addresses = Address.objects.filter(user=request.user)
        serializer = AddressSerializer(addresses, many=True)
        return Response(
            {"success": True, "message": "Addresses loaded.", "data": serializer.data}
        )

    def post(self, request):
        serializer = AddressSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # First address automatically becomes default
        isFirst = not Address.objects.filter(user=request.user).exists()
        address = serializer.save(
            user=request.user,
            isDefault=serializer.validated_data.get("isDefault", False) or isFirst,
        )
        return Response(
            {
                "success": True,
                "message": "Address saved successfully.",
                "data": AddressSerializer(address).data,
            },
            status=status.HTTP_201_CREATED,
        )


class AddressDetailView(APIView):
    permission_classes = [IsActiveCustomer]

    def put(self, request, addressId):
        address = get_object_or_404(Address, pk=addressId, user=request.user)
        serializer = AddressSerializer(address, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {
                "success": True,
                "message": "Address updated successfully.",
                "data": serializer.data,
            }
        )

    def delete(self, request, addressId):
        address = get_object_or_404(Address, pk=addressId, user=request.user)
        wasDefault = address.isDefault
        address.delete()
        if wasDefault:
            nextAddr = Address.objects.filter(user=request.user).first()
            if nextAddr:
                nextAddr.isDefault = True
                nextAddr.save()
        return Response({"success": True, "message": "Address deleted successfully."})


class SetDefaultAddressView(APIView):
    permission_classes = [IsActiveCustomer]

    def patch(self, request, addressId):
        address = get_object_or_404(Address, pk=addressId, user=request.user)
        address.isDefault = True
        address.save()
        return Response(
            {
                "success": True,
                "message": "Default delivery address updated.",
                "data": AddressSerializer(address).data,
            }
        )


    