import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import Header from "@/components/header";
import StatsGrid from "@/components/stats-grid";
import ItemsTable from "@/components/items-table";
import type { MarketStats } from "@shared/schema";

export default function Dashboard() {
  const { data: marketStats, isLoading: statsLoading } = useQuery<MarketStats>({
    queryKey: ["/api/market-stats"],
  });

  return (
    <div className="min-h-screen flex bg-dark-primary text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 p-6 overflow-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-semibold text-white mb-2" data-testid="text-welcome">
                  Welcome back, Louis!
                </h1>
                <p className="text-gray-400">
                  Track real-time Grand Exchange prices, analyze market trends, and maximize your profit potential. Data is updated every 5 minutes.
                </p>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <span className="text-gray-400">Last Updated:</span>
                <span className="text-green-400 font-medium" data-testid="text-live-status">Live</span>
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span className="text-gray-400">Real-time Data</span>
              </div>
            </div>
          </div>

          <StatsGrid marketStats={marketStats} isLoading={statsLoading} />
          <ItemsTable />
        </main>
      </div>
    </div>
  );
}
