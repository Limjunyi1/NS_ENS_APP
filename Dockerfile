# ── Stage 1: Build React Frontend ──
FROM node:20-slim AS frontend-build

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json* ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ── Stage 2: Python + Django + Built Frontend ──
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1
ENV DEBUG=0

WORKDIR /app

# Install Python dependencies
COPY requirements.txt /app/
RUN pip install --no-cache-dir -r requirements.txt

# Copy Django project
COPY manage.py /app/
COPY django_ens/ /app/django_ens/
COPY ens_app/ /app/ens_app/

# Copy built React frontend from stage 1
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

# Run migrations and collect static files
RUN python manage.py migrate --run-syncdb 2>/dev/null || true
RUN python manage.py collectstatic --noinput 2>/dev/null || true

EXPOSE 8000

# Use gunicorn for production
CMD ["gunicorn", "django_ens.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "3", "--timeout", "120"]
