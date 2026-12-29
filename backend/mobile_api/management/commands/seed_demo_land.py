from pathlib import Path

from django.conf import settings
from django.contrib.auth import get_user_model
from django.core.files import File
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from mobile_api.models import Profile, Property, PropertyMedia


SAMPLES = [
    ("Residential", "Talegaon Garden Plot", "Talegaon Dabhade, Pune",
     2400, "Sq Ft", 3900000, "talegaon.png",
     "A level 40 x 60 ft plot on a paved residential lane in Maval. Low boundary "
     "walls frame an open site with views towards the hills beyond Talegaon."),
    ("Commercial", "Chakan Roadfront Plot", "Chakan, Pune",
     6000, "Sq Ft", 9600000, "chakan.png",
     "A level parcel along a paved approach road near the Chakan industrial area. "
     "The 60 ft frontage opens onto a 100 ft deep site with room for vehicle access."),
    ("Farmhouse", "Mulshi Mango Orchard", "Paud, Mulshi, Pune",
     1.5, "Acres", 14500000, "mulshi.png",
     "A tiled-roof farmhouse among mango trees near Paud village. A winding track "
     "leads to a grassy clearing overlooking the hills of Mulshi."),
]


class Command(BaseCommand):
    help = "Add sample land listings only to missing categories in the phone demo."

    @transaction.atomic
    def handle(self, **options):
        if not (settings.DEBUG and getattr(settings, "PHONE_OTP_DEMO", False)):
            raise CommandError("Use the isolated phone demo with --settings=config.local_server.")
        for category, name, location, area, unit, price, filename, description in SAMPLES:
            if Property.objects.filter(category=category, status=Property.Status.ACTIVE).exists():
                continue
            owner, created = get_user_model().objects.get_or_create(
                username="demo_land_catalogue", defaults={"first_name": "Demo", "last_name": "Seller",
                                                          "is_active": False})
            if created:
                owner.set_unusable_password()
                owner.save(update_fields=["password"])
                Profile.objects.create(user=owner, role=Profile.Role.SELLER)
            elif owner.is_active or owner.has_usable_password():
                raise CommandError("The sample account name is already in use.")
            listing = Property.objects.create(
                owner=owner, title=f"{name} (Demo)", category=category, location=location,
                district="Pune", area=area, area_unit=unit, price=price, status=Property.Status.ACTIVE,
                description=f"{description} Demo only. Illustrative image and fictional details. Not for sale.",
            )
            path = Path(__file__).resolve().parents[2] / "demo_land" / filename
            with path.open("rb") as image:
                PropertyMedia.objects.create(property=listing, file=File(image, name=filename),
                                             media_type=PropertyMedia.MediaType.IMAGE, position=0)
            self.stdout.write(f"{category}: {listing.title}")
