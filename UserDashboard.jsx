import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

function UserDashboard() {
  const { user, logout } = useAuth();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchStores();
  }, [search]);

  const fetchStores = async () => {
    try {
      const params = {};
      if (search) params.search = search;
      
      const response = await axios.get('/api/stores', { params });
      setStores(response.data);
    } catch (error) {
      console.error('Failed to fetch stores');
    }
  };

  const submitRating = async (storeId, rating) => {
    try {
      await axios.post('/api/ratings', { store_id: storeId, rating });
      fetchStores();
    } catch (error) {
      console.error('Failed to submit rating');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">User Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span>Welcome, {user?.name}</span>
              <Link
                to="/change-password"
                className="text-indigo-600 hover:text-indigo-500"
              >
                Change Password
              </Link>
              <button
                onClick={logout}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search stores by name or address..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            <ul className="divide-y divide-gray-200">
              {stores.map((store) => (
                <li key={store.id}>
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-lg font-medium text-gray-900">
                              {store.name}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {store.address}
                            </div>
                            <div className="mt-2">
                              <span className="text-sm font-medium text-gray-900">
                                Overall Rating: {parseFloat(store.average_rating || 0).toFixed(1)}
                              </span>
                              {store.user_rating && (
                                <span className="ml-4 text-sm text-gray-500">
                                  Your Rating: {store.user_rating}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex flex-col items-end space-y-2">
                            <div className="flex space-x-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() => submitRating(store.id, star)}
                                  className={`px-2 py-1 text-sm rounded ${
                                    store.user_rating === star
                                      ? 'bg-indigo-600 text-white'
                                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                  }`}
                                >
                                  {star}
                                </button>
                              ))}
                            </div>
                            {store.user_rating && (
                              <button
                                onClick={() => submitRating(store.id, 0)}
                                className="text-sm text-red-600 hover:text-red-500"
                              >
                                Remove Rating
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;