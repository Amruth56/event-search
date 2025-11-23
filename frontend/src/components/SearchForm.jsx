import React, { useState, useEffect } from 'react';
import { getSearchFields } from '../services/api';

const SearchForm = ({ onSearch, loading }) => {
  const [fields, setFields] = useState([]);
  const [activeField, setActiveField] = useState('srcaddr');
  const [activeValue, setActiveValue] = useState('');
  const [filters, setFilters] = useState([]); // array of { field, value }
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [fieldError, setFieldError] = useState('');

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const data = await getSearchFields();
        setFields(data.fields);
        if (data.fields && data.fields.length) setActiveField(data.fields[0].name);
      } catch (error) {
        console.error('Failed to fetch fields:', error);
      }
    };
    fetchFields();
  }, []);

  const addFilter = () => {
    setFieldError('');
    if (!activeValue || activeValue.toString().trim() === '') {
      setFieldError('Please enter a value for the selected field');
      return;
    }

    setFilters((prev) => [...prev, { field: activeField, value: activeValue }]);
    setActiveValue('');
  };

  const removeFilter = (index) => {
    setFilters((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFieldError('');

    const params = {};
    filters.forEach((f) => {
      // For multiple filters on same field we overwrite; this UI keeps one entry per field typically
      params[f.field] = f.value;
    });

    if (startTime) params.start_time = parseInt(startTime);
    if (endTime) params.end_time = parseInt(endTime);

    if (Object.keys(params).length === 0) {
      setFieldError('Please add at least one filter or time range');
      return;
    }

    onSearch(params);
  };

  const currentField = fields.find((f) => f.name === activeField);

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8 mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Search Events</h2>

      {fieldError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{fieldError}</div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Field</label>
          <select
            value={activeField}
            onChange={(e) => setActiveField(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
          >
            {fields.map((field) => (
              <option key={field.name} value={field.name}>
                {field.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Value</label>
          {currentField?.type === 'select' ? (
            <select
              value={activeValue}
              onChange={(e) => setActiveValue(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="">Select...</option>
              {currentField.options?.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          ) : (
            <input
              value={activeValue}
              onChange={(e) => setActiveValue(e.target.value)}
              placeholder={`Enter ${currentField?.label.toLowerCase()}`}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          )}
        </div>

        <div className="flex items-end">
          <button type="button" onClick={addFilter} className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg">
            + Add Filter
          </button>
        </div>
      </div>

      {filters.length > 0 && (
        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">Active Filters</p>
          <div className="flex flex-wrap gap-2">
            {filters.map((f, i) => (
              <div key={i} className="bg-gray-100 px-3 py-1 rounded-md flex items-center gap-3">
                <span className="font-mono text-sm">{f.field} =</span>
                <span className="text-sm font-semibold">{f.value}</span>
                <button type="button" onClick={() => removeFilter(i)} className="text-red-500 ml-2">✕</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Start Time (Epoch)</label>
          <input type="number" value={startTime} onChange={(e) => setStartTime(e.target.value)} placeholder="e.g., 1725850449" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">End Time (Epoch)</label>
          <input type="number" value={endTime} onChange={(e) => setEndTime(e.target.value)} placeholder="e.g., 1725855086" className="w-full px-3 py-2 border border-gray-300 rounded-lg" />
        </div>
      </div>

      <button type="submit" disabled={loading} className={`w-full py-3 rounded-lg font-semibold text-white ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'}`}>
        {loading ? 'Searching...' : 'Search Events'}
      </button>
    </form>
  );
};

export default SearchForm;
