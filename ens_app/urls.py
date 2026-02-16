from django.urls import path
from . import views

urlpatterns = [
    # Legacy Django template views
    path('legacy/', views.index, name='index'),
    path('legacy/profile/<str:name>/', views.profile, name='profile'),
    path('legacy/graph/', views.graph, name='graph'),
    
    # JSON API endpoints
    path('api/resolve/<str:name>/', views.api_resolve, name='api_resolve'),
    path('api/add_edge/', views.add_edge, name='add_edge'),
    path('api/delete_edge/', views.delete_edge, name='delete_edge'),
    path('api/graph_data/', views.graph_data, name='graph_data'),
    path('api/bulk_add/', views.api_bulk_add, name='api_bulk_add'),
]
