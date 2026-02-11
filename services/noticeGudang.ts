import { DEFAULT_FORM_OPTIONS, NoticeGudangFormOptions, NoticeGudangSubmitData } from "@/lib/types/noticeGudang";
import { api } from "./api";

export const getNoticeGudangFormOptions = async (): Promise<NoticeGudangFormOptions> => {
    try {
        const response = await api.get<NoticeGudangFormOptions>('/notice-gudang');
        return response.data;
    } catch (error) {
        console.warn('Failed to fetch form options from API, using default data:', error);
        return DEFAULT_FORM_OPTIONS;
    }
};

export const submitNoticeGudang = async (data: NoticeGudangSubmitData): Promise<any> => {
    const response = await api.post('/notice-gudang/submit', data);
    return response.data;
};
