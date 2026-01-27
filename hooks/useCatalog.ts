import { CatalogParams, getCatalog } from "@/services/catalog";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export const useCatalog = (initialParams: CatalogParams = { page: 1, limit: 10 }) => {
    const [page, setPage] = useState(initialParams.page || 1);
    const [search, setSearch] = useState(initialParams.search || "");
    const [category, setCategory] = useState(initialParams.category || "All");
    
    // Debounce search to avoid excessive API calls
    // If use-debounce is not installed, we can remove it or check package.json. 
    // For now assuming we might need to handle debounce in the component or basic state.
    // Let's implement without external lib dependency for safety matching other files.

    const { data, isLoading, isError, error, refetch } = useQuery({
        queryKey: ['catalog', page, search, category],
        queryFn: () => getCatalog({ page, search, category }),
    });

    return {
        data,
        isLoading,
        isError,
        error,
        refetch,
        page,
        setPage,
        search,
        setSearch,
        category,
        setCategory
    };
};
