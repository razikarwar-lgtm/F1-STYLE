from django.urls import path
from .views import AddressListCreateView, AddressDetailView, SetDefaultAddressView

urlpatterns = [
    path("addresses/", AddressListCreateView.as_view(), name="address-list-create"),
    path("addresses/<int:addressId>/", AddressDetailView.as_view(), name="address-detail"),
    path("addresses/<int:addressId>/default/", SetDefaultAddressView.as_view(), name="address-default"),
]