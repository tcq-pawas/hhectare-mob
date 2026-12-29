import re

from django.db import migrations


def verify_existing_profiles(apps, schema_editor):
    Profile = apps.get_model("mobile_api", "Profile")
    for profile in Profile.objects.all():
        updates = ["is_verified"]
        profile.is_verified = True
        digits = re.sub(r"\D", "", profile.phone or "")
        if len(digits) == 10 and digits[0] in "6789":
            profile.phone = f"+91{digits}"
            updates.append("phone")
        elif len(digits) == 12 and digits.startswith("91"):
            profile.phone = f"+{digits}"
            updates.append("phone")
        profile.save(update_fields=updates)


class Migration(migrations.Migration):

    dependencies = [
        ("mobile_api", "0003_profile_agency_name_profile_is_verified_and_more"),
    ]

    operations = [
        migrations.RunPython(verify_existing_profiles, migrations.RunPython.noop),
    ]
