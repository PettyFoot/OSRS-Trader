import { BarChart3, Users, Coins, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { MarketStats } from "@shared/schema";

interface StatsGridProps {
  marketStats: MarketStats | undefined;
  isLoading: boolean;
}

export default function StatsGrid({ marketStats, isLoading }: StatsGridProps) {
  const statsCards = [
    {
      title: "Total Items Tracked",
      value: marketStats?.totalItems?.toLocaleString() || "0",
      icon: BarChart3,
      color: "blue",
    },
    {
      title: "Active Traders",
      value: marketStats?.activeTraders?.toLocaleString() || "0",
      icon: Users,
      color: "green",
      change: "+12.5% from yesterday",
    },
    {
      title: "Total Volume (24h)",
      value: marketStats?.totalVolume || "0 GP",
      icon: Coins,
      color: "orange",
    },
    {
      title: "Market Status",
      value: marketStats?.marketStatus || "Unknown",
      icon: Activity,
      color: "green",
    },
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: "bg-blue-500/20 text-blue-400",
      green: "bg-green-500/20 text-green-400",
      orange: "bg-orange-500/20 text-orange-400",
    };
    return colorMap[color as keyof typeof colorMap] || "bg-gray-500/20 text-gray-400";
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="bg-dark-secondary border-dark-tertiary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32 bg-dark-tertiary" />
                  <Skeleton className="h-8 w-20 bg-dark-tertiary" />
                </div>
                <Skeleton className="h-12 w-12 rounded-lg bg-dark-tertiary" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statsCards.map((stat, index) => {
        const Icon = stat.icon;
        const colorClasses = getColorClasses(stat.color);
        
        return (
          <Card key={index} className="bg-dark-secondary border-dark-tertiary">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm mb-1">{stat.title}</p>
                  <p
                    className={`text-2xl font-semibold ${
                      stat.title === "Market Status" && stat.value === "Healthy"
                        ? "text-green-400"
                        : "text-white"
                    }`}
                    data-testid={`text-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    {stat.value}
                  </p>
                  {stat.change && (
                    <p className="text-green-400 text-xs mt-1">
                      <span className="inline-block w-0 h-0 border-l-2 border-r-2 border-b-2 border-transparent border-b-green-400 mr-1"></span>
                      {stat.change}
                    </p>
                  )}
                </div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClasses}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
