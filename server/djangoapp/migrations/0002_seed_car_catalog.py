from django.db import migrations


CATALOG = (
    ("NISSAN", "Japanese automaker", ("Pathfinder", "SUV"),
     ("Qashqai", "SUV"), ("XTRAIL", "SUV")),
    ("Mercedes", "German automaker", ("A-Class", "Sedan"),
     ("C-Class", "Sedan"), ("E-Class", "Sedan")),
    ("Audi", "German automaker",
     ("A4", "Sedan"), ("A5", "Sedan"), ("A6", "Sedan")),
    ("Kia", "Korean automaker", ("Sorento", "SUV"),
     ("Carnival", "Wagon"), ("Cerato", "Sedan")),
    ("Toyota", "Japanese automaker", ("Corolla", "Sedan"),
     ("Camry", "Sedan"), ("Kluger", "SUV")),
)


def seed_catalog(apps, schema_editor):
    makes = apps.get_model(
        "djangoapp", "CarMake").objects.using(
        schema_editor.connection.alias)
    cars = apps.get_model(
        "djangoapp", "CarModel").objects.using(
        schema_editor.connection.alias)
    dealer_id = 1
    for name, description, *models in CATALOG:
        make, _ = makes.get_or_create(
            name=name, defaults={
                "description": description})
        for model_name, model_type in models:
            cars.get_or_create(
                car_make=make, name=model_name, year=2023, dealer_id=dealer_id,
                defaults={"type": model_type},
            )
            dealer_id += 1


class Migration(migrations.Migration):
    dependencies = [("djangoapp", "0001_initial")]
    operations = [
        migrations.RunPython(
            seed_catalog,
            migrations.RunPython.noop)]
