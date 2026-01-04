"use client";

import { useEffect, useState, useRef } from "react";
import toast from "react-hot-toast";
import type { ContainerInfo, ContainerStats, MetricsDataPoint } from "@/lib/docker-service";

interface WebSocketMessage {
  type: "metrics" | "error" | "action-result" | "metrics-history";
  data?: {
    containers: ContainerInfo[];
    stats: (ContainerStats | null)[];
  };
  message?: string;
  result?: {
    success: boolean;
    message: string;
    containerId?: string;
    timestamp: Date;
  };
  containerId?: string;
  history?: MetricsDataPoint[];
}

interface UseDockerMetricsReturn {
  containers: ContainerInfo[];
  stats: Map<string, ContainerStats>;
  connected: boolean;
  error: string | null;
  sendAction: (action: 'start' | 'stop' | 'restart', containerId: string) => void;
  actionLoading: Record<string, 'start' | 'stop' | 'restart' | null>;
  getHistory: (containerId: string) => void;
  metricsHistory: Map<string, MetricsDataPoint[]>;
}

const WS_URL = "ws://localhost:8080";
const MAX_RECONNECT_DELAY = 10000; // 10 seconds max
const INITIAL_RECONNECT_DELAY = 1000; // 1 second initial

export function useDockerMetrics(): UseDockerMetricsReturn {
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [stats, setStats] = useState<Map<string, ContainerStats>>(new Map());
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<Record<string, 'start' | 'stop' | 'restart' | null>>({});
  const [metricsHistory, setMetricsHistory] = useState<Map<string, MetricsDataPoint[]>>(new Map());

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectDelayRef = useRef(INITIAL_RECONNECT_DELAY);
  const mountedRef = useRef(true);

  const connect = () => {
    if (!mountedRef.current) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mountedRef.current) return;
        console.log("WebSocket connected");
        setConnected(true);
        setError(null);
        reconnectDelayRef.current = INITIAL_RECONNECT_DELAY; // Reset delay on successful connection
      };

      ws.onmessage = (event) => {
        if (!mountedRef.current) return;

        try {
          const message: WebSocketMessage = JSON.parse(event.data);

          if (message.type === "metrics" && message.data) {
            const { containers: containerList, stats: statsList } = message.data;

            // Update containers
            setContainers(containerList);

            // Build stats map from array
            const statsMap = new Map<string, ContainerStats>();
            containerList.forEach((container, index) => {
              const containerStats = statsList[index];
              if (containerStats) {
                statsMap.set(container.id, containerStats);
              }
            });
            setStats(statsMap);
          } else if (message.type === "error") {
            console.warn("WebSocket error message:", message.message);
            setError(message.message || "Unknown error");
            // Don't set containers to empty - keep last known state
          } else if (message.type === "action-result" && message.result) {
            // Handle action result - clear loading state and show toast
            const { success, message: resultMessage, containerId } = message.result;

            // Clear loading state for this container
            if (containerId) {
              setActionLoading(prev => ({ ...prev, [containerId]: null }));
            }

            // Show toast notification
            if (success) {
              toast.success(resultMessage);
            } else {
              toast.error(resultMessage);
            }
          } else if (message.type === "metrics-history" && message.history && message.containerId) {
            // Handle historical metrics
            setMetricsHistory(prev => {
              const newMap = new Map(prev);
              newMap.set(message.containerId!, message.history!);
              return newMap;
            });
          }
        } catch (parseError) {
          console.warn("Failed to parse WebSocket message:", parseError);
          // Don't crash - just log warning and continue
        }
      };

      ws.onerror = (event) => {
        console.error("WebSocket error:", event);
        setError("Connection error");
      };

      ws.onclose = () => {
        if (!mountedRef.current) return;

        console.log("WebSocket disconnected");
        setConnected(false);
        wsRef.current = null;

        // Attempt reconnection with exponential backoff
        if (reconnectTimeoutRef.current) {
          clearTimeout(reconnectTimeoutRef.current);
        }

        reconnectTimeoutRef.current = setTimeout(() => {
          if (!mountedRef.current) return;

          console.log(
            `Reconnecting in ${reconnectDelayRef.current}ms...`
          );
          connect();

          // Increase delay for next reconnect (exponential backoff)
          reconnectDelayRef.current = Math.min(
            reconnectDelayRef.current * 2,
            MAX_RECONNECT_DELAY
          );
        }, reconnectDelayRef.current);
      };
    } catch (err) {
      console.error("Failed to create WebSocket:", err);
      setError("Failed to connect to monitoring service");
      setConnected(false);

      // Retry connection
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }

      reconnectTimeoutRef.current = setTimeout(() => {
        if (!mountedRef.current) return;
        connect();
        reconnectDelayRef.current = Math.min(
          reconnectDelayRef.current * 2,
          MAX_RECONNECT_DELAY
        );
      }, reconnectDelayRef.current);
    }
  };

  useEffect(() => {
    mountedRef.current = true;
    connect();

    return () => {
      mountedRef.current = false;

      // Clean up WebSocket connection
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }

      // Clean up reconnection timeout
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
        reconnectTimeoutRef.current = null;
      }
    };
  }, []);

  // Send action to WebSocket server
  const sendAction = (action: 'start' | 'stop' | 'restart', containerId: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      // Set loading state for this container
      setActionLoading(prev => ({ ...prev, [containerId]: action }));

      const message = {
        type: 'action',
        action,
        containerId,
      };
      wsRef.current.send(JSON.stringify(message));
      console.log(`Sent action: ${action} for container ${containerId}`);
    } else {
      console.warn('WebSocket not connected, cannot send action');
      setError('Not connected to monitoring service');
      toast.error('Not connected to monitoring service');
    }
  };

  // Get historical metrics for a container
  const getHistory = (containerId: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      const message = {
        type: 'get-history',
        containerId,
      };
      wsRef.current.send(JSON.stringify(message));
      console.log(`Requested history for container ${containerId}`);
    } else {
      console.warn('WebSocket not connected, cannot request history');
    }
  };

  return {
    containers,
    stats,
    connected,
    error,
    sendAction,
    actionLoading,
    getHistory,
    metricsHistory,
  };
}
