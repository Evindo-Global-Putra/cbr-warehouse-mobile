// Warehouse Type Definitions

export interface WarehouseInfo {
  id: string;
  name: string;
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
//   rating?: number;
//   reviewCount?: number;
  photo?: string;
  description: string;
  totalCapacity: number;
  exportShipments: number;
  receivedItems: number;
  availableStock: number;
}

export interface MotorInventory {
  id: string;
  type: string;
  brand: string;
  quantity: number;
  year: string;
  color?: string;
}

export interface AccessoryInventory {
  id: string;
  name: string;
  brand: string;
  quantity: number;
  category: string;
}

export interface WarehouseStaff {
  id: string;
  name: string;
  role: string;
  photo?: string;
  phone?: string;
  // ... (keep rest of interface unchanged)
}

export interface CapacityDetail {
  category: string;
  used: number;
  total: number;
  percentage: number;
}

export interface RecentActivity {
  id: string;
  type: 'masuk' | 'keluar' | 'transfer';
  description: string;
  date: string;
  quantity: number;
}

export interface WarehouseDetail extends WarehouseInfo {
  motors: MotorInventory[];
  accessories: AccessoryInventory[];
  staff: WarehouseStaff[];
  capacityDetails: CapacityDetail[];
  recentActivities: RecentActivity[];
}

// Mock Data for Gudang
export const MOCK_WAREHOUSES: WarehouseInfo[] = [
  {
    id: '1',
    name: 'Gudang Surabaya',
    location: 'Jl. Rungkut Industri Raya No.10, Surabaya, Jawa Timur 60293',
    coordinates: {
      latitude: -7.3305234, // Real coordinates for Rungkut Industrial Estate area
      longitude: 112.7663821,
    },
    // rating: 4.9,
    // reviewCount: 8,
    description: 'Gudang utama untuk distribusi wilayah Jawa Timur dan Indonesia Timur. Lokasi strategis di kawasan industri Rungkut.',
    totalCapacity: 500,
    exportShipments: 45,
    receivedItems: 120,
    availableStock: 335,
  },
  {
    id: '2',
    name: 'Gudang Jakarta Logistik',
    location: 'Jl. Daan Mogot KM 11 No. 50, Cengkareng, Jakarta Barat 11710',
    coordinates: {
        latitude: -6.1546738, // Real coordinates for Daan Mogot area
        longitude: 106.7358797,
    },
    // rating: 4.8,
    // reviewCount: 12,
    description: 'Gudang pusat untuk distribusi wilayah Jakarta Barat dan sekitarnya dengan akses logistik terpadu.',
    totalCapacity: 750,
    exportShipments: 68,
    receivedItems: 180,
    availableStock: 502,
  },
];

export const MOCK_WAREHOUSE_DETAILS: Record<string, WarehouseDetail> = {
  '1': {
    ...MOCK_WAREHOUSES[0],
    motors: [
      { id: '1', type: 'NMAX 155', brand: 'Yamaha', quantity: 45, year: '2025', color: 'Hitam' },
      { id: '2', type: 'PCX 160', brand: 'Honda', quantity: 38, year: '2025', color: 'Putih' },
      { id: '3', type: 'Vario 160', brand: 'Honda', quantity: 52, year: '2025', color: 'Merah' },
      { id: '4', type: 'Aerox 155', brand: 'Yamaha', quantity: 30, year: '2024', color: 'Biru' },
      { id: '5', type: 'Beat Street', brand: 'Honda', quantity: 60, year: '2025', color: 'Hitam' },
      { id: '6', type: 'Scoopy', brand: 'Honda', quantity: 28, year: '2024', color: 'Pink' },
      { id: '7', type: 'Vespa Sprint', brand: 'Vespa', quantity: 15, year: '2024', color: 'Hijau' },
      { id: '8', type: 'Suzuki Satria', brand: 'Suzuki', quantity: 22, year: '2023', color: 'Kuning' },
    ],
    accessories: [
      { id: '1', name: 'Helm Full Face', brand: 'KYT', quantity: 150, category: 'Helmet' },
      { id: '2', name: 'Jaket Riding', brand: 'Respiro', quantity: 80, category: 'Jacket' },
      { id: '3', name: 'Sarung Tangan', brand: 'Taichi', quantity: 120, category: 'Gloves' },
      { id: '4', name: 'Cover Motor', brand: 'Urban', quantity: 200, category: 'Cover' },
      { id: '5', name: 'Alarm Motor', brand: 'BHT', quantity: 95, category: 'Parts' },
      { id: '6', name: 'Spion Lipat', brand: 'Rizoma', quantity: 60, category: 'Parts' },
    ],
    staff: [
      { id: '1', name: 'Budi Santoso', role: 'Kepala Gudang', phone: '081234567890' },
      { id: '2', name: 'Siti Nurhaliza', role: 'Supervisor', phone: '081234567891' },
      { id: '3', name: 'Ahmad Fauzi', role: 'Staff Gudang', phone: '081234567892' },
      { id: '4', name: 'Dewi Lestari', role: 'Staff Gudang', phone: '081234567893' },
      { id: '5', name: 'Rudi Hartono', role: 'Staff Gudang', phone: '081234567894' },
    ],
    capacityDetails: [
      { category: 'Motor', used: 290, total: 400, percentage: 72.5 },
      { category: 'Aksesoris', used: 705, total: 1000, percentage: 70.5 },
      { category: 'Suku Cadang', used: 300, total: 1000, percentage: 30 },
    ],
    recentActivities: [
      { id: '1', type: 'masuk', description: 'Penerimaan 20 unit NMAX 155', date: '2026-02-10', quantity: 20 },
      { id: '2', type: 'keluar', description: 'Pengiriman 15 unit PCX 160 ke Dealer Surabaya', date: '2026-02-09', quantity: 15 },
      { id: '3', type: 'masuk', description: 'Penerimaan 50 Helm KYT', date: '2026-02-08', quantity: 50 },
      { id: '4', type: 'transfer', description: 'Transfer 10 unit Vario ke Gudang Jakarta', date: '2026-02-07', quantity: 10 },
      { id: '5', type: 'keluar', description: 'Pengiriman 8 unit Aerox ke Dealer Malang', date: '2026-02-06', quantity: 8 },
    ],
  },
  '2': {
    ...MOCK_WAREHOUSES[1],
    motors: [
      { id: '1', type: 'NMAX 155', brand: 'Yamaha', quantity: 65, year: '2025', color: 'Abu-abu' },
      { id: '2', type: 'PCX 160', brand: 'Honda', quantity: 58, year: '2025', color: 'Silver' },
      { id: '3', type: 'Vario 160', brand: 'Honda', quantity: 72, year: '2025', color: 'Hitam' },
      { id: '4', type: 'Aerox 155', brand: 'Yamaha', quantity: 48, year: '2024', color: 'Merah' },
      { id: '5', type: 'Beat Street', brand: 'Honda', quantity: 85, year: '2025', color: 'Putih' },
      { id: '6', type: 'Scoopy', brand: 'Honda', quantity: 42, year: '2024', color: 'Biru' },
      { id: '7', type: 'Vespa Sprint', brand: 'Vespa', quantity: 25, year: '2024', color: 'Kuning' },
      { id: '8', type: 'Suzuki Satria', brand: 'Suzuki', quantity: 35, year: '2023', color: 'Hijau' },
      { id: '9', type: 'ADV 160', brand: 'Honda', quantity: 40, year: '2025', color: 'Hitam' },
      { id: '10', type: 'Lexi 125', brand: 'Yamaha', quantity: 32, year: '2024', color: 'Putih' },
    ],
    accessories: [
      { id: '1', name: 'Helm Full Face', brand: 'KYT', quantity: 220, category: 'Helmet' },
      { id: '2', name: 'Jaket Riding', brand: 'Respiro', quantity: 125, category: 'Jacket' },
      { id: '3', name: 'Sarung Tangan', brand: 'Taichi', quantity: 180, category: 'Gloves' },
      { id: '4', name: 'Cover Motor', brand: 'Urban', quantity: 300, category: 'Parts' },
      { id: '5', name: 'Alarm Motor', brand: 'BHT', quantity: 140, category: 'Parts' },
      { id: '6', name: 'Spion Lipat', brand: 'Rizoma', quantity: 95, category: 'Parts' },
      { id: '7', name: 'Knalpot Racing', brand: 'Akrapovic', quantity: 45, category: 'Parts' },
      { id: '8', name: 'Ban Tubeless', brand: 'Michelin', quantity: 200, category: 'Parts' },
    ],
    staff: [
      { id: '1', name: 'Andi Wijaya', role: 'Kepala Gudang', phone: '081234567895' },
      { id: '2', name: 'Linda Kusuma', role: 'Supervisor', phone: '081234567896' },
      { id: '3', name: 'Hendra Gunawan', role: 'Supervisor', phone: '081234567897' },
      { id: '4', name: 'Maya Sari', role: 'Staff Gudang', phone: '081234567898' },
      { id: '5', name: 'Rizki Pratama', role: 'Staff Gudang', phone: '081234567899' },
      { id: '6', name: 'Fitri Handayani', role: 'Staff Gudang', phone: '081234567800' },
      { id: '7', name: 'Agus Setiawan', role: 'Staff Gudang', phone: '081234567801' },
    ],
    capacityDetails: [
      { category: 'Motor', used: 502, total: 600, percentage: 83.67 },
      { category: 'Aksesoris', used: 1305, total: 1500, percentage: 87 },
      { category: 'Suku Cadang', used: 680, total: 1000, percentage: 68 },
    ],
    recentActivities: [
      { id: '1', type: 'masuk', description: 'Penerimaan 30 unit PCX 160', date: '2026-02-10', quantity: 30 },
      { id: '2', type: 'keluar', description: 'Pengiriman 25 unit NMAX ke Dealer Jakarta Pusat', date: '2026-02-09', quantity: 25 },
      { id: '3', type: 'masuk', description: 'Penerimaan 80 Helm KYT', date: '2026-02-09', quantity: 80 },
      { id: '4', type: 'keluar', description: 'Pengiriman 18 unit Vario ke Dealer Tangerang', date: '2026-02-08', quantity: 18 },
      { id: '5', type: 'transfer', description: 'Transfer 12 unit Beat ke Gudang Surabaya', date: '2026-02-07', quantity: 12 },
      { id: '6', type: 'masuk', description: 'Penerimaan 40 unit ADV 160', date: '2026-02-06', quantity: 40 },
    ],
  },
};