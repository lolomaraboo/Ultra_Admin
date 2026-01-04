"use client";

import React, { useEffect, useState } from "react";
import { PlayIcon, StopIcon, ArrowPathIcon } from "@heroicons/react/24/solid";
import LogStream from "./LogStream";
import MetricsChart from "./MetricsChart";
import type { ContainerInfo, ContainerStats, MetricsDataPoint } from "@/lib/docker-service";

interface ServiceDetailProps {
  container: ContainerInfo;
  stats?: ContainerStats;
  sendAction: (action: 'start' | 'stop' | 'restart', containerId: string) => void;
  actionLoading: 'start' | 'stop' | 'restart' | null;
  getHistory: (containerId: string) => void;
  metricsHistory?: MetricsDataPoint[];
}

export default function ServiceDetail({
  container,
  stats,
  sendAction,
  actionLoading,
  getHistory,
  metricsHistory,
}: ServiceDetailProps) {
  // Chart data state
  const [chartData, setChartData] = useState<Array<{ timestamp: number; cpu: number; memoryPercent: number }>>([]);

  // Load historical data on mount
  useEffect(() => {
    getHistory(container.id);
  }, [container.id, getHistory]);

  // Update chart data when history arrives
  useEffect(() => {
    if (metricsHistory && metricsHistory.length > 0) {
      const formattedData = metricsHistory.map(point => ({
        timestamp: point.timestamp,
        cpu: point.cpu,
        memoryPercent: point.memory.limit > 0
          ? (point.memory.used / point.memory.limit) * 100
          : 0,
      }));
      setChartData(formattedData);
    }
  }, [metricsHistory]);

  // Append new data point when stats update
  useEffect(() => {
    if (stats && container.state.toLowerCase() === 'running') {
      const newPoint = {
        timestamp: Date.now(),
        cpu: stats.cpuPercent,
        memoryPercent: stats.memoryLimit > 0
          ? (stats.memoryUsage / stats.memoryLimit) * 100
          : 0,
      };

      setChartData(prev => {
        const updated = [...prev, newPoint];
        // Keep last 300 points
        if (updated.length > 300) {
          updated.shift();
        }
        return updated;
      });
    }
  }, [stats, container.state]);

  // Action handler
  const handleAction = (action: 'start' | 'stop' | 'restart') => {
    sendAction(action, container.id);
  };

  // Check if any action is loading
  const isLoading = actionLoading !== null;

  // Calculate uptime from created timestamp
  const getUptime = (created: number): string => {
    const now = Math.floor(Date.now() / 1000);
    const seconds = now - created;

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  // Determine status color
  const getStatusColor = (state: string): string => {
    switch (state.toLowerCase()) {
      case "running":
        return "bg-green-500";
      case "exited":
      case "stopped":
        return "bg-red-500";
      case "paused":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  // Format bytes to MB/GB
  const formatBytes = (bytes: number): { value: string; unit: string } => {
    const mb = bytes / 1024 / 1024;
    const gb = mb / 1024;

    if (gb >= 1) {
      return { value: gb.toFixed(2), unit: "GB" };
    }
    return { value: mb.toFixed(1), unit: "MB" };
  };

  // Get CPU color based on percentage
  const getCpuColor = (percent: number): string => {
    if (percent >= 80) return "text-red-600 dark:text-red-400";
    if (percent >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-green-600 dark:text-green-400";
  };

  // Get memory color based on percentage
  const getMemoryColor = (percent: number): string => {
    if (percent >= 80) return "text-red-600 dark:text-red-400";
    if (percent >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-green-600 dark:text-green-400";
  };

  // Calculate memory percentage
  const memoryPercent = stats
    ? (stats.memoryUsage / stats.memoryLimit) * 100
    : 0;

  // Format timestamp
  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleString();
  };

  const memUsage = stats ? formatBytes(stats.memoryUsage) : null;
  const memLimit = stats ? formatBytes(stats.memoryLimit) : null;

  return (
    <div className="space-y-6 p-6">
      {/* Header Section */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {container.name}
            </h1>
            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              {container.image}
            </p>
          </div>
          <div className="ml-4 flex items-center gap-3">
            <span
              className={`h-4 w-4 rounded-full ${getStatusColor(container.state)}`}
              title={container.state}
            ></span>
            <span className="text-lg font-semibold capitalize text-gray-900 dark:text-white">
              {container.state}
            </span>
          </div>
        </div>

        {/* Control Buttons */}
        <div className="mt-6 flex gap-3 border-t border-gray-200 pt-6 dark:border-gray-700">
          {/* Start Button */}
          <button
            onClick={() => handleAction('start')}
            disabled={isLoading || container.state.toLowerCase() === 'running'}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors ${
              isLoading || container.state.toLowerCase() === 'running'
                ? 'cursor-not-allowed bg-emerald-300 opacity-50 dark:bg-emerald-800'
                : 'bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700'
            }`}
          >
            {actionLoading === 'start' ? (
              <>
                <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Starting...</span>
              </>
            ) : (
              <>
                <PlayIcon className="h-5 w-5" />
                <span>Start</span>
              </>
            )}
          </button>

          {/* Stop Button */}
          <button
            onClick={() => handleAction('stop')}
            disabled={isLoading || container.state.toLowerCase() !== 'running'}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors ${
              isLoading || container.state.toLowerCase() !== 'running'
                ? 'cursor-not-allowed bg-red-300 opacity-50 dark:bg-red-800'
                : 'bg-red-500 hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700'
            }`}
          >
            {actionLoading === 'stop' ? (
              <>
                <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Stopping...</span>
              </>
            ) : (
              <>
                <StopIcon className="h-5 w-5" />
                <span>Stop</span>
              </>
            )}
          </button>

          {/* Restart Button */}
          <button
            onClick={() => handleAction('restart')}
            disabled={isLoading || container.state.toLowerCase() !== 'running'}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-white transition-colors ${
              isLoading || container.state.toLowerCase() !== 'running'
                ? 'cursor-not-allowed bg-blue-300 opacity-50 dark:bg-blue-800'
                : 'bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700'
            }`}
          >
            {actionLoading === 'restart' ? (
              <>
                <svg className="h-5 w-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Restarting...</span>
              </>
            ) : (
              <>
                <ArrowPathIcon className="h-5 w-5" />
                <span>Restart</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Metrics and Configuration Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Metrics Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Metrics
          </h2>

          {stats && container.state.toLowerCase() === "running" ? (
            <div className="space-y-6">
              {/* CPU Usage */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    CPU Usage
                  </span>
                  <span className={`text-lg font-bold ${getCpuColor(stats.cpuPercent)}`}>
                    {stats.cpuPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-full transition-all duration-300 ${
                      stats.cpuPercent >= 80
                        ? "bg-red-500"
                        : stats.cpuPercent >= 50
                          ? "bg-yellow-500"
                          : "bg-green-500"
                    }`}
                    style={{ width: `${Math.min(stats.cpuPercent, 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Memory Usage */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Memory Usage
                  </span>
                  <span className={`text-lg font-bold ${getMemoryColor(memoryPercent)}`}>
                    {memUsage && memLimit && (
                      <>
                        {memUsage.value} {memUsage.unit} / {memLimit.value} {memLimit.unit}
                      </>
                    )}
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-full transition-all duration-300 ${
                      memoryPercent >= 80
                        ? "bg-red-500"
                        : memoryPercent >= 50
                          ? "bg-yellow-500"
                          : "bg-green-500"
                    }`}
                    style={{ width: `${Math.min(memoryPercent, 100)}%` }}
                  ></div>
                </div>
                <div className="mt-1 text-right text-xs text-gray-500 dark:text-gray-400">
                  {memoryPercent.toFixed(1)}%
                </div>
              </div>

              {/* Uptime */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Uptime
                  </span>
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">
                    {getUptime(container.created)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">
              <p>Container is not running. No metrics available.</p>
            </div>
          )}
        </div>

        {/* Configuration Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Configuration
          </h2>

          <div className="space-y-4">
            {/* Container ID */}
            <div>
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Container ID
              </span>
              <p className="break-all font-mono text-sm text-gray-900 dark:text-white">
                {container.id}
              </p>
            </div>

            {/* Image */}
            <div>
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Image
              </span>
              <p className="text-sm text-gray-900 dark:text-white">
                {container.image}
              </p>
            </div>

            {/* Created */}
            <div>
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Created
              </span>
              <p className="text-sm text-gray-900 dark:text-white">
                {formatTimestamp(container.created)}
              </p>
            </div>

            {/* Status */}
            <div>
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Status
              </span>
              <p className="text-sm text-gray-900 dark:text-white">
                {container.status}
              </p>
            </div>

            {/* Ports */}
            <div>
              <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Port Mappings
              </span>
              {container.ports.length > 0 ? (
                <div className="space-y-1">
                  {container.ports.map((port, index) => (
                    <p key={index} className="font-mono text-sm text-gray-900 dark:text-white">
                      {port.PrivatePort}
                      {port.PublicPort ? `:${port.PublicPort}` : ''}/{port.Type}
                    </p>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No exposed ports
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Metrics Chart Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:col-span-2">
          <MetricsChart
            data={chartData}
            title="Metrics Over Time (Last 10 Minutes)"
          />
        </div>

        {/* Logs Section */}
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-800 lg:col-span-2">
          <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
            Logs
          </h2>
          <LogStream containerId={container.id} />
        </div>
      </div>
    </div>
  );
}
