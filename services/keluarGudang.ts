import { DEFAULT_FORM_OPTIONS, KeluarGudangFormOptions, KeluarGudangSubmitData } from "@/lib/types/keluarGudang";
import { api } from "./api";

export const getKeluarGudangFormOptions = async (): Promise<KeluarGudangFormOptions> => {
  try {
    const response = await api.get<KeluarGudangFormOptions>('/keluar-gudang/form-options');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

export const submitKeluarGudang = async (payload: KeluarGudangSubmitData): Promise<any> => {
  const response = await api.post('/keluar-gudang/submit', payload);
  return response.data;
};
