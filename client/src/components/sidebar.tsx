import { Link, useLocation } from "wouter";
import { BarChart3, Heart, TrendingUp, RotateCcw, Crown } from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Overview", icon: BarChart3, section: "dashboard" },
    { href: "/favorites", label: "Favorites", icon: Heart, section: "dashboard", badge: "3" },
    { href: "/high-volume", label: "High Volume", icon: BarChart3, section: "market" },
    { href: "/trending", label: "Trending Items", icon: TrendingUp, section: "market" },
    { href: "/test-sync", label: "Test Sync", icon: RotateCcw, section: "testing" },
  ];

  const sections = {
    dashboard: "Dashboard",
    market: "Market Data",
    testing: "Testing",
  };

  return (
    <div className="w-64 bg-dark-secondary border-r border-dark-tertiary flex-shrink-0">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-dark-tertiary">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-orange-accent rounded-lg flex items-center justify-center">
            <Crown className="h-4 w-4 text-dark-primary" />
          </div>
          <div>
            <h1 className="text-white font-semibold text-sm" data-testid="text-app-title">
              OSRS Exchange Pro
            </h1>
            <p className="text-gray-400 text-xs">Real-time GE Tracker</p>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="p-4 space-y-2">
        {Object.entries(sections).map(([sectionKey, sectionLabel]) => (
          <div key={sectionKey}>
            <div className="text-xs text-gray-400 uppercase tracking-wider mb-3 mt-6 first:mt-0">
              {sectionLabel}
            </div>
            {navItems
              .filter(item => item.section === sectionKey)
              .map(item => {
                const Icon = item.icon;
                const isActive = location === item.href;
                
                return (
                  <Link key={item.href} href={item.href}>
                    <div
                      className={`flex items-center space-x-3 p-2 rounded-lg transition-colors cursor-pointer ${
                        isActive
                          ? "bg-dark-tertiary text-white"
                          : "hover:bg-dark-tertiary text-gray-300 hover:text-white"
                      }`}
                      data-testid={`link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm">{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-orange-accent text-dark-primary text-xs px-2 py-1 rounded-full">
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
          </div>
        ))}
      </nav>

      {/* Advertisement Section */}
      <div className="mx-4 mt-8 p-4 bg-blue-600 rounded-lg">
        <div className="text-white font-medium text-sm mb-2">RuneScape Gold</div>
        <div className="text-blue-100 text-xs mb-3">Fast & Safe Delivery</div>
        <button
          className="w-full bg-white text-blue-600 text-xs font-medium py-2 rounded hover:bg-gray-100 transition-colors"
          data-testid="button-buy-gold"
        >
          Buy Now
        </button>
        <div className="text-blue-200 text-xs mt-2">Remove ads with Pro</div>
      </div>
    </div>
  );
}
