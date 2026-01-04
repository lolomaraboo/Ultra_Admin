"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import SidebarGroup from "./SidebarGroup";
import SidebarItem from "./SidebarItem";

// TypeScript types for Site and Service
export interface Service {
  name: string;
  path: string;
  status?: "running" | "stopped" | "unknown";
}

export interface Site {
  name: string;
  services: Service[];
}

// Mock data - will be replaced with real data from backend
const mockSites: Site[] = [
  {
    name: "Production Apps",
    services: [
      { name: "API Server", path: "/services/api-server" },
      { name: "Frontend", path: "/services/frontend" },
      { name: "Database", path: "/services/database" },
    ],
  },
  {
    name: "Development",
    services: [
      { name: "Test API", path: "/services/test-api" },
      { name: "Staging DB", path: "/services/staging-db" },
    ],
  },
];

interface DashboardSidebarProps {
  className?: string;
}

const DashboardSidebar: React.FC<DashboardSidebarProps> = ({ className = "" }) => {
  const pathname = usePathname();
  const [expandedGroups, setExpandedGroups] = useState<string[]>(["Production Apps"]);

  const toggleGroup = (groupName: string) => {
    setExpandedGroups((prev) =>
      prev.includes(groupName)
        ? prev.filter((name) => name !== groupName)
        : [...prev, groupName]
    );
  };

  const isActive = (path: string) => pathname === path;

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-transform ${className}`}
    >
      {/* Logo/Header */}
      <div className="flex h-16 items-center justify-center border-b border-gray-200 dark:border-gray-700">
        <Link href="/dashboard" className="text-2xl font-bold text-gray-900 dark:text-white">
          Ultra Admin
        </Link>
      </div>

      {/* Navigation */}
      <nav className="h-[calc(100vh-4rem)] overflow-y-auto px-3 py-4">
        <ul className="space-y-2">
          {/* Dashboard Overview */}
          <SidebarItem
            name="Dashboard"
            path="/dashboard"
            icon={
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
            }
            isActive={isActive("/dashboard")}
          />

          {/* Sites Section Header */}
          <li className="pt-4 pb-2">
            <span className="text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
              Sites & Services
            </span>
          </li>

          {/* Sites with collapsible services */}
          {mockSites.map((site) => (
            <SidebarGroup
              key={site.name}
              name={site.name}
              isExpanded={expandedGroups.includes(site.name)}
              onToggle={() => toggleGroup(site.name)}
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
                  />
                </svg>
              }
            >
              {site.services.map((service) => (
                <SidebarItem
                  key={service.name}
                  name={service.name}
                  path={service.path}
                  isActive={isActive(service.path)}
                  isSubItem
                />
              ))}
            </SidebarGroup>
          ))}

          {/* Settings */}
          <div className="pt-4">
            <SidebarItem
              name="Settings"
              path="/settings"
              icon={
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              }
              isActive={isActive("/settings")}
            />
          </div>
        </ul>
      </nav>

      {/* Mobile Overlay - Responsive */}
      <style jsx global>{`
        @media (max-width: 768px) {
          .sidebar-mobile-hidden {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </aside>
  );
};

export default DashboardSidebar;
