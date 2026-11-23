"""
Trilingual Alert Generation & Notification Dispatch Service.

Produces action-oriented, plain-language emergency advisories
in English, Hindi, and Punjabi, tailored to the alert level and region.
Provides a pluggable notification dispatcher (Console/Log sender by default).
"""

import logging
from typing import Dict, Any, List
from django.utils import timezone

logger = logging.getLogger('rainwatch.alerts')


def generate_multilingual_alert_messages(
    region_name: str,
    alert_level: int,
    rain_3h_mm: float,
    inundation_depth_cm: float = 0.0
) -> Dict[str, str]:
    """
    Constructs plain-language, action-based advisory messages
    in English (en), Hindi (hi), and Punjabi (pa).
    """
    rain_val = f"{rain_3h_mm:.1f}"
    depth_val = f"{inundation_depth_cm:.0f}"

    if alert_level == 0:  # Green
        return {
            'en': f"No flood risk in {region_name}. Normal conditions for the next 3 hours. Safe to travel.",
            'hi': f"{region_name} में बाढ़ का कोई खतरा नहीं है। अगले 3 घंटों तक स्थिति सामान्य है। यात्रा सुरक्षित है।",
            'pa': f"{region_name} ਵਿੱਚ ਹੜ੍ਹ ਦਾ ਕੋਈ ਖ਼ਤਰਾ ਨਹੀਂ। ਅਗਲੇ 3 ਘੰਟਿਆਂ ਦੌਰਾਨ ਸਥਿਤੀ ਆਮ ਹੈ। ਯਾਤਰਾ ਸੁਰੱਖਿਅਤ ਹੈ।"
        }
    elif alert_level == 1:  # Yellow
        return {
            'en': f"Rain likely in {region_name} over the next 3 hours (~{rain_val} mm). Stay aware and avoid low-lying roads.",
            'hi': f"अगले 3 घंटों में {region_name} में बारिश की संभावना (~{rain_val} मिमी)। सतर्क रहें और निचले रास्तों पर जाने से बचें।",
            'pa': f"ਅਗਲੇ 3 ਘੰਟਿਆਂ ਵਿੱਚ {region_name} ਵਿੱਚ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ (~{rain_val} ਮਿਲੀਮੀਟਰ)। ਸੁਚੇਤ ਰਹੋ ਅਤੇ ਨੀਵੀਆਂ ਸੜਕਾਂ ਤੋਂ ਬਚੋ।"
        }
    elif alert_level == 2:  # Orange
        return {
            'en': f"Heavy rain approaching {region_name} (~{rain_val} mm). Low streets may pool water (~{depth_val} cm). Move vehicles to higher ground now.",
            'hi': f"{region_name} में भारी बारिश की चेतावनी (~{rain_val} मिमी)। सड़कों पर पानी भर सकता है (~{depth_val} सेमी)। तुरंत वाहनों को ऊंचे स्थानों पर ले जाएं।",
            'pa': f"{region_name} ਵਿੱਚ ਭਾਰੀ ਮੀਂਹ ਦੀ ਚੇਤਾਵਨੀ (~{rain_val} ਮਿਲੀਮੀਟਰ)। ਸੜਕਾਂ 'ਤੇ ਪਾਣੀ ਭਰ ਸਕਦਾ ਹੈ (~{depth_val} ਸੈਂਟੀਮੀਟਰ)। ਵਾਹਨਾਂ ਨੂੰ ਤੁਰੰਤ ਉੱਚੀਆਂ ਥਾਵਾਂ 'ਤੇ ਲੈ ਜਾਓ।"
        }
    else:  # Red - Level 3
        return {
            'en': f"CRITICAL FLOOD ALERT for {region_name}: Severe flooding expected within 2 hours ({rain_val} mm rain, water depth up to {depth_val} cm). Move valuables upstairs, avoid underpasses, and prepare to move to shelter if instructed.",
            'hi': f"आपातकालीन बाढ़ चेतावनी - {region_name}: 2 घंटों में गंभीर जलभराव की आशंका ({rain_val} मिमी बारिश, {depth_val} सेमी तक पानी)। कीमती सामान ऊपर रखें, अंडरपास से बचें, और आवश्यकता पड़ने पर आश्रय स्थल जाने को तैयार रहें।",
            'pa': f"ਐਮਰਜੈਂਸੀ ਹੜ੍ਹ ਚੇਤਾਵਨੀ - {region_name}: 2 ਘੰਟਿਆਂ ਵਿੱਚ ਗੰਭੀਰ ਪਾਣੀ ਭਰਨ ਦਾ ਖ਼ਤਰਾ ({rain_val} ਮਿਲੀਮੀਟਰ ਮੀਂਹ, {depth_val} ਸੈਂਟੀਮੀਟਰ ਤੱਕ ਪਾਣੀ)। ਕੀਮਤੀ ਸਾਮਾਨ ਉੱਪਰ ਰੱਖੋ, ਅੰਡਰਪਾਸਾਂ ਤੋਂ ਬਚੋ, ਅਤੇ ਰਾਹਤ ਕੈਂਪ ਜਾਣ ਲਈ ਤਿਆਰ ਰਹੋ।"
        }


class BaseAlertSender:
    def send(self, phone: str, message: str, channel: str = 'sms') -> bool:
        raise NotImplementedError


import sys

class ConsoleLogAlertSender(BaseAlertSender):
    """
    Safe test/default alert sender that logs dispatches to console and application logger.
    Handles cross-platform terminal encodings (e.g. Windows cp1252) safely.
    """
    def send(self, phone: str, message: str, channel: str = 'sms') -> bool:
        encoding = getattr(sys.stdout, 'encoding', 'utf-8') or 'utf-8'
        safe_message = message.encode(encoding, errors='replace').decode(encoding)
        try:
            print(f"\n================ [ALERT DISPATCH: {channel.upper()}] ================")
            print(f"Recipient: {phone}")
            print(f"Message:   {safe_message}")
            print("==================================================================\n")
        except Exception:
            pass
        logger.info(f"Dispatched {channel} alert to {phone}")
        return True


def dispatch_region_alert(
    region,
    prediction,
    sent_by: str = 'Authority / Disaster Ops'
) -> Any:
    """
    Generates an Alert record and dispatches notifications to all subscribers
    registered for or located near this region.
    """
    from warning.models import Alert, AlertDelivery, Subscriber, SavedPlace

    messages = generate_multilingual_alert_messages(
        region_name=region.name,
        alert_level=prediction.alert_level,
        rain_3h_mm=prediction.rain_next_3h_mm,
        inundation_depth_cm=prediction.inundation_depth_cm
    )

    alert = Alert.objects.create(
        prediction=prediction,
        region=region,
        level=prediction.alert_level,
        message_en=messages['en'],
        message_hi=messages['hi'],
        message_pa=messages['pa'],
        sent_by=sent_by
    )

    # Find subscribers with saved places in this region or general subscribers
    matching_subscribers = Subscriber.objects.filter(
        active=True,
        saved_places__region=region
    ).distinct()

    if not matching_subscribers.exists():
        # Fallback to all active subscribers for broadcast demonstration
        matching_subscribers = Subscriber.objects.filter(active=True)

    sender = ConsoleLogAlertSender()

    for sub in matching_subscribers:
        # Choose message in subscriber's preferred language
        if sub.language == 'hi':
            text = alert.message_hi
        elif sub.language == 'pa':
            text = alert.message_pa
        else:
            text = alert.message_en

        success = sender.send(sub.phone, text, sub.channel)

        AlertDelivery.objects.create(
            alert=alert,
            subscriber=sub,
            channel=sub.channel,
            status='sent' if success else 'failed',
            details=f"Dispatched at {timezone.now():%H:%M:%S}"
        )

    return alert
