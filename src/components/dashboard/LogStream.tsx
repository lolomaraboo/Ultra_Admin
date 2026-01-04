"use client";

import { useEffect, useState, useRef } from "react";

interface LogStreamProps {
  containerId: string;
}

export default function LogStream({ containerId }: LogStreamProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const logsContainerRef = useRef<HTMLDivElement>(null);
  const wsRef = useRef<WebSocket | null>(null);

  // Subscribe to logs on mount
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:8080');
    wsRef.current = ws;

    ws.onopen = () => {
      console.log(`Subscribing to logs for container ${containerId}`);
      ws.send(JSON.stringify({
        type: 'subscribe-logs',
        containerId,
      }));
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === 'logs' && message.containerId === containerId) {
          // Add log to buffer
          setLogs((prev) => [...prev, message.log]);
        } else if (message.type === 'error') {
          setError(message.message);
        }
      } catch (err) {
        console.error('Error parsing WebSocket message:', err);
      }
    };

    ws.onerror = (event) => {
      console.error('WebSocket error:', event);
      setError('Connection error');
    };

    ws.onclose = () => {
      console.log('WebSocket closed');
    };

    // Cleanup on unmount
    return () => {
      if (ws.readyState === WebSocket.OPEN) {
        console.log(`Unsubscribing from logs for container ${containerId}`);
        ws.send(JSON.stringify({
          type: 'unsubscribe-logs',
          containerId,
        }));
      }
      ws.close();
      wsRef.current = null;
    };
  }, [containerId]);

  // Auto-scroll to bottom when new logs arrive
  useEffect(() => {
    if (autoScroll && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  // Detect manual scroll - disable auto-scroll if user scrolls up
  const handleScroll = () => {
    if (logsContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = logsContainerRef.current;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 50; // 50px threshold
      setAutoScroll(isAtBottom);
    }
  };

  // Clear logs
  const handleClear = () => {
    setLogs([]);
  };

  return (
    <div className="space-y-2">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {logs.length} lines
          </span>
          {!autoScroll && (
            <button
              onClick={() => setAutoScroll(true)}
              className="text-sm text-blue-600 hover:underline dark:text-blue-400"
            >
              Resume auto-scroll
            </button>
          )}
        </div>
        <button
          onClick={handleClear}
          className="rounded bg-gray-700 px-3 py-1 text-sm text-white transition-colors hover:bg-gray-600"
        >
          Clear
        </button>
      </div>

      {/* Log Container */}
      <div
        ref={logsContainerRef}
        onScroll={handleScroll}
        className="h-96 overflow-y-auto rounded bg-gray-900 p-4 font-mono text-sm text-green-400 shadow-inner"
      >
        {error && (
          <div className="mb-2 text-red-400">
            Error: {error}
          </div>
        )}

        {logs.length === 0 && !error && (
          <div className="flex h-full items-center justify-center text-gray-500">
            No logs available
          </div>
        )}

        {logs.map((log, index) => (
          <div key={index} className="whitespace-pre-wrap break-words">
            {log}
          </div>
        ))}

        <div ref={logsEndRef} />
      </div>
    </div>
  );
}
