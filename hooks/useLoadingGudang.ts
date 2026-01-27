import { LoadingGudangFormOptions, getLoadingGudangFormOptions } from '@/services/loadingGudang';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch Entry Gudang form options with automatic fallback to default data
 */
export const useLoadingGudangFormOptions = () => {
  return useQuery<LoadingGudangFormOptions>({
    queryKey: ['loadingGudangFormOptions'],
    queryFn: getLoadingGudangFormOptions,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1, // Only retry once before falling back to default data
  });
};
