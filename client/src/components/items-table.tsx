import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Search, RotateCcw, Star, StarOff, ChevronUp, ChevronDown } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Item, Favorite } from "@shared/schema";

const ITEMS_PER_PAGE = 10;

export default function ItemsTable() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minMargin, setMinMargin] = useState("");
  const [sortColumn, setSortColumn] = useState<string>("avgHighPrice");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");

  const filters = useMemo(() => ({
    search: searchQuery,
    members: typeFilter === "All" ? undefined : typeFilter === "P2P",
    minPrice: minPrice ? parseFloat(minPrice) : undefined,
    maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
    minMargin: minMargin ? parseFloat(minMargin) : undefined,
  }), [searchQuery, typeFilter, minPrice, maxPrice, minMargin]);

  const { data: items = [], isLoading, refetch } = useQuery<Item[]>({
    queryKey: ["/api/items", filters],
    queryFn: () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== "" && value !== "All") {
          params.append(key, value.toString());
        }
      });
      return fetch(`/api/items?${params}`).then(res => res.json());
    },
  });

  const { data: favorites = [] } = useQuery<Favorite[]>({
    queryKey: ["/api/favorites", { userId: "mock-user-id" }],
    queryFn: () => fetch("/api/favorites?userId=mock-user-id").then(res => res.json()),
  });

  const addFavoriteMutation = useMutation({
    mutationFn: (itemId: string) => apiRequest("POST", "/api/favorites", { userId: "mock-user-id", itemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({ title: "Added to favorites" });
    },
    onError: () => {
      toast({ title: "Failed to add favorite", variant: "destructive" });
    },
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (itemId: string) => apiRequest("DELETE", "/api/favorites", { userId: "mock-user-id", itemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/favorites"] });
      toast({ title: "Removed from favorites" });
    },
    onError: () => {
      toast({ title: "Failed to remove favorite", variant: "destructive" });
    },
  });

  const favoriteItemIds = new Set(favorites.map(f => f.itemId));

  // Helper functions defined before use
  const calculateNumericMargin = (buyPrice: number | null, sellPrice: number | null) => {
    if (!buyPrice || !sellPrice) return 0;
    
    // If buy and sell prices are the same, margin is 0 unless sell price > 100
    if (buyPrice === sellPrice) {
      return sellPrice > 100 ? 0 : 0;
    }
    
    // Calculate margin with proper tax logic
    if (sellPrice > 100) {
      // Apply 2% Grand Exchange tax for items selling over 100 GP
      const taxAdjustedSellPrice = sellPrice * 0.98;
      return taxAdjustedSellPrice - buyPrice;
    } else {
      // No tax for items selling at or under 100 GP
      return sellPrice - buyPrice;
    }
  };

  // Sort items based on current sort settings
  const sortedItems = useMemo(() => {
    if (!items.length) return [];
    
    return [...items].sort((a, b) => {
      let aValue: any;
      let bValue: any;
      
      switch (sortColumn) {
        case "name":
          aValue = a.name;
          bValue = b.name;
          break;
        case "avgHighPrice":
          aValue = a.avgHighPrice || 0;
          bValue = b.avgHighPrice || 0;
          break;
        case "avgLowPrice":
          aValue = a.avgLowPrice || 0;
          bValue = b.avgLowPrice || 0;
          break;
        case "limit":
          aValue = a.limit || 0;
          bValue = b.limit || 0;
          break;
        case "margin":
          // Calculate margin for sorting using the numeric function
          aValue = calculateNumericMargin(a.avgHighPrice, a.avgLowPrice);
          bValue = calculateNumericMargin(b.avgHighPrice, b.avgLowPrice);
          break;
        default:
          return 0;
      }
      
      if (typeof aValue === "string") {
        const comparison = aValue.localeCompare(bValue);
        return sortDirection === "asc" ? comparison : -comparison;
      }
      
      if (sortDirection === "asc") {
        return aValue - bValue;
      } else {
        return bValue - aValue;
      }
    });
  }, [items, sortColumn, sortDirection]);

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("desc");
    }
    setCurrentPage(1); // Reset to first page when sorting
  };

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) return null;
    return sortDirection === "asc" ? 
      <ChevronUp className="h-4 w-4 ml-1" /> : 
      <ChevronDown className="h-4 w-4 ml-1" />;
  };

  // Pagination 
  const totalPages = Math.ceil(sortedItems.length / ITEMS_PER_PAGE);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return sortedItems.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [sortedItems, currentPage]);

  const getIconClass = (icon: string) => {
    // Simple mapping for common items - in a real app, you'd use the actual icon URLs
    if (icon.includes("amulet") || icon.includes("ring")) return "💍";
    if (icon.includes("axe")) return "🪓";
    if (icon.includes("bow")) return "🏹";
    if (icon.includes("cloak") || icon.includes("robe")) return "🧥";
    if (icon.includes("staff")) return "🪄";
    return "⚔️";
  };

  const getItemColor = (members: boolean) => {
    return members ? "bg-purple-500" : "bg-green-500";
  };

  const formatPrice = (price: number | null) => {
    if (!price) return "N/A";
    if (price >= 1000000) return `${(price / 1000000).toFixed(1)}M`;
    if (price >= 1000) return `${(price / 1000).toFixed(1)}K`;
    return price.toLocaleString();
  };

  const calculateDisplayMargin = (buyPrice: number | null, sellPrice: number | null) => {
    if (!buyPrice || !sellPrice) return "N/A";
    // Account for 2% tax on sell price
    const actualSellPrice = sellPrice * 0.98;
    const margin = actualSellPrice - buyPrice;
    return formatPrice(Math.round(margin));
  };

  const handleRefresh = async () => {
    try {
      // Call backend refresh endpoint to fetch latest OSRS data
      const response = await fetch("/api/refresh", { method: "POST" });
      if (response.ok) {
        // Refetch the items after server refreshes its data
        refetch();
        toast({ title: "OSRS data refreshed successfully" });
      } else {
        throw new Error("Failed to refresh data");
      }
    } catch (error) {
      toast({ title: "Failed to refresh data", variant: "destructive" });
    }
  };

  const toggleFavorite = (itemId: string) => {
    if (favoriteItemIds.has(itemId)) {
      removeFavoriteMutation.mutate(itemId);
    } else {
      addFavoriteMutation.mutate(itemId);
    }
  };

  return (
    <Card className="bg-dark-secondary border-dark-tertiary">
      <CardContent className="p-6">
        <div className="border-b border-dark-tertiary pb-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-semibold text-white" data-testid="text-items-title">
                Grand Exchange Items
              </h2>
              <p className="text-gray-400 text-sm">Real-time pricing data for all tradeable items</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Search items..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-dark-primary border-dark-tertiary pl-10 pr-4 py-2 w-64 text-sm text-white placeholder-gray-400 focus:border-orange-accent"
                  data-testid="input-search-table"
                />
              </div>
              <Button
                onClick={handleRefresh}
                className="bg-orange-accent hover:bg-orange-hover text-dark-primary font-medium px-4 py-2 text-sm"
                data-testid="button-refresh"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Refresh Data
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-gray-400 mb-2">Membership</label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="bg-dark-primary border-dark-tertiary text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-dark-primary border-dark-tertiary">
                  <SelectItem value="All">All Items</SelectItem>
                  <SelectItem value="P2P">Members Only</SelectItem>
                  <SelectItem value="F2P">Free to Play</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Min Price</label>
              <Input
                type="number"
                placeholder="0"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                className="bg-dark-primary border-dark-tertiary text-white focus:border-orange-accent"
                data-testid="input-min-price"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Max Price</label>
              <Input
                type="number"
                placeholder="999999999"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="bg-dark-primary border-dark-tertiary text-white focus:border-orange-accent"
                data-testid="input-max-price"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-2">Min Margin</label>
              <Input
                type="number"
                placeholder="999999"
                value={minMargin}
                onChange={(e) => setMinMargin(e.target.value)}
                className="bg-dark-primary border-dark-tertiary text-white focus:border-orange-accent"
                data-testid="input-min-margin"
              />
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark-primary">
              <tr>
                <th 
                  className="text-left p-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-orange-accent transition-colors"
                  onClick={() => handleSort("name")}
                  data-testid="header-item-name"
                >
                  <div className="flex items-center">
                    Item {getSortIcon("name")}
                  </div>
                </th>
                <th className="text-left p-4 text-sm font-medium text-gray-400">Type</th>
                <th 
                  className="text-left p-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-orange-accent transition-colors"
                  onClick={() => handleSort("limit")}
                  data-testid="header-buy-limit"
                >
                  <div className="flex items-center">
                    Buy Limit {getSortIcon("limit")}
                  </div>
                </th>
                <th 
                  className="text-left p-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-orange-accent transition-colors"
                  onClick={() => handleSort("avgHighPrice")}
                  data-testid="header-buy-price"
                >
                  <div className="flex items-center">
                    Buy Price {getSortIcon("avgHighPrice")}
                  </div>
                </th>
                <th 
                  className="text-left p-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-orange-accent transition-colors"
                  onClick={() => handleSort("avgLowPrice")}
                  data-testid="header-sell-price"
                >
                  <div className="flex items-center">
                    Sell Price {getSortIcon("avgLowPrice")}
                  </div>
                </th>
                <th 
                  className="text-left p-4 text-sm font-medium text-gray-400 cursor-pointer hover:text-orange-accent transition-colors"
                  onClick={() => handleSort("margin")}
                  data-testid="header-margin"
                >
                  <div className="flex items-center">
                    Margin {getSortIcon("margin")}
                  </div>
                </th>
                <th className="text-left p-4 text-sm font-medium text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-tertiary">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <Skeleton className="w-8 h-8 rounded-lg bg-dark-tertiary" />
                        <div className="space-y-1">
                          <Skeleton className="h-4 w-32 bg-dark-tertiary" />
                          <Skeleton className="h-3 w-16 bg-dark-tertiary" />
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-6 w-12 rounded bg-dark-tertiary" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-4 w-8 bg-dark-tertiary" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-4 w-12 bg-dark-tertiary" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-4 w-12 bg-dark-tertiary" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-4 w-12 bg-dark-tertiary" />
                    </td>
                    <td className="p-4">
                      <Skeleton className="h-4 w-4 bg-dark-tertiary" />
                    </td>
                  </tr>
                ))
              ) : (
                paginatedItems.map((item) => {
                  const isFavorite = favoriteItemIds.has(item.id);
                  
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-dark-primary/50 transition-colors"
                      data-testid={`row-item-${item.id}`}
                    >
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 ${getItemColor(item.members)} rounded-lg flex items-center justify-center text-lg`}>
                            {getIconClass(item.icon)}
                          </div>
                          <div>
                            <p className="text-white font-medium text-sm" data-testid={`text-item-name-${item.id}`}>
                              {item.name}
                            </p>
                            <p className="text-gray-400 text-xs">ID: {item.gameId}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge
                          variant={item.members ? "default" : "secondary"}
                          className={item.members ? "bg-purple-500 text-white" : "bg-gray-500 text-white"}
                        >
                          {item.members ? "P2P" : "F2P"}
                        </Badge>
                      </td>
                      <td className="p-4 text-white text-sm" data-testid={`text-buy-limit-${item.id}`}>
                        {item.limit || "Unknown"}
                      </td>
                      <td className="p-4 text-green-400 text-sm font-medium" data-testid={`text-buy-price-${item.id}`}>
                        {formatPrice(item.avgHighPrice)}
                      </td>
                      <td className="p-4 text-red-400 text-sm font-medium" data-testid={`text-sell-price-${item.id}`}>
                        {formatPrice(item.avgLowPrice)}
                      </td>
                      <td className="p-4 text-gray-400 text-sm" data-testid={`text-margin-${item.id}`}>
                        {calculateDisplayMargin(item.avgHighPrice, item.avgLowPrice)}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleFavorite(item.id)}
                          className="text-orange-accent hover:text-orange-hover transition-colors"
                          data-testid={`button-favorite-${item.id}`}
                        >
                          {isFavorite ? <Star className="h-4 w-4 fill-current" /> : <StarOff className="h-4 w-4" />}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="p-4 border-t border-dark-tertiary bg-dark-primary/50 mt-6">
          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-400" data-testid="text-table-info">
              Showing {((currentPage - 1) * ITEMS_PER_PAGE) + 1} to {Math.min(currentPage * ITEMS_PER_PAGE, sortedItems.length)} of {sortedItems.length} items
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="bg-dark-tertiary border-dark-tertiary text-gray-400 hover:text-white hover:bg-dark-tertiary/80"
                data-testid="button-prev-page"
              >
                Previous
              </Button>
              <span className="px-3 py-1 rounded bg-orange-accent text-dark-primary font-medium">
                {currentPage}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="bg-dark-tertiary border-dark-tertiary text-gray-400 hover:text-white hover:bg-dark-tertiary/80"
                data-testid="button-next-page"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
