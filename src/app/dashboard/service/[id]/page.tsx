"use client";

import { use } from "react";
import ServiceDetail from "@/components/dashboard/ServiceDetail";
import { useDockerMetrics } from "@/hooks/useDockerMetrics";

interface ServicePageProps {
  params: Promise<{ id: string }>;
}

export default function ServicePage({ params }: ServicePageProps) {
  const resolvedParams = use(params);
  const { containers, stats, sendAction, actionLoading, connected, error, getHistory, metricsHistory } = useDockerMetrics();

  // Find the container by ID
  const container = containers.find(c => c.id === resolvedParams.id);
  const containerStats = container ? stats.get(container.id) : undefined;
  const containerActionLoading = container ? actionLoading[container.id] : null;
  const containerHistory = container ? metricsHistory.get(container.id) : undefined;

  if (error && containers.length === 0) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-lg bg-red-50 p-6 text-center dark:bg-red-900/20">
          <h2 className="mb-2 text-xl font-semibold text-red-800 dark:text-red-400">
            Docker Service Error
          </h2>
          <p className="text-red-600 dark:text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  if (!connected) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="text-gray-600 dark:text-gray-400">Connecting to monitoring service...</p>
        </div>
      </div>
    );
  }

  if (!container) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="rounded-lg bg-yellow-50 p-6 text-center dark:bg-yellow-900/20">
          <h2 className="mb-2 text-xl font-semibold text-yellow-800 dark:text-yellow-400">
            Container Not Found
          </h2>
          <p className="text-yellow-600 dark:text-yellow-300">
            Container with ID {resolvedParams.id} not found.
          </p>
        </div>
      </div>
    );
  }

  return (
    <ServiceDetail
      container={container}
      stats={containerStats}
      sendAction={sendAction}
      actionLoading={containerActionLoading}
      getHistory={getHistory}
      metricsHistory={containerHistory}
    />
  );
}
