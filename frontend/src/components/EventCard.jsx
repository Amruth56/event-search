import React from 'react';

const EventCard = ({ event }) => {
  const formatTimestamp = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleString();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-4 border-l-4 border-blue-500">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p className="text-sm text-gray-600">Source IP</p>
          <p className="text-lg font-semibold text-gray-800">{event.srcaddr}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Destination IP</p>
          <p className="text-lg font-semibold text-gray-800">{event.dstaddr}</p>
        </div>
        
        <div>
          <p className="text-sm text-gray-600">Source Port</p>
          <p className="font-mono text-gray-700">{event.srcport}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Destination Port</p>
          <p className="font-mono text-gray-700">{event.dstport}</p>
        </div>

        <div>
          <p className="text-sm text-gray-600">Protocol</p>
          <p className="font-mono text-gray-700">{event.protocol}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Action</p>
          <p className={`font-semibold ${event.action === 'REJECT' ? 'text-red-600' : 'text-green-600'}`}>
            {event.action}
          </p>
        </div>

        <div>
          <p className="text-sm text-gray-600">Packets</p>
          <p className="font-mono text-gray-700">{event.packets}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Bytes</p>
          <p className="font-mono text-gray-700">{event.bytes.toLocaleString()}</p>
        </div>

        <div>
          <p className="text-sm text-gray-600">Log Status</p>
          <p className={`font-semibold ${event.log_status === 'OK' ? 'text-green-600' : 'text-red-600'}`}>
            {event.log_status}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Account ID</p>
          <p className="font-mono text-gray-700">{event.account_id}</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm text-gray-600">Start Time</p>
          <p className="text-gray-700">{formatTimestamp(event.starttime)}</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm text-gray-600">End Time</p>
          <p className="text-gray-700">{formatTimestamp(event.endtime)}</p>
        </div>

        <div className="md:col-span-2">
          <p className="text-sm text-gray-600">Source File</p>
          <p className="text-blue-600 font-mono font-semibold">{event.source_file}</p>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
