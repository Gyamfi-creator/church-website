
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface PublicNavbarProps {
  children: ReactNode;
}

function PublicNavbarContent({ children }: PublicNavbarProps) {
  const pathname = usePathname();

  // Keep the member and admin portals separate from public navigation.
  if (
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/") ||
    pathname === "/admin" ||
    pathname.startsWith("/admin/")
  ) {
    return null;
  }

  return <>{children}</>;
}

export default function PublicNavbar({ children }: PublicNavbarProps) {
  return (
    <Suspense fallback={null}>
      <PublicNavbarContent>{children}</PublicNavbarContent>
    </Suspense>
  );
}
