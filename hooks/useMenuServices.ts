import { getMenuItems } from '@/services/menu';
import { useQuery } from '@tanstack/react-query';

export const useMenuServices = () => {
  return useQuery({
    queryKey: ['menuItems'],
    queryFn: getMenuItems,
  });
};
