import { api } from "./api";

// Interfaces for form data options
export interface AlasanPemindahan {
  id: string;
  name: string;
}

export interface LokasiPindah {
  id: string;
  name: string;
}

export interface KeluarGudangFormOptions {
  alasanPemindahan: AlasanPemindahan[];
  lokasiPindah: LokasiPindah[];
}

// Default fallback data
export const DEFAULT_FORM_OPTIONS: KeluarGudangFormOptions = {
  alasanPemindahan: [
    { id: "1", name: "Kekurangan Stok" },
    { id: "2", name: "Alasan 2" },
    { id: "3", name: "Alasan 3" },
  ],
  lokasiPindah: [
    { id: "1", name: "Gudang Jakarta" },
    { id: "2", name: "Gudang Surabaya" },
  ],
};

/**
 * Fetch form options from API with fallback to default data
 */
export const getKeluarGudangFormOptions = async (): Promise<KeluarGudangFormOptions> => {
  try {
    const response = await api.get<KeluarGudangFormOptions>('/keluar-gudang/form-options');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

/**
 * Submit keluar gudang form data
 */
export interface KeluarGudangSubmitData {
  alasanPemindahan: string;
  lokasiPindah: string;
  items: Array<{
    code: string;
    type: string;
    timestamp: number;
  }>;
}

export const submitKeluarGudang = async (data: KeluarGudangSubmitData): Promise<any> => {
  const response = await api.post('/keluar-gudang/submit', data);
  return response.data;
};
