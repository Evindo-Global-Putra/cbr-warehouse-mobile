import { api } from "./api";

// Interfaces for form data options
export interface SuratJalan {
    id: string;
    name: string;
}

export interface Permasalahan {
    id: string;
    name: string;
}

export interface NoticeGudangFormOptions {
    suratJalan: SuratJalan[];
    permasalahan: Permasalahan[];
}

export const DEFAULT_FORM_OPTIONS: NoticeGudangFormOptions = {
  suratJalan: [
    { id: "1", name: "ABC-001" },
    { id: "2", name: "ABC-002" },
    { id: "3", name: "XYZ-999" },
  ],
  permasalahan: [
    { id: "1", name: "Tidak Sesuai" },
    { id: "2", name: "Rusak" },
    { id: "3", name: "Lainnya" },
  ],
};


/**
 * Fetch form options from API with fallback to default data
 */
export const getNoticeGudangFormOptions = async (): Promise<NoticeGudangFormOptions> => {
    try {
        const response = await api.get<NoticeGudangFormOptions>('/notice-gudang');
        return response.data;
    } catch (error) {
        console.warn('Failed to fetch form options from API, using default data:', error);
        return DEFAULT_FORM_OPTIONS;
    }
};

export interface NoticeGudangItem {
    noSuratJalan: string;
    permasalahan: string;
    notes: string;
}

export type NoticeGudangSubmitData = NoticeGudangItem;


export const submitNoticeGudang = async (data: NoticeGudangSubmitData): Promise<any> => {
    const response = await api.post('/notice-gudang/submit', data);
    return response.data;
};
