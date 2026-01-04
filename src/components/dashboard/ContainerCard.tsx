"use client";

import React from "react";
import type { ContainerInfo, ContainerStats } from "@/lib/docker-service";

interface ContainerCardProps {
  container: ContainerInfo;
  stats?: ContainerStats;
}

export default function ContainerCard({
  container,
  stats,
}: ContainerCardProps) {
  // Calculate uptime from created timestamp
  const getUptime = (created: number): string => {
    const now = Math.floor(Date.now() / 1000);
    const seconds = now - created;

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (days > 0) return `${days}d ${hours}h`;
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

  // Format bytes to MB
  const formatBytes = (bytes: number): string => {
    return (bytes / 1024 / 1024).toFixed(1);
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

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
      {/* Header with name and status */}
      <div className="mb-4 flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {container.name}
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            {container.image}
          </p>
        </div>
        <div className="ml-4 flex items-center">
          <span
            className={`h-3 w-3 rounded-full ${getStatusColor(container.state)} transition-colors`}
            title={container.state}
          ></span>
        </div>
      </div>

      {/* Status and Uptime */}
      <div className="mb-4 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Status
          </span>
          <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
            {container.status}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Uptime
          </span>
          <p className="mt-1 text-sm font-medium text-gray-900 dark:text-white">
            {getUptime(container.created)}
          </p>
        </div>
      </div>

      {/* Metrics - CPU and Memory */}
      {stats && container.state.toLowerCase() === "running" && (
        <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
          {/* CPU Usage */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                CPU
              </span>
              <span
                className={`text-sm font-semibold transition-colors ${getCpuColor(stats.cpuPercent)}`}
              >
                {stats.cpuPercent.toFixed(1)}%
              </span>
            </div>
            {/* CPU Progress Bar */}
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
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
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Memory
              </span>
              <span
                className={`text-sm font-semibold transition-colors ${getMemoryColor(memoryPercent)}`}
              >
                {formatBytes(stats.memoryUsage)} / {formatBytes(stats.memoryLimit)} MB
                <span className="ml-2 text-xs">({memoryPercent.toFixed(1)}%)</span>
              </span>
            </div>
            {/* Memory Progress Bar */}
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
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
          </div>
        </div>
      )}

      {/* No metrics for non-running containers */}
      {container.state.toLowerCase() !== "running" && (
        <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Container is not running
          </p>
        </div>
      )}
    </div>
  );
}
