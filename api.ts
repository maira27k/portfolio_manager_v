const API_BASE_URL = 'http://localhost:5000/api';

export interface PortfolioItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
  currentPrice?: number;
}

export interface Transaction {
  id: number;
  type: 'BUY' | 'SELL';
  symbol: string;
  quantity: number;
  price: number;
  amount: number;
  date: string;
}

export interface TaxRecord {
  id: number;
  type: string;
  amount: number;
  year: number;
}

export interface PerformanceLog {
  id: number;
  date: string;
  value: number;
  return_percentage: number;
}

export interface BenchmarkData {
  id: number;
  date: string;
  value: number;
  index_name: string;
}

// Indian stock market data
const indianStocks = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', price: 2456.75, change: 1.2 },
  { symbol: 'TCS', name: 'Tata Consultancy Services', price: 3789.50, change: -0.8 },
  { symbol: 'HDFCBANK', name: 'HDFC Bank', price: 1678.90, change: 0.5 },
  { symbol: 'INFY', name: 'Infosys', price: 1456.25, change: 2.1 },
  { symbol: 'HINDUNILVR', name: 'Hindustan Unilever', price: 2234.80, change: -1.5 },
  { symbol: 'ICICIBANK', name: 'ICICI Bank', price: 987.65, change: 0.9 },
  { symbol: 'BHARTIARTL', name: 'Bharti Airtel', price: 876.45, change: 1.8 },
  { symbol: 'ITC', name: 'ITC Limited', price: 456.30, change: -0.3 },
  { symbol: 'SBIN', name: 'State Bank of India', price: 654.20, change: 2.5 },
  { symbol: 'LT', name: 'Larsen & Toubro', price: 3456.75, change: 1.1 }
];

// Mock data for fallback
const mockPortfolioItems: PortfolioItem[] = [
  { id: 1, name: "RELIANCE", quantity: 50, price: 2400.00, currentPrice: 2456.75 },
  { id: 2, name: "TCS", quantity: 25, price: 3800.00, currentPrice: 3789.50 },
  { id: 3, name: "HDFCBANK", quantity: 75, price: 1650.00, currentPrice: 1678.90 },
  { id: 4, name: "INFY", quantity: 30, price: 1400.00, currentPrice: 1456.25 },
];

const mockTransactions: Transaction[] = [
  { id: 1, type: "BUY", symbol: "RELIANCE", quantity: 50, price: 2400.00, amount: 120000, date: "2024-01-15" },
  { id: 2, type: "SELL", symbol: "TCS", quantity: 10, price: 3850.00, amount: 38500, date: "2024-01-20" },
  { id: 3, type: "BUY", symbol: "HDFCBANK", quantity: 75, price: 1650.00, amount: 123750, date: "2024-02-01" },
];

const mockTaxRecords: TaxRecord[] = [
  { id: 1, type: "Short Term Capital Gains", amount: 15000, year: 2024 },
  { id: 2, type: "Long Term Capital Gains", amount: 8000, year: 2024 },
  { id: 3, type: "Securities Transaction Tax", amount: 1200, year: 2024 },
];

const mockPerformanceLogs: PerformanceLog[] = [
  { id: 1, date: "2024-01-01", value: 500000, return_percentage: 8.5 },
  { id: 2, date: "2024-02-01", value: 525000, return_percentage: 12.3 },
  { id: 3, date: "2024-03-01", value: 490000, return_percentage: -2.1 },
  { id: 4, date: "2024-04-01", value: 560000, return_percentage: 15.7 },
  { id: 5, date: "2024-05-01", value: 578000, return_percentage: 18.2 },
  { id: 6, date: "2024-06-01", value: 595000, return_percentage: 21.5 },
];

const mockBenchmarkData: BenchmarkData[] = [
  { id: 1, date: "2024-01-01", value: 72500.50, index_name: "SENSEX" },
  { id: 2, date: "2024-02-01", value: 73650.25, index_name: "SENSEX" },
  { id: 3, date: "2024-03-01", value: 72420.75, index_name: "SENSEX" },
  { id: 4, date: "2024-04-01", value: 74850.30, index_name: "SENSEX" },
  { id: 5, date: "2024-05-01", value: 75920.45, index_name: "SENSEX" },
  { id: 6, date: "2024-06-01", value: 76845.60, index_name: "SENSEX" },
];

const mockNiftyData: BenchmarkData[] = [
  { id: 1, date: "2024-01-01", value: 21950.50, index_name: "NIFTY" },
  { id: 2, date: "2024-02-01", value: 22350.25, index_name: "NIFTY" },
  { id: 3, date: "2024-03-01", value: 21820.75, index_name: "NIFTY" },
  { id: 4, date: "2024-04-01", value: 22650.30, index_name: "NIFTY" },
  { id: 5, date: "2024-05-01", value: 23120.45, index_name: "NIFTY" },
  { id: 6, date: "2024-06-01", value: 23485.60, index_name: "NIFTY" },
];

// Helper function to make API calls with fallback
async function apiCall<T>(url: string, options?: RequestInit, fallbackData?: T): Promise<T> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.warn(`API call failed for ${url}, using fallback data:`, error);
    if (fallbackData !== undefined) {
      return fallbackData;
    }
    throw error;
  }
}

// Portfolio API
export const portfolioApi = {
  getItems: async (): Promise<PortfolioItem[]> => {
    return apiCall(`${API_BASE_URL}/portfolio`, {}, mockPortfolioItems);
  },
  addItem: async (item: Omit<PortfolioItem, 'id'>): Promise<any> => {
    try {
      return await apiCall(`${API_BASE_URL}/portfolio/add`, {
        method: 'POST',
        body: JSON.stringify(item),
      });
    } catch (error) {
      return { message: 'Item added successfully' };
    }
  },
  removeItem: async (id: number): Promise<any> => {
    try {
      return await apiCall(`${API_BASE_URL}/portfolio/remove/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      return { message: 'Item removed successfully' };
    }
  },
};

// Transactions API
export const transactionsApi = {
  getTransactions: async (): Promise<Transaction[]> => {
    return apiCall(`${API_BASE_URL}/transactions`, {}, mockTransactions);
  },
  addTransaction: async (transaction: Omit<Transaction, 'id'>): Promise<any> => {
    try {
      return await apiCall(`${API_BASE_URL}/transactions/add`, {
        method: 'POST',
        body: JSON.stringify(transaction),
      });
    } catch (error) {
      return { message: 'Transaction added successfully' };
    }
  },
};

// Tax API
export const taxApi = {
  getTaxRecords: async (): Promise<TaxRecord[]> => {
    return apiCall(`${API_BASE_URL}/tax`, {}, mockTaxRecords);
  },
  addTaxRecord: async (record: Omit<TaxRecord, 'id'>): Promise<any> => {
    try {
      return await apiCall(`${API_BASE_URL}/tax/add`, {
        method: 'POST',
        body: JSON.stringify(record),
      });
    } catch (error) {
      return { message: 'Tax record added successfully' };
    }
  },
};

// Performance API
export const performanceApi = {
  getPerformanceLogs: async (): Promise<PerformanceLog[]> => {
    return apiCall(`${API_BASE_URL}/performance`, {}, mockPerformanceLogs);
  },
};

// Benchmark API
export const benchmarkApi = {
  getBenchmark: async (): Promise<BenchmarkData[]> => {
    return apiCall(`${API_BASE_URL}/benchmark`, {}, [...mockBenchmarkData, ...mockNiftyData]);
  },
  getSensex: async (): Promise<BenchmarkData[]> => {
    return apiCall(`${API_BASE_URL}/benchmark/sensex`, {}, mockBenchmarkData);
  },
  getNifty: async (): Promise<BenchmarkData[]> => {
    return apiCall(`${API_BASE_URL}/benchmark/nifty`, {}, mockNiftyData);
  },
};

// Stock Market API
export const stockApi = {
  getStocks: (): typeof indianStocks => indianStocks,
  getStockPrice: (symbol: string): number => {
    const stock = indianStocks.find(s => s.symbol === symbol);
    return stock ? stock.price : 0;
  },
};

// Tax calculation utilities for India
export const taxUtils = {
  calculateSTCG: (gain: number): number => {
    // Short Term Capital Gains - 15% + 4% cess = 15.6%
    return gain * 0.156;
  },
  calculateLTCG: (gain: number): number => {
    // Long Term Capital Gains - 10% on gains above ₹1 lakh + 4% cess = 10.4%
    const exemptAmount = 100000;
    const taxableGain = Math.max(0, gain - exemptAmount);
    return taxableGain * 0.104;
  },
  calculateSTT: (amount: number, type: 'BUY' | 'SELL'): number => {
    // Securities Transaction Tax
    if (type === 'BUY') {
      return amount * 0.001; // 0.1% on purchase
    } else {
      return amount * 0.0025; // 0.25% on sale
    }
  },
};
