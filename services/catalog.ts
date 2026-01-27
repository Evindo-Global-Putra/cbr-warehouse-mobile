import { api } from "./api";

export interface Product {
    id: string;
    name: string;
    year: string;
    stock: number;
    image?: string;
    category?: string;
}

export interface CatalogResponse {
    data: Product[];
    meta: {
        current_page: number;
        last_page: number;
        total: number;
    };
}

export interface CatalogParams {
    page?: number;
    search?: string;
    category?: string;
    limit?: number;
}

// Mock Data for Fallback
const MOCK_PRODUCTS: Product[] = [
    { id: '1', name: 'NMAX 155', year: '2025', stock: 50, category: 'Yamaha' },
    { id: '2', name: 'PCX 160', year: '2024', stock: 35, category: 'Honda' },
    { id: '3', name: 'Vario 160', year: '2025', stock: 80, category: 'Honda' },
    { id: '4', name: 'Aerox 155', year: '2024', stock: 42, category: 'Yamaha' },
    { id: '5', name: 'Beat Street', year: '2025', stock: 100, category: 'Honda' },
    { id: '6', name: 'Scoopy', year: '2024', stock: 25, category: 'Honda' },
    { id: '7', name: 'Vespa Sprint', year: '2024', stock: 10, category: 'Vespa' },
    { id: '8', name: 'Suzuki Satria', year: '2023', stock: 15, category: 'Suzuki' },
];

export const getCatalog = async (params: CatalogParams): Promise<CatalogResponse> => {
    try {
        const response = await api.get<CatalogResponse>('/products', { params });
        return response.data;
    } catch (error) {
        console.warn('Failed to fetch catalog from API, using mock data:', error);
        
        // Mock Filter Logic
        let filtered = MOCK_PRODUCTS;
        
        if (params.category && params.category !== 'All') {
            filtered = filtered.filter(p => p.category === params.category);
        }
        
        if (params.search) {
            const lowerSearch = params.search.toLowerCase();
            filtered = filtered.filter(p => p.name.toLowerCase().includes(lowerSearch));
        }

        return {
            data: filtered,
            meta: {
                current_page: params.page || 1,
                last_page: 1,
                total: filtered.length
            }
        };
    }
};
