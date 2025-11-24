
## API Endpoints

### Search Events
- **POST** `/api/search/`
- Request Body:
  ```json
  {
    "search_field": "srcaddr",
    "search_value": "159.62.125.136",
    "start_time": 1725850449,
    "end_time": 1725855086,
    "page": 1,
    "limit": 100
  }
  ```

### Upload Files
- **POST** `/api/upload/`
- Multipart Form Data with file upload

### Get Search Fields
- **GET** `/api/fields/`

### Get Statistics
- **GET** `/api/stats/`

## Usage

1. **Upload Files**: Click on the upload section and select your event log files
2. **Search**: Select a field, enter a search value, optionally set time range
3. **View Results**: See matching events with file information and search duration
4. **Pagination**: Navigate through results using pagination controls

## Search Fields

- Source IP Address (srcaddr)
- Destination IP Address (dstaddr)
- Account ID (account_id)
- Action (ACCEPT/REJECT)
- Protocol (protocol)
- Source Port (srcport)
- Destination Port (dstport)
- Log Status (OK/FAIL)
- Instance ID (instance_id)

## Performance Features

- **Database Indexing**: Strategic indexes on frequently searched fields
- **Bulk Insert**: Efficient batch processing of large files
- **Query Optimization**: Optimized Django ORM queries
- **Time Tracking**: Built-in search duration measurement
- **Pagination**: Limit result sets for better performance

## Database Schema

### Event Model

| Field | Type | Indexed |
|-------|------|---------|
| serialno | Integer | Yes |
| version | Integer | No |
| account_id | CharField | Yes |
| instance_id | CharField | No |
| srcaddr | CharField | Yes |
| dstaddr | CharField | Yes |
| srcport | Integer | No |
| dstport | Integer | No |
| protocol | Integer | No |
| packets | Integer | No |
| bytes | BigInteger | No |
| starttime | BigInteger | Yes |
| endtime | BigInteger | Yes |
| action | CharField | Yes |
| log_status | CharField | No |
| source_file | CharField | Yes |

## Concurrent Request Handling

The system is designed to handle 10+ concurrent requests efficiently:
- Django's async request handling
- Database connection pooling
- Query optimization with indexes
- Efficient pagination

## Technology Stack

**Backend:**
- Django 4.2.7
- Django REST Framework 3.14.0
- SQLite (configurable to PostgreSQL)

**Frontend:**
- React 18
- Vite
- Tailwind CSS
- Axios

## Future Enhancements

- [ ] Advanced filtering with multiple conditions
- [ ] Export results to CSV/JSON
- [ ] User authentication
- [ ] Save search queries
- [ ] Real-time data sync with WebSockets
- [ ] PostgreSQL support for large datasets
- [ ] Docker containerization

