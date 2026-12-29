"""Hhectare-owned requests and bookmarks for public catalogue entries."""
from rest_framework import serializers
from rest_framework.exceptions import NotFound
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from . import catalogue
from .models import ExternalBookmark, ExternalEnquiry
from .permissions import IsBuyer
from .x_realtors import XRealtorsAPIError


class ListingInput(serializers.Serializer):
    property_id = serializers.RegexField(r"^xr-[a-zA-Z0-9_-]+$", max_length=180)

    def validate_property_id(self, value):
        if value in {"xr-unknown", "xr-None"}:
            raise serializers.ValidationError("Missing listing ID.")
        return value


class RequestInput(ListingInput):
    message = serializers.CharField(max_length=1200)


class RequestOutput(serializers.ModelSerializer):
    class Meta:
        model = ExternalEnquiry
        fields = ("id", "property_id", "property_title", "message", "response", "created_at", "updated_at")


def find_listing(property_id):
    rows = catalogue._read(catalogue._path())
    if rows is None:
        try:
            rows, _ = catalogue.catalogue("")
        except XRealtorsAPIError:
            return None
    for row in rows:
        if row["id"] == property_id:
            return row
    raise NotFound("This listing is no longer available.")


class ExternalBookmarks(GenericAPIView):
    permission_classes = (IsAuthenticated, IsBuyer)
    serializer_class = ListingInput

    def get(self, request):
        rows = ExternalBookmark.objects.filter(buyer=request.user)
        return Response(self.get_serializer(rows, many=True).data)

    def post(self, request):
        form = self.get_serializer(data=request.data)
        form.is_valid(raise_exception=True)
        key = form.validated_data["property_id"]
        if find_listing(key) is None:
            return Response({"detail": "Catalogue unavailable."}, status=503)
        ExternalBookmark.objects.get_or_create(buyer=request.user, property_id=key)
        return Response(form.validated_data, status=201)

    def delete(self, request):
        form = self.get_serializer(data=request.query_params)
        form.is_valid(raise_exception=True)
        ExternalBookmark.objects.filter(buyer=request.user, **form.validated_data).delete()
        return Response(status=204)


class ExternalRequests(GenericAPIView):
    permission_classes = (IsAuthenticated, IsBuyer)
    serializer_class = RequestInput

    def get(self, request):
        rows = ExternalEnquiry.objects.filter(buyer=request.user)
        return Response(RequestOutput(rows, many=True).data)

    def post(self, request):
        form = self.get_serializer(data=request.data)
        form.is_valid(raise_exception=True)
        key = form.validated_data["property_id"]
        listing = find_listing(key)
        if listing is None:
            return Response({"detail": "Catalogue unavailable."}, status=503)
        row, created = ExternalEnquiry.objects.get_or_create(
            buyer=request.user, property_id=key,
            defaults={"message": form.validated_data["message"], "property_title": listing["title"]},
        )
        return Response(RequestOutput(row).data, status=201 if created else 200)
