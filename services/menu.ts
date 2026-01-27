import { api } from "./api";

export interface MenuItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  path?: string;
}

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  { id: '1', name: 'Form Invoice', icon: 'document', color: '#10B981', path: '/features/form/invoice' },
  { id: '2', name: 'Form Surat Jalan', icon: 'document', color: '#3B82F6', path: '/features/form/surat-jalan' },
  { id: '3', name: 'Form Masuk Gudang', icon: 'document', color: '#F59E0B', path: '/features/form/masuk-gudang' },
  { id: '4', name: 'Form Masuk Aksesoris', icon: 'document', color: '#EF4444', path: '/features/form/masuk-aksesoris' },
  { id: '5', name: 'Form Notice Gudang', icon: 'document', color: '#8B5CF6', path: '/features/form/notice-gudang' },
  { id: '6', name: 'Form Keluar Gudang', icon: 'document', color: '#EC4899', path: '/features/form/keluar-gudang' },
  { id: '7', name: 'Form Purchase Order', icon: 'document', color: '#F97316', path: '/features/form/purchase-order' },
  { id: '8', name: 'Form Packing List', icon: 'document', color: '#7c6555ff', path: '/features/form/packing-list' },
  { id: '9', name: 'Form Loading', icon: 'document', color: '#88862fff', path: '/features/form/loading-gudang' },
  // { id: '10', name: 'Stok Gudang', icon: 'bicycle', color: '#291010ff', path: '/features/stok-gudang' },
//   { id: '11', name: '', icon: '', color: '' },
//   { id: '12', name: '', icon: '', color: '' },
];

export const getMenuItems = async (): Promise<MenuItem[]> => {
  const response = await api.get<MenuItem[]>('/menus');
  console.log(response.data);
  return response.data;
};
