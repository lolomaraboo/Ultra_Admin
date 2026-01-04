"use client";

import React from "react";
import { Toaster } from "react-hot-toast";
import { useDockerMetrics } from "@/hooks/useDockerMetrics";
import ContainerCard from "@/components/dashboard/ContainerCard";

export default function DashboardPage() {
  const { containers, stats, connected, error, sendAction, actionLoading } = useDockerMetrics();

  return (
    <div>
      {/* Toast Notifications */}
      <Toaster position="top-right" />

      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Dashboard Overview
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Monitor and manage all your services from one place
        </p>
      </div>

      {/* Connection Status Banner */}
      <div className="mb-6">
        {connected && !error && (
          <div className="flex items-center rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-900/30">
            <div className="flex h-2 w-2 items-center justify-center">
              <span className="absolute h-2 w-2 animate-ping rounded-full bg-green-400 opacity-75"></span>
              <span className="relative h-2 w-2 rounded-full bg-green-500"></span>
            </div>
            <span className="ml-3 text-sm font-medium text-green-800 dark:text-green-200">
              Connected to monitoring service
            </span>
          </div>
        )}

        {!connected && !error && (
          <div className="flex items-center rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-800 dark:bg-yellow-900/30">
            <svg
              className="h-5 w-5 animate-spin text-yellow-600 dark:text-yellow-400"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            <span className="ml-3 text-sm font-medium text-yellow-800 dark:text-yellow-200">
              Connecting to monitoring service...
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-900/30">
            <svg
              className="h-5 w-5 text-red-600 dark:text-red-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span className="ml-3 text-sm font-medium text-red-800 dark:text-red-200">
              Unable to connect to monitoring service
            </span>
            {error !== "Connection error" && (
              <span className="ml-2 text-sm text-red-600 dark:text-red-300">
                - {error}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Container Cards Grid */}
      {connected && containers.length > 0 && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {containers.map((container) => (
            <ContainerCard
              key={container.id}
              container={container}
              stats={stats.get(container.id)}
              sendAction={sendAction}
              actionLoading={actionLoading[container.id] || null}
            />
          ))}
        </div>
      )}

      {/* Empty State - No Containers */}
      {connected && containers.length === 0 && (
        <div className="flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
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
              No containers running
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Docker containers will appear here when they are started
            </p>
          </div>
        </div>
      )}

      {/* Loading State - Not Connected Yet */}
      {!connected && !error && (
        <div className="flex min-h-[400px] items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-white dark:border-gray-700 dark:bg-gray-800">
          <div className="text-center">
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
      )}
    </div>
  );
}
