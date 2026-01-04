"use client";

import React from "react";

interface SidebarGroupProps {
  name: string;
  icon?: React.ReactNode;
  isExpanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

const SidebarGroup: React.FC<SidebarGroupProps> = ({
  name,
  icon,
  isExpanded,
  onToggle,
  children,
}) => {
  return (
    <li>
      {/* Group Header - Clickable to expand/collapse */}
      <button
        onClick={onToggle}
        className="flex w-full items-center rounded-lg px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors duration-200 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
      >
        {icon && <span className="mr-3">{icon}</span>}
        <span className="flex-1 text-left">{name}</span>
        {/* Chevron Icon */}
        <svg
          className={`h-4 w-4 transition-transform duration-200 ${
            isExpanded ? "rotate-180" : ""
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Collapsible Service List */}
      {isExpanded && (
        <ul className="mt-1 space-y-1">
          {children}
        </ul>
      )}
    </li>
  );
};

export default SidebarGroup;
