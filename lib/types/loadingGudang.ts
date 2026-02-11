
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

export type StepLoadingGudang = 1 | 2 | 3 | 4;

export interface FormDataLoadingGudang {
  purchaseOrder: string;
  noContainer: string;
  noSeal: string;
  noKendaraanAngkut: string;
  loadingPhoto: string | null;
  noShipment: string;
  totalItems: string;
}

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