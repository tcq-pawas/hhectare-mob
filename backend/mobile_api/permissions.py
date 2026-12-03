from rest_framework.permissions import BasePermission


class IsBuyer(BasePermission):
    message = "A buyer account is required for this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and getattr(getattr(request.user, "profile", None), "role", None) == "Buyer")


class IsSeller(BasePermission):
    message = "A seller account is required for this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and getattr(getattr(request.user, "profile", None), "role", None) == "Seller")
