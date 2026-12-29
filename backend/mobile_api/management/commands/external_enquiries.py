from django.core.management.base import BaseCommand, CommandError
from django.core.exceptions import ValidationError
from mobile_api.models import ExternalEnquiry


class Command(BaseCommand):
    help = "List pending external listing requests or reply in the buyer's Hhectare inbox."

    def add_arguments(self, parser):
        parser.add_argument("--id")
        parser.add_argument("--reply")

    def handle(self, *args, **options):
        key, text = options["id"], (options["reply"] or "").strip()
        if not key and options["reply"] is None:
            for row in ExternalEnquiry.objects.filter(response="").order_by("created_at"):
                self.stdout.write(f"{row.pk} {row.property_id} {row.property_title!r} {row.message!r}")
            return
        if not key or not text or len(text) > 1200:
            raise CommandError("Supply --id and --reply with 1 to 1200 characters.")
        try:
            row = ExternalEnquiry.objects.get(pk=key)
        except (ExternalEnquiry.DoesNotExist, ValidationError) as error:
            raise CommandError("Request not found.") from error
        row.response = text
        row.save(update_fields=["response", "updated_at"])
