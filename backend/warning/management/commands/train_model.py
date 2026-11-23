from django.core.management.base import BaseCommand
from django.utils import timezone
from warning.models import MLModel
from warning.services.ml import train_rainfall_models


class Command(BaseCommand):
    help = 'Train the Random Forest 3-hour rainfall prediction and classification models.'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE("Training Random Forest rainfall and inundation models..."))
        result = train_rainfall_models()

        # Update or create MLModel registry entry
        ml_entry, created = MLModel.objects.update_or_create(
            version=result['version'],
            defaults={
                'algorithm': 'RandomForestRegressor + RandomForestClassifier (100 estimators)',
                'trained_at': timezone.now(),
                'metrics': result['metrics'],
                'file_path': result['file_path'],
                'is_active': True,
            }
        )

        # Deactivate older models
        MLModel.objects.exclude(id=ml_entry.id).update(is_active=False)

        self.stdout.write(self.style.SUCCESS(
            f"Successfully trained model {result['version']}!\n"
            f"Saved to: {result['file_path']}\n"
            f"Metrics: MAE = {result['metrics']['mae_mm']} mm, "
            f"Accuracy = {result['metrics']['accuracy']*100:.1f}%, "
            f"F1 = {result['metrics']['f1_score']:.3f}"
        ))
