import json

from django.core.management.base import BaseCommand, CommandError
from mobile_api.models import SupportMessage


class Command(BaseCommand):
    help = "List open contact messages or mark a message resolved with --resolve ID."

    def add_arguments(self, parser):
        parser.add_argument("--resolve", type=int)

    def handle(self, *args, **options):
        pending = SupportMessage.objects.filter(resolved=False)
        if options["resolve"] is not None:
            if not pending.filter(pk=options["resolve"]).update(resolved=True):
                raise CommandError("Open message not found.")
            self.stdout.write("Message resolved.")
            return
        for row in pending.select_related("sender", "sender__profile"):
            self.stdout.write(json.dumps({
                "id": row.pk, "received": row.created_at.isoformat(),
                "email": row.sender.email, "phone": getattr(getattr(row.sender, "profile", None), "phone", ""),
                "message": row.message,
            }, ensure_ascii=False))
