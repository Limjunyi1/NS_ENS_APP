from django.contrib import admin
from django.urls import path, include, re_path
from ens_app.views import serve_react

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', include('ens_app.urls')),
    # SPA catch-all: serve React for all other routes
    re_path(r'^(?!api/|admin/|static/|legacy/).*$', serve_react, name='react_spa'),
]
