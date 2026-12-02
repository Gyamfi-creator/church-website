import { Suspense } from "react";
import type { ReactNode } from "react";
import AdminNavigation from "./AdminNavigation";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 md:flex-row">
      <Suspense fallback={null}>
        <AdminNavigation />
      </Suspense>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
