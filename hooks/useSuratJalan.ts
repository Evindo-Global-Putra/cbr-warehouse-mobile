import { DEFAULT_FORM_OPTIONS, getSuratJalanFormOptions, submitSuratJalan, SuratJalanFormOptions, SuratJalanSubmitData } from '@/services/suratJalan';
import { useMutation, useQuery } from '@tanstack/react-query';

export const useSuratJalanFormOptions = () => {
    return useQuery<SuratJalanFormOptions>({
        queryKey: ['suratJalanOptions'],
        queryFn: getSuratJalanFormOptions,
        initialData: DEFAULT_FORM_OPTIONS, // Use default data as initial data
    });
};

export const useSubmitSuratJalan = () => {
    return useMutation({
        mutationFn: (data: SuratJalanSubmitData) => submitSuratJalan(data),
    });
};
