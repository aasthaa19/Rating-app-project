import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Link } from "react-router-dom";
import axios from "axios";

function StoreOwnerDashboard() {
  const { user, logout } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get("/api/store-owner/dashboard");
      setDashboardData(response.data);
    } catch (error) {
      console.error("Failed to fetch dashboard data");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <nav className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Store Owner Dashboard</h1>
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
          {dashboardData && (
            <div className="space-y-6">
              <div className="bg-white overflow-hidden shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Store Statistics
                  </h3>
                  <div className="mt-5">
                    <div className="text-3xl font-semibold text-gray-900">
                      Average Rating:{" "}
                      {parseFloat(dashboardData.averageRating).toFixed(1)}
                    </div>
                    <div className="mt-2 text-sm text-gray-500">
                      Based on {dashboardData.ratings.length} ratings
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white shadow overflow-hidden sm:rounded-md">
                <div className="px-4 py-5 sm:px-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    Recent Ratings
                  </h3>
                </div>
                <ul className="divide-y divide-gray-200">
                  {dashboardData.ratings.map((rating) => (
                    <li key={rating.created_at}>
                      <div className="px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {rating.name}
                              </div>
                              <div className="text-sm text-gray-500">
                                {rating.email}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                            <span className="text-lg font-semibold text-gray-900">
                              {rating.rating} ★
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(rating.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StoreOwnerDashboard;