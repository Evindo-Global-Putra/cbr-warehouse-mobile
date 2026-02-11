import { CatalogParams, CatalogResponse, MOCK_PRODUCTS } from "@/lib/types/catalog";
import { api } from "./api";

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
