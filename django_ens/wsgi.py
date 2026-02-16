"""
WSGI config for django_ens project.

It exposes the WSGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/wsgi/
"""

import os
import shutil

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'django_ens.settings')

# Vercel-specific database initialization
if os.environ.get('VERCEL'):
    try:
        tmp_db = '/tmp/db.sqlite3'
        if not os.path.exists(tmp_db):
            # Try to copy from project root if it exists
            source_db = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'db.sqlite3')
            if os.path.exists(source_db):
                shutil.copy2(source_db, tmp_db)
            else:
                # If no existing DB, initialize a new one (runs migrations)
                import django
                from django.core.management import call_command
                django.setup()
                call_command('migrate')
    except Exception as e:
        print(f"Warning: Database setup failed: {e}")

application = get_wsgi_application()

app = application
