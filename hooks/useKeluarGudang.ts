import { getKeluarGudangFormOptions, KeluarGudangFormOptions } from '@/services/keluarGudang';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch Keluar Gudang form options with automatic fallback to default data
 */
export const useKeluarGudangFormOptions = () => {
  return useQuery<KeluarGudangFormOptions>({
    queryKey: ['keluarGudangFormOptions'],
    queryFn: getKeluarGudangFormOptions,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1, // Only retry once before falling back to default data
  });
};
