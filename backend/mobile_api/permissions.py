from rest_framework.permissions import BasePermission


class IsBuyer(BasePermission):
    message = "A buyer or investor account is required for this action."

    def has_permission(self, request, view):
        # TODO: Split Investor permissions when dedicated Investor workflows are added.
        role = getattr(getattr(request.user, "profile", None), "role", None)
        return bool(request.user and request.user.is_authenticated and role in ("Buyer", "Investor"))


class IsSeller(BasePermission):
    message = "A seller or agent account is required for this action."

    def has_permission(self, request, view):
        # TODO: Split Agent permissions when dedicated Agent workflows are added.
        role = getattr(getattr(request.user, "profile", None), "role", None)
        return bool(request.user and request.user.is_authenticated and role in ("Seller", "Agent"))
