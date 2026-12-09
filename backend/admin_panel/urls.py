from django.urls import path
from .views import AdminLoginView, AdminUserListView, AdminToggleBlockUserView

urlpatterns = [
    path("admin/login/", AdminLoginView.as_view(), name="admin-login"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-user-list"),
    path(
        "admin/users/<int:userId>/toggle-block/",
        AdminToggleBlockUserView.as_view(),
        name="admin-toggle-block",
    ),
]