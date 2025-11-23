import React from 'react';

const EventResults = ({ results, searchTime, loading, error, onPreviousPage, onNextPage, currentPage, totalPages }) => {
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="mt-4 text-gray-600">Searching events...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-700">
        <h3 className="font-semibold mb-2">Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!results || results.length === 0) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-12 text-center text-gray-500">
        <p className="text-lg">No events found</p>
        <p className="text-sm mt-2">Try adjusting your search criteria</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-blue-800 font-semibold">
          Found {results.length} event(s) in <span className="text-blue-600">{searchTime.toFixed(4)}</span> seconds
        </p>
      </div>

      <div className="space-y-4">
        {results.map((event) => (
          <div key={event.id} className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Source → Destination</p>
                <p className="text-lg font-mono font-semibold text-gray-800">
                  {event.srcaddr}:{event.srcport} → {event.dstaddr}:{event.dstport}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Action</p>
                <p className={`text-lg font-bold ${event.action === 'REJECT' ? 'text-red-600' : 'text-green-600'}`}>
                  {event.action}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Log Status</p>
                <p className={`text-lg font-bold ${event.log_status === 'OK' ? 'text-green-600' : 'text-red-600'}`}>
                  {event.log_status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm border-t pt-4">
              <div>
                <span className="text-gray-600">Protocol:</span>
                <span className="ml-2 font-mono font-semibold">{event.protocol}</span>
              </div>
              <div>
                <span className="text-gray-600">Packets:</span>
                <span className="ml-2 font-mono font-semibold">{event.packets}</span>
              </div>
              <div>
                <span className="text-gray-600">Bytes:</span>
                <span className="ml-2 font-mono font-semibold">{event.bytes.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-gray-600">Account:</span>
                <span className="ml-2 font-mono font-semibold">{event.account_id}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t">
              <p className="text-xs text-blue-600 font-semibold">
                📁 File: <span className="font-mono">{event.source_file}</span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-8 pt-6 border-t">
          <button
            onClick={onPreviousPage}
            disabled={currentPage === 1}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              currentPage === 1
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            ← Previous
          </button>
          <span className="text-gray-600 font-semibold">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={onNextPage}
            disabled={currentPage === totalPages}
            className={`px-6 py-2 rounded-lg font-medium transition ${
              currentPage === totalPages
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default EventResults;
