from django.urls import path
from .views import SearchEventsView, UploadFileView, GetFieldsView, GetStatsView

urlpatterns = [
    path('search/', SearchEventsView.as_view(), name='search-events'),
    path('upload/', UploadFileView.as_view(), name='upload-files'),
    path('fields/', GetFieldsView.as_view(), name='get-fields'),
    path('stats/', GetStatsView.as_view(), name='get-stats'),
]
