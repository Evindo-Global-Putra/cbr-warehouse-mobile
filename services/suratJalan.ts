import { api } from "./api";

// Interfaces for form data options
export interface IdName {
    id: string;
    name: string;
}

export interface SuratJalanFormOptions {
    suratJalan: IdName[];
    driver: IdName[];
    vehicle: IdName[];
}

// Default fallback data
export const DEFAULT_FORM_OPTIONS: SuratJalanFormOptions = {
    suratJalan: [
        { id: "1", name: "SJ-100001" },
        { id: "2", name: "SJ-100002" },
        { id: "3", name: "SJ-100003" },
        { id: "4", name: "SJ-100004" },
        { id: "5", name: "SJ-100005" },
    ],
    driver: [
        { id: "1", name: "Budi Santoso" },
        { id: "2", name: "Ahmad Hidayat" },
        { id: "3", name: "Joko Widodo" },
        { id: "4", name: "Rudi Hartono" },
    ],
    vehicle: [
        { id: "1", name: "B 1234 XYZ" },
        { id: "2", name: "D 5678 ABC" },
        { id: "3", name: "L 9012 DEF" },
        { id: "4", name: "F 3456 GHI" },
    ],
};

/**
 * Fetch form options from API with fallback to default data
 */
export const getSuratJalanFormOptions = async (): Promise<SuratJalanFormOptions> => {
    try {
        const response = await api.get<SuratJalanFormOptions>('/surat-jalan');
        return response.data;
    } catch (error) {
        console.warn('Failed to fetch form options from API, using default data:', error);
        return DEFAULT_FORM_OPTIONS;
    }
};

export interface SuratJalanItem {
    suratJalanNo: string;
    date: string;
    receiverName: string;
    driver: string;
    vehicle: string;
    notes: string;
}

export type SuratJalanSubmitData = SuratJalanItem;


export const submitSuratJalan = async (data: SuratJalanSubmitData): Promise<any> => {
    const response = await api.post('/surat-jalan/submit', data);
    return response.data;
};
