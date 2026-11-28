
"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface PublicNavbarProps {
  children: ReactNode;
}

export default function PublicNavbar({ children }: PublicNavbarProps) {
  const pathname = usePathname();

  // Hide the public navbar on dashboard pages.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    return null;
  }

  return <>{children}</>;
}
