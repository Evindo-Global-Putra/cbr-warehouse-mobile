import { DEFAULT_FORM_OPTIONS, LoadingGudangFormOptions, LoadingGudangSubmitData } from "@/lib/types/loadingGudang";
import { api } from "./api";

export const getLoadingGudangFormOptions = async (): Promise<LoadingGudangFormOptions> => {
  try {
    const response = await api.get<LoadingGudangFormOptions>('/loading-gudang');
    return response.data;
  } catch (error) {
    console.warn('Failed to fetch form options from API, using default data:', error);
    return DEFAULT_FORM_OPTIONS;
  }
};

export const submitLoadingGudang = async (data: LoadingGudangSubmitData): Promise<any> => {
  const response = await api.post('/loading-gudang/submit', data);
  return response.data;
};
