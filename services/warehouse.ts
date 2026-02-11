import { MOCK_WAREHOUSE_DETAILS, MOCK_WAREHOUSES, WarehouseDetail, WarehouseInfo } from "@/lib/types/warehouse";
import { api } from "./api";

export const getWarehouses = async (): Promise<WarehouseInfo[]> => {
  try {
    const response = await api.get<{ data: WarehouseInfo[] }>('/warehouses');
    return response.data.data;
  } catch (error) {
    console.warn('Failed to fetch warehouses from API, using mock data:', error);
    return MOCK_WAREHOUSES;
  }
};

export const getWarehouseDetail = async (id: string): Promise<WarehouseDetail> => {
  try {
    const response = await api.get<{ data: WarehouseDetail }>(`/warehouses/${id}`);
    return response.data.data;
  } catch (error) {
    console.warn(`Failed to fetch warehouse detail for ${id} from API, using mock data:`, error);
    const detail = MOCK_WAREHOUSE_DETAILS[id];
    if (!detail) {
      throw new Error(`Warehouse with id ${id} not found`);
    }
    return detail;
  }
};
