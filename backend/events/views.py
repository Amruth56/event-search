from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser
from django.conf import settings
import os
import time

from .models import Event
from .serializers import EventSerializer
from utils.search import EventSearchService
from django.db.models import Q
class SearchEventsView(APIView):
    """
    API endpoint for searching events (supports multi-field queries).

    Accepts query parameters (preferred GET) or POST body fields. Example:
      /api/search/?srcaddr=1.2.3.4&action=REJECT&start_time=1725850449&end_time=1725855086
    """

    def _build_query(self, request):
        field_map = {
            'srcaddr': 'srcaddr',
            'dstaddr': 'dstaddr',
            'account_id': 'account_id',
            'instance_id': 'instance_id',
            'protocol': 'protocol',
            'srcport': 'srcport',
            'dstport': 'dstport',
            'action': 'action',
            'log_status': 'log_status',
        }

        q = Q()
        has_filters = False

        # Support both GET query params and POST JSON/form data
        source = request.query_params if hasattr(request, 'query_params') and request.query_params else request.data

        for param, field in field_map.items():
            value = source.get(param)
            if value is None:
                continue
            # For exact-match fields like action or log_status, use exact comparison
            if field in ('action', 'log_status'):
                q &= Q(**{f"{field}__exact": value})
            else:
                q &= Q(**{f"{field}__icontains": value})
            has_filters = True

        # Time range filters (starttime and endtime are epoch integers)
        start_time = source.get('start_time')
        end_time = source.get('end_time')
        try:
            if start_time is not None and str(start_time).strip() != '':
                q &= Q(starttime__gte=int(start_time))
                has_filters = True
        except ValueError:
            pass
        try:
            if end_time is not None and str(end_time).strip() != '':
                q &= Q(endtime__lte=int(end_time))
                has_filters = True
        except ValueError:
            pass

        return q, has_filters

    def get(self, request):
        try:
            t0 = time.perf_counter()
            q, has_filters = self._build_query(request)

            if has_filters:
                queryset = Event.objects.filter(q)
            else:
                queryset = Event.objects.all()

            # Pagination
            page = int(request.query_params.get('page', request.data.get('page', 1) if hasattr(request, 'data') else 1))
            limit = int(request.query_params.get('limit', request.data.get('limit', 100) if hasattr(request, 'data') else 100))
            offset = (page - 1) * limit

            total_count = queryset.count()
            results_qs = queryset[offset:offset + limit]

            serializer = EventSerializer(results_qs, many=True)
            t1 = time.perf_counter()

            return Response({
                'success': True,
                'data': serializer.data,
                'total_count': total_count,
                'search_time_seconds': round(t1 - t0, 4),
                'page': page,
                'limit': limit,
                'total_pages': (total_count + limit - 1) // limit
            }, status=status.HTTP_200_OK)

        except Exception as e:
            return Response({'success': False, 'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

    def post(self, request):
        # Support POST requests (body can contain the same params)
        return self.get(request)


class UploadFileView(APIView):
    """
    API endpoint for uploading event files
    """
    parser_classes = (MultiPartParser, FormParser)
    
    def post(self, request):
        """
        Upload and parse event log files
        
        Expected multipart form data:
        {
            "files": [file1, file2, ...]
        }
        """
        try:
            # Handle both 'files' and 'file' field names
            uploaded_files = request.FILES.getlist('files') or request.FILES.getlist('file')
            
            if not uploaded_files:
                return Response({
                    'success': False,
                    'error': 'No files provided'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            results = []
            total_events = 0
            
            for uploaded_file in uploaded_files:
                try:
                    # Create directory if it doesn't exist
                    os.makedirs(settings.DATA_UPLOAD_DIR, exist_ok=True)
                    
                    # Save file temporarily
                    file_path = os.path.join(settings.DATA_UPLOAD_DIR, uploaded_file.name)
                    
                    # Write file
                    with open(file_path, 'wb') as f:
                        for chunk in uploaded_file.chunks():
                            f.write(chunk)
                    
                    # Parse and store in database
                    result = EventSearchService.parse_and_store_file(file_path, uploaded_file.name)
                    
                    # Count events from this file
                    file_events = Event.objects.filter(source_file=uploaded_file.name).count()
                    total_events += file_events
                    
                    results.append({
                        'file_name': uploaded_file.name,
                        'file_size_mb': round(uploaded_file.size / (1024 * 1024), 2),
                        'events_count': file_events,
                        **result
                    })
                except Exception as file_error:
                    results.append({
                        'file_name': uploaded_file.name,
                        'status': 'error',
                        'message': str(file_error)
                    })
            
            return Response({
                'success': True,
                'message': f'Successfully processed {len(results)} file(s)',
                'results': results,
                'total_events_loaded': total_events
            }, status=status.HTTP_201_CREATED)
        
        except Exception as e:
            import traceback
            traceback.print_exc()
            return Response({
                'success': False,
                'error': f'Upload failed: {str(e)}'
            }, status=status.HTTP_400_BAD_REQUEST)


class GetFieldsView(APIView):
    """
    API endpoint to get available search fields
    """
    
    def get(self, request):
        """
        Return available search fields
        """
        fields = [
            {'name': 'srcaddr', 'label': 'Source IP Address', 'type': 'text'},
            {'name': 'dstaddr', 'label': 'Destination IP Address', 'type': 'text'},
            {'name': 'account_id', 'label': 'Account ID', 'type': 'text'},
            {'name': 'action', 'label': 'Action', 'type': 'select', 'options': ['ACCEPT', 'REJECT']},
            {'name': 'protocol', 'label': 'Protocol', 'type': 'number'},
            {'name': 'srcport', 'label': 'Source Port', 'type': 'number'},
            {'name': 'dstport', 'label': 'Destination Port', 'type': 'number'},
            {'name': 'log_status', 'label': 'Log Status', 'type': 'select', 'options': ['OK', 'FAIL']},
            {'name': 'instance_id', 'label': 'Instance ID', 'type': 'text'},
        ]
        
        return Response({
            'success': True,
            'fields': fields
        }, status=status.HTTP_200_OK)


class GetStatsView(APIView):
    """
    API endpoint to get database statistics
    """
    
    def get(self, request):
        """
        Return statistics about stored events
        """
        total_events = Event.objects.count()
        unique_files = Event.objects.values('source_file').distinct().count()
        
        return Response({
            'success': True,
            'total_events': total_events,
            'unique_files': unique_files
        }, status=status.HTTP_200_OK)
