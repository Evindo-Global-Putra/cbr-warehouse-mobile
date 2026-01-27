import { api } from "./api";

// Interfaces for form data options
export interface SuratJalan {
  id: string;
  code: string;
}

export interface TipeMotor {
  id: string;
  name: string;
}

export interface Warna {
  id: string;
  name: string;
  code?: string;
}

export interface Printer {
  id: string;
  name: string;
}

export interface EntryGudangFormOptions {
  suratJalan: SuratJalan[];
  tipeMotor: TipeMotor[];
  warna: Warna[];
  printer: Printer[];
}

// Default fallback data
export const DEFAULT_FORM_OPTIONS: EntryGudangFormOptions = {
  suratJalan: [
    { id: "1", code: "ABC-001" },
    { id: "2", code: "ABC-002" },
    { id: "3", code: "XYZ-999" },
  ],
  tipeMotor: [
    { id: "1", name: "Yamaha NMAX" },
    { id: "2", name: "Honda Beat" },
    { id: "3", name: "Honda CBR" },
  ],
  warna: [
    { id: "1", name: "Hitam (HTM)" },
    { id: "2", name: "Merah" },
    { id: "3", name: "Putih" },
    { id: "4", name: "Biru" },
  ],
  printer: [
    { id: "1", name: "Printer A" },
    { id: "2", name: "Printer B" },
    { id: "3", name: "Office Printer" },
  ],
};

/**
 * Fetch form options from API with fallback to default data
 */
export const getEntryGudangFormOptions = async (): Promise<EntryGudangFormOptions> => {
  try {
    const response = await api.get<EntryGudangFormOptions>('/entry-gudang/form-options');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

/**
 * Submit entry gudang form data
 */
export interface EntryGudangSubmitData {
  suratJalan: string;
  noKendaraan: string;
  frontPhoto: string | null;
  tipeMotor: string;
  warna: string;
  framePhoto: string | null;
  noRangka: string;
  enginePhoto: string | null;
  noMesin: string;
  barcodePhoto: string | null;
  printer: string;
}

export const submitEntryGudang = async (data: EntryGudangSubmitData): Promise<any> => {
  const response = await api.post('/entry-gudang/submit', data);
  return response.data;
};
