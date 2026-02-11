import { DEFAULT_FORM_OPTIONS, SuratJalanFormOptions, SuratJalanSubmitData } from "@/lib/types/suratJalan";
import { api } from "./api";

export const getSuratJalanFormOptions = async (): Promise<SuratJalanFormOptions> => {
    try {
        const response = await api.get<SuratJalanFormOptions>('/surat-jalan');
        return response.data;
    } catch (error) {
        console.warn('Failed to fetch form options from API, using default data:', error);
        return DEFAULT_FORM_OPTIONS;
    }
};

export const submitSuratJalan = async (data: SuratJalanSubmitData): Promise<any> => {
    const response = await api.post('/surat-jalan/submit', data);
    return response.data;
};
