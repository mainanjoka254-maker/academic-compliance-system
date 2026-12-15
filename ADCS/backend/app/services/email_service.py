import smtplib
import logging
import threading
import time
from datetime import datetime, timezone
from email.message import EmailMessage
from typing import Optional

from app.core.config import settings
from app.core.database import SessionLocal
from app.models.notification import NotificationDelivery

logger = logging.getLogger(__name__)


def send_email(to_email: str, subject: str, body: str, html: Optional[str] = None) -> bool:
    """Send an email via SMTP. Returns True on success, False on failure (never raises)."""
    if not settings.SMTP_USER or not settings.SMTP_PASSWORD:
        if settings.DEBUG:
            logger.warning("SMTP not configured; development email body for %s:\n%s", to_email, body)
        else:
            logger.warning("SMTP delivery skipped because SMTP credentials are not configured")
        return False
    msg = EmailMessage()
    msg["From"] = f"{settings.SMTP_FROM_NAME} <{settings.SMTP_FROM_EMAIL}>"
    msg["To"] = to_email
    msg["Subject"] = subject
    msg.set_content(body)
    if html:
        msg.add_alternative(html, subtype="html")

    try:
        if settings.SMTP_PORT == 465:
            server_context = smtplib.SMTP_SSL(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15)
        else:
            server_context = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=15)
        with server_context as server:
            if settings.SMTP_TLS and settings.SMTP_PORT != 465:
                server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        return True
    except smtplib.SMTPAuthenticationError:
        logger.exception("SMTP authentication failed; check SMTP_USER and the Gmail App Password")
        return False
    except smtplib.SMTPException as exc:
        logger.exception("SMTP delivery failed: %s", type(exc).__name__)
        return False
    except OSError as exc:
        logger.exception("SMTP connection failed: %s", type(exc).__name__)
        return False


# ── Email retry worker ─────────────────────────────────────────────────
_retry_worker_thread: Optional[threading.Thread] = None
_retry_worker_stop = threading.Event()
MAX_RETRY_ATTEMPTS = 5
RETRY_INTERVAL_SECONDS = 60


def _retry_failed_deliveries():
    """Scan for failed/pending email deliveries and retry them."""
    db = SessionLocal()
    try:
        cutoff = time.time()  # not used for time-based, just for logging
        deliveries = (
            db.query(NotificationDelivery)
            .filter(
                NotificationDelivery.channel == "email",
                NotificationDelivery.status.in_(("failed", "pending")),
                NotificationDelivery.attempt_count < MAX_RETRY_ATTEMPTS,
            )
            .all()
        )
        for d in deliveries:
            # Exponential backoff: skip if recently attempted
            if d.last_attempt_at:
                try:
                    elapsed = (datetime.now(timezone.utc).replace(tzinfo=None) - d.last_attempt_at).total_seconds()
                    min_wait = min(RETRY_INTERVAL_SECONDS * (2 ** min(d.attempt_count, 4)), 3600)
                    if elapsed < min_wait:
                        continue
                except Exception:
                    pass

            # Fetch notification for subject/body
            from app.models.notification import Notification
            notif = db.query(Notification).filter(Notification.id == d.notification_id).first()
            if not notif:
                continue

            d.attempt_count += 1
            d.last_attempt_at = datetime.now(timezone.utc).replace(tzinfo=None)

            ok = False
            try:
                ok = send_email(d.recipient or "", notif.title, notif.message)
            except Exception as exc:
                d.last_error = str(exc)[:500]

            if ok:
                d.status = "sent"
                d.delivered_at = datetime.now(timezone.utc).replace(tzinfo=None)
                d.last_error = None
                notif.delivery_status = "delivered"
            else:
                d.status = "failed" if d.attempt_count >= MAX_RETRY_ATTEMPTS else "pending"
                d.last_error = d.last_error or "SMTP delivery failed"

        db.commit()
    except Exception as exc:
        logger.exception("Email retry worker error: %s", exc)
        db.rollback()
    finally:
        db.close()


def _notify_pending_db_approvals(db=None):
    """Notify users approved directly in the database.

    Approving from the database sets users.approval_notification_pending = 1
    (see approve_from_db.sql). For each flagged, approved user this creates
    the in-app notification and an email delivery (retried afterwards by
    _retry_failed_deliveries), then clears the flag.
    """
    own_session = db is None
    db = db or SessionLocal()
    try:
        from app.models.user import User
        from app.services.notification_service import create_notification

        pending = (
            db.query(User)
            .filter(
                User.approval_notification_pending.is_(True),
                User.approval_status == "approved",
            )
            .all()
        )
        for user in pending:
            role_name = next((r.name for r in user.roles if r.name != "super_admin"), "account")
            role_label = role_name.replace("_", " ")
            create_notification(
                db,
                user.id,
                "Account approved",
                f"Your {role_label} account has been approved. You can now sign in.",
                type_="account_approval",
                institution_id=user.institution_id,
                send_email_flag=True,
            )
            user.approval_notification_pending = False
            db.commit()
    except Exception as exc:
        logger.exception("DB approval notification worker error: %s", exc)
        db.rollback()
    finally:
        if own_session:
            db.close()


def _retry_worker_loop():
    """Background loop: retry failed deliveries every RETRY_INTERVAL_SECONDS."""
    while not _retry_worker_stop.is_set():
        _retry_worker_stop.wait(RETRY_INTERVAL_SECONDS)
        if not _retry_worker_stop.is_set():
            _retry_failed_deliveries()
            _notify_pending_db_approvals()


def start_email_retry_worker():
    """Start the background email retry worker (idempotent)."""
    global _retry_worker_thread
    if _retry_worker_thread is not None and _retry_worker_thread.is_alive():
        return
    _retry_worker_stop.clear()
    _retry_worker_thread = threading.Thread(target=_retry_worker_loop, daemon=True, name="adcs-email-retry")
    _retry_worker_thread.start()
    logger.info("Email retry worker started")


def stop_email_retry_worker():
    """Stop the background email retry worker."""
    _retry_worker_stop.set()
    if _retry_worker_thread is not None:
        _retry_worker_thread.join(timeout=5)

