import { api } from "./api";

export interface MenuItem {
  id: string;
  name: string;
  icon: string;
  color: string;
  path?: string;
  image?: any;
}

export const DEFAULT_MENU_ITEMS: MenuItem[] = [
  { id: '1', name: 'Form Faktur Pembayaran', icon: 'document', color: '#10B981', path: '/features/form/invoice', image: require("@/assets/images/invoice.png") },
  { id: '2', name: 'Form Surat Jalan', icon: 'document', color: '#3B82F6', path: '/features/form/surat-jalan', image: require("@/assets/images/delivery.png") },
  { id: '3', name: 'Form Masuk Gudang', icon: 'document', color: '#F59E0B', path: '/features/form/masuk-gudang', image: require("@/assets/images/import.png") },
  { id: '4', name: 'Form Masuk Aksesoris', icon: 'document', color: '#EF4444', path: '/features/form/masuk-aksesoris', image: require("@/assets/images/accessories.png") },
  { id: '5', name: 'Form Pemberitahuan', icon: 'document', color: '#8B5CF6', path: '/features/form/notice-gudang', image: require("@/assets/images/notice.png") },
  { id: '6', name: 'Form Keluar Gudang', icon: 'document', color: '#EC4899', path: '/features/form/keluar-gudang', image: require("@/assets/images/export.png") },
  { id: '7', name: 'Form Pesanan Pembelian', icon: 'document', color: '#F97316', path: '/features/form/purchase-order', image: require("@/assets/images/order.png") },
  { id: '8', name: 'Form Muatan Barang', icon: 'document', color: '#7c6555ff', path: '/features/form/muatan-barang', image: require("@/assets/images/packing.png") },
  { id: '9', name: 'Form Loading', icon: 'document', color: '#88862fff', path: '/features/form/loading-gudang', image: require("@/assets/images/loading.png") },
];

export const getMenuItems = async (): Promise<MenuItem[]> => {
  const response = await api.get<MenuItem[]>('/menus');
  console.log(response.data);
  return response.data;
};
