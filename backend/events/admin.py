from django.contrib import admin
from .models import Event

@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('srcaddr', 'dstaddr', 'action', 'starttime', 'source_file')
    list_filter = ('action', 'log_status', 'source_file')
    search_fields = ('srcaddr', 'dstaddr', 'account_id')
    readonly_fields = ('created_at',)
