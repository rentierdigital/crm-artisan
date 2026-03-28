export default function DashboardPage() {
  return (
    <div>
      {/* Page header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your business activity
          </p>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          <p className="text-sm font-medium text-muted">Total Clients</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          <p className="text-sm font-medium text-muted">Active Job Sites</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          <p className="text-sm font-medium text-muted">Pending Quotes</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">0</p>
        </div>
        <div className="bg-white rounded-xl border border-border p-6 shadow-sm">
          <p className="text-sm font-medium text-muted">Monthly Revenue</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">$0</p>
        </div>
      </div>

      {/* Recent activity */}
      <div className="bg-white rounded-xl border border-border shadow-sm">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="text-lg font-semibold text-gray-900">
            Recent Activity
          </h2>
        </div>
        <div className="px-6 py-12 text-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            className="mx-auto h-12 w-12 text-gray-300"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
            />
          </svg>
          <p className="mt-4 text-sm text-muted">
            No activity yet. Start by adding your first client.
          </p>
        </div>
      </div>
    </div>
  );
}
