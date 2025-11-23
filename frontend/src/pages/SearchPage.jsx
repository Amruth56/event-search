import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import SearchForm from '../components/SearchForm';
import EventResults from '../components/EventResults';
import { searchEvents } from '../services/api';

const SearchPage = () => {
  const [results, setResults] = useState([]);
  const [searchTime, setSearchTime] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [lastSearchParams, setLastSearchParams] = useState(null);

  const handleSearch = async (searchParams) => {
    setLoading(true);
    setError('');
    setCurrentPage(1);

    try {
      // Keep last params for pagination
      const params = { ...searchParams, page: 1, limit: 100 };
      setLastSearchParams(params);

      const response = await searchEvents(params);

      if (response.success) {
        setResults(response.data);
        setSearchTime(response.search_time_seconds || 0);
        setTotalPages(response.total_pages || 1);
        setTotalCount(response.total_count || 0);
      } else {
        setError(response.error || 'Search failed. Please try again.');
        setResults([]);
      }
    } catch (err) {
      setError(err.error || err || 'An error occurred during search');
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = async (newPage) => {
    if (newPage < 1 || newPage > totalPages) return;

    setLoading(true);
    setError('');

    try {
      const params = { ...(lastSearchParams || {}), page: newPage };
      const response = await searchEvents(params);

      if (response.success) {
        setResults(response.data);
        setCurrentPage(newPage);
      } else {
        setError(response.error || 'Failed to load page');
      }
    } catch (err) {
      setError(err.error || err || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">Event Search System</h1>
          <p className="text-blue-100">Upload and search through event log files efficiently</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* File Upload Section */}
        <FileUpload onUploadSuccess={() => {}} />

        {/* Search Section */}
        <SearchForm onSearch={handleSearch} loading={loading} />

        {/* Results Section */}
        {results.length > 0 || error || (totalCount > 0 && !loading) ? (
          <div>
            <EventResults
              results={results}
              searchTime={searchTime}
              loading={loading}
              error={error}
              onPreviousPage={() => handlePageChange(currentPage - 1)}
              onNextPage={() => handlePageChange(currentPage + 1)}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </div>
        ) : null}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 text-gray-300 text-center py-6 mt-12">
        <p className="text-sm">© 2025 Event Search System | Built with Django & React</p>
      </div>
    </div>
  );
};

export default SearchPage;
