import Sidebar from "./Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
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
