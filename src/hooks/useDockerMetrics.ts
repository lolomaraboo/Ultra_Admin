"use client";

import { useEffect, useState, useRef } from "react";
import type { ContainerInfo, ContainerStats } from "@/lib/docker-service";

interface WebSocketMessage {
  type: "metrics" | "error";
  data?: {
    containers: ContainerInfo[];
    stats: (ContainerStats | null)[];
  };
  message?: string;
}

interface UseDockerMetricsReturn {
  containers: ContainerInfo[];
  stats: Map<string, ContainerStats>;
  connected: boolean;
  error: string | null;
}

const WS_URL = "ws://localhost:8080";
const MAX_RECONNECT_DELAY = 10000; // 10 seconds max
const INITIAL_RECONNECT_DELAY = 1000; // 1 second initial

export function useDockerMetrics(): UseDockerMetricsReturn {
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [stats, setStats] = useState<Map<string, ContainerStats>>(new Map());
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return {
    containers,
    stats,
    connected,
    error,
  };
}
