from django.contrib.auth import authenticate
from django.db.models import Q
from django.shortcuts import get_object_or_404
import re
from rest_framework import status, viewsets
from rest_framework.exceptions import AuthenticationFailed, PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .models import Enquiry, Profile, Property, SavedProperty
from .permissions import IsBuyer, IsSeller
from .serializers import EnquirySerializer, PropertySerializer, RegisterSerializer, SavedPropertySerializer, UserSerializer


class HealthView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        return Response({"status": "ok", "service": "hhectare-api"})


class RegisterView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({"user": UserSerializer(user).data, "access": str(refresh.access_token), "refresh": str(refresh)}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = (AllowAny,)

    def post(self, request):
        identifier = str(request.data.get("identifier") or request.data.get("email", "")).strip()
        if "@" in identifier:
            email = identifier.lower()
        else:
            phone = re.sub(r"\D", "", identifier)
            profile = Profile.objects.select_related("user").filter(phone=phone).first()
            email = profile.user.email if profile else ""
        password = request.data.get("password", "")
        user = authenticate(request, username=email, password=password)
        if not user:
            raise AuthenticationFailed("Email or password is incorrect.")
        if not hasattr(user, "profile"):
            raise AuthenticationFailed("This account is not configured for Hhectare.")
        refresh = RefreshToken.for_user(user)
        return Response({"user": UserSerializer(user).data, "access": str(refresh.access_token), "refresh": str(refresh)})


class CurrentUserView(APIView):
    permission_classes = (IsAuthenticated,)

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class PropertyViewSet(viewsets.ModelViewSet):
    serializer_class = PropertySerializer

    def get_permissions(self):
        if self.action in ("list", "retrieve"):
            return (AllowAny(),)
        return (IsAuthenticated(), IsSeller())

    def get_queryset(self):
        queryset = Property.objects.select_related("owner").filter(status=Property.Status.ACTIVE)
        user = self.request.user
        if user.is_authenticated and getattr(getattr(user, "profile", None), "role", None) == Profile.Role.SELLER:
            queryset = Property.objects.select_related("owner").filter(Q(status=Property.Status.ACTIVE) | Q(owner=user))
        params = self.request.query_params
        if category := params.get("category"):
            queryset = queryset.filter(category=category)
        if location := params.get("location"):
            queryset = queryset.filter(location__icontains=location)
        if search := params.get("search"):
            queryset = queryset.filter(Q(title__icontains=search) | Q(location__icontains=search) | Q(category__icontains=search))
        if params.get("verified") == "true":
            queryset = queryset.filter(verified=True)
        if min_price := params.get("min_price"):
            queryset = queryset.filter(price__gte=min_price)
        if max_price := params.get("max_price"):
            queryset = queryset.filter(price__lte=max_price)
        return queryset

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        if serializer.instance.owner_id != self.request.user.id:
            raise PermissionDenied("You can only edit your own listings.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id:
            raise PermissionDenied("You can only remove your own listings.")
        instance.delete()


class SavedPropertyListView(APIView):
    permission_classes = (IsAuthenticated, IsBuyer)

    def get(self, request):
        saved = SavedProperty.objects.filter(buyer=request.user).select_related("property", "property__owner")
        return Response(SavedPropertySerializer(saved, many=True).data)

    def post(self, request):
        property_obj = get_object_or_404(Property, pk=request.data.get("property_id"), status=Property.Status.ACTIVE)
        saved, _ = SavedProperty.objects.get_or_create(buyer=request.user, property=property_obj)
        return Response(SavedPropertySerializer(saved).data, status=status.HTTP_201_CREATED)


class SavedPropertyDetailView(APIView):
    permission_classes = (IsAuthenticated, IsBuyer)

    def delete(self, request, property_id):
        saved = get_object_or_404(SavedProperty, buyer=request.user, property_id=property_id)
        saved.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class EnquiryViewSet(viewsets.ModelViewSet):
    serializer_class = EnquirySerializer
    http_method_names = ("get", "post", "patch", "head", "options")

    def get_permissions(self):
        if self.action == "create":
            return (IsAuthenticated(), IsBuyer())
        return (IsAuthenticated(),)

    def get_queryset(self):
        user = self.request.user
        role = getattr(getattr(user, "profile", None), "role", None)
        queryset = Enquiry.objects.select_related("buyer", "property", "property__owner")
        if role == Profile.Role.SELLER:
            return queryset.filter(property__owner=user)
        if role == Profile.Role.BUYER:
            return queryset.filter(buyer=user)
        return queryset.none()

    def perform_update(self, serializer):
        if self.request.user.profile.role != Profile.Role.SELLER:
            raise PermissionDenied("Only the seller can update enquiry status.")
        if serializer.instance.property.owner_id != self.request.user.id:
            raise PermissionDenied("You can only update enquiries for your own listings.")
        serializer.save()


