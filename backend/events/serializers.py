from rest_framework import serializers
from .models import Event

class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = [
            'id', 'serialno', 'version', 'account_id', 'instance_id',
            'srcaddr', 'dstaddr', 'srcport', 'dstport', 'protocol',
            'packets', 'bytes', 'starttime', 'endtime', 'action',
            'log_status', 'source_file', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
