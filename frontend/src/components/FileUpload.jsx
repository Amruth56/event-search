import React, { useState } from 'react';
import { uploadFiles, getStats } from '../services/api';

const FileUpload = ({ onUploadSuccess }) => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [stats, setStats] = useState(null);

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
    setUploadError('');
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (files.length === 0) {
      setUploadError('Please select at least one file');
      return;
    }

    setUploading(true);
    setUploadMessage('');
    setUploadError('');

    try {
      console.log('Uploading files:', files.map(f => f.name));
      const result = await uploadFiles(files);
      
      console.log('Upload result:', result);
      
      if (result.success) {
        setUploadMessage(`✓ Successfully uploaded ${files.length} file(s) with ${result.total_events_loaded} total events`);
        setFiles([]);
        
        // Reset file input
        e.target.reset();

        // Fetch stats
        const statsData = await getStats();
        setStats(statsData.data);

        if (onUploadSuccess) {
          onUploadSuccess();
        }
      } else {
        setUploadError(`Upload failed: ${result.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(`Failed to upload files: ${error.error || error.message || 'Unknown error'}`);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Event Files</h2>
      <p className="text-gray-600 mb-6">Upload your event log files to make them searchable</p>

      <form onSubmit={handleUpload}>
        <div className="mb-6">
          <label className="block">
            <div className="border-2 border-dashed border-blue-300 rounded-lg p-8 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition">
              <svg className="mx-auto h-12 w-12 text-blue-400 mb-2" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20a4 4 0 004 4h24a4 4 0 004-4V20m-8-12l-4-4m0 0l-4 4m4-4v12" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-gray-700 font-semibold mb-1">Click to select files or drag and drop</p>
              <p className="text-gray-500 text-sm">You can upload multiple files at once</p>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </label>
        </div>

        {files.length > 0 && (
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <p className="font-semibold text-gray-700 mb-2">Selected Files ({files.length}):</p>
            <ul className="space-y-1">
              {files.map((file, index) => (
                <li key={index} className="text-sm text-gray-600 flex items-center">
                  <svg className="h-4 w-4 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </li>
              ))}
            </ul>
          </div>
        )}

        {uploadError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {uploadError}
          </div>
        )}

        {uploadMessage && (
          <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-lg text-sm">
            {uploadMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={uploading || files.length === 0}
          className={`w-full py-3 rounded-lg font-semibold text-white transition ${
            uploading || files.length === 0
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-green-600 hover:bg-green-700'
          }`}
        >
          {uploading ? 'Uploading...' : 'Upload Files'}
        </button>
      </form>

      {stats && (
        <div className="mt-8 pt-8 border-t">
          <h3 className="font-semibold text-gray-700 mb-4">Database Statistics</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Total Events</p>
              <p className="text-2xl font-bold text-blue-600">{stats.total_events?.toLocaleString() || 0}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-gray-600 text-sm">Files Uploaded</p>
              <p className="text-2xl font-bold text-purple-600">{stats.unique_files || 0}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
