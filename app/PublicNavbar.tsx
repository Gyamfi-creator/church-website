
"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface PublicNavbarProps {
  children: ReactNode;
}

function PublicNavbarContent({ children }: PublicNavbarProps) {
  const pathname = usePathname();

  // Hide the public navbar on dashboard pages.
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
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
