import { getNoticeGudangFormOptions, NoticeGudangFormOptions, NoticeGudangSubmitData, submitNoticeGudang } from '@/services/noticeGudang';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useNoticeGudangFormOptions = () => {
    return useQuery<NoticeGudangFormOptions>({
        queryKey: ['noticeGudangOptions'],
        queryFn: getNoticeGudangFormOptions,
    });
};

export const useSubmitNoticeGudang = () => {
    return useMutation({
        mutationFn: (data: NoticeGudangSubmitData) => submitNoticeGudang(data),
    });
};
