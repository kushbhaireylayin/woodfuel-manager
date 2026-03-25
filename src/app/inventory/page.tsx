'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface WoodBatch {
  id: number;
  batchCode: string;
  woodType: string;
  volume: number;
  location: string;
  status: 'available' | 'reserved' | 'collected';
  lastScanned?: string;
}

export default function InventoryPage() {
  const [woodBatches, setWoodBatches] = useState<WoodBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingBatch, setEditingBatch] = useState<WoodBatch | null>(null);

  // Fetch wood batches
  const fetchBatches = async () => {
    try {
      const response = await fetch('/api/wood');
      const data = await response.json();
      
      if (Array.isArray(data)) {
        const formattedBatches = data.map((batch: any, index: number) => ({
          id: parseInt(batch.id) || Date.now() + index,
          batchCode: `WD-${String(index + 1).padStart(3, '0')}`,
          woodType: batch.woodType,
          volume: batch.volume,
          location: batch.location,
          status: batch.status === 'ready' ? 'available' : 
                  batch.status === 'seasoning' ? 'available' : 
                  batch.status === 'growing' ? 'available' : 'available',
          lastScanned: batch.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0]
        }));
        setWoodBatches(formattedBatches);
      }
    } catch (error) {
      console.error('Error fetching batches:', error);
      setWoodBatches([
        { id: 1, batchCode: 'WD-001', woodType: 'Oak', volume: 50, location: 'Yard A', status: 'available', lastScanned: '2024-03-20' },
        { id: 2, batchCode: 'WD-002', woodType: 'Pine', volume: 30, location: 'Yard B', status: 'available', lastScanned: '2024-03-18' },
        { id: 3, batchCode: 'WD-003', woodType: 'LOG', volume: 99, location: 'Drone Survey', status: 'available', lastScanned: '2024-03-25' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // Stats
  const totalVolume = woodBatches.reduce((sum, b) => sum + b.volume, 0);
  const totalBatches = woodBatches.length;
  const readyForCollection = woodBatches.filter(b => b.status === 'available').reduce((sum, b) => sum + b.volume, 0);
  const lowStock = woodBatches.filter(b => b.volume < 10).length;

  // Filter batches
  const filteredBatches = woodBatches.filter(batch => {
    const matchesSearch = batch.woodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          batch.batchCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          batch.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || batch.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Delete batch
  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this batch?')) {
      try {
        await fetch(`/api/wood/${id}`, { method: 'DELETE' });
        fetchBatches();
      } catch (error) {
        console.error('Error deleting batch:', error);
        alert('Failed to delete batch');
      }
    }
  };

  // Update batch
  const handleUpdate = async () => {
    if (!editingBatch) return;
    
    try {
      const response = await fetch(`/api/wood/${editingBatch.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          woodType: editingBatch.woodType,
          volume: editingBatch.volume,
          location: editingBatch.location,
          status: 'available'
        }),
      });
      
      if (response.ok) {
        fetchBatches();
        setEditingBatch(null);
      }
    } catch (error) {
      console.error('Error updating batch:', error);
      alert('Failed to update batch');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center animate-pulse">
          <div className="text-4xl mb-4">🪵</div>
          <p className="text-gray-500">Loading inventory...</p>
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
        {/* Header Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Wood Inventory</h2>
          <p className="text-gray-500 mt-1">Manage and track all wood batches in your yard</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Volume</p>
                <p className="text-2xl font-bold text-gray-900">{totalVolume}</p>
                <p className="text-xs text-gray-400">units</p>
              </div>
              <span className="text-2xl">📊</span>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Batches</p>
                <p className="text-2xl font-bold text-gray-900">{totalBatches}</p>
                <p className="text-xs text-gray-400">active batches</p>
              </div>
              <span className="text-2xl">📦</span>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Ready for Collection</p>
                <p className="text-2xl font-bold text-green-600">{readyForCollection}</p>
                <p className="text-xs text-gray-400">dry & cracked</p>
              </div>
              <span className="text-2xl">✅</span>
            </div>
          </div>
          
          <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Low Stock</p>
                <p className={`text-2xl font-bold ${lowStock > 0 ? 'text-red-600' : 'text-gray-900'}`}>{lowStock}</p>
                <p className="text-xs text-gray-400">below 10 units</p>
              </div>
              <span className="text-2xl">{lowStock > 0 ? '⚠️' : '✅'}</span>
            </div>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search by wood type, batch code, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent bg-white"
            />
          </div>
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white"
            >
              <option value="all">All Status</option>
              <option value="available">Available</option>
              <option value="reserved">Reserved</option>
              <option value="collected">Collected</option>
            </select>
          </div>
        </div>

        {/* Wood Batches List */}
        <div className="space-y-3 mb-8">
          {filteredBatches.map((batch, index) => (
            <div
              key={batch.id}
              className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 animate-fadeIn"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-center justify-between flex-wrap gap-4">
                {/* Left Section */}
                <div className="flex items-center gap-4">
                  <div className="text-3xl">🪵</div>
                  <div>
                    <p className="font-semibold text-gray-900">{batch.woodType}</p>
                    <p className="text-xs text-gray-500">{batch.batchCode} • {batch.location}</p>
                  </div>
                </div>

                {/* Center Section */}
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{batch.volume} units</p>
                  </div>
                  <div className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
                    {batch.status}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingBatch(batch)}
                    className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(batch.id)}
                    className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredBatches.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🪵</div>
            <p className="text-gray-500">No wood batches found</p>
            <Link href="/dashboard" className="inline-block mt-4 text-orange-600 hover:text-orange-700">
              Add your first batch →
            </Link>
          </div>
        )}

        {/* Drone Banner */}
        <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl p-6 border border-orange-100">
          <div className="flex items-start justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🚁</div>
              <div>
                <h3 className="font-semibold text-gray-900">Need to inspect wood quality?</h3>
                <p className="text-sm text-gray-600">Schedule a drone flight to automatically detect dry, cracked wood ready for collection.</p>
              </div>
            </div>
            <Link
              href="/drone"
              className="px-4 py-2 bg-orange-500 text-white text-sm font-medium rounded-lg hover:bg-orange-600 transition-all hover:shadow-md"
            >
              Launch Drone Scan →
            </Link>
          </div>
        </div>
      </main>

      {/* Edit Modal */}
      {editingBatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
          <div className="bg-white rounded-xl w-full max-w-md mx-4 transform animate-slideUp">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-900">Edit Wood Batch</h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wood Type</label>
                <input
                  type="text"
                  value={editingBatch.woodType}
                  onChange={(e) => setEditingBatch({ ...editingBatch, woodType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Volume (units)</label>
                <input
                  type="number"
                  value={editingBatch.volume}
                  onChange={(e) => setEditingBatch({ ...editingBatch, volume: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={editingBatch.location}
                  onChange={(e) => setEditingBatch({ ...editingBatch, location: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={editingBatch.status}
                  onChange={(e) => setEditingBatch({ ...editingBatch, status: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="available">Available</option>
                  <option value="reserved">Reserved</option>
                  <option value="collected">Collected</option>
                </select>
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end space-x-3">
              <button
                onClick={() => setEditingBatch(null)}
                className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 rounded-lg"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
}