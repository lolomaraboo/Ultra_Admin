"use client";

import React from "react";

export default function DashboardPage() {
  return (
    <div>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Monitor and manage all your services from one place
        </p>
      </div>

      {/* Placeholder Grid for Container Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Empty State */}
        <div className="col-span-full flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800">
          <div className="text-center">
            {/* Loading Icon */}
            <svg
              className="mx-auto h-12 w-12 animate-pulse text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
              />
            </svg>
            <p className="mt-4 text-lg font-medium text-gray-600 dark:text-gray-300">
              Connecting to monitoring service...
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Container data will appear here when the WebSocket connection is established
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
