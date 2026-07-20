/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import * as Icons from "lucide-react";

interface LucideIconProps {
  name: string;
  className?: string;
  size?: number;
}

export default function LucideIcon({ name, className = "h-5 w-5", size }: LucideIconProps) {
  // Fallback to Package icon if specified icon is not found
  const IconComponent = (Icons as Record<string, React.ComponentType<any>>)[name] || Icons.Package;
  return <IconComponent className={className} size={size} />;
}
