import { getWarehouseDetail, getWarehouses } from "@/services/warehouse";
import { useQuery } from "@tanstack/react-query";

export const useWarehouses = () => {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn: getWarehouses,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useWarehouseDetail = (id: string) => {
  return useQuery({
    queryKey: ['warehouse', id],
    queryFn: () => getWarehouseDetail(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
