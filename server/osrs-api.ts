interface OSRSItem {
  id: number;
  name: string;
  examine: string;
  members: boolean;
  limit: number;
  value: number;
  highalch: number;
  lowalch: number;
  icon: string;
}

interface OSRSPriceData {
  avgHighPrice?: number;
  highPriceVolume?: number;
  avgLowPrice?: number;
  lowPriceVolume?: number;
}

interface OSRSPriceResponse {
  data: Record<string, OSRSPriceData>;
}

export class OSRSApiService {
  private readonly MAPPING_URL = "https://prices.runescape.wiki/api/v1/osrs/mapping";
  private readonly PRICES_URL = "https://prices.runescape.wiki/api/v1/osrs/1h";

  async fetchItemMapping(): Promise<OSRSItem[]> {
    try {
      const response = await fetch(this.MAPPING_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch item mapping: ${response.status}`);
      }
      const items: OSRSItem[] = await response.json();
      return items;
    } catch (error) {
      console.error("Error fetching OSRS item mapping:", error);
      throw error;
    }
  }

  async fetchPriceData(): Promise<Record<string, OSRSPriceData>> {
    try {
      const response = await fetch(this.PRICES_URL);
      if (!response.ok) {
        throw new Error(`Failed to fetch price data: ${response.status}`);
      }
      const priceResponse: OSRSPriceResponse = await response.json();
      return priceResponse.data;
    } catch (error) {
      console.error("Error fetching OSRS price data:", error);
      throw error;
    }
  }

  async fetchItemsWithPrices(): Promise<(OSRSItem & OSRSPriceData)[]> {
    try {
      const [items, priceData] = await Promise.all([
        this.fetchItemMapping(),
        this.fetchPriceData()
      ]);

      return items.map(item => ({
        ...item,
        ...(priceData[item.id.toString()] || {})
      }));
    } catch (error) {
      console.error("Error fetching items with prices:", error);
      throw error;
    }
  }

  calculateMargin(avgHighPrice?: number, avgLowPrice?: number): number | null {
    if (!avgHighPrice || !avgLowPrice) return null;
    
    // If buy and sell prices are the same, margin is 0 unless sell price > 100
    if (avgHighPrice === avgLowPrice) {
      return avgHighPrice > 100 ? 0 : 0;
    }
    
    // Calculate margin with proper tax logic
    if (avgHighPrice > 100) {
      // Apply 2% Grand Exchange tax for items selling over 100 GP
      const taxAdjustedSellPrice = avgHighPrice * 0.98;
      return taxAdjustedSellPrice - avgLowPrice;
    } else {
      // No tax for items selling at or under 100 GP
      return avgHighPrice - avgLowPrice;
    }
  }

  calculateMarginPercentage(avgHighPrice?: number, avgLowPrice?: number): number | null {
    const margin = this.calculateMargin(avgHighPrice, avgLowPrice);
    if (margin === null || !avgLowPrice) return null;
    return (margin / avgLowPrice) * 100;
  }
}

export const osrsApi = new OSRSApiService();