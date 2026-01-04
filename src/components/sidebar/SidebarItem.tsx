"use client";

import React from "react";
import Link from "next/link";

interface SidebarItemProps {
  name: string;
  path: string;
  icon?: React.ReactNode;
  isActive: boolean;
  isSubItem?: boolean;
}

const SidebarItem: React.FC<SidebarItemProps> = ({
  name,
  path,
  icon,
  isActive,
  isSubItem = false,
}) => {
  const baseClasses =
    "flex items-center rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-200";

  const activeClasses = isActive
    ? "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700";

  const subItemClasses = isSubItem ? "pl-12" : "";

  return (
    <li>
      <Link
        href={path}
        className={`${baseClasses} ${activeClasses} ${subItemClasses}`}
      >
        {icon && <span className="mr-3">{icon}</span>}
        <span>{name}</span>
        {isActive && (
          <span className="ml-auto h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400" />
        )}
      </Link>
    </li>
  );
};

export default SidebarItem;
