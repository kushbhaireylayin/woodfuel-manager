'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface WoodBatch {
  id: number;
  name: string;
  location: string;
  status: 'ready' | 'seasoning' | 'growing' | 'collected';
  quantity: number;
  moisture?: number;
  lastScanned?: string;
}

export default function DashboardPage() {
  const [woodBatches, setWoodBatches] = useState<WoodBatch[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newBatch, setNewBatch] = useState({ name: '', location: '', quantity: 50, status: 'seasoning' as const });

  // Fetch wood batches from API
  const fetchBatches = async () => {
    try {
      const response = await fetch('/api/wood');
      const data = await response.json();
      
      if (Array.isArray(data)) {
        const formattedBatches = data.map((batch: any) => ({
          id: parseInt(batch.id) || Date.now(),
          name: batch.woodType,
          location: batch.location,
          status: batch.status as any,
          quantity: batch.volume,
          moisture: batch.moisture || (batch.status === 'ready' ? 12 : batch.status === 'seasoning' ? 28 : 42),
          lastScanned: batch.lastScanned || batch.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0]
        }));
        setWoodBatches(formattedBatches);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
      setWoodBatches([
        { id: 1, name: 'Oak', location: 'Yard A', status: 'ready', quantity: 50, moisture: 12, lastScanned: '2024-03-20' },
        { id: 2, name: 'Pine', location: 'Yard B', status: 'seasoning', quantity: 30, moisture: 28, lastScanned: '2024-03-18' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // Stats calculations
  const totalInventory = woodBatches.reduce((sum, b) => sum + b.quantity, 0);

  // Add wood batch
  const handleAddBatch = async () => {
    if (!newBatch.name || !newBatch.location) {
      alert('Please fill all fields');
      return;
    }
    
    try {
      const response = await fetch('/api/wood', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          woodType: newBatch.name,
          volume: newBatch.quantity,
          location: newBatch.location,
          status: newBatch.status,
          moisture: newBatch.status === 'ready' ? 12 : newBatch.status === 'seasoning' ? 28 : 42
        }),
      });

      if (response.ok) {
        alert('Wood batch added successfully!');
        setShowAddModal(false);
        setNewBatch({ name: '', location: '', quantity: 50, status: 'seasoning' });
        fetchBatches();
      } else {
        throw new Error('Failed to add wood');
      }
    } catch (error) {
      console.error('Error adding wood:', error);
      alert('Error adding wood. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🪵</span>
              <h1 className="text-xl font-semibold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                WoodFuel Manager
              </h1>
            </div>
            <nav className="flex space-x-6">
              <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">
                Dashboard
              </Link>
              <Link href="/drone" className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">
                🚁 Drone
              </Link>
              <Link href="/usage" className="text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium">
                📊 Usage
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8 animate-fadeIn">
          <h2 className="text-3xl font-bold text-gray-900">Dashboard</h2>
          <p className="text-gray-500 mt-1">Welcome back! Here's what's happening with your wood inventory today.</p>
        </div>

        {/* Single Stats Card - Total Wood Inventory */}
        <div className="mb-8">
          <div className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-all duration-300 hover:scale-105 cursor-pointer border border-gray-100 max-w-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Total Wood Inventory</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{totalInventory}</p>
                <p className="text-xs text-gray-400 mt-1">units available</p>
              </div>
              <div className="text-3xl">🪵</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group"
            >
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">➕</div>
              <p className="text-sm font-medium text-gray-700">Add Wood</p>
              <p className="text-xs text-gray-400">new batch</p>
            </button>
            
            <Link href="/inventory" className="bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-lg transition-all duration-300 hover:scale-105 group block">
              <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">📊</div>
              <p className="text-sm font-medium text-gray-700">View Inventory</p>
              <p className="text-xs text-gray-400">details</p>
            </Link>
          </div>
        </div>
      </main>

      {/* Add Wood Batch Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl w-full max-w-md mx-4 transform animate-slideUp">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Add New Wood Batch</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wood Type</label>
                <input
                  type="text"
                  value={newBatch.name}
                  onChange={(e) => setNewBatch({ ...newBatch, name: e.target.value })}
                  placeholder="e.g., Oak, Pine, Birch"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={newBatch.location}
                  onChange={(e) => setNewBatch({ ...newBatch, location: e.target.value })}
                  placeholder="e.g., Yard A, North Section"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Volume (units)</label>
                <input
                  type="number"
                  value={newBatch.quantity}
                  onChange={(e) => setNewBatch({ ...newBatch, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={newBatch.status}
                  onChange={(e) => setNewBatch({ ...newBatch, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="growing">🌱 Growing</option>
                  <option value="seasoning">🔄 Seasoning</option>
                  <option value="ready">✅ Ready</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddBatch}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors"
              >
                Add Batch
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}