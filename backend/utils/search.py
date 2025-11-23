import os
import time
from django.core.files.storage import default_storage
from django.conf import settings
from events.models import Event

class EventSearchService:
    """
    Service to handle event search operations
    """
    
    @staticmethod
    def search_events(search_params):
        """
        Search events based on provided parameters
        
        Args:
            search_params: dict with keys:
                - search_field: field name to search in (srcaddr, dstaddr, account_id, action, etc)
                - search_value: value to search for
                - start_time: epoch timestamp for start
                - end_time: epoch timestamp for end
        
        Returns:
            tuple: (queryset, search_time_in_seconds)
        """
        start_time = time.time()
        
        queryset = Event.objects.all()
        
        # Time range filter
        if search_params.get('start_time'):
            queryset = queryset.filter(starttime__gte=search_params['start_time'])
        
        if search_params.get('end_time'):
            queryset = queryset.filter(endtime__lte=search_params['end_time'])
        
        # Field-based search
        if search_params.get('search_field') and search_params.get('search_value'):
            field = search_params['search_field']
            value = search_params['search_value']
            
            # Map field names for query
            field_mapping = {
                'srcaddr': 'srcaddr__icontains',
                'dstaddr': 'dstaddr__icontains',
                'account_id': 'account_id__icontains',
                'action': 'action__exact',
                'protocol': 'protocol__exact',
                'srcport': 'srcport__exact',
                'dstport': 'dstport__exact',
                'log_status': 'log_status__exact',
                'instance_id': 'instance_id__icontains',
            }
            
            query_field = field_mapping.get(field, field)
            queryset = queryset.filter(**{query_field: value})
        
        search_duration = time.time() - start_time
        
        return queryset, search_duration
    
    @staticmethod
    def parse_and_store_file(file_path, file_name):
        """
        Parse event log file and store in database
        
        Args:
            file_path: path to the file
            file_name: name of the file
        
        Returns:
            dict: status and count of stored events
        """
        try:
            events_to_create = []
            line_count = 0
            error_count = 0
            
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                for line_num, line in enumerate(f, 1):
                    line = line.strip()
                    if not line:
                        continue
                    
                    line_count += 1
                    
                    try:
                        parts = line.split()
                        if len(parts) < 15:
                            error_count += 1
                            continue
                        
                        event = Event(
                            serialno=int(parts[0]),
                            version=int(parts[1]),
                            account_id=parts[2],
                            instance_id=parts[3],
                            srcaddr=parts[4],
                            dstaddr=parts[5],
                            srcport=int(parts[6]),
                            dstport=int(parts[7]),
                            protocol=int(parts[8]),
                            packets=int(parts[9]),
                            bytes=int(parts[10]),
                            starttime=int(parts[11]),
                            endtime=int(parts[12]),
                            action=parts[13],
                            log_status=parts[14],
                            source_file=file_name
                        )
                        events_to_create.append(event)
                        
                        # Batch insert every 1000 records
                        if len(events_to_create) >= 1000:
                            Event.objects.bulk_create(events_to_create, ignore_conflicts=True)
                            events_to_create = []
                    
                    except (ValueError, IndexError) as e:
                        # Skip malformed lines
                        error_count += 1
                        continue
            
            # Insert remaining events
            if events_to_create:
                Event.objects.bulk_create(events_to_create, ignore_conflicts=True)
            
            return {
                'status': 'success',
                'message': f'Successfully stored {len(events_to_create) if events_to_create else "all"} events from {file_name}',
                'lines_processed': line_count,
                'errors': error_count
            }
        
        except Exception as e:
            return {
                'status': 'error',
                'message': f'Error parsing file: {str(e)}'
            }
