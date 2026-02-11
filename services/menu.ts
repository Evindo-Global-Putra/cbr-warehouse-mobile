import { MenuItem } from "@/lib/types/menu";
import { api } from "./api";

export const getMenuItems = async (): Promise<MenuItem[]> => {
  const response = await api.get<MenuItem[]>('/menus');
  console.log(response.data);
  return response.data;
};
