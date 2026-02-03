import { api } from "./api";

// Interfaces for form data options
export interface PurchasingOrder {
  id: string;
  code: string;
}

export interface LoadingGudangFormOptions {
  purchaseOrder: PurchasingOrder[];
}

// Default fallback data
export const DEFAULT_FORM_OPTIONS: LoadingGudangFormOptions = {
  purchaseOrder: [
    { id: "1", code: "ABC-001" },
    { id: "2", code: "ABC-002" },
    { id: "3", code: "XYZ-999" },
  ],
};

/**
 * Fetch form options from API with fallback to default data
 */
export const getLoadingGudangFormOptions = async (): Promise<LoadingGudangFormOptions> => {
  try {
    const response = await api.get<LoadingGudangFormOptions>('/loading-gudang');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

/**
 * Submit entry gudang form data
 */

export interface ScannedItem{
  noInduk: string;
  tipeMotor: string;
  warna: string;
  noRangka: string;
  noMesin: string;
}

export interface LoadingGudangItem {
  purchaseOrder: string;
  noContainer: string;
  noSeal: string;
  noKendaraanAngkut: string;
  loadingPhoto: string | null;
  noShipment: string;
  totalItems: string;
  items: ScannedItem[];
}

export interface LoadingGudangSubmitData {
data:{
    // suratJalan: string;
    items: LoadingGudangItem[];
  }
}

export const submitLoadingGudang = async (data: LoadingGudangSubmitData): Promise<any> => {
  const response = await api.post('/loading-gudang/submit', data);
  return response.data;
};
