"use client";

import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

const AUTH_PAGES = ["/login", "/signup"];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = AUTH_PAGES.includes(pathname);

  // Auth pages: no sidebar, full-screen layout
  if (isAuthPage) {
    return <>{children}</>;
  }

  // App pages: sidebar + main content
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar />

      {/* Main content area */}
      <main className="md:pl-60">
        <div className="px-4 py-6 sm:px-6 lg:px-8 pb-24 md:pb-6">
          {children}
        </div>
      </main>
    </div>
  );
}
