import { useState } from "react";
import { Search, Crown, Settings, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <header className="bg-dark-secondary border-b border-dark-tertiary p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              type="text"
              placeholder="Search items (e.g. Abyssal whip, Dragon scimitar...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-dark-primary border-dark-tertiary pl-10 pr-4 py-2 w-96 text-sm text-white placeholder-gray-400 focus:border-orange-accent"
              data-testid="input-search-items"
            />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <Button
            className="bg-orange-accent hover:bg-orange-hover text-dark-primary font-medium px-4 py-2 text-sm"
            data-testid="button-upgrade-pro"
          >
            <Crown className="h-4 w-4 mr-2" />
            Upgrade to Pro
          </Button>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-gray-300" />
            </div>
            <span className="text-sm text-white" data-testid="text-username">Louis</span>
          </div>
          <button
            className="text-gray-400 hover:text-white"
            data-testid="button-settings"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
