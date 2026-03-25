'use client';

import { useState, useEffect } from 'react';

interface WoodBatch {
  id: string;
  woodType: string;
  volume: number;
  location?: string;
  status?: string;
  createdAt?: string;
}

interface UsageLog {
  id: string;
  action: string;
  woodType: string;
  quantity: number;
  notes?: string;
  timestamp: string;
  user?: string;
}

export default function UsagePage() {
  const [logs, setLogs] = useState<UsageLog[]>([]);
  const [batches, setBatches] = useState<WoodBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch wood batches
  const fetchBatches = async () => {
    try {
      const response = await fetch('/api/wood');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched batches:", data);
      
      // Fix: Check if data is an array
      if (Array.isArray(data)) {
        setBatches(data.filter((b: WoodBatch) => b.volume > 0));
      } else if (data && Array.isArray(data.data)) {
        setBatches(data.data.filter((b: WoodBatch) => b.volume > 0));
      } else if (data && Array.isArray(data.batches)) {
        setBatches(data.batches.filter((b: WoodBatch) => b.volume > 0));
      } else {
        console.error("Expected array but got:", data);
        setBatches([]);
        setError("Failed to load wood batches");
      }
    } catch (error) {
      console.error("Failed to fetch batches:", error);
      setError("Failed to load wood batches");
      setBatches([]);
    }
  };

  // Fetch usage logs
  const fetchLogs = async () => {
    try {
      const response = await fetch('/api/usage');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched logs:", data);
      
      // Fix: Check if data is an array
      if (Array.isArray(data)) {
        setLogs(data);
      } else if (data && Array.isArray(data.logs)) {
        setLogs(data.logs);
      } else if (data && Array.isArray(data.data)) {
        setLogs(data.data);
      } else {
        console.error("Expected array but got:", data);
        setLogs([]);
        setError("Failed to load usage logs");
      }
    } catch (error) {
      console.error("Failed to fetch logs:", error);
      setError("Failed to load usage logs");
      setLogs([]);
    }
  };

  // Fetch all data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchBatches(), fetchLogs()]);
      setLoading(false);
    };
    
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading usage data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">Wood Usage & Inventory</h1>
      <p className="text-gray-600 mb-8">Track wood consumption and manage inventory levels</p>
      
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <p className="font-medium">⚠️ Error</p>
          <p className="text-sm">{error}</p>
        </div>
      )}
      
      {/* Available Wood Batches Section */}
      <div className="mb-10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Available Wood Batches</h2>
          <span className="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-sm">
            {Array.isArray(batches) ? batches.length : 0} batches
          </span>
        </div>
        
        {Array.isArray(batches) && batches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {batches.map((batch) => (
              <div key={batch.id} className="bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow p-5">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold text-gray-800">{batch.woodType}</h3>
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-xs font-medium">
                    Available
                  </span>
                </div>
                <div className="space-y-2">
                  <p className="text-gray-600">
                    <span className="font-medium">Volume:</span> {batch.volume} units
                  </p>
                  {batch.location && (
                    <p className="text-gray-600">
                      <span className="font-medium">Location:</span> {batch.location}
                    </p>
                  )}
                  {batch.status && (
                    <p className="text-gray-600">
                      <span className="font-medium">Status:</span> {batch.status}
                    </p>
                  )}
                  {batch.createdAt && (
                    <p className="text-gray-500 text-sm">
                      Added: {new Date(batch.createdAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg text-center py-12">
            <p className="text-gray-500 text-lg">No wood batches available</p>
            <p className="text-gray-400 text-sm mt-1">Add wood inventory to see available batches</p>
          </div>
        )}
      </div>
      
      {/* Recent Usage Logs Section */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Recent Usage Logs</h2>
          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
            {Array.isArray(logs) ? logs.length : 0} records
          </span>
        </div>
        
        {Array.isArray(logs) && logs.length > 0 ? (
          <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
            <div className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900">{log.action || 'Usage'}</span>
                        <span className="text-sm text-gray-500">•</span>
                        <span className="text-sm text-gray-600">{log.woodType}</span>
                      </div>
                      <p className="text-gray-700">
                        <span className="font-medium">{log.quantity}</span> units consumed
                      </p>
                      {log.notes && (
                        <p className="text-sm text-gray-500 mt-1">📝 {log.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">
                        {log.timestamp ? new Date(log.timestamp).toLocaleString() : 'Unknown date'}
                      </p>
                      {log.user && (
                        <p className="text-xs text-gray-400 mt-1">by {log.user}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-gray-50 border border-gray-200 rounded-lg text-center py-12">
            <p className="text-gray-500 text-lg">No usage logs available</p>
            <p className="text-gray-400 text-sm mt-1">Usage records will appear here when wood is consumed</p>
          </div>
        )}
      </div>
      
      {/* Quick Stats Footer */}
      <div className="mt-10 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-orange-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-orange-600">
              {Array.isArray(batches) ? batches.reduce((sum, b) => sum + b.volume, 0) : 0}
            </p>
            <p className="text-sm text-gray-600">Total Units Available</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">
              {Array.isArray(batches) ? batches.length : 0}
            </p>
            <p className="text-sm text-gray-600">Active Batches</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-green-600">
              {Array.isArray(logs) ? logs.length : 0}
            </p>
            <p className="text-sm text-gray-600">Total Usage Records</p>
          </div>
        </div>
      </div>
    </div>
  );
}